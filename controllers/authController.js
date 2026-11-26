const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const UserModel = require("../models/userModel");
const AgentModel = require("../models/agentModel");
const factoryController = require("../utils/factoryController");
const AppError = require("../utils/AppError");
const {
  sendProtectToken,
  refreshSession,
} = require("../middleware/sendProtectToken");
const catchAsyncError = require("../utils/catchAsyncError");
const Email = require("../utils/email");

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

const sendUserToken = async (res, user, statusCode) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  const hashedToken = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  user.refreshTokens.push({ token: hashedToken });
  await user.save({ validateBeforeSave: false });

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    maxAge: 60 * 60 * 1000, // 15 minutes,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    // path: "/api/v1/users/update-refreshToken",
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000,
    sameSite: "strict",
  });

  res.status(statusCode).json({
    status: "success",
    accessToken,
    user,
  });
};

exports.register = catchAsyncError(async (req, res, next) => {
  //1.) Get data from user

  const user = await UserModel.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    confirmPassword: req.body.confirmPassword,
    photo: req.body.photo,
    role: req.body.role,
  });

  const token = user.createEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  const url = `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${token}`;

  try {
    await new Email(user, url).sendEmailVerification();
  } catch (err) {
    console.log(err);
    user.emailVerificationToken = undefined;
    user.emailVerificationTokenExpiresIn = undefined;
    await user.save({ validateBeforeSave: false });

    return next(
      new AppError(
        "Could not send Verification email. Please try again later",
        500,
      ),
    );
  }

  res.status(201).json({
    status: "success",
    message: "Please check your email to verify your account",
  });
});

exports.login = catchAsyncError(async (req, res, next) => {
  console.log("Login route hit");
  const user = await UserModel.findOne({ email: req.body.email }).select(
    "+password",
  );

  if (!user)
    return next(new AppError("The email or password is incorrect!", 400));

  const correctPassword = await user.checkPassword(req.body.password);

  if (!correctPassword)
    return next(new AppError("The password is incorrect!", 400));

  if (!user.emailVerified)
    return next(new AppError("Please Verify your email address first", 400));

  await sendUserToken(res, user, 200);
});

exports.logout = catchAsyncError(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (refreshToken) {
    const hashedToken = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    await UserModel.updateOne(
      { "refreshTokens.token": hashedToken },
      { $pull: { refreshTokens: { token: hashedToken } } },
    );
  }

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };

  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
  res.clearCookie("refreshToken", {
    ...cookieOptions,
    path: "/api/v1/users/update-refreshToken",
  });

  res.redirect("/");
});

exports.protectResources = catchAsyncError(async (req, res, next) => {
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
  // console.log(token);
  if (!token) {
    if (req.originalUrl.startsWith("/api")) {
      return res.status(401).json({
        status: "Unauthorized",
        message: "You must be logged in to perform this action",
      });
    }
    return res.redirect("/login");
  }

  try {
    // 2.) Verify the token

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    // 3.) Check if the user still exist in the database

    const currentUser = await UserModel.findOne({ _id: decoded.id });

    if (!currentUser)
      return next(
        new AppError("The user belonging to this token no longer exists", 400),
      );

    // 4.) Check if the user has changed passwords

    const userChangedPassword = currentUser.changedPassword(decoded.iat);

    if (userChangedPassword)
      return next(
        new AppError(
          "The User has changed password, Please log in again!",
          400,
        ),
      );

    // 5.) Store the user in the request object

    req.user = currentUser;
    res.locals.user = currentUser;
    res.locals.currentPath = req.originalUrl;

    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
          return next(new AppError("There is no refreshToken", 401));
          // return res.redirect("/login");
        }

        // Verify the refresh Token

        const decodedRefreshToken = jwt.verify(
          refreshToken,
          process.env.REFRESH_TOKEN_SECRET,
        );
        const user = await UserModel.findById(decodedRefreshToken.id);
        if (!user) return next(new AppError("This user does not exist", 401));

        const hashedToken = crypto
          .createHash("sha256")
          .update(refreshToken)
          .digest("hex");

        const userRefreshToken = user.refreshTokens.filter(
          (rt) => rt.token === hashedToken,
        );

        if (userRefreshToken.length !== 1) {
          // return next(
          //   new AppError("This token does not exist, Please log in again", 401),
          // );
          return res.redirect("/login");
        }
        user.refreshTokens = user.refreshTokens.filter(
          (rt) => rt.token !== hashedToken,
        );

        await sendProtectToken(res, user);

        res.locals.user = user;
        res.locals.currentPath = req.originalUrl;
        req.user = user;

        return next();
      } catch (refreshErr) {
        return next(refreshErr);
      }
    }
  }
});

exports.isUserLoggedIn = catchAsyncError(async (req, res, next) => {
  if (req.cookies.accessToken) {
    try {
      // 1.) Check if user is logged in and get the token
      let token = req.cookies.accessToken;

      // 2.) Verify the token

      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

      // 3.) Check if the user still exist in the database

      const currentUser = await UserModel.findOne({ _id: decoded.id });

      if (!currentUser) return next();

      // 4.) Check if the user has changed passwords

      const userChangedPassword = currentUser.changedPassword(decoded.iat);

      if (userChangedPassword) return next();

      // 5.) Store the user in the request object

      req.user = currentUser;
      res.locals.user = currentUser;

      return next();
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        try {
          const refreshToken = req.cookies.refreshToken;
          if (!refreshToken) {
            return next(new AppError("There is no refreshToken", 401));
            // return res.redirect("/login");
          }

          // Verify the refresh Token

          const decodedRefreshToken = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET,
          );
          const user = await UserModel.findById(decodedRefreshToken.id);
          if (!user) return next(new AppError("This user does not exist", 401));

          const hashedToken = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

          const userRefreshToken = user.refreshTokens.filter(
            (rt) => rt.token === hashedToken,
          );

          if (userRefreshToken.length !== 1) {
            console.log(hashedToken);
            // return next(new AppError("There is no user with this tken", 401));
            return res.redirect("/login");
          }
          user.refreshTokens = user.refreshTokens.filter(
            (rt) => rt.token !== hashedToken,
          );

          await sendProtectToken(res, user);

          res.locals.user = user;
          req.user = user;

          return next();
        } catch (refreshErr) {
          console.log(refreshErr);
          return next(refreshErr);
          // return res.redirect("/login");
        }
      }
      return next();
    }
  }

  next();
});

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 401),
      );
    }

    next();
  };
};

exports.updateRefreshToken = catchAsyncError(async (req, res, next) => {
  // 1.) Get the refresh Token from the user

  let token;

  if (!req.cookies.refreshToken)
    return next(new AppError("You are not logged in, Please log in!", 401));

  token = req.cookies.refreshToken;

  // 2.) Verify the token

  const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

  if (!decoded) return next(new AppError("Token is not correct", 400));

  // 3.) Check if the token is stored in the user token field

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await UserModel.findOneAndUpdate(
    { _id: decoded.id, "refreshTokens.token": hashedToken },
    { $pull: { refreshTokens: { token: hashedToken } } },
    { returnDocument: "after" },
  ).select("+refreshTokens");

  if (!user) return next(new AppError("Token is invalid", 400));

  // 4.) Issue new tokens and delete the old one

  await sendUserToken(res, user, 200);
});

exports.sendPasswordLink = catchAsyncError(async (req, res, next) => {
  // 1.) Check if the user still exists in the database
  const user = await UserModel.findOne({ email: req.body.email });

  if (!user) return next(new AppError("There is no user with this email", 400));

  // 2.) IGenerate a random encrypted token to the user and save it
  const passwordResetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // 3.) Send the token to the user/user email
  res.status(200).json({
    status: "success",
    token: passwordResetToken,
  });
});

exports.resetPassword = catchAsyncError(async (req, res, next) => {
  // 1.) Get the token from the user

  const token = crypto
    .createHash("sha256")
    .update(req.params.resetToken)
    .digest("hex");

  // 2.) Check if the token has expired
  const user = await UserModel.findOne({
    resetPasswordToken: token,
    resetPasswordTokenExpiresIn: { $gt: Date.now() },
  });

  if (!user)
    return next(new AppError("The Token has expired or was never sent", 400));

  // 3.) Update the user changedPassword
  user.password = req.body.password;
  user.confirmPassword = req.body.confirmPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordTokenExpiresIn = undefined;
  user.refreshTokens = [];

  await user.save();

  // 4.) Save the user new password and log the user in

  await sendUserToken(res, user, 200);
});

exports.updateMyPassword = catchAsyncError(async (req, res, next) => {
  const user = await UserModel.findById(req.user.id).select("+password");

  if (!user) return next(new AppError("This user no longer exists", 400));

  const correctPassword = await user.checkPassword(req.body.oldPassword);

  if (!correctPassword)
    return next(
      new AppError("The password is incorrect! Please try again", 400),
    );

  user.password = req.body.newPassword;
  user.confirmPassword = req.body.confirmPassword;
  user.refreshTokens = [];

  await user.save();

  await sendUserToken(res, user, 200);
});

exports.isAgent = catchAsyncError(async (req, res, next) => {
  console.log("isAgent Reached");

  if (!req.user) return next();

  const agent = await AgentModel.findOne({ user: req.user._id });

  if (!agent) return next();

  req.agent = agent;
  res.locals.agent = agent;

  next();
});

exports.protectAgentResource = catchAsyncError(async (req, res, next) => {
  const agent = await AgentModel.findOne({ user: req.user._id });

  if (!agent)
    return next(new AppError("Unauthorized! You are not an agent", 403));

  req.agent = agent;
  res.locals.agent = agent;

  next();
});

exports.verifyEmail = async (req, res, next) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await UserModel.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationTokenExpiresIn: { $gt: Date.now() },
  });

  if (!user) return next(new AppError("Invalid or expired token", 400));

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationTokenExpiresIn = undefined;
  await user.save({ validateBeforeSave: false });

  const url = `${req.protocol}://${req.get("host")}/account/dashboard`;

  await new Email(user, url).sendWelcome();

  await sendProtectToken(res, user);

  return res.redirect(302, "/account/dashboard");
};
