const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  addVehicle,
  getMyVehicles,
  updateVehicle,
  deleteVehicle,
} = require("../controllers/vehicleController");

router.use(protect, authorize("customer"));

router.route("/").get(getMyVehicles).post(addVehicle);
router.route("/:id").put(updateVehicle).delete(deleteVehicle);

module.exports = router;
