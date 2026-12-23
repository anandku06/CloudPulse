const mongoose = require("mongoose");

const updateSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ["Investigating", "Identified", "Resolved"] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    severity: {
      type: String,
      enum: ["Low", "Medium", "Critical"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Investigating", "Identified", "Resolved"],
      default: "Investigating",
    },
    updates: [updateSchema],
    resolvedAt: { type: Date, default: null },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

schema.index({ service: 1, status: 1 });
schema.index({ createdAt: -1 });

module.exports = mongoose.model("Incident", schema);
