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

/**
 * Shared Google / Netflix-inspired responsive HTML email shell.
 * Uses table-based layout and inline styles so it renders flawlessly across
 * Gmail, Outlook, Apple Mail, and mobile dark/light modes.
 */
function buildEmailLayout({
  preheader,
  badgeLabel,
  badgeColor = '#0284C7',
  badgeBg = '#E0F2FE',
  title,
  introHtml,
  otp,
  expiryText = '15 minutes',
  securityNote,
  accentGradient = 'linear-gradient(90deg, #2563EB 0%, #0EA5E9 52%, #10B981 100%)',
  footerReason,
}) {
  const digits = String(otp).split('');
  const otpCells = digits
    .map(
      (d) => `
        <td style="padding: 0 5px;">
          <div style="width: 44px; height: 54px; line-height: 54px; text-align: center; font-family: 'SF Mono', Menlo, Consolas, 'Courier New', monospace; font-size: 28px; font-weight: 800; color: #0F172A; background-color: #F1F5F9; border: 1.5px solid #CBD5E1; border-radius: 12px;">
            ${d}
          </div>
        </td>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F1F5F9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0F172A;">
  <!-- Invisible inbox preview text -->
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">
    ${preheader}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F1F5F9; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 520px; background-color: #FFFFFF; border-radius: 20px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);">
          <!-- Top Brand Gradient Accent Ribbon -->
          <tr>
            <td style="height: 6px; background: ${accentGradient}; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Brand Header -->
          <tr>
            <td style="padding: 32px 36px 8px 36px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <span style="display: inline-block; font-size: 20px; font-weight: 800; letter-spacing: -0.03em; color: #0F172A;">
                      NIT <span style="color: #0EA5E9;">Commons</span>
                    </span>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display: inline-block; padding: 5px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 0.02em; color: ${badgeColor}; background-color: ${badgeBg}; text-transform: uppercase;">
                      ${badgeLabel}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 16px 36px 8px 36px;">
              <h1 style="margin: 0 0 12px 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; color: #0F172A; line-height: 1.25;">
                ${title}
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #475569;">
                ${introHtml}
              </p>

              <!-- Crisp Individual Digit OTP Boxes -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin: 0 auto 14px auto;">
                <tr>
                  ${otpCells}
                </tr>
              </table>

              <p style="margin: 0 0 26px 0; text-align: center; font-size: 13px; color: #64748B;">
                Expires in <strong style="color: #0F172A;">${expiryText}</strong> &middot; One-time use only
              </p>

              <!-- Security Advisory Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-left: 3px solid #0EA5E9; border-radius: 10px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 14px 16px; font-size: 13px; line-height: 1.5; color: #475569;">
                    <strong style="color: #0F172A;">Security tip:</strong> ${securityNote}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding: 0 36px;">
              <div style="height: 1px; background-color: #E2E8F0; font-size: 0; line-height: 0;">&nbsp;</div>
            </td>
          </tr>

          <!-- Automated No-Reply Footer -->
          <tr>
            <td style="padding: 20px 36px 28px 36px; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #64748B;">
                Please do not reply to this email.
              </p>
              <p style="margin: 0 0 10px 0; font-size: 12px; line-height: 1.5; color: #94A3B8;">
                This is an automated security message from an unmonitored mailbox. Replies are not read or delivered. ${footerReason}
              </p>
              <p style="margin: 0; font-size: 11px; color: #94A3B8;">
                NIT Commons &middot; Verified Campus Connect Network for All 31 NITs
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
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
    replyTo: 'no-reply@nitcommons.invalid',
    subject,
    text,
    html,
    headers: {
      'Auto-Submitted': 'auto-generated',
      'X-Auto-Response-Suppress': 'All',
      Precedence: 'bulk',
    },
  });

  return { delivered: true, mode: 'smtp' };
}

export async function sendVerificationOtpEmail(email, otp, instituteName = 'your NIT') {
  const subject = `${otp} is your NIT Commons verification code`;
  const text = [
    `Welcome to NIT Commons (${instituteName})!`,
    '',
    `Your verification code is: ${otp}`,
    '',
    'This code expires in 15 minutes and can only be used once.',
    'Never share this code with anyone.',
    '',
    '---',
    'This is an automated no-reply message. Replies are not monitored.',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const html = buildEmailLayout({
    preheader: `Your NIT Commons verification code is ${otp}. Valid for 15 minutes.`,
    badgeLabel: 'Email Verification',
    badgeColor: '#0284C7',
    badgeBg: '#E0F2FE',
    title: 'Verify your campus email',
    introHtml: `Welcome to <strong>NIT Commons</strong>! Enter the 6-digit code below to confirm your verified <strong>${instituteName}</strong> student account and unlock your private campus room plus inter-NIT pools.`,
    otp,
    expiryText: '15 minutes',
    securityNote:
      'Never share this code with anyone. NIT Commons will never ask for your verification code or password via message or call.',
    accentGradient: 'linear-gradient(90deg, #2563EB 0%, #0EA5E9 52%, #10B981 100%)',
    footerReason: 'If you didn’t create an account, you can safely ignore this email.',
  });

  return sendEmail({ to: email, subject, text, html });
}

export async function sendPasswordResetOtpEmail(email, otp) {
  const subject = `${otp} is your NIT Commons password reset code`;
  const text = [
    'We received a request to reset your NIT Commons password.',
    '',
    `Your password reset code is: ${otp}`,
    '',
    'This code expires in 15 minutes and can only be used once.',
    'If you did not request this, your account is still safe — ignore this email.',
    '',
    '---',
    'This is an automated no-reply message. Replies are not monitored.',
  ].join('\n');

  const html = buildEmailLayout({
    preheader: `Use code ${otp} to reset your NIT Commons password. Expires in 15 minutes.`,
    badgeLabel: 'Security Alert',
    badgeColor: '#D97706',
    badgeBg: '#FEF3C7',
    title: 'Reset your password',
    introHtml:
      'We received a request to reset the password for your <strong>NIT Commons</strong> account. Use the 6-digit security code below to choose a new password.',
    otp,
    expiryText: '15 minutes',
    securityNote:
      'If you did not request a password reset, you can safely ignore this email — your current password will remain unchanged.',
    accentGradient: 'linear-gradient(90deg, #2563EB 0%, #D97706 52%, #E11D48 100%)',
    footerReason: 'You received this because a password reset was requested for this address.',
  });

  return sendEmail({ to: email, subject, text, html });
}
