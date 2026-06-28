import crypto from 'crypto';
import { getSessions, getUserById, saveSessions } from '../db.js';

const SESSION_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

export function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const sessions = getSessions();

  sessions[token] = {
    userId,
    expiresAt: Date.now() + SESSION_EXPIRY_MS,
  };

  saveSessions(sessions);
  return token;
}

export function deleteSession(token) {
  const sessions = getSessions();
  delete sessions[token];
  saveSessions(sessions);
}

export function getSessionUser(token) {
  if (!token) return null;

  const sessions = getSessions();
  const session = sessions[token];

  if (!session || session.expiresAt < Date.now()) {
    if (session) {
      delete sessions[token];
      saveSessions(sessions);
    }
    return null;
  }

  return getUserById(session.userId);
}

function attachUser(req, res) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const user = getSessionUser(token);

  if (!user) {
    res.status(401).json({ success: false, error: 'Please sign in to continue.' });
    return null;
  }

  req.user = user;
  req.token = token;
  return user;
}

export function requireAuth(req, res, next) {
  if (attachUser(req, res)) next();
}

export function requireCustomer(req, res, next) {
  const user = attachUser(req, res);
  if (!user) return;

  if (user.role !== 'customer') {
    return res.status(403).json({ success: false, error: 'Customer access only.' });
  }

  next();
}

export function requireAdmin(req, res, next) {
  const user = attachUser(req, res);
  if (!user) return;

  if (user.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access only.' });
  }

  next();
}
