const Vehicle = require("../models/Vehicle");
const Booking = require("../models/Booking");

// ─── Add Vehicle ──────────────────────────────────────────────────────────────
exports.addVehicle = async (req, res, next) => {
  try {
    const { vehicleType, brand, model, registrationNumber, year } = req.body;
    const currentYear = new Date().getFullYear();

    if (!year || year < 1980 || year > currentYear) {
      return res.status(400).json({
        success: false,
        message: `Year must be between 1980 and ${currentYear}`,
      });
    }

    const vehicle = await Vehicle.create({
      userId: req.user._id,
      vehicleType,
      brand,
      model,
      registrationNumber,
      year,
    });

    res.status(201).json({ success: true, vehicle });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Registration number already in use for this account",
      });
    }
    next(err);
  }
};

// ─── Get My Vehicles ──────────────────────────────────────────────────────────
exports.getMyVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ userId: req.user._id });
    res.json({ success: true, vehicles });
  } catch (err) {
    next(err);
  }
};

// ─── Update Vehicle ───────────────────────────────────────────────────────────
exports.updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOne({ _id: req.params.id, userId: req.user._id });
    if (!vehicle) {
      return res.status(404).json({ success: false, message: "Vehicle not found" });
    }

    const { vehicleType, brand, model, registrationNumber, year } = req.body;
    const currentYear = new Date().getFullYear();

    if (year && (year < 1980 || year > currentYear)) {
      return res.status(400).json({
        success: false,
        message: `Year must be between 1980 and ${currentYear}`,
      });
    }

    Object.assign(vehicle, { vehicleType, brand, model, registrationNumber, year });
    await vehicle.save();

    res.json({ success: true, vehicle });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: "Registration number already in use" });
    }
    next(err);
  }
};

// ─── Delete Vehicle ───────────────────────────────────────────────────────────
exports.deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOne({ _id: req.params.id, userId: req.user._id });
    if (!vehicle) {
      return res.status(404).json({ success: false, message: "Vehicle not found" });
    }

    const activeBooking = await Booking.findOne({
      vehicleId: vehicle._id,
      status: { $in: Booking.ACTIVE_STATUSES },
    });

    if (activeBooking) {
      return res.status(409).json({
        success: false,
        message: "Cannot remove vehicle while a booking is active",
      });
    }

    await vehicle.deleteOne();
    res.json({ success: true, message: "Vehicle deleted" });
  } catch (err) {
    next(err);
  }
};
