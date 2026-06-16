const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");
const Service = require("../models/Service");
const Mechanic = require("../models/Mechanic");
const createNotification = require("../utils/notificationHelper");

const STATUS_SEQUENCE = [
  "Pending",
  "Mechanic Assigned",
  "Accepted",
  "On The Way",
  "In Progress",
  "Completed",
];

const isValidTransition = (current, next) => {
  if (next === "Cancelled") {
    return Booking.ACTIVE_STATUSES.includes(current);
  }
  const currentIdx = STATUS_SEQUENCE.indexOf(current);
  const nextIdx = STATUS_SEQUENCE.indexOf(next);
  return nextIdx === currentIdx + 1;
};

// ─── Create Booking ───────────────────────────────────────────────────────────
exports.createBooking = async (req, res, next) => {
  try {
    const { vehicleId, serviceId, bookingDate, lat, lng, notes } = req.body;

    if (!vehicleId) {
      return res.status(400).json({ success: false, message: "Vehicle selection is required" });
    }
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "Valid location (lat/lng) is required" });
    }
    if (!bookingDate || new Date(bookingDate) <= new Date()) {
      return res.status(400).json({ success: false, message: "Booking date must be in the future" });
    }

    const vehicle = await Vehicle.findOne({ _id: vehicleId, userId: req.user._id });
    if (!vehicle) {
      return res.status(400).json({ success: false, message: "Vehicle not found on your account" });
    }

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      return res.status(400).json({ success: false, message: "Invalid or unavailable service" });
    }

    const booking = await Booking.create({
      customerId: req.user._id,
      vehicleId,
      serviceId,
      priceAtBooking: service.price,
      bookingDate: new Date(bookingDate),
      location: { lat, lng },
      notes: notes || "",
      status: "Pending",
      type: "regular",
    });

    // Notification — non-blocking
    await createNotification({
      userId: req.user._id,
      userType: "customer",
      title: "Booking Confirmed",
      message: `Your booking for ${service.serviceName} has been received. Ref: ${booking._id}`,
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// ─── Get My Bookings (customer) ───────────────────────────────────────────────
exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customerId: req.user._id })
      .populate("vehicleId", "brand model registrationNumber")
      .populate("serviceId", "serviceName price")
      .populate("mechanicId", "name phone workshopName")
      .sort({ bookingDate: -1 });

    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
};

// ─── Get Single Booking (customer) ───────────────────────────────────────────
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("vehicleId", "brand model registrationNumber vehicleType")
      .populate("serviceId", "serviceName description price")
      .populate("mechanicId", "name phone workshopName");

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Customers can only see their own bookings
    if (req.user.role === "customer" && booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// ─── Cancel Booking (customer) ────────────────────────────────────────────────
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, customerId: req.user._id });
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (!Booking.ACTIVE_STATUSES.includes(booking.status)) {
      return res.status(409).json({ success: false, message: "Cannot cancel a completed or already cancelled booking" });
    }

    booking.status = "Cancelled";
    await booking.save();

    await createNotification({
      userId: req.user._id,
      userType: "customer",
      title: "Booking Cancelled",
      message: `Your booking (Ref: ${booking._id}) has been cancelled.`,
    });

    res.json({ success: true, message: "Booking cancelled", booking });
  } catch (err) {
    next(err);
  }
};

// ─── Mechanic: Get Assigned Bookings ─────────────────────────────────────────
exports.getMechanicBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ mechanicId: req.user._id })
      .populate("customerId", "name phone email")
      .populate("vehicleId", "brand model registrationNumber")
      .populate("serviceId", "serviceName price")
      .sort({ bookingDate: -1 });

    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
};

// ─── Mechanic: Update Booking Status ─────────────────────────────────────────
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findOne({ _id: req.params.id, mechanicId: req.user._id })
      .populate("customerId", "name");

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Mechanic can only accept/reject from Mechanic Assigned, and advance from there
    if (status === "Accepted" || status === "Pending") {
      if (booking.status !== "Mechanic Assigned") {
        return res.status(409).json({
          success: false,
          message: "Can only accept or reject a booking in Mechanic Assigned status",
        });
      }
    }

    if (!isValidTransition(booking.status, status)) {
      return res.status(409).json({
        success: false,
        message: `Invalid status transition from '${booking.status}' to '${status}'`,
      });
    }

    const prevStatus = booking.status;
    booking.status = status;
    await booking.save();

    // Notify customer
    const statusMessages = {
      Accepted: "Your mechanic has accepted the booking.",
      Pending: "The mechanic rejected the booking. We will assign another mechanic.",
      "On The Way": "Your mechanic is on the way!",
      "In Progress": "Service has started on your vehicle.",
      Completed: "Service completed! Please rate your experience.",
    };

    if (statusMessages[status]) {
      await createNotification({
        userId: booking.customerId._id || booking.customerId,
        userType: "customer",
        title: `Booking ${status}`,
        message: statusMessages[status],
      });
    }

    // If completed, release mechanic
    if (status === "Completed") {
      await Mechanic.findByIdAndUpdate(req.user._id, { status: "available" });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// ─── Mechanic: Upload Service Photos ─────────────────────────────────────────
exports.uploadServicePhotos = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, mechanicId: req.user._id });
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: "No files uploaded" });
    }

    const totalPhotos = booking.servicePhotos.length + req.files.length;
    if (totalPhotos > 10) {
      return res.status(400).json({ success: false, message: "Maximum 10 photos per booking" });
    }

    const urls = req.files.map((f) => f.path);
    booking.servicePhotos.push(...urls);
    await booking.save();

    res.json({ success: true, servicePhotos: booking.servicePhotos });
  } catch (err) {
    next(err);
  }
};
