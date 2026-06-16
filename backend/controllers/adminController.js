const User = require("../models/User");
const Mechanic = require("../models/Mechanic");
const Booking = require("../models/Booking");
const Review = require("../models/Review");
const createNotification = require("../utils/notificationHelper");

// ─── Platform Statistics ──────────────────────────────────────────────────────
exports.getStats = async (req, res, next) => {
  try {
    const [
      totalCustomers,
      totalMechanics,
      bookingsByStatus,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      Mechanic.countDocuments({ verified: true }),
      Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    // Calculate total revenue (commission = 10% of priceAtBooking for completed bookings)
    const revenueResult = await Booking.aggregate([
      { $match: { status: "Completed" } },
      { $group: { _id: null, total: { $sum: "$priceAtBooking" } } },
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;
    const commission = Math.round(totalRevenue * 0.1);

    const statusMap = {};
    bookingsByStatus.forEach((b) => { statusMap[b._id] = b.count; });

    res.json({
      success: true,
      stats: {
        totalCustomers,
        totalMechanics,
        bookingsByStatus: statusMap,
        totalCommissionRevenue: commission,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Get All Bookings ─────────────────────────────────────────────────────────
exports.getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate("customerId", "name email phone")
      .populate("mechanicId", "name phone workshopName")
      .populate("serviceId", "serviceName price")
      .populate("vehicleId", "brand model registrationNumber")
      .sort({ bookingDate: -1 });

    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
};

// ─── Assign Mechanic to Booking ───────────────────────────────────────────────
exports.assignMechanic = async (req, res, next) => {
  try {
    const { mechanicId } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    if (booking.status !== "Pending") {
      return res.status(409).json({ success: false, message: "Only Pending bookings can be assigned" });
    }

    const mechanic = await Mechanic.findById(mechanicId);
    if (!mechanic) return res.status(404).json({ success: false, message: "Mechanic not found" });

    if (!mechanic.verified) {
      return res.status(422).json({ success: false, message: "Mechanic must be verified before assignment" });
    }

    booking.mechanicId = mechanicId;
    booking.status = "Mechanic Assigned";
    await booking.save();

    await createNotification({
      userId: mechanicId,
      userType: "mechanic",
      title: "New Job Assigned",
      message: `You have been assigned a new booking. Booking ID: ${booking._id}`,
    });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// ─── Cancel Booking (admin) ───────────────────────────────────────────────────
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    if (!Booking.ACTIVE_STATUSES.includes(booking.status)) {
      return res.status(409).json({
        success: false,
        message: "Cannot cancel a Completed or already Cancelled booking",
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    await createNotification({
      userId: booking.customerId,
      userType: "customer",
      title: "Booking Cancelled by Admin",
      message: `Your booking (Ref: ${booking._id}) has been cancelled by an administrator.`,
    });

    if (booking.mechanicId) {
      await createNotification({
        userId: booking.mechanicId,
        userType: "mechanic",
        title: "Booking Cancelled",
        message: `Booking ${booking._id} has been cancelled by an administrator.`,
      });
    }

    res.json({ success: true, message: "Booking cancelled", booking });
  } catch (err) {
    next(err);
  }
};

// ─── Get All Mechanics ────────────────────────────────────────────────────────
exports.getAllMechanics = async (req, res, next) => {
  try {
    const mechanics = await Mechanic.find().select("-password");

    // Attach average rating to each mechanic
    const Review = require("../models/Review");
    const mechanicsWithRatings = await Promise.all(
      mechanics.map(async (m) => {
        const reviews = await Review.find({ mechanicId: m._id });
        const avg =
          reviews.length > 0
            ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
            : 0;
        return { ...m.toObject(), averageRating: avg, reviewCount: reviews.length };
      })
    );

    res.json({ success: true, mechanics: mechanicsWithRatings });
  } catch (err) {
    next(err);
  }
};

// ─── Verify Mechanic ──────────────────────────────────────────────────────────
exports.verifyMechanic = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findById(req.params.id);
    if (!mechanic) return res.status(404).json({ success: false, message: "Mechanic not found" });

    if (mechanic.verified) {
      return res.status(409).json({ success: false, message: "Mechanic is already verified" });
    }

    mechanic.verified = true;
    await mechanic.save();

    await createNotification({
      userId: mechanic._id,
      userType: "mechanic",
      title: "Account Verified!",
      message: "Congratulations! Your account has been verified. You can now receive bookings.",
    });

    res.json({ success: true, message: "Mechanic verified successfully", mechanic });
  } catch (err) {
    next(err);
  }
};

// ─── Get All Customers ────────────────────────────────────────────────────────
exports.getAllCustomers = async (req, res, next) => {
  try {
    const customers = await User.find({ role: "customer" }).select("-password");
    res.json({ success: true, customers });
  } catch (err) {
    next(err);
  }
};
