import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connects to MongoDB with connection pooling tuned for ~100-200 concurrent users.
 *
 * Why pooling matters for beginners:
 * Opening a brand-new database connection for every HTTP request is slow and
 * quickly overwhelms MongoDB. A connection pool keeps a small set of reusable
 * connections open (5 to 20) so 200 concurrent requests share them smoothly.
 *
 * Also includes a safe DNS SRV fallback for networks/routers (e.g., campus Wi-Fi
 * or Windows Node 22 defaults) that block `_mongodb._tcp` SRV lookups.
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

  const options = {
    maxPoolSize: env.MONGO_MAX_POOL_SIZE,
    minPoolSize: env.MONGO_MIN_POOL_SIZE,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  try {
    await mongoose.connect(env.MONGODB_URI, options);
  } catch (err) {
    const isSrvDnsError =
      env.MONGODB_URI.startsWith('mongodb+srv://') &&
      (err?.syscall === 'querySrv' || err?.code === 'ECONNREFUSED' || String(err?.message).includes('querySrv'));

    if (!isSrvDnsError) throw err;

    console.warn('[DB] Local DNS blocked SRV lookup. Retrying with public DNS (1.1.1.1, 8.8.8.8)...');
    dns.setServers(['1.1.1.1', '8.8.8.8']);
    await mongoose.connect(env.MONGODB_URI, options);
  }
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
