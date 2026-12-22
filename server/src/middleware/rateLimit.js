import rateLimit from 'express-rate-limit';

/**
 * Rate limiters tuned for 100-200 concurrent real campus users.
 *
 * Why tune carefully?
 * Campus networks often share a single public NAT IP across dozens of students!
 * So global API limits are generous per IP, while sensitive endpoints (login,
 * OTP verification, posting) have tighter abuse protection.
 */

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 600, // Allows shared campus Wi-Fi NAT with dozens of active students
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests right now. Please pause for a moment and try again.',
    code: 'RATE_LIMITED',
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
    code: 'AUTH_RATE_LIMITED',
  },
});

export const contentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'You are posting a bit too fast. Please wait a moment.',
    code: 'CONTENT_RATE_LIMITED',
  },
});
