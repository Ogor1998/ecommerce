const { rateLimit } = require("express-rate-limit");

module.exports.globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  message: {
    message: "Too many requests from this IP address, try again later",
  },
  standardHeaders: true,
  legacyHeaders: false,
  // skip: () => process.env.NODE_ENV !== "production",
});

// Strict: only for routes where someone can guess passwords
module.exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true, // only failed attempts count
  message: { message: "Too many attempts, try again in 15 minutes" },
  standardHeaders: true,
  legacyHeaders: false,
  // skip: () => process.env.NODE_ENV !== "production",
});
