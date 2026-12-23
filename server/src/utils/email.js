import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { resolveNitFromEmail } from './nitDirectory.js';

/**
 * Strictly validates that an email address belongs to one of the 31 official NIT
 * institutional domains in India (exact domain or subdomain match).
 *
 * Rejects spoofing like `fake.nith.ac.in@gmail.com` or `attacker@nith.ac.in.evil.com`.
 */
export function isAllowedInstitutionalEmail(email) {
  return Boolean(resolveNitFromEmail(email));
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

export async function sendVerificationOtpEmail(email, otp, instituteName = 'your NIT') {
  const subject = 'Verify your NIT Commons account';
  const text = [
    `Welcome to NIT Commons (${instituteName})!`,
    '',
    `Your verification code is: ${otp}`,
    '',
    'This code expires in 15 minutes.',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; background: #F8FAFC; color: #0F172A; border-radius: 16px; border: 1px solid #E2E8F0;">
      <h2 style="margin: 0 0 6px; color: #0F172A;">NIT Commons</h2>
      <p style="color: #475569; margin: 0 0 20px; font-size: 14px;">Verify your <strong>${instituteName}</strong> email to join the inter-NIT network and your private campus room.</p>
      <div style="background: linear-gradient(95deg, #2563EB, #0EA5E9, #10B981); border-radius: 12px; padding: 18px; text-align: center; letter-spacing: 8px; font-size: 30px; font-weight: bold; color: #ffffff;">
        ${otp}
      </div>
      <p style="color: #64748B; font-size: 12px; margin-top: 20px;">This code expires in 15 minutes. Never share this code with anyone.</p>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}

export async function sendPasswordResetOtpEmail(email, otp) {
  const subject = 'Reset your NIT Commons password';
  const text = [
    'We received a request to reset your NIT Commons password.',
    '',
    `Your password reset code is: ${otp}`,
    '',
    'This code expires in 15 minutes.',
    'If you did not request a password reset, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; background: #F8FAFC; color: #0F172A; border-radius: 16px; border: 1px solid #E2E8F0;">
      <h2 style="margin: 0 0 6px; color: #0F172A;">Password Reset</h2>
      <p style="color: #475569; margin: 0 0 20px; font-size: 14px;">Use the code below to reset your NIT Commons password:</p>
      <div style="background: linear-gradient(95deg, #2563EB, #0EA5E9, #10B981); border-radius: 12px; padding: 18px; text-align: center; letter-spacing: 8px; font-size: 30px; font-weight: bold; color: #ffffff;">
        ${otp}
      </div>
      <p style="color: #64748B; font-size: 12px; margin-top: 20px;">This code expires in 15 minutes.</p>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}
