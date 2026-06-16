const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vehicleType: {
      type: String,
      enum: ["bike", "scooter", "motorcycle"],
      default: "bike",
      required: true,
    },
    brand: { type: String, required: [true, "Brand is required"], trim: true },
    model: { type: String, required: [true, "Model is required"], trim: true },
    registrationNumber: {
      type: String,
      required: [true, "Registration number is required"],
      trim: true,
      uppercase: true,
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1980, "Year must be 1980 or later"],
      max: [new Date().getFullYear(), `Year cannot exceed ${new Date().getFullYear()}`],
    },
  },
  { timestamps: true }
);

// Compound unique index: reg number unique per user
vehicleSchema.index({ userId: 1, registrationNumber: 1 }, { unique: true });

module.exports = mongoose.model("Vehicle", vehicleSchema);
