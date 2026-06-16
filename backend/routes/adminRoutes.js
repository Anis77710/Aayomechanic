const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getStats,
  getAllBookings,
  assignMechanic,
  cancelBooking,
  getAllMechanics,
  verifyMechanic,
  getAllCustomers,
} = require("../controllers/adminController");

router.use(protect, authorize("admin"));

router.get("/stats", getStats);
router.get("/bookings", getAllBookings);
router.put("/bookings/:id/assign", assignMechanic);
router.put("/bookings/:id/cancel", cancelBooking);
router.get("/mechanics", getAllMechanics);
router.put("/mechanics/:id/verify", verifyMechanic);
router.get("/customers", getAllCustomers);

module.exports = router;
