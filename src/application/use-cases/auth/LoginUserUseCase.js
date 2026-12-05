const { UnauthorizedError } = require('../../../domain/errors/AppError');

/**
 * Orchestrates user login: verifies credentials and issues a JWT.
 */
class LoginUserUseCase {
  /**
   * @param {import('../../../domain/repositories/UserRepository')} userRepository
   * @param {{compare: (plain: string, hash: string) => Promise<boolean>}} passwordHasher
   * @param {{generateToken: (payload: object) => string}} tokenService
   */
  constructor(userRepository, passwordHasher, tokenService) {
    this.userRepository = userRepository;
    this.passwordHasher = passwordHasher;
    this.tokenService = tokenService;
  }

  async execute({ email, password }) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await this.passwordHasher.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = this.tokenService.generateToken({ sub: user.id, email: user.email });

    return {
      token,
      user: user.toSafeObject(),
    };
  }
}

module.exports = LoginUserUseCase;
