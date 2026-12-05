/**
 * Thin HTTP adapter: translates req/res into use-case calls and back.
 * Contains no business logic — that all lives in application/use-cases.
 */
class AuthController {
  constructor({ registerUserUseCase, loginUserUseCase, getProfileUseCase }) {
    this.registerUserUseCase = registerUserUseCase;
    this.loginUserUseCase = loginUserUseCase;
    this.getProfileUseCase = getProfileUseCase;

    // bind so these can be passed directly as Express route handlers
    this.register = this.register.bind(this);
    this.login = this.login.bind(this);
    this.me = this.me.bind(this);
  }

  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;
      const user = await this.registerUserUseCase.execute({ name, email, password });
      return res.status(201).json({ success: true, data: user });
    } catch (err) {
      return next(err);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const { token, user } = await this.loginUserUseCase.execute({ email, password });
      return res.status(200).json({ success: true, data: { token, user } });
    } catch (err) {
      return next(err);
    }
  }

  async me(req, res, next) {
    try {
      const user = await this.getProfileUseCase.execute(req.user.id);
      return res.status(200).json({ success: true, data: user });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = AuthController;
