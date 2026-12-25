import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { createHash } from 'crypto';
import { AdminRole } from '../types.js';

export interface AuthRequest extends Request {
  user?: { id: string; username: string; email: string; role: AdminRole; permissions: string[] };
}

// No hardcoded secret: use JWT_SECRET when set, otherwise derive the
// signing key from the server-only admin password env var, so setting
// ADMIN_PASSWORD / ADMIN_PASSWORD_HASH in Vercel is enough to secure
// both login and tokens. Changing the password invalidates old tokens.
export function getJwtSecret(): string | null {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const seed = process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD || process.env.ADMIN_INITIAL_PASSWORD;
  if (!seed) return null;
  return createHash('sha256').update('scolarshipbridge-admin:' + seed).digest('hex');
}

export function authenticateAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  let token: string | undefined;
  if (authHeader && authHeader.startsWith('Bearer ')) token = authHeader.split(' ')[1];
  else if ((req as any).cookies && (req as any).cookies.token) token = (req as any).cookies.token;
  if (!token) { res.status(401).json({ success: false, message: 'Authentication token required. Please sign in to the administrator portal.' }); return; }
  const secret = getJwtSecret();
  if (!secret) { res.status(503).json({ success: false, message: 'Admin login is not configured on the server.' }); return; }
  try {
    const decoded = jwt.verify(token, secret) as { username: string; email?: string };
    if (decoded.username !== 'admin') { res.status(401).json({ success: false, message: 'Invalid or expired token. Please sign in again.' }); return; }
    req.user = { id: 'admin', username: 'admin', email: decoded.email || '', role: 'superadmin', permissions: ['all'] };
    next();
  } catch { res.status(401).json({ success: false, message: 'Invalid or expired token. Please sign in again.' }); }
}

export function requireRole(...allowedRoles: AdminRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) { res.status(401).json({ success: false, message: 'Authentication required' }); return; }
    if (req.user.role === 'superadmin' || allowedRoles.includes(req.user.role)) { next(); return; }
    res.status(403).json({ success: false, message: 'Access denied. Requires one of roles: ' + allowedRoles.join(', ') });
  };
}

export function requireSuperAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.user) { res.status(401).json({ success: false, message: 'Authentication required' }); return; }
  if (req.user.role !== 'superadmin') { res.status(403).json({ success: false, message: 'Access denied. Superadmin access required.' }); return; }
  next();
}

export function requirePermission(permission: string) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) { res.status(401).json({ success: false, message: 'Authentication required' }); return; }
    if (req.user.role === 'superadmin' || req.user.permissions.includes('all') || req.user.permissions.includes(permission)) { next(); return; }
    res.status(403).json({ success: false, message: 'Access denied. Missing required permission: ' + permission });
  };
}
