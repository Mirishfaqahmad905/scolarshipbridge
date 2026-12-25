import { Database } from './database.js';
import { SEED_DEFAULTS } from './seedData.js';
// Backups are snapshots stored in MongoDB ('backups' collection), not files.
const COLLECTIONS = Object.keys(SEED_DEFAULTS);
export class BackupService {
  static async createBackup(label = 'manual') {
    const snapshot: Record<string, any> = {};
    for (const c of COLLECTIONS) snapshot[c] = await Database.readData(c, SEED_DEFAULTS[c]);
    const backup = await Database.create('backups', { label, collections: COLLECTIONS, snapshot });
    return { id: backup.id, backupId: backup.id, filename: backup.id, label, createdAt: backup.createdAt, collections: COLLECTIONS, filesIncluded: COLLECTIONS, sizeBytes: JSON.stringify(snapshot).length, filePath: null };
  }
  static async listBackups() {
    const all = await Database.findAll<any>('backups');
    return all.map(({ snapshot, ...meta }: any) => meta).sort((a: any, b: any) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  static async restoreBackup(id: string) {
    const backup: any = await Database.findById('backups', id);
    if (!backup?.snapshot) return null;
    for (const [c, data] of Object.entries(backup.snapshot)) await Database.writeData(c, data);
    return { id, backupId: id, restored: Object.keys(backup.snapshot), filesRestored: Object.keys(backup.snapshot), message: 'Backup restored from MongoDB' };
  }
  static async deleteBackup(id: string) { return Database.remove('backups', id); }
}
