import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getDBStatus } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { sanitizeInput } from './middleware/sanitize.js';
import apiRouter from './routes/index.js';
import { getActiveSocketCount } from './sockets/socketServer.js';

export function createApp() {
  const app = express();

  // Required behind Render / reverse proxies so rate limiters and secure cookies work properly
  app.set('trust proxy', 1);

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Strict CORS whitelist
  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server / curl / mobile apps without an Origin header
        if (!origin) return callback(null, true);
        if (env.allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin not allowed by CORS: ${origin}`));
      },
      credentials: true,
    })
  );

  // Parse request bodies with safe size caps
  app.use(express.json({ limit: '256kb' }));
  app.use(express.urlencoded({ extended: true, limit: '256kb' }));
  app.use(cookieParser());
  app.use(sanitizeInput);

  // Health endpoint for Render, uptime monitors, and quick checks
  app.get('/api/health', (_req, res) => {
    const dbStatus = getDBStatus();
    const io = app.get('io');
    res.status(dbStatus === 'connected' ? 200 : 503).json({
      success: dbStatus === 'connected',
      service: 'nith-commons-api',
      environment: env.NODE_ENV,
      db: dbStatus,
      activeSockets: getActiveSocketCount(io),
      uptimeSec: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  // Global rate limiter & REST API routes
  app.use('/api', apiLimiter);
  app.use('/api/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
