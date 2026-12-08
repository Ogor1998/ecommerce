const User = require("../models/User");
const bcrypt = require("bcrypt");
const { sendToken } = require("../utils/setAuthToken");
const { isLoggedIn } = require("../middleware/auth");

module.exports.register = async (req, res) => {
  const { firstname, lastname, username, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({
    firstname,
    lastname,
    username,
    email,
    password: hashedPassword,
    role: "customer",
  });

  await user.save();

  sendToken(res, user);
  const { password: _pw, ...safeUser } = user.toObject();

  console.log("this is newly registered user", safeUser);

  res.json({
    message: "User Registered Successfully",
    isLoggedIn: true,
    user: safeUser,
  });
};

module.exports.login = async (req, res) => {
  // let triesCount
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) {
    return res.status(404).json({
      message: "User not found",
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
  sendToken(res, user);

  console.log("this is newly registered user", user);

  res.json({
    message: "Logged in successfully",
    isLoggedIn: true,
    user: {
      _id: user._id,
      username: user.username,
    },
  });
};

module.exports.changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = await User.findOne({ username: req.user.username });
  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }
  console.log("this is the current user", user);
  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) {
    return res.status(401).json({
      message: "Incorrect Password",
    });
  }
  const newUpdatedPassword = await bcrypt.hash(newPassword, 12);

  console.log("this is new password", newUpdatedPassword);

  user.password = newUpdatedPassword;

  await user.save();

  console.log("user password updated");
  sendToken(res, user);

  res.json({
    user,
    message: "You updated your password",
    isLoggedIn: true,
    user: {
      _id: user._id,
      username: user.username,
    },
  });
};

module.exports.deleteAccount = async (req, res) => {
  const { password } = req.body;
  const user = await User.findById(req.user.userId);
  if (!user) {
    return res.status(401).json({
      message: "You dont have permission to do that",
    });
  }
  const isValid = bcrypt.compare(password, user.password);
  if (isValid) {
    await User.findByIdAndDelete(req.user.userId);
  }
  res.json({
    message: "You deleted your account",
    isLoggedIn: false,
  });
};
