import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { timingSafeEqual } from 'crypto';
import { authenticateAdmin, AuthRequest, getJwtSecret } from '../middleware/auth.js';
import { logAdminAction } from '../middleware/auditLog.js';

export const adminAuthRouter = Router();

// Single admin account. The password is never stored in this repo:
// set ADMIN_PASSWORD_HASH (bcrypt, preferred) or ADMIN_PASSWORD
// (server-only env var, e.g. in Vercel) to reset/change it.
const ADMIN_USERNAME = 'admin';
const ADMIN_USER = {
  id: 'admin',
  username: ADMIN_USERNAME,
  email: '',
  name: 'Administrator',
  role: 'superadmin',
};

async function verifyAdminPassword(password: string): Promise<boolean | null> {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) return bcrypt.compare(password, hash);
  const expected = process.env.ADMIN_PASSWORD || process.env.ADMIN_INITIAL_PASSWORD;
  if (!expected) return null;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

adminAuthRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      res.status(400).json({ success: false, message: 'Username and password are required' });
      return;
    }
    const cleanUsername = String(username).trim().toLowerCase();
    const passwordOk = await verifyAdminPassword(String(password));
    if (passwordOk === null) {
      res.status(503).json({ success: false, message: 'Admin login is not configured. Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH in the server environment.' });
      return;
    }
    if (cleanUsername !== ADMIN_USERNAME || !passwordOk) {
      res.status(401).json({ success: false, message: 'Invalid username or password' });
      return;
    }
    const secret = getJwtSecret();
    if (!secret) {
      res.status(503).json({ success: false, message: 'Admin login is not configured. Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH in the server environment.' });
      return;
    }
    const token = jwt.sign({ id: ADMIN_USER.id, username: ADMIN_USER.username, email: ADMIN_USER.email, role: ADMIN_USER.role }, secret, { expiresIn: '7d' });
    try { logAdminAction(ADMIN_USER.id, ADMIN_USER.username, 'login', 'admin', ADMIN_USER.id, 'Admin logged in', req.ip); } catch {}
    res.json({ success: true, message: 'Login successful', token, user: ADMIN_USER });
  } catch (err: any) {
    console.error('Admin login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

adminAuthRouter.get('/me', authenticateAdmin, (req: AuthRequest, res: Response) => {
  res.json({ success: true, user: ADMIN_USER });
});
