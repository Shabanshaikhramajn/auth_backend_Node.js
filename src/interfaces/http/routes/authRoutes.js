const { Router } = require('express');
const { registerValidators, loginValidators } = require('../validators/authValidators');
const validateRequest = require('../middlewares/validateRequest');

/**
 * @param {import('../controllers/AuthController')} authController
 * @param {import('../middlewares/authMiddleware')} authMiddlewareInstance - already bound to a TokenService
 */
function createAuthRoutes(authController, authMiddlewareInstance) {
  const router = Router();

  // POST /api/auth/register
  router.post('/register', registerValidators, validateRequest, authController.register);

  // POST /api/auth/login
  router.post('/login', loginValidators, validateRequest, authController.login);

  // GET /api/auth/me  (protected)
  router.get('/me', authMiddlewareInstance, authController.me);

  return router;
}

module.exports = createAuthRoutes;
