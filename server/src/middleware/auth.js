import { User } from '../models/User.js';
import { getCookieName, verifyToken } from '../utils/jwt.js';
import { AppError } from './errorHandler.js';

export function extractTokenFromRequest(req) {
  const cookieToken = req.cookies?.[getCookieName()];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      throw new AppError('Authentication required. Please log in.', 401, 'UNAUTHORIZED');
    }

    const payload = verifyToken(token);
    if (!payload?.sub) {
      throw new AppError('Session expired or invalid. Please log in again.', 401, 'INVALID_TOKEN');
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      throw new AppError('Account no longer exists.', 401, 'UNAUTHORIZED');
    }

    // Check active suspension
    if (user.accountStatus === 'suspended') {
      if (user.suspendedUntil && user.suspendedUntil <= new Date()) {
        // Auto-lift expired suspension
        user.accountStatus = 'active';
        user.suspendedUntil = null;
        user.suspensionReason = '';
        await user.save();
      } else {
        throw new AppError(
          `Your account is suspended.${user.suspensionReason ? ` Reason: ${user.suspensionReason}` : ''}`,
          403,
          'ACCOUNT_SUSPENDED'
        );
      }
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireVerifiedEmail(req, _res, next) {
  if (!req.user?.isEmailVerified) {
    return next(
      new AppError(
        'Please verify your institutional email address before continuing.',
        403,
        'EMAIL_NOT_VERIFIED'
      )
    );
  }
  next();
}

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403, 'FORBIDDEN')
      );
    }
    next();
  };
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) return next();
    const payload = verifyToken(token);
    if (!payload?.sub) return next();
    const user = await User.findById(payload.sub);
    if (user && user.accountStatus !== 'suspended') {
      req.user = user;
    }
    next();
  } catch {
    next();
  }
}
