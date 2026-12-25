// Seed/migrate into MongoDB: MONGODB_URI=... npm run db:seed
// Idempotent: seeds empty collections, merges the 2027 scholarship set.
import 'dotenv/config';
import { initializeDatabase } from '../services/initData.js';
import { Database, getDatabaseHealth } from '../services/database.js';
import { mongoose } from '../db/mongoose.js';
async function main() {
  if (!process.env.MONGODB_URI) { console.error('MONGODB_URI is required to seed MongoDB'); process.exit(1); }
  await initializeDatabase(true);
  const health = await getDatabaseHealth();
  const scholarships = await Database.findAll('scholarships');
  console.log(JSON.stringify({ ...health, scholarships: scholarships.length }, null, 2));
  await mongoose.disconnect();
  if (!health.connected) process.exit(1);
}
main().catch(async e => { console.error(e); await mongoose.disconnect().catch(() => {}); process.exit(1); });
