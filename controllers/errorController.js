const AppError = require("../utils/AppError");

const IdCastError = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;

  // return new AppError(message, 400);
  return err;
};

const MongoDuplicateFieldsError = (err) => {
  const message = Object.entries(err.keyValue)
    .map(
      ([key, value]) =>
        `The ${key}: "${value}" already exits. Please use another ${key}`,
    )
    .join("\n");

  return new AppError(message, 400);
};

const MongoValidationError = (err) => {
  const errors = Object.values(err.errors).map((value) => value.message);
  let new_errors = errors.map((el) => el.replace("Path", ""));
  new_errors = new_errors.map((el) => el.replace(".", ""));
  new_errors = new_errors.map((el) => el.replaceAll("`", '"'));

  const message = `Invalid input data: ${new_errors.join("\n")}`;

  return new AppError(message, 400);
};

const InvalidJWTError = () => {
  return new AppError("Invalid token! Please log in again!", 401);
};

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
  console.error("ERROR", err.message);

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
    return res.status(err.statusCode).render("web_page/errorPage", {
      title: "Something went wrong",
      msg: err.message,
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

    if (new_err.name === "CastError") new_err = IdCastError(new_err);
    if (new_err.code === 11000) new_err = MongoDuplicateFieldsError(new_err);
    if (new_err.name === "ValidationError")
      new_err = MongoValidationError(new_err);
    if (new_err.name === "JsonWebTokenError") new_err = InvalidJWTError();

    prodError(new_err, req, res, next);
  }
};
