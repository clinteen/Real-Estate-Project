const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  phoneNo: {
    type: Number,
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
});
