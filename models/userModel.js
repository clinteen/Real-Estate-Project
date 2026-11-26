const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please input your name"],
    },
    email: {
      type: String,
      required: [true, "Please input your email"],
      validate: [validator.isEmail, "Please enter a valid email"],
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
      validate: {
        validator: function (value) {
          return value === this.password;
        },
        message: "Please enter the same password",
      },
    },
    photo: {
      type: String,
      default: "default.jpg",
    },
    favourites: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "Property",
      },
    ],
    inquiries: {
      type: mongoose.Schema.ObjectId,
      ref: "Inquiry",
    },
    recentlyViewed: {
      type: mongoose.Schema.ObjectId,
      ref: "Property",
    },
    role: {
      type: String,
      enum: ["user", "admin", "agent"],
      default: "user",
    },
    refreshTokens: [
      {
        token: String,
        createdAt: {
          type: Date,
          default: Date.now(),
        },
        expiresAt: Date,
      },
    ],
    changedPasswordDate: Date,
    resetPasswordToken: String,
    resetPasswordTokenExpiresIn: Date,
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: String,
    emailVerificationTokenExpiresIn: Date,
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
  this.confirmPassword = undefined;
});

userSchema.pre("save", async function () {
  if (!this.isModified("password") || this.isNew) return;

  this.changedPasswordDate = Date.now() - 2000;
});

userSchema.pre("/^find/", async function () {
  this.select("-refreshTokens");
});

userSchema.methods.checkPassword = async function (typedPassword) {
  return await bcrypt.compare(typedPassword, this.password);
};

userSchema.methods.changedPassword = function (jwtDateIssued) {
  let dateInMilliseconds;
  if (this.changedPasswordDate) {
    dateInMilliseconds = Number(this.changedPasswordDate.getTime() / 1000);
    // console.log(dateInMilliseconds, jwtDateIssued);

    return dateInMilliseconds > jwtDateIssued;
  }

  return false;
};

userSchema.methods.createPasswordResetToken = function () {
  const token = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  this.resetPasswordToken = hashedToken;
  this.resetPasswordTokenExpiresIn = Date.now() + 10 * 60 * 1000;

  return token;
};

userSchema.methods.createEmailVerificationToken = function () {
  const token = crypto.randomBytes(32).toString("hex");

  this.emailVerificationToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
  this.emailVerificationTokenExpiresIn = Date.now() + 24 * 60 * 60 * 1000;

  return token;
};

const User = new mongoose.model("User", userSchema);

module.exports = User;
