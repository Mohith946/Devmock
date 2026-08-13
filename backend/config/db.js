const mongoose = require('mongoose');

/**
 * Opens the single shared MongoDB connection used by the whole process.
 * Mongoose buffers queries until this resolves, so callers never need to wait on it.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not set. Copy .env.example to .env and fill in your Atlas connection string.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[db] connected to ${conn.connection.host}/${conn.connection.name}`);

  mongoose.connection.on('error', (err) => {
    console.error('[db] connection error:', err.message);
  });

  return conn;
}

module.exports = connectDB;
