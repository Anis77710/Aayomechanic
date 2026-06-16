const express = require("express");
const router = express.Router();
const {
  registerCustomer,
  loginUser,
  registerMechanic,
  loginMechanic,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
} = require("../controllers/authController");
const { protect, authorize } = require("../middleware/auth");

// Customer
router.post("/register", registerCustomer);
router.post("/login", loginUser);

// Mechanic
router.post("/mechanic/register", registerMechanic);
router.post("/mechanic/login", loginMechanic);

// Password Reset
router.post("/forgot-password", forgotPassword);
router.put("/reset-password/:token", resetPassword);

// Authenticated
router.get("/me", protect, getMe);
router.put("/profile", protect, authorize("customer", "admin"), updateProfile);

module.exports = router;
