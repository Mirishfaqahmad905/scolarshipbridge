import mongoose from 'mongoose';

// MongoDB is the primary (and only persistent) database. MONGODB_URI is
// supplied via environment (Vercel / local .env) and is never committed.
let connectionPromise: Promise<typeof mongoose> | null = null;
let lastError: string | null = null;

export const isMongoConfigured = () => Boolean(process.env.MONGODB_URI?.trim());

export async function connectMongo(): Promise<boolean> {
  if (!isMongoConfigured()) throw new Error('MONGODB_URI is required: data is stored only in backend MongoDB (no fallback).');
  if (mongoose.connection.readyState === 1) return true;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI!.trim(), {
      dbName: process.env.MONGODB_DB || 'scholarshipbridge',
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
    });
  }
  try { await connectionPromise; lastError = null; return true; }
  catch (e: any) { lastError = e?.message || 'MongoDB connection failed'; connectionPromise = null; console.error('[mongo]', lastError); throw e; }
}

export async function getDatabaseHealth() {
  const configured = isMongoConfigured();
  let connected = false;
  if (configured) { try { connected = await connectMongo(); } catch { connected = false; } }
  if (connected) { try { await mongoose.connection.db?.admin().ping(); } catch { connected = false; } }
  return {
    provider: 'mongodb',
    configured,
    connected,
    mode: 'mongodb', storage: 'backend-mongodb-only',
    state: ['disconnected','connected','connecting','disconnecting'][mongoose.connection.readyState] || 'unknown',
    database: connected ? mongoose.connection.name : null,
    fallback: null,
    error: connected ? null : lastError,
  };
}
export { mongoose };
