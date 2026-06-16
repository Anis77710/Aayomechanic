const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  createEmergencyRequest,
  acceptEmergencyBooking,
  updateMechanicLocation,
} = require("../controllers/emergencyController");

router.post("/", protect, authorize("customer"), createEmergencyRequest);
router.put("/:id/accept", protect, authorize("mechanic"), acceptEmergencyBooking);
router.put("/location", protect, authorize("mechanic"), updateMechanicLocation);

module.exports = router;
