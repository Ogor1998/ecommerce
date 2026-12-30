const User = require("../models/User");
const bcrypt = require("bcrypt");
const { sendToken } = require("../utils/setAuthToken");
const { safeUser } = require("../utils/safeUser");
const { uploadToCloudinary } = require("../cloudinary");

module.exports.register = async (req, res) => {
  const { firstname, lastname, username, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  let image;
  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
    image = result.secure_url;
  }
  const user = new User({
    firstname,
    lastname,
    username,
    email,
    image,
    password: hashedPassword,
    role: "customer",
  });

  await user.save();

  sendToken(res, user);

  res.json({
    message: "User Registered Successfully",
    isLoggedIn: true,
    user: safeUser(user),
  });
};

module.exports.login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      message: "Username and password are required",
      isLoggedIn: false,
    });
  }
  const user = await User.findOne({ username });
  if (!user) {
    return res.status(401).json({
      message: "Invalid credentials",
      isLoggedIn: false,
    });
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      message: "Invalid Credentials",
      isLoggedIn: false,
    });
  }

  if (user.isSuspended) {
    return res.status(403).json({
      message: "This account has been deactivated",
      isLoggedIn: false,
    });
  }
  sendToken(res, user);

  res.json({
    message: "Logged in successfully",
    isLoggedIn: true,
    user: safeUser(user),
  });
};

module.exports.changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res
      .status(400)
      .json({ message: "Both old and new passwords are required" });
  }
  if (oldPassword === newPassword) {
    return res.status(400).json({
      message: "New password must be different from the old password",
    });
  }
  if (newPassword.length < 8) {
    return res
      .status(400)
      .json({ message: "New password must be at least 8 characters long" });
  }

  const user = await User.findOne({ username: req.user.username });
  if (!user) {
    return res.status(401).json({
      message: "User not found",
    });
  }

  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) {
    return res.status(400).json({
      message: "Incorrect Password",
    });
  }

  user.password = await bcrypt.hash(newPassword, 12);

  await user.save();

  // res.clearCookie("token");

  console.log("user password updated");
  sendToken(res, user);

  res.status(200).json({
    // user,
    message: "You updated your password",
    isLoggedIn: true,
    user: safeUser(user),
  });
};

module.exports.deleteAccount = async (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ message: "Password is required" });
  }
  const user = await User.findById(req.user.userId);
  if (!user) {
    return res.status(401).json({
      message: "You dont have permission to do that",
    });
  }
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(400).json({ message: "Incorrect password" });
  }

  // await User.findByIdAndDelete(req.user.userId);
  user.isSuspended = true;
  res.clearCookie("token");
  await user.save();

  res.json({
    message: "You deleted your account",
    isLoggedIn: false,
  });
};

module.exports.checkAuth = async (req, res) => {
  const user = await User.findById(req.user.userId).select("-password");
  res.json({
    isLoggedIn: true,
    user,
  });
};

module.exports.logout = async (req, res) => {
  res.clearCookie("token");
  res.json({
    message: "Logged Out",
  });
};
