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
    type: String,
    required: [true, "Please input your phone number"],
  },
  bio: String,
  verified: {
    type: Boolean,
    default: false,
  },
  rating: {
    type: Number,
    default: 0,
  },
  properties: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "Property",
    },
  ],
});

const AgentModel = mongoose.model("Agent", agentSchema);

module.exports = AgentModel;
