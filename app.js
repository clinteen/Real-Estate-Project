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
const errorController = require("./controllers/errorController");

const app = express();

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

app.locals.formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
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

app.all("/{*splat}", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(errorController);

module.exports = app;
