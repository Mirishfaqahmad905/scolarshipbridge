import mongoose, { Schema } from 'mongoose';

// Flexible schemas (strict:false) preserve the existing API document shapes
// while giving scholarships, admins and banner uploads first-class models.
const base = { strict: false as const, versionKey: false };
const scholarshipSchema = new Schema({
  _id: { type: String }, id: { type: String, index: true, unique: true },
  title: String, slug: { type: String, index: true }, country: { type: String, index: true },
  level: String, category: String, deadline: String, status: { type: String, index: true },
  featured: Boolean, views: Number, createdAt: String, updatedAt: String,
}, { ...base, collection: 'scholarships' });
const adminSchema = new Schema({
  _id: { type: String }, id: { type: String, index: true, unique: true },
  username: { type: String, index: true }, email: { type: String, index: true },
  role: { type: String, default: 'admin' }, passwordHash: String, authSource: String,
  createdAt: String, updatedAt: String,
}, { ...base, collection: 'admins' });
const bannerUploadSchema = new Schema({
  _id: { type: String }, id: { type: String, index: true, unique: true },
  filename: String, mimeType: String, size: Number, dataUrl: String, url: String,
  alt: String, uploadedBy: String, createdAt: String, updatedAt: String,
}, { ...base, collection: 'bannerUploads' });

export const Scholarship = mongoose.models.Scholarship || mongoose.model('Scholarship', scholarshipSchema);
export const AdminUser = mongoose.models.AdminUser || mongoose.model('AdminUser', adminSchema);
export const BannerUpload = mongoose.models.BannerUpload || mongoose.model('BannerUpload', bannerUploadSchema);

const generic = new Map<string, any>();
export function collectionModel(name: string): any {
  if (name === 'scholarships') return Scholarship;
  if (name === 'admins') return AdminUser;
  if (name === 'bannerUploads') return BannerUpload;
  if (!generic.has(name)) {
    const modelName = 'Collection_' + name.replace(/[^A-Za-z0-9]/g, '_');
    generic.set(name, mongoose.models[modelName] || mongoose.model(modelName,
      new Schema({ _id: { type: String }, id: { type: String, index: true } }, { ...base, collection: name })));
  }
  return generic.get(name);
}
