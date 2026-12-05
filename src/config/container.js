/**
 * Composition root (a.k.a. dependency-injection container).
 *
 * This is the ONLY file that wires concrete infrastructure classes
 * (Mongoose repository, bcrypt hasher, JWT service) to the
 * framework-agnostic use cases and the HTTP controller. Swapping any
 * implementation (e.g. Mongoose -> Postgres, JWT -> sessions) only
 * requires changes here.
 */
const env = require('./env');

// Infrastructure
const PasswordHasher = require('../infrastructure/security/PasswordHasher');
const TokenService = require('../infrastructure/security/TokenService');
const MongooseUserRepository = require('../infrastructure/database/mongoose/repositories/MongooseUserRepository');

// Application (use cases)
const RegisterUserUseCase = require('../application/use-cases/auth/RegisterUserUseCase');
const LoginUserUseCase = require('../application/use-cases/auth/LoginUserUseCase');
const GetProfileUseCase = require('../application/use-cases/auth/GetProfileUseCase');

// Interfaces (HTTP)
const AuthController = require('../interfaces/http/controllers/AuthController');
const authMiddleware = require('../interfaces/http/middlewares/authMiddleware');

function buildContainer() {
  // --- Infrastructure singletons ---
  const userRepository = new MongooseUserRepository();
  const passwordHasher = new PasswordHasher();
  const tokenService = new TokenService(env.jwt);

  // --- Use cases ---
  const registerUserUseCase = new RegisterUserUseCase(userRepository, passwordHasher);
  const loginUserUseCase = new LoginUserUseCase(userRepository, passwordHasher, tokenService);
  const getProfileUseCase = new GetProfileUseCase(userRepository);

  // --- Controllers ---
  const authController = new AuthController({
    registerUserUseCase,
    loginUserUseCase,
    getProfileUseCase,
  });

  // --- Middlewares that need DI ---
  const authMiddlewareInstance = authMiddleware(tokenService);

  return {
    userRepository,
    passwordHasher,
    tokenService,
    authController,
    authMiddlewareInstance,
  };
}

module.exports = buildContainer;
