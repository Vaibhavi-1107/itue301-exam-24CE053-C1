function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Mongoose ValidationError -> 400 with messages
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join(", "),
      errors: messages,
    });
  }

  // MongoDB Duplicate Key Error (11000) -> 409
  if (err.code === 11000) {
    const field = err.keyValue ? Object.keys(err.keyValue).join(", ") : "field";
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}.`,
    });
  }

  // Invalid ObjectId CastError -> 400
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || "ID"} format.`,
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
  });
}

module.exports = { notFoundHandler, errorHandler };
