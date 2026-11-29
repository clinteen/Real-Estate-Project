const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");
const compression = require("compression");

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

app.locals.optimizeImage = require("./utils/optimizeImage");

mongoose.set("sanitizeFilter", true);

app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://unpkg.com"],
        styleSrc: [
          "'self'",
          "https://unpkg.com",
          "https://fonts.googleapis.com",
        ],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: [
          "'self'",
          "data:",
          "https://unpkg.com",
          "https://res.cloudinary.com",
          "https://tile.openstreetmap.org",
          "https://*.tile.openstreetmap.org",
        ],
        connectSrc: ["'self'", "https://unpkg.com"],

        frameAncestors: ["'none'"],
      },
    },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  }),
);

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    message: {
      status: "Failed",
      message: "Too many requests, Please try again later",
    },
  }),
);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    status: "Failed",
    message: "Too many attempts, Please try again in 15 minutes",
  },
});

app.use(compression());

app.use("/api/v1/auth/login", authLimiter);
app.use("/api/v1/auth/sign-up", authLimiter);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "dist")));

app.set("query parser", "extended");
app.use(express.json({ limit: "10kb" }));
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
