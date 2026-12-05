const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

/**
 * Concrete implementation of the password-hashing port using bcryptjs.
 * Use cases depend only on the hash()/compare() shape, not on bcrypt itself.
 */
class PasswordHasher {
  async hash(plainPassword) {
    return bcrypt.hash(plainPassword, SALT_ROUNDS);
  }

  async compare(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = PasswordHasher;
