import { Router } from 'express';
import {
  findUserByContact,
  getResetTokens,
  getUsers,
  mergeUsers,
  normalizePhone,
  sanitizeUser,
  saveResetTokens,
  saveUsers,
} from '../db.js';
import { createSession, deleteSession, getSessionUser, requireAuth } from '../middleware/auth.js';
import { isEmailConfigured, sendResetCodeEmail } from '../services/emailService.js';

const router = Router();
const RESET_EXPIRY_MS = 15 * 60 * 1000;

function generateResetCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

router.post('/migrate', (req, res) => {
  const { users } = req.body;
  if (!Array.isArray(users)) {
    return res.status(400).json({ success: false, error: 'Invalid users data.' });
  }
  const merged = mergeUsers(users);
  res.json({ success: true, count: merged.length });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const users = getUsers();
  const found = users.find(
    (u) => u.email.toLowerCase() === email?.toLowerCase()?.trim() && u.password === password
  );

  if (!found) {
    return res.status(401).json({ success: false, error: 'Invalid email or password.' });
  }

  const token = createSession(found.id);

  res.json({
    success: true,
    token,
    user: sanitizeUser(found),
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
});

router.post('/logout', requireAuth, (req, res) => {
  deleteSession(req.token);
  res.json({ success: true });
});

router.post('/register', (req, res) => {
  const { name, email, password, phone } = req.body;
  const users = getUsers();
  const trimmedEmail = email?.toLowerCase()?.trim();
  const trimmedPhone = phone?.trim();

  if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
    return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
  }

  if (users.some((u) => u.phone && normalizePhone(u.phone) === normalizePhone(trimmedPhone))) {
    return res.status(409).json({ success: false, error: 'An account with this mobile number already exists.' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
  }

  if (normalizePhone(trimmedPhone).length < 10) {
    return res.status(400).json({ success: false, error: 'Please enter a valid mobile number.' });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: trimmedEmail,
    phone: trimmedPhone,
    password,
    role: 'customer',
  };

  saveUsers([...users, newUser]);
  res.json({ success: true, email: newUser.email });
});

router.post('/forgot-password', async (req, res) => {
  const email = (req.body.email || req.body.contact || '').trim().toLowerCase();

  if (!email) {
    return res.status(400).json({ success: false, error: 'Email address is required.' });
  }

  if (!isEmailConfigured()) {
    return res.status(503).json({
      success: false,
      error: 'Email service is not set up yet. Ask the admin to configure SMTP in the .env file.',
    });
  }

  const users = getUsers();
  const found = findUserByContact(users, email, 'email');

  if (!found) {
    return res.status(404).json({
      success: false,
      error: 'No account found with this email address.',
    });
  }

  const code = generateResetCode();
  const now = Date.now();
  const tokens = getResetTokens().filter((t) => t.expiresAt > now && t.userId !== found.id);

  tokens.push({
    userId: found.id,
    code,
    method: 'email',
    contact: found.email,
    expiresAt: now + RESET_EXPIRY_MS,
  });

  saveResetTokens(tokens);

  try {
    await sendResetCodeEmail(found.email, code, found.name);
    return res.json({
      success: true,
      method: 'email',
      contact: found.email,
      message: `Reset code sent to ${found.email}. Please check your inbox and spam folder.`,
    });
  } catch (err) {
    console.error('Delivery failed:', err.message);
    return res.status(500).json({
      success: false,
      error: `Failed to send reset code: ${err.message}`,
    });
  }
});

router.post('/reset-password', (req, res) => {
  const email = (req.body.email || req.body.contact || '').trim().toLowerCase();
  const { code, newPassword } = req.body;
  const method = 'email';

  if (!email) {
    return res.status(400).json({ success: false, error: 'Email address is required.' });
  }

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
  }

  const users = getUsers();
  const found = findUserByContact(users, email, method);

  if (!found) {
    return res.status(404).json({ success: false, error: 'Account not found.' });
  }

  const now = Date.now();
  const tokens = getResetTokens();
  const token = tokens.find(
    (t) =>
      t.userId === found.id &&
      t.code === String(code).trim() &&
      t.method === method &&
      t.expiresAt > now
  );

  if (!token) {
    return res.status(400).json({
      success: false,
      error: 'Invalid or expired reset code. Please request a new one.',
    });
  }

  const updatedUsers = users.map((u) =>
    u.id === found.id ? { ...u, password: newPassword } : u
  );
  saveUsers(updatedUsers);
  saveResetTokens(tokens.filter((t) => t.userId !== found.id));

  res.json({ success: true });
});

export default router;
