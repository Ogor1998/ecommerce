const express = require("express");
const router = express.Router();
const {
  login,
  register,
  changePassword,
  deleteAccount,
  checkAuth,
  logout,
} = require("../controllers/Users");
const { isAdmin, validateUser } = require("../middleware/middleware");
const { isLoggedIn } = require("../middleware/auth");
const { catchAsync } = require("../utils/catchAsync");
const { upload } = require("../cloudinary");
const { authLimiter } = require("../middleware/rateLimter");

router.get("/check-auth", isLoggedIn, catchAsync(checkAuth));

router.post("/login", authLimiter, catchAsync(login));
router.post(
  "/register",
  authLimiter,
  upload.single("image"),
  validateUser,
  catchAsync(register),
);
router.post(
  "/change-password",
  isLoggedIn,
  authLimiter,
  catchAsync(changePassword),
);
router.post(
  "/delete-account",
  isLoggedIn,
  authLimiter,
  catchAsync(deleteAccount),
);
router.post("/logout", logout);

// router.get('/admin', isLoggedIn, isAdmin, catchAsync(register))

module.exports = router;
