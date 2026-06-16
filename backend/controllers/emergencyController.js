const Booking = require("../models/Booking");
const Mechanic = require("../models/Mechanic");
const Vehicle = require("../models/Vehicle");
const Service = require("../models/Service");
const createNotification = require("../utils/notificationHelper");
const haversineDistance = require("../utils/haversine");

const EMERGENCY_RADIUS_KM = 10;

// ─── Create Emergency Request ─────────────────────────────────────────────────
exports.createEmergencyRequest = async (req, res, next) => {
  try {
    const { vehicleId, lat, lng } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "Location (lat/lng) is required" });
    }

    // Validate vehicle belongs to the customer
    const vehicle = await Vehicle.findOne({ _id: vehicleId, userId: req.user._id });
    if (!vehicle) {
      return res.status(400).json({ success: false, message: "Vehicle not found on your account" });
    }

    // Find all verified, available mechanics with a location set
    const availableMechanics = await Mechanic.find({
      verified: true,
      status: "available",
      "currentLocation.lat": { $exists: true, $ne: null },
      "currentLocation.lng": { $exists: true, $ne: null },
    });

    // Filter by distance (Haversine)
    const nearbyMechanics = availableMechanics
      .map((m) => ({
        mechanic: m,
        distance: haversineDistance(lat, lng, m.currentLocation.lat, m.currentLocation.lng),
      }))
      .filter((m) => m.distance <= EMERGENCY_RADIUS_KM)
      .sort((a, b) => a.distance - b.distance);

    if (nearbyMechanics.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No mechanics are currently available nearby. Please try again shortly.",
      });
    }

    const nearest = nearbyMechanics[0];

    // Use a generic "Emergency Breakdown" service or find one
    let emergencyService = await Service.findOne({ serviceName: /emergency/i, isActive: true });
    if (!emergencyService) {
      emergencyService = await Service.findOne({ isActive: true }).sort({ serviceName: 1 });
    }

    const booking = await Booking.create({
      customerId: req.user._id,
      vehicleId: vehicle._id,
      serviceId: emergencyService._id,
      priceAtBooking: emergencyService.price,
      bookingDate: new Date(),
      location: { lat, lng },
      status: "Pending",
      type: "emergency",
      notes: "Emergency breakdown request",
    });

    // Notify nearest mechanic
    await createNotification({
      userId: nearest.mechanic._id,
      userType: "mechanic",
      title: "🚨 Emergency Request",
      message: `Emergency breakdown request nearby (${nearest.distance.toFixed(1)} km). Booking ID: ${booking._id}`,
    });

    // Confirm to customer (non-blocking)
    await createNotification({
      userId: req.user._id,
      userType: "customer",
      title: "Emergency Request Sent",
      message: `Your emergency request has been sent to the nearest mechanic. Ref: ${booking._id}`,
    });

    res.status(201).json({
      success: true,
      message: "Emergency request created. Nearest mechanic has been notified.",
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// ─── Mechanic Accept Emergency Booking ───────────────────────────────────────
exports.acceptEmergencyBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      type: "emergency",
      status: "Pending",
    });

    if (!booking) {
      return res.status(409).json({
        success: false,
        message: "Booking not found or is no longer available",
      });
    }

    // Update mechanic status to busy
    await Mechanic.findByIdAndUpdate(req.user._id, { status: "busy" });

    booking.mechanicId = req.user._id;
    booking.status = "Accepted";
    await booking.save();

    // Notify customer
    const eta = Math.round(
      haversineDistance(
        booking.location.lat,
        booking.location.lng,
        req.user.currentLocation?.lat || booking.location.lat,
        req.user.currentLocation?.lng || booking.location.lng
      ) * 3 // rough: 3 min per km
    );

    await createNotification({
      userId: booking.customerId,
      userType: "customer",
      title: "Mechanic Found!",
      message: `${req.user.name} from ${req.user.workshopName} is on the way. Estimated arrival: ~${eta} minutes.`,
    });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

// ─── Update Mechanic Location ─────────────────────────────────────────────────
exports.updateMechanicLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "lat and lng are required" });
    }
    await Mechanic.findByIdAndUpdate(req.user._id, { currentLocation: { lat, lng } });
    res.json({ success: true, message: "Location updated" });
  } catch (err) {
    next(err);
  }
};
