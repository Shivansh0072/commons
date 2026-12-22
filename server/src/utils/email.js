import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

/**
 * Strictly validates that an email address belongs to the approved institutional domain.
 *
 * Why NOT use `email.includes('nith.ac.in')`?
 * Because attackers could bypass it with `fake.nith.ac.in@gmail.com` or
 * `attacker@nith.ac.in.evil.com`! Splitting on `@` and requiring exact domain
 * equality prevents that entire class of spoofing.
 */
export function isAllowedInstitutionalEmail(email, allowedDomain = env.ALLOWED_EMAIL_DOMAIN) {
  if (typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  const parts = normalized.split('@');
  if (parts.length !== 2) return false;

  const [localPart, domainPart] = parts;
  if (!localPart || !domainPart) return false;

  // Reject whitespace or unusual characters in local part
  if (!/^[a-z0-9._%+-]+$/i.test(localPart)) return false;

  return domainPart === allowedDomain.trim().toLowerCase();
}

export function generateOtp(digits = 6) {
  const max = 10 ** digits;
  const min = 10 ** (digits - 1);
  return String(crypto.randomInt(min, max));
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

let cachedTransporter = null;

function getTransporter() {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

export async function sendEmail({ to, subject, text, html }) {
  const transporter = getTransporter();

  if (!transporter) {
    // Dev-friendly fallback so learners can test email verification immediately without SMTP setup
    console.log('\n================ [DEV EMAIL PREVIEW] ================');
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Text:\n${text}`);
    console.log('=====================================================\n');
    return { delivered: false, mode: 'console' };
  }

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    html,
  });

  return { delivered: true, mode: 'smtp' };
}

export async function sendVerificationOtpEmail(email, otp) {
  const subject = 'Verify your NITH Commons account';
  const text = [
    'Welcome to NITH Commons!',
    '',
    `Your verification code is: ${otp}`,
    '',
    'This code expires in 15 minutes.',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
      <h2 style="margin: 0 0 8px; color: #818cf8;">NITH Commons</h2>
      <p style="color: #cbd5e1; margin: 0 0 20px;">Verify your institutional email to finish setting up your pseudonymous campus profile.</p>
      <div style="background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 16px; text-align: center; letter-spacing: 8px; font-size: 28px; font-weight: bold; color: #ffffff;">
        ${otp}
      </div>
      <p style="color: #94a3b8; font-size: 13px; margin-top: 20px;">This code expires in 15 minutes. Never share this code with anyone.</p>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}

export async function sendPasswordResetOtpEmail(email, otp) {
  const subject = 'Reset your NITH Commons password';
  const text = [
    'We received a request to reset your NITH Commons password.',
    '',
    `Your password reset code is: ${otp}`,
    '',
    'This code expires in 15 minutes.',
    'If you did not request a password reset, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
      <h2 style="margin: 0 0 8px; color: #818cf8;">Password Reset</h2>
      <p style="color: #cbd5e1; margin: 0 0 20px;">Use the code below to reset your NITH Commons password:</p>
      <div style="background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 16px; text-align: center; letter-spacing: 8px; font-size: 28px; font-weight: bold; color: #ffffff;">
        ${otp}
      </div>
      <p style="color: #94a3b8; font-size: 13px; margin-top: 20px;">This code expires in 15 minutes.</p>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}
