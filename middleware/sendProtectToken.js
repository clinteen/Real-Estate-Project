const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const UserModel = require("../models/userModel");

const signAccessToken = (id) => {
  return jwt.sign({ id }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "1m",
  });
};

const signRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "30d",
  });
};

exports.sendProtectToken = async (res, user) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  const hashedToken = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  // await user.refreshTokens.push({ token: hashedToken });
  user.refreshTokens.push({ token: hashedToken });
  await user.save({ validateBeforeSave: false });

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    maxAge: 60 * 60 * 1000, // 15 minutes,
    // expires: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
    secure: process.env.NODE_ENV === "production" ? true : false,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" ? true : false,
    // path: "/api/v1/users/update-refreshToken",
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

exports.refreshSession = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.redirect("/login");
  }

  const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

  const user = await UserModel.findById(decoded.id);
  if (!user) return res.redirect("/login");

  const hashedToken = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");
  const stored = user.refreshTokens.some((rt) => rt.token === hashedToken);

  if (!stored) return res.redirect("/login");

  user.refreshTokens = user.refreshTokens.filter(
    (rt) => rt.token !== hashedToken,
  );
  await exports.sendProtectToken(res, user);

  return user;
};
