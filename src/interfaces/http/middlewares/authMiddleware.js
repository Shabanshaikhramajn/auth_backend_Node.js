const { UnauthorizedError } = require('../../../domain/errors/AppError');

/**
 * Express middleware factory — verifies the `Authorization: Bearer <token>`
 * header using the injected TokenService and attaches the decoded payload
 * to req.user. Kept in the interfaces/http layer since it is HTTP-specific
 * (reads headers); the actual verification logic lives in infrastructure.
 */
function authMiddleware(tokenService) {
  return function (req, _res, next) {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return next(new UnauthorizedError('Missing or malformed Authorization header'));
    }

    try {
      const payload = tokenService.verifyToken(token);
      req.user = { id: payload.sub, email: payload.email };
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = authMiddleware;
