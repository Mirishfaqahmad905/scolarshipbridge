import crypto from 'crypto';
import { connectMongo, getDatabaseHealth } from '../db/mongoose.js';
import { collectionModel } from '../models/index.js';
import { SEED_DEFAULTS } from './seedData.js';

// Primary store: MongoDB via Mongoose (MONGODB_URI). Only until that env var
// is supplied (or if Atlas is unreachable) a seeded in-memory fallback keeps
// the site working; /api/health reports mode:'in-memory fallback' in that case.
// No JSON files are read or written anywhere in the backend.
const clone = (v: any) => v === undefined ? v : JSON.parse(JSON.stringify(v));
const strip = (doc: any) => { if (!doc) return doc; const { _id, __v, ...rest } = doc; return rest; };
const withId = (item: any) => { const id = String(item?.id || crypto.randomUUID()); return { ...item, id, _id: id }; };
const SINGLETONS = new Set(['settings','seo','homepage','about','contact']);
let seeded: Promise<void> | null = null;

async function mongoReady(): Promise<boolean> {
  if (!(await connectMongo())) throw new Error('MongoDB unavailable: no fallback is served.');
  if (!seeded) seeded = seedMongo().catch(e => { seeded = null; throw e; });
  try { await seeded; return true; } catch (e) { throw e; }
}
async function seedMongo() {
  for (const [name, value] of Object.entries(SEED_DEFAULTS)) {
    const model = collectionModel(name);
    if (await model.estimatedDocumentCount() > 0) continue;
    if (Array.isArray(value)) { if (value.length) await model.insertMany(value.map(withId), { ordered: false }).catch(() => {}); }
    else if (value && typeof value === 'object' && Object.keys(value).length) await model.updateOne({ _id: 'singleton' }, { $set: { ...value, _id: 'singleton' } }, { upsert: true });
  }
  // Admin record (auth itself remains env-based; never store plaintext passwords)
  const admins = collectionModel('admins');
  if (await admins.estimatedDocumentCount() === 0 && (process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL)) {
    const now = new Date().toISOString();
    await admins.create(withId({ id: 'admin-1', username: process.env.ADMIN_USERNAME || 'admin', email: process.env.ADMIN_EMAIL || '', role: 'admin', passwordHash: process.env.ADMIN_PASSWORD_HASH || null, authSource: 'env', createdAt: now, updatedAt: now }));
  }
}
export async function initializeDatabase() { await mongoReady(); return getDatabaseHealth(); }
export { getDatabaseHealth };

export class Database {
  static async ensureDirectories(): Promise<void> { await mongoReady(); } // legacy no-op name
  static async readData<T = any>(collection: string, defaultValue?: T): Promise<T> {
    await mongoReady(); if (true) {
      const model = collectionModel(collection);
      if (SINGLETONS.has(collection) || (defaultValue && !Array.isArray(defaultValue))) {
        const doc = await model.findById('singleton').lean();
        if (doc) return strip(doc) as T;
        const first = await model.findOne().lean();
        return (first ? strip(first) : clone(defaultValue ?? SEED_DEFAULTS[collection] ?? {})) as T;
      }
      const docs = await model.find({}).lean();
      return docs.map(strip) as T;
    }
    throw new Error('MongoDB unavailable: no in-memory/frontend fallback is served.');
  }
  static async writeData(collection: string, data: any): Promise<void> {
    await mongoReady(); if (true) {
      const model = collectionModel(collection);
      if (Array.isArray(data)) { await model.deleteMany({}); const seen=new Set<string>(); const docs=data.filter(Boolean).map(withId).filter((d:any)=>{const k=String(d._id); if(seen.has(k)) return false; seen.add(k); return true;}); if (docs.length) await model.insertMany(docs, { ordered: false }); }
      else await model.updateOne({ _id: 'singleton' }, { $set: { ...data, _id: 'singleton' } }, { upsert: true });
      return;
    }
    throw new Error('MongoDB unavailable: no in-memory/frontend fallback is served.');
  }
  static async findAll<T = any>(collection: string): Promise<T[]> {
    const data = await this.readData<any>(collection, []);
    return (Array.isArray(data) ? data : [data]) as T[];
  }
  static async findById<T = any>(collection: string, id: string): Promise<T | null> {
    await mongoReady(); if (true) { const doc = await collectionModel(collection).findOne({ $or: [{ _id: String(id) }, { id: String(id) }] }).lean(); if (doc && collection === 'scholarships') { const { ensureStoredBanners } = await import('./banner.js'); await ensureStoredBanners([strip(doc)]); } return doc ? strip(doc) as T : null; }
    throw new Error('MongoDB unavailable: no in-memory/frontend fallback is served.');
  }
  static async create<T = any>(collection: string, item: any): Promise<T> {
    const now = new Date().toISOString();
    const record = { ...item, id: String(item?.id || crypto.randomUUID()), createdAt: item?.createdAt || now, updatedAt: item?.updatedAt || now };
    await mongoReady(); if (true) { const doc = await collectionModel(collection).create(withId(record)); const out:any=strip(doc.toObject()); if (collection === 'scholarships') { const { ensureStoredBanners } = await import('./banner.js'); await ensureStoredBanners([out]); } return out as T; }
    throw new Error('MongoDB unavailable: no in-memory/frontend fallback is served.');
  }
  static async update<T = any>(collection: string, id: string, updates: any): Promise<T | null> {
    const patch = { ...updates, id: String(id), updatedAt: new Date().toISOString() };
    delete patch._id;
    await mongoReady(); if (true) {
      const doc = await collectionModel(collection).findOneAndUpdate({ $or: [{ _id: String(id) }, { id: String(id) }] }, { $set: patch }, { new: true }).lean();
      if (doc && collection === 'scholarships') { const { ensureStoredBanners } = await import('./banner.js'); await ensureStoredBanners([strip(doc)]); } return doc ? strip(doc) as T : null;
    }
    throw new Error('MongoDB unavailable: no in-memory/frontend fallback is served.');
    throw new Error('MongoDB unavailable: no in-memory/frontend fallback is served.');
  }
  static async remove(collection: string, id: string): Promise<boolean> {
    await mongoReady(); if (true) { const r = await collectionModel(collection).deleteOne({ $or: [{ _id: String(id) }, { id: String(id) }] }); if (r.deletedCount > 0 && collection === 'scholarships') await Database.remove('banners', id).catch(() => false); return r.deletedCount > 0; }
    throw new Error('MongoDB unavailable: no in-memory/frontend fallback is served.');
  }
}
