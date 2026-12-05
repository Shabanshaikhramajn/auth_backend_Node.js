const { Router } = require('express');
const createAuthRoutes = require('./authRoutes');

/**
 * Mounts every feature's routes under /api/*.
 * @param {{ authController: import('../controllers/AuthController'), authMiddlewareInstance: Function }} deps
 */
function createApiRouter(deps) {
  const router = Router();

  router.get('/health', (_req, res) => res.json({ success: true, message: 'OK' }));
  router.use('/auth', createAuthRoutes(deps.authController, deps.authMiddlewareInstance));

  return router;
}

module.exports = createApiRouter;
