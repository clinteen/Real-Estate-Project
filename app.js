const express = require("express");
const cookieParser = require("cookie-parser");

const propertyRouter = require("./routes/propertiesRoute");
const userRouter = require("./routes/userRoutes");
const authRouter = require("./routes/authRoutes");
const inquiryRouter = require("./routes/inquiryRoute");
const agentRouter = require("./routes/agentRoute");

const app = express();

app.set("query parser", "extended");
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/properties", propertyRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/inquiry", inquiryRouter);
app.use("/api/v1/agents", agentRouter);

app.use((error, req, res, next) => {
  error.statusCode = error.statusCode || 500;
  error.status = error.status || "Error";

  res.status(error.statusCode).json({
    status: error.status,
    message: error.message,
    stack: error.stack,
    error,
  });
});

module.exports = app;
