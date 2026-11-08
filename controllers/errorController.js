const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const UserModel = require("../models/userModel");
const AppError = require("../utils/AppError");
const { sendProtectToken } = require("../middleware/sendProtectToken");

const devError = (err, req, res, next) => {
  console.error("ERROR", err);

  if (req.originalUrl.startsWith("/api")) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      error: err,
      stack: err.stack,
    });
  }

  return res.status(err.statusCode).render("web_page/errorPage", {
    title: "Something went Wrong",
    msg: err.message,
  });
};

const prodError = (err, req, res, next) => {
  console.error("ERROR", err);

  if (req.originalUrl.startsWith("/api")) {
    if (err.isOperational === true) {
      return res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
      });
    }

    return res.status(500).json({
      status: "Error",
      message: "Something went wrong with the server!",
    });
  }

  if (err.isOperational === true) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  return res.status(err.statusCode).render("web_page/errorPage", {
    title: "Something went wrong",
    message: "Something went wrong with the server! Please try again later.",
  });
};

module.exports = (err, req, res, next) => {
  err.status = err.status || "error";
  err.statusCode = err.statusCode || 500;

  if (process.env.NODE_ENV === "development") {
    devError(err, req, res, next);
  } else if (process.env.NODE_ENV === "production") {
    let new_err = err;

    if (new_err.message === "There is no refreshToken")
      return res.redirect("/login");

    prodError(new_err, req, res, next);
  }
};
