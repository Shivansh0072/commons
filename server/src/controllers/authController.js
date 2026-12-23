import argon2 from 'argon2';
import { env } from '../config/env.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';
import {
  generateOtp,
  hashToken,
  sendPasswordResetOtpEmail,
  sendVerificationOtpEmail,
} from '../utils/email.js';
import { resolveNitFromEmail } from '../utils/nitDirectory.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/jwt.js';
import { serializePrivateUser } from '../utils/privacy.js';

const OTP_EXPIRY_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export const register = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const institute = resolveNitFromEmail(normalizedEmail);
  if (!institute) {
    throw new AppError(
      'Registration is restricted to verified official student email addresses from the 31 NITs in India.',
      400,
      'INVALID_DOMAIN'
    );
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing && existing.isEmailVerified) {
    throw new AppError('An account with this institutional email already exists.', 409, 'EMAIL_EXISTS');
  }

  // Argon2id is the modern industry standard for password hashing (resistant to GPU cracking).
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456, // 19 MiB (OWASP recommended baseline; stays fast for 100-200 users)
    timeCost: 2,
    parallelism: 1,
  });

  const otp = generateOtp(6);
  const otpHash = hashToken(otp);
  const otpExpires = new Date(Date.now() + OTP_EXPIRY_MS);

  let user;
  if (existing && !existing.isEmailVerified) {
    existing.passwordHash = passwordHash;
    existing.instituteCode = institute.code;
    existing.instituteName = institute.name;
    existing.verificationOtpHash = otpHash;
    existing.verificationOtpExpires = otpExpires;
    user = await existing.save();
  } else {
    user = await User.create({
      email: normalizedEmail,
      passwordHash,
      instituteCode: institute.code,
      instituteName: institute.name,
      isEmailVerified: false,
      verificationOtpHash: otpHash,
      verificationOtpExpires: otpExpires,
    });
  }

  const emailResult = await sendVerificationOtpEmail(normalizedEmail, otp, institute.name);

  res.status(201).json({
    success: true,
    message:
      emailResult.mode === 'console'
        ? 'Account created! Check your server console for the 6-digit dev verification code.'
        : `Verification code sent to your ${institute.name} email.`,
    email: user.email,
    instituteCode: institute.code,
    instituteName: institute.name,
    ...(env.isDev && emailResult.mode === 'console' ? { devOtpPreview: otp } : {}),
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+verificationOtpHash +verificationOtpExpires'
  );

  if (!user) {
    throw new AppError('No account found for this email.', 404, 'USER_NOT_FOUND');
  }
  if (user.isEmailVerified) {
    throw new AppError('Email is already verified. Please log in.', 400, 'ALREADY_VERIFIED');
  }
  if (!user.verificationOtpHash || !user.verificationOtpExpires || user.verificationOtpExpires < new Date()) {
    throw new AppError('Verification code expired. Please request a new code.', 400, 'OTP_EXPIRED');
  }

  if (hashToken(otp) !== user.verificationOtpHash) {
    throw new AppError('Invalid verification code.', 400, 'INVALID_OTP');
  }

  user.isEmailVerified = true;
  user.verificationOtpHash = null;
  user.verificationOtpExpires = null;
  await user.save();

  const token = signToken({ sub: String(user._id), role: user.role });
  setAuthCookie(res, token, true);

  res.json({
    success: true,
    message: 'Email verified successfully! Let’s set up your pseudonymous profile.',
    user: serializePrivateUser(user),
    token,
  });
});

export const resendVerificationOtp = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user || user.isEmailVerified) {
    // Avoid user enumeration with a generic success message
    return res.json({
      success: true,
      message: 'If an unverified account exists for this email, a new code has been sent.',
    });
  }

  const otp = generateOtp(6);
  user.verificationOtpHash = hashToken(otp);
  user.verificationOtpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
  await user.save();

  const emailResult = await sendVerificationOtpEmail(normalizedEmail, otp);

  res.json({
    success: true,
    message:
      emailResult.mode === 'console'
        ? 'New dev verification code logged to server console.'
        : 'A new verification code has been sent to your email.',
    ...(env.isDev && emailResult.mode === 'console' ? { devOtpPreview: otp } : {}),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, password, rememberMe } = req.body;
  const normalized = identifier.trim().toLowerCase();

  const query = normalized.includes('@')
    ? { email: normalized }
    : { usernameLower: normalized };

  const user = await User.findOne(query).select(
    '+passwordHash +failedLoginAttempts +lockUntil'
  );

  if (!user) {
    throw new AppError('Invalid credentials. Please check your details.', 401, 'INVALID_CREDENTIALS');
  }

  if (user.lockUntil && user.lockUntil > new Date()) {
    const minsLeft = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
    throw new AppError(
      `Account temporarily locked after repeated failed attempts. Try again in ${minsLeft} min.`,
      429,
      'ACCOUNT_LOCKED'
    );
  }

  const passwordValid = await argon2.verify(user.passwordHash, password);
  if (!passwordValid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      user.failedLoginAttempts = 0;
    }
    await user.save();
    throw new AppError('Invalid credentials. Please check your details.', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isEmailVerified) {
    throw new AppError(
      'Please verify your NIT institutional email address before logging in.',
      403,
      'EMAIL_NOT_VERIFIED',
      { email: user.email }
    );
  }

  if (user.accountStatus === 'suspended') {
    if (user.suspendedUntil && user.suspendedUntil <= new Date()) {
      user.accountStatus = 'active';
      user.suspendedUntil = null;
      user.suspensionReason = '';
    } else {
      throw new AppError(
        `Your account is suspended.${user.suspensionReason ? ` Reason: ${user.suspensionReason}` : ''}`,
        403,
        'ACCOUNT_SUSPENDED'
      );
    }
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastSeenAt = new Date();
  await user.save();

  const token = signToken(
    { sub: String(user._id), role: user.role },
    rememberMe ? '30d' : '24h'
  );
  setAuthCookie(res, token, rememberMe);

  res.json({
    success: true,
    user: serializePrivateUser(user),
    token,
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  let devOtpPreview;
  if (user && user.isEmailVerified) {
    const otp = generateOtp(6);
    user.resetOtpHash = hashToken(otp);
    user.resetOtpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    await user.save();

    const emailResult = await sendPasswordResetOtpEmail(normalizedEmail, otp);
    if (env.isDev && emailResult.mode === 'console') {
      devOtpPreview = otp;
    }
  }

  res.json({
    success: true,
    message: 'If a verified account matches that email, a reset code has been sent.',
    ...(devOtpPreview ? { devOtpPreview } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+resetOtpHash +resetOtpExpires'
  );

  if (!user || !user.resetOtpHash || !user.resetOtpExpires || user.resetOtpExpires < new Date()) {
    throw new AppError('Reset code is invalid or expired.', 400, 'INVALID_OTP');
  }

  if (hashToken(otp) !== user.resetOtpHash) {
    throw new AppError('Invalid reset code.', 400, 'INVALID_OTP');
  }

  user.passwordHash = await argon2.hash(newPassword, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
  user.resetOtpHash = null;
  user.resetOtpExpires = null;
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  await user.save();

  res.json({
    success: true,
    message: 'Password reset successfully! You can now log in with your new password.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: serializePrivateUser(req.user),
  });
});
