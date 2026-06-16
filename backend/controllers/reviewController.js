const Review = require("../models/Review");
const Booking = require("../models/Booking");

// ─── Submit Review ────────────────────────────────────────────────────────────
exports.createReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    // Validate
    if (!rating || !Number.isInteger(Number(rating)) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be an integer between 1 and 5" });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ success: false, message: "Comment is required" });
    }

    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      customerId: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.status !== "Completed") {
      return res.status(422).json({
        success: false,
        message: "Service must be completed before submitting a review",
      });
    }

    if (booking.reviewSubmitted) {
      return res.status(409).json({ success: false, message: "A review has already been submitted for this booking" });
    }

    const review = await Review.create({
      bookingId: booking._id,
      customerId: req.user._id,
      mechanicId: booking.mechanicId,
      rating: parseInt(rating),
      comment: comment.trim(),
    });

    booking.reviewSubmitted = true;
    await booking.save();

    res.status(201).json({ success: true, review });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: "A review has already been submitted for this booking" });
    }
    next(err);
  }
};

// ─── Get Reviews for a Mechanic ───────────────────────────────────────────────
exports.getMechanicReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ mechanicId: req.params.mechanicId })
      .populate("customerId", "name")
      .sort({ createdAt: -1 });

    const totalCount = reviews.length;
    const avgRating =
      totalCount > 0
        ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / totalCount) * 10) / 10
        : 0;

    res.json({ success: true, reviews, averageRating: avgRating, totalCount });
  } catch (err) {
    next(err);
  }
};
