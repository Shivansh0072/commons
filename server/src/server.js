import http from 'http';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { Community } from './models/Community.js';
import { User } from './models/User.js';
import { initSocketServer } from './sockets/socketServer.js';
import { DEFAULT_COMMUNITIES } from './utils/constants.js';
import { buildCampusCommunities, resolveNitFromEmail } from './utils/nitDirectory.js';

async function ensureDefaultCommunitiesAndBackfill() {
  // 1. Upsert all common inter-NIT pools
  for (const data of DEFAULT_COMMUNITIES) {
    const { scope, allowedInstituteCode, ...insertFields } = data;
    await Community.findOneAndUpdate(
      { slug: data.slug },
      {
        $setOnInsert: insertFields,
        $set: { scope: scope || 'common', allowedInstituteCode: allowedInstituteCode ?? null },
      },
      { upsert: true }
    );
  }

  // 2. Upsert all 31 exclusive NIT campus rooms
  const campusRooms = buildCampusCommunities();
  for (const room of campusRooms) {
    await Community.findOneAndUpdate(
      { slug: room.slug },
      { $setOnInsert: room },
      { upsert: true }
    );
  }

  // 3. Backfill verified instituteCode & instituteName for any legacy users
  const missingInst = await User.find({
    $or: [{ instituteCode: { $exists: false } }, { instituteCode: null }, { instituteCode: '' }],
  }).select('_id email');
  for (const u of missingInst) {
    const inst = resolveNitFromEmail(u.email);
    if (inst) {
      await User.findByIdAndUpdate(u._id, {
        $set: { instituteCode: inst.code, instituteName: inst.name },
      });
    }
  }
  console.log(`[Seed] Synced ${DEFAULT_COMMUNITIES.length} common pools + ${campusRooms.length} exclusive NIT campus rooms.`);
}

async function startServer() {
  await connectDB();
  await ensureDefaultCommunitiesAndBackfill();

  const app = createApp();
  const httpServer = http.createServer(app);
  initSocketServer(httpServer, app);

  httpServer.listen(env.PORT, () => {
    console.log(`
  ╔════════════════════════════════════════════════════════╗
  ║   NIT Commons API & Socket.IO Server (31 NITs)         ║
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
