const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('../../domain/errors/AppError');

/**
 * Concrete JWT implementation of the token-service port.
 */
class TokenService {
  constructor({ secret, expiresIn }) {
    this.secret = secret;
    this.expiresIn = expiresIn;
  }

  generateToken(payload) {
    return jwt.sign(payload, this.secret, { expiresIn: this.expiresIn });
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, this.secret);
    } catch (err) {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}

module.exports = TokenService;
