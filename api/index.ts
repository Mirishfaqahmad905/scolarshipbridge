import express, { Request, Response } from 'express';
import { getDatabaseHealth } from '../backend/services/database.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { initializeDatabase } from '../backend/services/initData.js';
import { publicRouter } from '../backend/routes/publicRoutes.js';
import { adminAuthRouter } from '../backend/routes/adminAuthRoutes.js';
import { adminCrudRouter } from '../backend/routes/adminCrudRoutes.js';
import { sitemapRobotsRouter } from '../backend/routes/sitemapRobots.js';
import { errorHandler } from '../backend/middleware/errorHandler.js';

const app = express();

// Initialize backend MongoDB only (no in-memory/JSON/frontend fallback).
initializeDatabase().catch((err) => {
  console.warn('[Vercel Serverless] JSON DB initialization notice:', err);
});

app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser(process.env.COOKIE_SECRET || 'scholarbridge_super_secret_cookie_key_2026'));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

app.use(sitemapRobotsRouter);

// Health endpoints
app.get(['/api/health', '/health'], async (_req: Request, res: Response) => {
  res.json({
    status: 'ok', database: await getDatabaseHealth(),
    platform: 'Vercel Serverless / Cloud Run',
    timestamp: new Date().toISOString()
  });
});

// Admin Auth Routes (support both /api/admin/auth and /admin/auth)
app.use('/api/admin/auth', adminAuthRouter);
app.use('/admin/auth', adminAuthRouter);

// Admin CRUD Routes (support both /api/admin and /admin)
app.use('/api/admin', adminCrudRouter);
app.use('/admin', adminCrudRouter);

// Public Routes (support both /api and /)
app.use('/api', publicRouter);
app.use('/', publicRouter);

// Central Error Handler
app.use(errorHandler);

export default async function handler(req: any, res: any) { try { await initializeDatabase(); } catch (e:any) { res.status(503).json({ success:false, error:'Backend MongoDB unavailable; no fallback data is served.', detail:e?.message||String(e) }); return; } return (app as any)(req, res); }
