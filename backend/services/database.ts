import crypto from 'crypto';
import { connectMongo, getDatabaseHealth } from '../db/mongoose.js';
import { collectionModel } from '../models/index.js';
import { SEED_DEFAULTS } from './seedData.js';

// Primary store: MongoDB via Mongoose (MONGODB_URI). Only until that env var
// is supplied (or if Atlas is unreachable) a seeded in-memory fallback keeps
// the site working; /api/health reports mode:'fallback-memory' in that case.
// No JSON files are read or written anywhere in the backend.
const clone = (v: any) => v === undefined ? v : JSON.parse(JSON.stringify(v));
const strip = (doc: any) => { if (!doc) return doc; const { _id, __v, ...rest } = doc; return rest; };
const withId = (item: any) => { const id = String(item?.id || crypto.randomUUID()); return { ...item, id, _id: id }; };
const SINGLETONS = new Set(['settings','seo','homepage','about','contact']);
let memory: Record<string, any> = clone(SEED_DEFAULTS);
let seeded: Promise<void> | null = null;

async function mongoReady(): Promise<boolean> {
  if (!(await connectMongo())) return false;
  if (!seeded) seeded = seedMongo().catch(e => { seeded = null; throw e; });
  try { await seeded; return true; } catch (e) { console.error('[mongo seed]', e); return false; }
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
    if (await mongoReady()) {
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
    return clone(memory[collection] ?? defaultValue ?? []) as T;
  }
  static async writeData(collection: string, data: any): Promise<void> {
    if (await mongoReady()) {
      const model = collectionModel(collection);
      if (Array.isArray(data)) { await model.deleteMany({}); if (data.length) await model.insertMany(data.map(withId), { ordered: false }); }
      else await model.updateOne({ _id: 'singleton' }, { $set: { ...data, _id: 'singleton' } }, { upsert: true });
      return;
    }
    memory[collection] = clone(data);
  }
  static async findAll<T = any>(collection: string): Promise<T[]> {
    const data = await this.readData<any>(collection, []);
    return (Array.isArray(data) ? data : [data]) as T[];
  }
  static async findById<T = any>(collection: string, id: string): Promise<T | null> {
    if (await mongoReady()) { const doc = await collectionModel(collection).findOne({ $or: [{ _id: String(id) }, { id: String(id) }] }).lean(); return doc ? strip(doc) as T : null; }
    const list = Array.isArray(memory[collection]) ? memory[collection] : [];
    return clone(list.find((x: any) => String(x.id) === String(id)) ?? null);
  }
  static async create<T = any>(collection: string, item: any): Promise<T> {
    const now = new Date().toISOString();
    const record = { ...item, id: String(item?.id || crypto.randomUUID()), createdAt: item?.createdAt || now, updatedAt: item?.updatedAt || now };
    if (await mongoReady()) { const doc = await collectionModel(collection).create(withId(record)); return strip(doc.toObject()) as T; }
    if (!Array.isArray(memory[collection])) memory[collection] = [];
    memory[collection].push(clone(record)); return clone(record) as T;
  }
  static async update<T = any>(collection: string, id: string, updates: any): Promise<T | null> {
    const patch = { ...updates, id: String(id), updatedAt: new Date().toISOString() };
    delete patch._id;
    if (await mongoReady()) {
      const doc = await collectionModel(collection).findOneAndUpdate({ $or: [{ _id: String(id) }, { id: String(id) }] }, { $set: patch }, { new: true }).lean();
      return doc ? strip(doc) as T : null;
    }
    const list = Array.isArray(memory[collection]) ? memory[collection] : [];
    const i = list.findIndex((x: any) => String(x.id) === String(id));
    if (i < 0) return null;
    list[i] = { ...list[i], ...patch }; return clone(list[i]) as T;
  }
  static async remove(collection: string, id: string): Promise<boolean> {
    if (await mongoReady()) { const r = await collectionModel(collection).deleteOne({ $or: [{ _id: String(id) }, { id: String(id) }] }); return r.deletedCount > 0; }
    const list = Array.isArray(memory[collection]) ? memory[collection] : [];
    const next = list.filter((x: any) => String(x.id) !== String(id));
    memory[collection] = next; return next.length !== list.length;
  }
}
