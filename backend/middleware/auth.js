const jwt = require("jsonwebtoken");
const User = require("../models/User");

const secret = process.env.JWT_SECRET;

module.exports.isLoggedIn = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({
      message: "Please log in",
    });
  }

  try {
    const payload = jwt.verify(token, secret);
    req.user = payload;
  } catch (err) {
    console.error("JWT verification failed:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    if (user.isSuspended) {
      return res.status(401).json({
        message: "User account suspended",
      });
    }
    req.user = {
      userId: user._id.toString(),
      username: user.username,
      role: user.role,
    };

    console.log("this is req.user", req.user);
    next();
  } catch (err) {
    console.error("Database error in isLoggedIn middleware:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
