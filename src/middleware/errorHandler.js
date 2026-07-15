const logger = require("../utils/logger");
module.exports = (err, req, res, next) => {
  logger.error(err.stack || err.message);
  const status = err.statusCode || 500;
  res.status(status).json({
    status: "error",
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};
