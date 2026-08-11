const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    phoneNo: {
      type: String,
      required: true,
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
  },
  { timestamps: true },
);

const inquiryModel = new mongoose.model("Inquiry", inquirySchema);

module.exports = inquiryModel;
