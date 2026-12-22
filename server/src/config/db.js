import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connects to MongoDB with connection pooling tuned for ~100-200 concurrent users.
 *
 * Why pooling matters for beginners:
 * Opening a brand-new database connection for every HTTP request is slow and
 * quickly overwhelms MongoDB. A connection pool keeps a small set of reusable
 * connections open (5 to 20) so 200 concurrent requests share them smoothly.
 */
export async function connectDB() {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
  });

  mongoose.connection.on('error', (err) => {
    console.error('[DB] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB disconnected');
  });

  await mongoose.connect(env.MONGODB_URI, {
    maxPoolSize: env.MONGO_MAX_POOL_SIZE,
    minPoolSize: env.MONGO_MIN_POOL_SIZE,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });
}

export async function disconnectDB() {
  await mongoose.connection.close();
}

export function getDBStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
