const mongoose = require("mongoose");

module.exports = mongoose.model(
  "Service",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      description: { type: String, trim: true, default: "" },
      endpointUrl: { type: String, trim: true, default: "" },
      status: {
        type: String,
        enum: ["Operational", "Degraded", "Outage"],
        default: "Operational",
      },
      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    },
    { timestamps: true },
  ).index({ name: 1, createdBy: 1 }, { unique: true }),
);
