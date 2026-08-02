const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please input your name"],
  },
  email: {
    type: String,
    required: [true, "Please input your email"],
    unique: true,
  },
  password: {
    type: String,
    required: [true, "Please input your password"],
    minlength: [12, "Password must be greater than 12"],
  },
  photo: {
    type: String,
    default: "default.png",
  },
  favourites: {
    type: mongoose.Schema.ObjectId,
    ref: "Listing",
  },
});
