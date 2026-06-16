const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");
const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getMechanicBookings,
  updateBookingStatus,
  uploadServicePhotos,
} = require("../controllers/bookingController");

// Customer routes
router.post("/", protect, authorize("customer"), createBooking);
router.get("/my", protect, authorize("customer"), getMyBookings);
router.put("/:id/cancel", protect, authorize("customer"), cancelBooking);

// Mechanic routes
router.get("/mechanic", protect, authorize("mechanic"), getMechanicBookings);
router.put("/:id/status", protect, authorize("mechanic"), updateBookingStatus);
router.post(
  "/:id/photos",
  protect,
  authorize("mechanic"),
  upload.array("photos", 10),
  uploadServicePhotos
);

// Shared - customer gets own booking details
router.get("/:id", protect, getBookingById);

module.exports = router;
