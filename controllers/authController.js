const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const UserModel = require("../models/userModel");
const factoryController = require("../utils/factoryController");

const signAccessToken = (id) => {
  return jwt.sign({ id }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });
};

const signRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "30d",
  });
};

const sendUserToken = async (res, user, statusCode) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  const hashedToken = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  await user.refreshTokens.push({ token: hashedToken });
  await user.save({ validateBeforeSave: false });

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    maxAge: 15 * 60 * 1000, // 15 minutes,
    // expires: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
    secure: process.env.NODE_ENV === "production" ? true : false,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" ? true : false,
    path: "/api/v1/users/update-refreshToken",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  res.status(statusCode).json({
    status: "success",
    accessToken,
    user,
  });
};

exports.register = async (req, res, next) => {
  //1.) Get data from user

  const user = await UserModel.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    confirmPassword: req.body.confirmPassword,
    photo: req.body.photo,
    role: req.body.role,
  });

  sendUserToken(res, user, 201);
};

exports.login = async (req, res, next) => {
  const user = await UserModel.findOne({ email: req.body.email }).select(
    "+password",
  );

  if (!user) return next(new Error("The email or password is incorrect!"));

  const correctPassword = await user.checkPassword(req.body.password);

  if (!correctPassword) return next(new Error("The password is incorrect!"));

  sendUserToken(res, user, 200);
};

exports.logout = (req, res) => {
  res.cookie("accessToken", "Logged Out Successfully", {
    httpOnly: true,
    maxAge: 60 * 1000,
  });

  res.cookie("refreshToken", "Logged Out Successfully", {
    httpOnly: true,
    maxAge: 60 * 1000,
    path: "/api/v1/users/update-refreshToken",
  });

  res.status(200).json({
    status: "success",
  });
};

exports.protectResources = async (req, res, next) => {
  // 1.) Check if the user is logged in and get the token
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return next(
      new Error("You are not logged in, Please log in to get access"),
    );
  }

  // 2.) Verify the token

  const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

  // 3.) Check if the user still exist in the database

  const currentUser = await UserModel.findOne({ _id: decoded.id });

  if (!currentUser)
    return next(new Error("The user belonging to this token no longer exists"));

  // 4.) Check if the user has changed passwords

  const userChangedPassword = currentUser.changedPassword(decoded.iat);

  if (userChangedPassword)
    return next(
      new Error("The User has changed password, Please log in again!"),
    );

  // 5.) Store the user in the request object

  req.user = currentUser;

  next();
};

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new Error("You do not have permission to perform this action"),
      );
    }

    next();
  };
};

exports.updateRefreshToken = async (req, res, next) => {
  // 1.) Get the refresh Token from the user

  let token;

  if (!req.cookies.refreshToken)
    return next(new Error("You are not logged in, Please log in!"));

  token = req.cookies.refreshToken;

  // 2.) Verify the token

  const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

  if (!decoded) return next(new Error("Token is not correct"));

  // 3.) Check if the token is stored in the user token field

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await UserModel.findOneAndUpdate(
    { _id: decoded.id, "refreshTokens.token": hashedToken },
    { $pull: { refreshTokens: { token: hashedToken } } },
    { returnDocument: "after" },
  ).select("+refreshTokens");

  if (!user) return next(new Error("Token is invalid"));

  // 4.) Issue new tokens and delete the old one

  sendUserToken(res, user, 200);
};
