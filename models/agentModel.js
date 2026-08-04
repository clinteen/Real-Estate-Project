const mongoose = require("mongoose");

const agentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please input your name"],
  },
  phoneNo: {
    type: Number,
    required: [true, "Please input your phone number"],
  },
  bio: String,
});
