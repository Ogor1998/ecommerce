const User = require("../models/User");
const { productSchema, userSchema } = require("../schemas");
const AppError = require("../utils/AppError");

module.exports.isAdmin = async (req, res, next) => {
  if (!req.user?.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const user = await User.findById(req.user.userId);
  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }
  if (user.isSuspended) {
    return res.status(401).json({
      message: "User is currently suspended",
    });
  }
  if (user.role !== "admin") {
    return res.status(403).json({
      message: "You do not have permission to do that",
    });
  }
  next();
};

module.exports.validateProduct = async (req, res, next) => {
  const { error } = productSchema.validate(req.body);
  if (error) {
    const msg = error.details.map((el) => el.message).join(",");
    throw new AppError(msg, 400);
  } else {
    next();
  }
};

module.exports.validateUser = (req, res, next) => {
  const { error } = userSchema.validate(req.body);
  if (error) {
    const msg = error.details.map((el) => el.message).join(",");
    throw new AppError(msg, 400);
  } else {
    next();
  }
};
