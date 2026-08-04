const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");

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
    select: false,
  },
  confirmPassword: {
    type: String,
    required: [true, "Please input your password again"],
  },
  photo: {
    type: String,
    default: "default.png",
  },
  favourites: {
    type: mongoose.Schema.ObjectId,
    ref: "Listing",
  },
  role: {
    type: String,
    enum: ["user", "admin", "agent"],
    default: "user",
  },
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
  this.confirmPassword = undefined;
});

const User = new mongoose.model("User", userSchema);

module.exports = User;
