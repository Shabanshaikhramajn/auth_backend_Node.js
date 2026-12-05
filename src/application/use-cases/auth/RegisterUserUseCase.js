const User = require('../../../domain/entities/User');
const { ConflictError } = require('../../../domain/errors/AppError');

/**
 * Orchestrates user registration. Depends only on abstractions
 * (repository + password hasher interfaces) injected by the composition
 * root (src/config/container.js) — never on Mongoose/bcrypt directly.
 */
class RegisterUserUseCase {
  /**
   * @param {import('../../../domain/repositories/UserRepository')} userRepository
   * @param {{hash: (plain: string) => Promise<string>}} passwordHasher
   */
  constructor(userRepository, passwordHasher) {
    this.userRepository = userRepository;
    this.passwordHasher = passwordHasher;
  }

  async execute({ name, email, password }) {
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const hashedPassword = await this.passwordHasher.hash(password);

    const created = await this.userRepository.create({
      name,
      email,
      password: hashedPassword,
    });

    const user = new User(created);
    return user.toSafeObject();
  }
}

module.exports = RegisterUserUseCase;
