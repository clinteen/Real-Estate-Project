const mongoose = require("mongoose");

const agentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    agencyName: {
      type: String,
      unique: true,
    },
    licenseNo: String,
    phoneNo: {
      type: String,
      required: [true, "Please input your phone number"],
    },
    whatsappNo: String,
    officeAddress: String,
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
  },
  { timestamps: true },
);

agentSchema.pre(/^findOne/, async function () {
  this.populate("user").populate({
    path: "properties",
    populate: "agent",
  });
});

const AgentModel = mongoose.model("Agent", agentSchema);

module.exports = AgentModel;
