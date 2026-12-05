const env = require('./src/config/env');
const connectDatabase = require('./src/infrastructure/database/mongoose/connection');
const createApp = require('./src/app');

async function start() {
  try {
    await connectDatabase(env.mongoUri);
    // eslint-disable-next-line no-console
    console.log('[mongoose] connected to', env.mongoUri);

    const app = createApp();

    app.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`[server] listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[server] failed to start:', err.message);
    process.exit(1);
  }
}

start();
