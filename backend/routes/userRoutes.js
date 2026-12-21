const express = require("express");
const router = express.Router();
const {
  login,
  register,
  changePassword,
  deleteAccount,
} = require("../controllers/Users");
const { isAdmin, validateUser } = require("../middleware/middleware");
const { isLoggedIn } = require("../middleware/auth");
const { catchAsync } = require("../utils/catchAsync");
const { upload } = require("../cloudinary");

router.post("/login", catchAsync(login));
router.post(
  "/register",
  upload.single("image"),
  validateUser,
  catchAsync(register),
);
router.post("/change-password", isLoggedIn, catchAsync(changePassword));
router.post("/delete-account", isLoggedIn, catchAsync(deleteAccount));
// router.get('/admin', isLoggedIn, isAdmin, catchAsync(register))

module.exports = router;
