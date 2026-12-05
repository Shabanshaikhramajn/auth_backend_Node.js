const { NotFoundError } = require('../../../domain/errors/AppError');

/**
 * Fetches the authenticated user's own profile (GET /api/auth/me).
 */
class GetProfileUseCase {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async execute(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user.toSafeObject();
  }
}

module.exports = GetProfileUseCase;
