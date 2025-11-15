const logger = require('../../utils/logger');
const { AppError } = require('../../utils/errors');

function errorHandler(err, req, res, next) {
  let error = err;

  // Handle specific error types
  if (!(error instanceof AppError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';
    error = new AppError(message, statusCode);
  }

  // Log error
  logger.error('Error occurred:', {
    message: error.message,
    statusCode: error.statusCode,
    stack: error.stack,
    path: req.path,
    method: req.method,
  });

  // Send error response
  res.status(error.statusCode).json({
    error: {
      message: error.message,
      statusCode: error.statusCode,
    },
  });
}

module.exports = { errorHandler };
