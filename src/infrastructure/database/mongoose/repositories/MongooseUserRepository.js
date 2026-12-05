const UserRepository = require('../../../../domain/repositories/UserRepository');
const User = require('../../../../domain/entities/User');
const UserModel = require('../models/UserModel');

function toDomainUser(doc) {
  if (!doc) return null;
  return new User({
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    password: doc.password,
    createdAt: doc.createdAt,
  });
}

/**
 * Mongoose-backed implementation of the UserRepository port.
 * This is the only place in the codebase that talks to Mongoose/MongoDB
 * for user data — swapping databases means writing a new class here and
 * rewiring src/config/container.js, with zero changes to domain/application.
 */
class MongooseUserRepository extends UserRepository {
  async findByEmail(email) {
    const doc = await UserModel.findOne({ email: email.toLowerCase() }).select('+password');
    return toDomainUser(doc);
  }

  async findById(id) {
    const doc = await UserModel.findById(id);
    return toDomainUser(doc);
  }

  async create({ name, email, password }) {
    const doc = await UserModel.create({ name, email, password });
    return toDomainUser(doc);
  }
}

module.exports = MongooseUserRepository;
