const mongoose = require('mongoose');

async function connectDatabase(mongoUri) {
  mongoose.set('strictQuery', true);

  await mongoose.connect(mongoUri);

  mongoose.connection.on('error', (err) => {
    // eslint-disable-next-line no-console
    console.error('[mongoose] connection error:', err.message);
  });

  return mongoose.connection;
}

module.exports = connectDatabase;
