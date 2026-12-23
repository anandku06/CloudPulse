const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");

module.exports = async (req, res, next) => {
  try {
    const token =
      req.headers.authorization?.startsWith("Bearer ") &&
      req.headers.authorization.slice(7);
    if (!token) throw new AppError("Authentication required", 401);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) throw new AppError("User no longer exists", 401);

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};
