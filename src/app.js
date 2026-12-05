const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const env = require('./config/env');
const buildContainer = require('./config/container');
const createApiRouter = require('./interfaces/http/routes');
const errorHandler = require('./interfaces/http/middlewares/errorHandler');
const notFoundHandler = require('./interfaces/http/middlewares/notFoundHandler');

function createApp() {
  const app = express();
  const container = buildContainer();

  // --- CORS ---
  const corsOrigin = env.corsOrigin === '*' ? '*' : env.corsOrigin.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
    })
  );

  // --- Security & parsing middleware ---
  app.use(helmet());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  // --- Routes ---
  app.use('/api', createApiRouter(container));

  // --- 404 + central error handler (must be last) ---
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
