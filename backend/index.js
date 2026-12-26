if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const port = process.env.PORT;
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const userRoutes = require("./routes/userRoutes");
const profileRoutes = require("./routes/profileRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const addressRoutes = require("./routes/addressRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

const AppError = require("./utils/AppError");
const { isLoggedIn } = require("./middleware/auth");
const { catchAsync } = require("./utils/catchAsync");
const User = require("./models/User");
const { paystackWebhook } = require("./webhooks/PayStack");
const { globalLimiter } = require("./middleware/rateLimter");
const helmet = require("helmet");

const { startOrderExpiry } = require("./utils/expiredOrders");

mongoose
  .connect(process.env.DB_URL)
  .then(() => {
    console.log(`Mongo connection active `);
    startOrderExpiry();
  })
  .catch((err) => {
    console.log(`Mongo failed because`, err);
  });

// In app.js — BEFORE app.use(express.json(...))

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(cookieParser());

app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use(helmet());

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

app.post("/webhooks/paystack", catchAsync(paystackWebhook));
const cleanPayload = (obj) => {
  if (!obj || typeof obj !== "object") return;
  for (const key of Object.keys(obj)) {
    if (key.startsWith("$")) {
      delete obj[key];
    } else {
      cleanPayload(obj[key]);
    }
  }
};

app.use(globalLimiter);

app.use((req, res, next) => {
  cleanPayload(req.body);
  cleanPayload(req.params);
  cleanPayload(req.query);
  next();
});

app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/", userRoutes);
app.use("/profile", profileRoutes);
app.use("/addresses", addressRoutes);
app.use("/orders", orderRoutes);
app.use("/admin", adminRoutes);

app.get(
  "/check-auth",
  isLoggedIn,
  catchAsync(async (req, res) => {
    const user = await User.findById(req.user.userId).select("-password");
    console.log(user);
    res.json({
      isLoggedIn: true,
      user,
    });
  }),
);

app.post("/logout", async (req, res) => {
  res.clearCookie("token");
  res.json({
    message: "Logged Out",
  });
});

app.all(/(.*)/, (req, res, next) => {
  next(new AppError("Page not found", 404));
});

app.use((err, req, res, next) => {
  console.error("CRASHING ROUTE:", req.method, req.originalUrl, err.message);
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  if (err.message === "Only JPG, PNG or WEBP images are allowed") {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({
      message: `Invalid ID: ${err.value} is not a valid ID`,
    });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(", ") });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ message: `${field} already exists` });
  }

  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.message });
  }

  const { statusCode = 500, message = "something went wrong" } = err;
  res.status(statusCode).json({ statusCode, message });
});

app.listen(port, () => {
  console.log(`Server running on ${port}`);
});
