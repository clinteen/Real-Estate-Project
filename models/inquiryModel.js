const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    agent: {
      type: mongoose.Schema.ObjectId,
      ref: "Agent",
      required: true,
    },
    property: {
      type: mongoose.Schema.ObjectId,
      ref: "Property",
      required: true,
    },
    phoneNo: {
      type: String,
    },
    email: {
      type: String,
      required: true,
    },
    visitDate: {
      type: Date,
      required: true,
    },
    message: String,
    status: {
      type: String,
      enum: ["Pending", "Rejected", "Accepted"],
      default: "Pending",
    },
  },
  { timestamps: true },
);

const inquiryModel = new mongoose.model("Inquiry", inquirySchema);

module.exports = inquiryModel;
