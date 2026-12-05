/**
 * Repository interface (port). The domain/application layers depend on this
 * abstraction, never on a concrete database. Infrastructure provides the
 * implementation (see infrastructure/database/mongoose/repositories).
 */
class UserRepository {
  // eslint-disable-next-line no-unused-vars
  async findByEmail(email) {
    throw new Error('UserRepository.findByEmail() not implemented');
  }

  // eslint-disable-next-line no-unused-vars
  async findById(id) {
    throw new Error('UserRepository.findById() not implemented');
  }

  // eslint-disable-next-line no-unused-vars
  async create(userData) {
    throw new Error('UserRepository.create() not implemented');
  }
}

module.exports = UserRepository;
