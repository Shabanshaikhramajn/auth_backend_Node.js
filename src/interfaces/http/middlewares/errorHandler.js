const { AppError } = require('../../../domain/errors/AppError');

/**
 * Central error-handling middleware. Any error passed to next(err) anywhere
 * in the app ends up here. Known AppError subclasses carry their own HTTP
 * status; anything else is treated as an unexpected 500.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // Mongoose duplicate-key error (e.g. racing unique email inserts)
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A resource with these details already exists',
    });
  }

  // eslint-disable-next-line no-console
  console.error('[unhandled error]', err);

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
}

module.exports = errorHandler;
