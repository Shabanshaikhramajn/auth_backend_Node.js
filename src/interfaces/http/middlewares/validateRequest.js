const { validationResult } = require('express-validator');
const { ValidationError } = require('../../../domain/errors/AppError');

/**
 * Runs after express-validator's chain(s) and converts any accumulated
 * errors into a single ValidationError handled by the central error handler.
 */
function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    return next(new ValidationError('Validation failed', details));
  }
  return next();
}

module.exports = validateRequest;
