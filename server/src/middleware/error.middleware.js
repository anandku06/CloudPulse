function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || [];

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid resource id";
  }

  if (err.code === 11000) {
    status = 409;
    message = "A record with that value already exists";
  }

  if (err.name === "ZodError") {
    status = 400;
    message = "Validation failed";
    errors = err.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    status = 401;
    message = "Invalid or expired token";
  }
  res.status(status).json({ success: false, message, errors });
}

module.exports = errorHandler;
