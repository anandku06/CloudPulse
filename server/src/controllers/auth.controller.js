const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

const issue = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET || "test-secret", {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

exports.register = async (req, res, next) => {
  try {
    const user = await User.create(req.body);

    res.status(201).json({
      success: true,
      data: { user: safeUser(user), token: issue(user) },
    });
  } catch (e) {
    next(e);
  }
};

exports.login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select(
      "+password",
    );

    if (!user || !(await user.comparePassword(req.body.password)))
      throw new AppError("Invalid email or password", 401);

    res.json({
      success: true,
      data: { user: safeUser(user), token: issue(user) },
    });
  } catch (e) {
    next(e);
  }
};

exports.me = (req, res) =>
  res.json({ success: true, data: safeUser(req.user) });
