/**
 * Domain entity — plain, framework-agnostic representation of a User.
 * Knows nothing about Mongoose, Express, or any other outer layer.
 */
class User {
  constructor({ id, name, email, password, createdAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password; // hashed password
    this.createdAt = createdAt || new Date();
  }

  /** Returns a plain object safe to send over the wire (no password hash). */
  toSafeObject() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      createdAt: this.createdAt,
    };
  }
}

module.exports = User;
