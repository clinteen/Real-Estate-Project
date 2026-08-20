const mongoose = require("mongoose");

const agentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  agencyName: String,
  licenseNo: String,
  phoneNo: {
    type: Number,
    required: [true, "Please input your phone number"],
  },
  bio: String,
  verified: {
    type: Boolean,
    default: false,
  },
  rating: Number,
  properties: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "Property",
    },
  ],
});
