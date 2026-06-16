const mongoose = require("mongoose");

const ACTIVE_STATUSES = ["Pending", "Accepted", "Mechanic Assigned", "On The Way", "In Progress"];
const ALL_STATUSES = [...ACTIVE_STATUSES, "Completed", "Cancelled"];

const bookingSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    mechanicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mechanic",
      default: null,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    // Snapshot the price at booking time so price changes don't affect it
    priceAtBooking: { type: Number, required: true },
    bookingDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ALL_STATUSES,
      default: "Pending",
    },
    type: {
      type: String,
      enum: ["regular", "emergency"],
      default: "regular",
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    notes: { type: String, trim: true, default: "" },
    servicePhotos: [{ type: String }], // Cloudinary URLs
    reviewSubmitted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

bookingSchema.statics.ACTIVE_STATUSES = ACTIVE_STATUSES;
bookingSchema.statics.ALL_STATUSES = ALL_STATUSES;

module.exports = mongoose.model("Booking", bookingSchema);
