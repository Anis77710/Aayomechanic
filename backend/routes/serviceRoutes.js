const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getServices,
  createService,
  updateService,
  deleteService,
} = require("../controllers/serviceController");

// All authenticated users can view services
router.get("/", protect, getServices);

// Admin only
router.post("/", protect, authorize("admin"), createService);
router.put("/:id", protect, authorize("admin"), updateService);
router.delete("/:id", protect, authorize("admin"), deleteService);

module.exports = router;
