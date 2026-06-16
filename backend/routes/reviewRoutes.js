const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { createReview, getMechanicReviews } = require("../controllers/reviewController");

router.post("/booking/:bookingId", protect, authorize("customer"), createReview);
router.get("/mechanic/:mechanicId", protect, getMechanicReviews);

module.exports = router;
