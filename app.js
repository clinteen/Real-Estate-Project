const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");

const propertyRouter = require("./routes/propertiesRoute");
const userRouter = require("./routes/userRoutes");
const authRouter = require("./routes/authRoutes");
const inquiryRouter = require("./routes/inquiryRoute");
const agentRouter = require("./routes/agentRoute");
const viewRouter = require("./routes/viewRoutes");
const AppError = require("./utils/AppError");

const app = express();

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "dist")));

app.set("query parser", "extended");
app.use(express.json());
app.use(cookieParser());

app.use(morgan("dev"));

app.use("/", viewRouter);
app.use("/api/v1/properties", propertyRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/inquiry", inquiryRouter);
app.use("/api/v1/agents", agentRouter);

app.use((error, req, res, next) => {
  console.log(error);
  error.statusCode = error.statusCode || 500;
  error.status = error.status || "Error";

  // if (error.name === "TokenExpiredError") {
  //   error = new AppError("Token has expired", 401);
  // }

  res.status(error.statusCode).json({
    status: error.status,
    message: error.message,
    stack: error.stack,
    error,
  });
});

module.exports = app;
