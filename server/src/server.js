import http from 'http';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { Community } from './models/Community.js';
import { initSocketServer } from './sockets/socketServer.js';
import { DEFAULT_COMMUNITIES } from './utils/constants.js';

async function ensureDefaultCommunities() {
  const count = await Community.countDocuments();
  if (count === 0) {
    await Community.insertMany(DEFAULT_COMMUNITIES);
    console.log(`[Seed] Created ${DEFAULT_COMMUNITIES.length} default campus communities.`);
  }
}

async function startServer() {
  await connectDB();
  await ensureDefaultCommunities();

  const app = createApp();
  const httpServer = http.createServer(app);
  initSocketServer(httpServer, app);

  httpServer.listen(env.PORT, () => {
    console.log(`
  ╔════════════════════════════════════════════════════════╗
  ║   NITH Commons API & Socket.IO Server                  ║
  ║   Mode:   ${env.NODE_ENV.padEnd(44)} ║
  ║   URL:    http://localhost:${String(env.PORT).padEnd(28)} ║
  ║   Health: http://localhost:${String(env.PORT).padEnd(10)}/api/health        ║
  ╚════════════════════════════════════════════════════════╝
    `);
  });

  // Graceful shutdown so active requests and DB pool close cleanly on Render redeploys
  const shutdown = async (signal) => {
    console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
    httpServer.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
