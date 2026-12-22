import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

// Validate environment variables at startup so misconfigurations fail loudly and immediately.
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/nith-commons'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters long')
    .default('dev-only-secret-change-this-in-production-123456'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  ALLOWED_EMAIL_DOMAIN: z.string().min(3).default('nith.ac.in'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default('NITH Commons <no-reply@nithcommons.example>'),
  MONGO_MAX_POOL_SIZE: z.coerce.number().int().min(5).max(100).default(20),
  MONGO_MIN_POOL_SIZE: z.coerce.number().int().min(0).max(50).default(5),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

if (
  raw.NODE_ENV === 'production' &&
  raw.JWT_SECRET.startsWith('dev-only-secret')
) {
  console.error('FATAL: You must set a strong JWT_SECRET in production.');
  process.exit(1);
}

export const env = {
  ...raw,
  isProd: raw.NODE_ENV === 'production',
  isDev: raw.NODE_ENV === 'development',
  allowedOrigins: raw.CLIENT_ORIGIN.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
};
