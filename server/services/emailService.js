import nodemailer from 'nodemailer';

let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error(
      'Email is not configured. Add SMTP_HOST, SMTP_USER, and SMTP_PASS to your .env file.'
    );
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.verify();
  return transporter;
}

export async function sendResetCodeEmail(to, code, name) {
  const mailer = await getTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  await mailer.sendMail({
    from: `"Brew & Bloom" <${from}>`,
    to,
    subject: 'Your Brew & Bloom Password Reset Code',
    text: `Hi ${name},\n\nYour password reset code is: ${code}\n\nThis code expires in 15 minutes.\n\nIf you did not request this, please ignore this email.\n\n— Brew & Bloom`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #2C1810;">Brew & Bloom</h2>
        <p>Hi ${name},</p>
        <p>You requested to reset your password. Use the code below:</p>
        <p style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #C9A96E; text-align: center; padding: 16px; background: #F5F0E8; border-radius: 8px;">${code}</p>
        <p style="color: #7A6B5D; font-size: 14px;">This code expires in <strong>15 minutes</strong>.</p>
        <p style="color: #A89888; font-size: 12px;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}

export function isEmailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}
