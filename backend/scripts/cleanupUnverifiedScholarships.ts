// Delete fake / expired / copyright-risk scholarships from MongoDB.
// Usage (dry-run by default):
//   npx tsx backend/scripts/cleanupUnverifiedScholarships.ts
//   npx tsx backend/scripts/cleanupUnverifiedScholarships.ts --apply
// Keeps only verified-real listings (see services/verifiedFilter.ts)
// and rewrites kept listings with an original summary, real editor
// attribution, and no hotlinked third-party images.
import 'dotenv/config';
import mongoose from 'mongoose';
import { Scholarship } from '../models/Scholarship.js';
import { isVerifiedReal, sanitizeScholarship } from '../services/verifiedFilter.js';

const apply = process.argv.includes('--apply');
const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
if (!uri) { console.error('Set MONGODB_URI before running.'); process.exit(1); }

await mongoose.connect(uri);
const all = await Scholarship.find({}).lean();
const remove = all.filter((s: any) => !isVerifiedReal(s));
const keep = all.filter((s: any) => isVerifiedReal(s));
console.log(`Total ${all.length} | keep verified-real ${keep.length} | remove ${remove.length}`);
for (const s of remove) console.log('REMOVE', s.id || s._id, s.title, s.deadline, s.officialUrl || s.sourceUrl || '');
if (apply) {
  const ids = remove.map((s: any) => s._id);
  if (ids.length) await Scholarship.deleteMany({ _id: { $in: ids } });
  for (const s of keep) {
    const clean = sanitizeScholarship(s);
    await Scholarship.updateOne({ _id: s._id }, { $set: { description: clean.description, shortDescription: clean.shortDescription, author: clean.author, image: clean.image ?? s.image } });
  }
  console.log(`Deleted ${ids.length} unverified/expired scholarships; sanitized ${keep.length} kept listings.`);
} else {
  console.log('Dry-run only. Re-run with --apply to delete from MongoDB.');
}
await mongoose.disconnect();
