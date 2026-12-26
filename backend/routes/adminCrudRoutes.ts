import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { Database } from '../services/database.js';
import { BackupService } from '../services/backupService.js';
import { authenticateAdmin, AuthRequest, requireRole, requirePermission } from '../middleware/auth.js';
import { logAdminAction } from '../middleware/auditLog.js';
import { 
  ScholarshipRecord, 
  PostRecord, 
  UniversityRecord, 
  CountryRecord, 
  CategoryRecord, 
  AboutPageData, 
  ContactSettingsData, 
  ContactMessageRecord, 
  SocialMediaRecord, 
  MediaRecord, 
  SettingsData, 
  NavigationRecord, 
  SeoSettingsData, 
  AdvertisementRecord, 
  PageRecord, 
  AdminUser, 
  SubscriberRecord, 
  AuditLogRecord 
} from '../types.js';

export const adminCrudRouter = Router();

// Protect all admin management endpoints
adminCrudRouter.use(authenticateAdmin);

// ==========================================
// DASHBOARD ANALYTICS (REAL JSON DATA)
// ==========================================
adminCrudRouter.get('/dashboard', async (req: AuthRequest, res: Response) => {
  try {
    const [
      rawScholarships,
      rawPosts,
      rawUniversities,
      rawCountries,
      rawCategories,
      rawMedia,
      rawMessages,
      rawSubscribers,
      rawAds,
      rawAuditLogs
    ] = await Promise.all([
      Database.findAll<ScholarshipRecord>('scholarships'),
      Database.findAll<PostRecord>('posts'),
      Database.findAll<UniversityRecord>('universities'),
      Database.findAll<CountryRecord>('countries'),
      Database.findAll<CategoryRecord>('categories'),
      Database.findAll<MediaRecord>('media'),
      Database.findAll<ContactMessageRecord>('contactMessages'),
      Database.findAll<SubscriberRecord>('subscribers'),
      Database.findAll<AdvertisementRecord>('advertisements'),
      Database.findAll<AuditLogRecord>('auditLogs')
    ]);

    const scholarships = Array.isArray(rawScholarships) ? rawScholarships.filter(Boolean) : [];
    const posts = Array.isArray(rawPosts) ? rawPosts.filter(Boolean) : [];
    const universities = Array.isArray(rawUniversities) ? rawUniversities.filter(Boolean) : [];
    const countries = Array.isArray(rawCountries) ? rawCountries.filter(Boolean) : [];
    const categories = Array.isArray(rawCategories) ? rawCategories.filter(Boolean) : [];
    const media = Array.isArray(rawMedia) ? rawMedia.filter(Boolean) : [];
    const messages = Array.isArray(rawMessages) ? rawMessages.filter(Boolean) : [];
    const subscribers = Array.isArray(rawSubscribers) ? rawSubscribers.filter(Boolean) : [];
    const ads = Array.isArray(rawAds) ? rawAds.filter(Boolean) : [];
    const auditLogs = Array.isArray(rawAuditLogs) ? rawAuditLogs.filter(Boolean) : [];

    const publishedScholarships = scholarships.filter((s) => s && s.status === 'published').length;
    const draftScholarships = scholarships.filter((s) => s && s.status === 'draft').length;
    const scheduledScholarships = scholarships.filter((s) => s && s.status === 'scheduled').length;
    const expiredScholarships = scholarships.filter((s) => s && s.status === 'expired').length;

    const publishedPosts = posts.filter((p) => p && p.status === 'published').length;
    const draftPosts = posts.filter((p) => p && p.status === 'draft').length;

    const activeAdvertisements = ads.filter((a) => a && a.status === 'active').length;
    const unreadMessages = messages.filter((m) => m && m.status === 'new').length;

    res.json({
      success: true,
      data: {
        stats: {
          totalScholarships: scholarships.length,
          publishedScholarships,
          draftScholarships,
          scheduledScholarships,
          expiredScholarships,

          totalPosts: posts.length,
          publishedPosts,
          draftPosts,

          totalUniversities: universities.length, totalThumbnails: (await Database.findAll('banners').catch(()=>[])).length, fullyFunded: scholarships.filter((x:any)=>x.isFullyFunded||x.fundingType==='Fully Funded').length, openOpportunities: scholarships.filter((x:any)=>!x.deadline||new Date(x.deadline).getTime()>=Date.now()).length, categoryBreakdown: scholarships.reduce((a:any,x:any)=>{a[x.category||'scholarships']=(a[x.category||'scholarships']||0)+1;return a;},{}), fullyFundedCount: scholarships.filter((x:any)=>x.isFullyFunded||x.fundingType==='Fully Funded').length, openCount: scholarships.filter((x:any)=>!x.deadline||new Date(x.deadline).getTime()>=Date.now()).length, thumbnailCount: (await Database.findAll('banners').catch(()=>[])).length, byCategory: scholarships.reduce((a:any,x:any)=>{a[x.category||'scholarships']=(a[x.category||'scholarships']||0)+1;return a;},{}),
          totalCountries: countries.length,
          totalCategories: categories.length,

          totalMedia: media.length,
          totalMessages: messages.length,
          unreadMessages,
          totalSubscribers: subscribers.length,

          activeAdvertisements
        },
        counts: { scholarships: scholarships.length, featuredScholarships: scholarships.filter((s: any) => s && s.featured).length, posts: posts.length, universities: universities.length, countries: countries.length, categories: categories.length, pages: (await Database.findAll<PageRecord>('pages')).length, media: media.length, advertisements: ads.length, activeAds: activeAdvertisements, subscribers: subscribers.length, contactMessages: messages.length, unreadContactMessages: unreadMessages }, scholarshipStatusBreakdown: { published: publishedScholarships, draft: draftScholarships, scheduled: scheduledScholarships, expired: expiredScholarships }, recentScholarships: scholarships.slice(0, 5),
        recentPosts: posts.slice(0, 5),
        recentMessages: messages.slice(0, 5),
        recentActivity: auditLogs.slice(0, 10)
      }
    });
  } catch (err: any) {
    console.error('[Admin API Error] /dashboard:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// SCHOLARSHIPS CRUD
// ==========================================
adminCrudRouter.get('/scholarships', async (req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<ScholarshipRecord>('scholarships');
    const search = ((req.query.search || req.query.q || '') as string).toLowerCase().trim();
    const status = (req.query.status || 'all') as string;
    const country = (req.query.country || 'all') as string;
    const degree = (req.query.degree || 'all') as string;
    const category = (req.query.category || 'all') as string;
    const funding = (req.query.funding || 'all') as string;
    const sortBy = (req.query.sortBy || 'newest') as string;

    const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
    const limit = Math.max(1, Math.min(100, parseInt((req.query.limit as string) || '50', 10)));

    let filtered = list.filter((item) => {
      if (!item) return false;
      if (status !== 'all' && item.status !== status) return false;
      if (country !== 'all' && (item.country || '').toLowerCase() !== country.toLowerCase()) return false;
      if (degree !== 'all' && !item.degreeLevels?.some((d) => d.toLowerCase() === degree.toLowerCase())) return false;
      if (category !== 'all' && (item.category || '').toLowerCase() !== category.toLowerCase()) return false;
      if (funding !== 'all' && (item.fundingType || '').toLowerCase().replace(/\s+/g, '-') !== funding.toLowerCase()) return false;

      if (search) {
        const titleMatch = (item.title || '').toLowerCase().includes(search);
        const countryMatch = (item.country || '').toLowerCase().includes(search);
        const orgMatch = (item.organization || '').toLowerCase().includes(search);
        const uniMatch = (item.university || '').toLowerCase().includes(search);
        if (!titleMatch && !countryMatch && !orgMatch && !uniMatch) return false;
      }
      return true;
    });

    // Sorting
    if (sortBy === 'deadline') {
      filtered.sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
    } else if (sortBy === 'title') {
      filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else {
      filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    res.json({
      success: true,
      data: paginated,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.get('/scholarships/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const item = await Database.findById<ScholarshipRecord>('scholarships', id);
    if (!item) {
      res.status(404).json({ success: false, message: 'Scholarship not found' });
      return;
    }
    res.json({ success: true, data: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/scholarships', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    if (!body.title) {
      res.status(400).json({ success: false, message: 'Scholarship title is required' });
      return;
    }

    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const now = new Date().toISOString();

    const record: ScholarshipRecord = {
      ...body,
      id: body.id || `sch-${Date.now()}`,
      slug,
      status: body.status || 'published',
      publishedAt: body.status === 'published' ? (body.publishedAt || now) : null,
      createdAt: now,
      updatedAt: now,
      views: 0,
      bookmarksCount: 0
    };

    const created = await Database.create('scholarships', record);

    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'create',
      resource: 'scholarship',
      resourceId: created.id,
      details: { title: created.title },
      req
    });

    res.status(201).json({ success: true, message: 'Scholarship created successfully', data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/scholarships/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await Database.findById<ScholarshipRecord>('scholarships', id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Scholarship not found' });
      return;
    }

    const updated = await Database.update<ScholarshipRecord>('scholarships', id, req.body);

    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'update',
      resource: 'scholarship',
      resourceId: id,
      details: { title: updated?.title },
      req
    });

    res.json({ success: true, message: 'Scholarship updated successfully', data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/scholarships/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await Database.findById<ScholarshipRecord>('scholarships', id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Scholarship not found' });
      return;
    }

    const removed = await Database.remove('scholarships', id);
    if (!removed) {
      res.status(500).json({ success: false, message: 'Failed to remove scholarship record' });
      return;
    }

    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'delete',
      resource: 'scholarship',
      resourceId: id,
      details: { title: existing.title },
      req
    });

    res.json({ success: true, message: `Scholarship "${existing.title}" permanently removed from database.` });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/scholarships/:id/publish', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<ScholarshipRecord>('scholarships', id, {
      status: 'published',
      publishedAt: new Date().toISOString()
    });
    res.json({ success: true, message: 'Scholarship published', data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/scholarships/:id/unpublish', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<ScholarshipRecord>('scholarships', id, {
      status: 'draft'
    });
    res.json({ success: true, message: 'Scholarship moved to draft', data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/scholarships/:id/archive', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<ScholarshipRecord>('scholarships', id, {
      status: 'archived'
    });
    res.json({ success: true, message: 'Scholarship archived', data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/scholarships/:id/duplicate', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await Database.findById<ScholarshipRecord>('scholarships', id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Scholarship not found' });
      return;
    }

    const duplicateRecord: ScholarshipRecord = {
      ...existing,
      id: `sch-${Date.now()}`,
      title: `${existing.title} (Copy)`,
      slug: `${existing.slug}-copy-${Date.now()}`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0,
      bookmarksCount: 0
    };

    const created = await Database.create('scholarships', duplicateRecord);
    res.status(201).json({ success: true, message: 'Scholarship duplicated as draft', data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// UNIVERSITIES CRUD
// ==========================================
adminCrudRouter.get('/universities', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<UniversityRecord>('universities');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/universities', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    const slug = body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const record: UniversityRecord = {
      ...body,
      id: body.id || `uni-${Date.now()}`,
      slug,
      status: body.status || 'published',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = await Database.create('universities', record);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'create',
      resource: 'university',
      resourceId: created.id,
      req
    });
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/universities/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<UniversityRecord>('universities', id, req.body);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'update',
      resource: 'university',
      resourceId: id,
      req
    });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/universities/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('universities', id);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'delete',
      resource: 'university',
      resourceId: id,
      req
    });
    res.json({ success: true, message: 'University removed successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// COUNTRIES CRUD
// ==========================================
adminCrudRouter.get('/countries', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<CountryRecord>('countries');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/countries', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    const slug = body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const record: CountryRecord = {
      ...body,
      id: body.id || `country-${Date.now()}`,
      slug,
      status: body.status || 'published',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = await Database.create('countries', record);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'create',
      resource: 'country',
      resourceId: created.id,
      req
    });
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/countries/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<CountryRecord>('countries', id, req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/countries/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('countries', id);
    res.json({ success: true, message: 'Country removed successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// CATEGORIES CRUD
// ==========================================
adminCrudRouter.get('/categories', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<CategoryRecord>('categories');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/categories', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    const slug = body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const record: CategoryRecord = {
      ...body,
      id: body.id || `cat-${Date.now()}`,
      slug,
      status: body.status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = await Database.create('categories', record);
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/categories/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<CategoryRecord>('categories', id, req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/categories/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('categories', id);
    res.json({ success: true, message: 'Category removed successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// BLOG POSTS CRUD
// ==========================================
adminCrudRouter.get('/posts', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<PostRecord>('posts');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/posts', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const record: PostRecord = {
      ...body,
      id: body.id || `post-${Date.now()}`,
      slug,
      status: body.status || 'published',
      publishedAt: body.status === 'published' ? new Date().toISOString() : null,
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = await Database.create('posts', record);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'create',
      resource: 'post',
      resourceId: created.id,
      req
    });
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/posts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<PostRecord>('posts', id, req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/posts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('posts', id);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'delete',
      resource: 'post',
      resourceId: id,
      req
    });
    res.json({ success: true, message: 'Post removed successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// ABOUT PAGE MANAGEMENT
// ==========================================
adminCrudRouter.get('/about', async (_req: AuthRequest, res: Response) => {
  try {
    const data = await Database.readData<AboutPageData>('about');
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/about', async (req: AuthRequest, res: Response) => {
  try {
    const body = { ...req.body, updatedAt: new Date().toISOString() };
    await Database.writeData('about', body);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'update',
      resource: 'about_page',
      req
    });
    res.json({ success: true, message: 'About page updated successfully', data: body });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// CONTACT SETTINGS & MESSAGES MANAGEMENT
// ==========================================
adminCrudRouter.get('/contact/settings', async (_req: AuthRequest, res: Response) => {
  try {
    const data = await Database.readData<ContactSettingsData>('contact');
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/contact/settings', async (req: AuthRequest, res: Response) => {
  try {
    const body = { ...req.body, updatedAt: new Date().toISOString() };
    await Database.writeData('contact', body);
    res.json({ success: true, message: 'Contact settings updated', data: body });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.get('/contact/messages', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<ContactMessageRecord>('contactMessages');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/contact/messages/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<ContactMessageRecord>('contactMessages', id, req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/contact/messages/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('contactMessages', id);
    res.json({ success: true, message: 'Message permanently removed from database' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// SOCIAL MEDIA MANAGEMENT
// ==========================================
adminCrudRouter.get('/social', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<SocialMediaRecord>('socialMedia');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/social', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    const record: SocialMediaRecord = {
      ...body,
      id: body.id || `soc-${Date.now()}`,
      enabled: body.enabled !== undefined ? body.enabled : true,
      position: body.position || 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = await Database.create('socialMedia', record);
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/social/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<SocialMediaRecord>('socialMedia', id, req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/social/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('socialMedia', id);
    res.json({ success: true, message: 'Social media link removed' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// MEDIA LIBRARY (BASE64 IMAGE UPLOAD & DELETE)
// ==========================================
adminCrudRouter.get('/media', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<MediaRecord>('media');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/media', async (req: AuthRequest, res: Response) => {
  try {
    const { fileName, imageData, altText, caption, width, height } = req.body;

    if (!imageData || typeof imageData !== 'string') {
      res.status(400).json({ success: false, message: 'Image data in Base64 format is required.' });
      return;
    }

    // Base64 format validation: data:image/(jpeg|jpg|png|webp|gif);base64,...
    const matches = imageData.match(/^data:(image\/(jpeg|jpg|png|webp|gif));base64,/i);
    if (!matches) {
      res.status(400).json({
        success: false,
        message: 'Invalid image format. Allowed MIME types: JPEG, JPG, PNG, WEBP, GIF encoded as Base64 data URL.'
      });
      return;
    }

    const mimeType = matches[1];
    const base64Body = imageData.replace(/^data:image\/\w+;base64,/, '');
    const fileSize = Buffer.from(base64Body, 'base64').length;

    // 8MB limit for Base64 image
    if (fileSize > 8 * 1024 * 1024) {
      res.status(400).json({ success: false, message: 'Image file size exceeds maximum limit of 8MB.' });
      return;
    }

    const mediaRecord: MediaRecord = {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fileName: fileName || `image-${Date.now()}.${mimeType.split('/')[1]}`,
      mimeType,
      imageData,
      fileSize,
      width: width || 800,
      height: height || 600,
      altText: altText || 'Uploaded educational media',
      caption: caption || '',
      uploadedBy: req.user!.id,
      createdAt: new Date().toISOString()
    };

    const created = await Database.create('media', mediaRecord);

    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'imageUpload',
      resource: 'media',
      resourceId: created.id,
      details: { fileName: created.fileName, size: fileSize },
      req
    });

    res.status(201).json({
      success: true,
      message: 'Base64 image stored in media library successfully.',
      data: created
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/media/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { altText, caption, fileName } = req.body;
    const updated = await Database.update<MediaRecord>('media', id, { altText, caption, fileName });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/media/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await Database.findById<MediaRecord>('media', id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Media item not found' });
      return;
    }

    // Check if referenced across scholarships, posts, about, universities, countries, settings
    const [scholarships, posts, unis, countries] = await Promise.all([
      Database.findAll<ScholarshipRecord>('scholarships'),
      Database.findAll<PostRecord>('posts'),
      Database.findAll<UniversityRecord>('universities'),
      Database.findAll<CountryRecord>('countries')
    ]);

    const isReferencedInScholarship = scholarships.some((s) => s.image?.includes(id) || s.gallery?.some((g) => g.includes(id)));
    const isReferencedInPost = posts.some((p) => p.featuredImage?.includes(id));
    const isReferencedInUni = unis.some((u) => u.image?.includes(id) || u.logo?.includes(id));
    const isReferencedInCountry = countries.some((c) => c.image?.includes(id));

    const isReferenced = isReferencedInScholarship || isReferencedInPost || isReferencedInUni || isReferencedInCountry;

    const removed = await Database.remove('media', id);

    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'imageDelete',
      resource: 'media',
      resourceId: id,
      details: { fileName: existing.fileName, wasReferenced: isReferenced },
      req
    });

    res.json({
      success: true,
      message: `Media "${existing.fileName}" removed from database.`,
      warning: isReferenced ? 'Note: This image was previously referenced by content records.' : null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// SETTINGS
// ==========================================
adminCrudRouter.get('/settings', async (_req: AuthRequest, res: Response) => {
  try {
    const data = await Database.readData<SettingsData>('settings');
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/settings', async (req: AuthRequest, res: Response) => {
  try {
    const body = { ...req.body, updatedAt: new Date().toISOString() };
    await Database.writeData('settings', body);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'settingsUpdate',
      resource: 'settings',
      req
    });
    res.json({ success: true, message: 'Settings saved successfully', data: body });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// NAVIGATION
// ==========================================
adminCrudRouter.get('/navigation', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<NavigationRecord>('navigation');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/navigation', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    const record: NavigationRecord = {
      ...body,
      id: body.id || `nav-${Date.now()}`,
      position: body.position || 1,
      enabled: body.enabled !== undefined ? body.enabled : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = await Database.create('navigation', record);
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/navigation/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<NavigationRecord>('navigation', id, req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/navigation/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('navigation', id);
    res.json({ success: true, message: 'Navigation link removed' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// SEO SETTINGS
// ==========================================
adminCrudRouter.get('/seo', async (_req: AuthRequest, res: Response) => {
  try {
    const data = await Database.readData<SeoSettingsData>('seo');
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/seo', async (req: AuthRequest, res: Response) => {
  try {
    const body = { ...req.body, updatedAt: new Date().toISOString() };
    await Database.writeData('seo', body);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'seoUpdate',
      resource: 'seo',
      req
    });
    res.json({ success: true, message: 'SEO configuration saved', data: body });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// ADVERTISEMENTS & GOOGLE ADSENSE
// ==========================================
adminCrudRouter.get('/ads', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<AdvertisementRecord>('advertisements');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/ads', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    const record: AdvertisementRecord = {
      ...body,
      id: body.id || `ad-${Date.now()}`,
      status: body.status || 'active',
      priority: body.priority || 1,
      pages: body.pages || ['all'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = await Database.create('advertisements', record);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'advertisementUpdate',
      resource: 'advertisements',
      resourceId: created.id,
      req
    });
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/ads/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<AdvertisementRecord>('advertisements', id, req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/ads/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('advertisements', id);
    res.json({ success: true, message: 'Advertisement slot removed' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// PAGES
// ==========================================
adminCrudRouter.get('/pages', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<PageRecord>('pages');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/pages', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body;
    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const record: PageRecord = {
      ...body,
      id: body.id || `page-${Date.now()}`,
      slug,
      status: body.status || 'published',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = await Database.create('pages', record);
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/pages/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Database.update<PageRecord>('pages', id, req.body);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/pages/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('pages', id);
    res.json({ success: true, message: 'Page removed successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// SUBSCRIBERS
// ==========================================
adminCrudRouter.get('/subscribers', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<SubscriberRecord>('subscribers');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/subscribers/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await Database.remove('subscribers', id);
    res.json({ success: true, message: 'Subscriber removed' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// AUDIT LOGS
// ==========================================
adminCrudRouter.get('/audit-logs', async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Database.findAll<AuditLogRecord>('auditLogs');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// BACKUP & RESTORE
// ==========================================
adminCrudRouter.get('/backups', requireRole('superadmin', 'admin'), async (_req: AuthRequest, res: Response) => {
  try {
    const list = await BackupService.listBackups();
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/backup', requireRole('superadmin', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const label = req.body.label || 'manual';
    const result = await BackupService.createBackup(label);

    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'backup',
      resource: 'database',
      details: { backupId: result.backupId, filename: result.filename },
      req
    });

    res.status(201).json({
      success: true,
      message: 'MongoDB snapshot backup created successfully.',
      data: result
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/restore', requireRole('superadmin'), async (req: AuthRequest, res: Response) => {
  try {
    const { backupFilename, backupData } = req.body;

    if (!backupFilename && !backupData) {
      res.status(400).json({ success: false, message: 'backupFilename or backupData payload is required for restore' });
      return;
    }

    const result = await BackupService.restoreBackup(backupFilename || backupData);

    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'restore',
      resource: 'database',
      details: { filesRestored: result.filesRestored },
      req
    });

    res.json({
      success: true,
      message: result.message,
      data: result
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// ADMIN USER MANAGEMENT (SUPERADMIN ONLY)
// ==========================================
adminCrudRouter.get('/users', requireRole('superadmin'), async (_req: AuthRequest, res: Response) => {
  try {
    const admins = await Database.findAll<AdminUser>('admins');
    // Hide password hashes
    const sanitized = admins.map(({ passwordHash, ...rest }) => rest);
    res.json({ success: true, data: sanitized });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.post('/users', requireRole('superadmin'), async (req: AuthRequest, res: Response) => {
  try {
    const { username, email, password, role, permissions } = req.body;
    if (!username || !password || !email) {
      res.status(400).json({ success: false, message: 'Username, email, and initial password are required' });
      return;
    }

    const admins = await Database.findAll<AdminUser>('admins');
    if (admins.some((a) => a.username.toLowerCase() === username.toLowerCase().trim())) {
      res.status(400).json({ success: false, message: 'Username already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newAdmin: AdminUser = {
      id: `admin-${Date.now()}`,
      username: username.trim(),
      email: email.trim(),
      passwordHash,
      role: role || 'editor',
      permissions: permissions || ['manage_scholarships'],
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastLogin: null
    };

    await Database.create('admins', newAdmin);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'create',
      resource: 'admin_user',
      resourceId: newAdmin.id,
      details: { username: newAdmin.username, role: newAdmin.role },
      req
    });

    const { passwordHash: _, ...sanitized } = newAdmin;
    res.status(201).json({ success: true, message: 'Admin user created', data: sanitized });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.delete('/users/:id', requireRole('superadmin'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (id === req.user!.id) {
      res.status(400).json({ success: false, message: 'You cannot delete your own active administrator account.' });
      return;
    }

    await Database.remove('admins', id);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'delete',
      resource: 'admin_user',
      resourceId: id,
      req
    });

    res.json({ success: true, message: 'Admin account removed successfully.' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/users/:id', requireRole('superadmin'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { email, role, status, permissions, password } = req.body;
    
    const existing = await Database.findById<AdminUser>('admins', id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Admin user not found' });
      return;
    }

    const updates: Partial<AdminUser> = {
      updatedAt: new Date().toISOString()
    };

    if (email) updates.email = email.trim();
    if (role) updates.role = role;
    if (status) updates.status = status;
    if (permissions) updates.permissions = permissions;
    if (password && password.trim().length >= 6) {
      updates.passwordHash = await bcrypt.hash(password.trim(), 10);
    }

    const updated = await Database.update<AdminUser>('admins', id, updates);

    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'update',
      resource: 'admin_user',
      resourceId: id,
      details: { role: updated?.role, status: updated?.status },
      req
    });

    if (updated) {
      const { passwordHash: _, ...sanitized } = updated;
      res.json({ success: true, message: 'Admin user updated successfully', data: sanitized });
    } else {
      res.status(500).json({ success: false, message: 'Failed to update admin user' });
    }
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// HOMEPAGE CMS MANAGEMENT
// ==========================================
adminCrudRouter.get('/homepage', async (_req: AuthRequest, res: Response) => {
  try {
    const data = await Database.readData<any>('homepage');
    res.json({ success: true, data: data || {} });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCrudRouter.put('/homepage', async (req: AuthRequest, res: Response) => {
  try {
    const body = { ...req.body, updatedAt: new Date().toISOString() };
    await Database.writeData('homepage', body);
    await logAdminAction({
      adminId: req.user!.id,
      username: req.user!.username,
      action: 'update',
      resource: 'homepage_cms',
      req
    });
    res.json({ success: true, message: 'Homepage configuration saved successfully', data: body });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// ADMIN GLOBAL MULTI-RESOURCE SEARCH
// ==========================================
adminCrudRouter.get('/search', async (req: AuthRequest, res: Response) => {
  try {
    const q = ((req.query.q || req.query.query || req.query.search || '') as string).toLowerCase().trim();

    if (!q) {
      res.json({
        success: true,
        data: {
          scholarships: [],
          posts: [],
          universities: [],
          countries: [],
          categories: [],
          pages: [],
          messages: []
        }
      });
      return;
    }

    const [
      scholarships,
      posts,
      universities,
      countries,
      categories,
      pages,
      messages
    ] = await Promise.all([
      Database.findAll<ScholarshipRecord>('scholarships'),
      Database.findAll<PostRecord>('posts'),
      Database.findAll<UniversityRecord>('universities'),
      Database.findAll<CountryRecord>('countries'),
      Database.findAll<CategoryRecord>('categories'),
      Database.findAll<PageRecord>('pages'),
      Database.findAll<ContactMessageRecord>('contactMessages')
    ]);

    const matchingScholarships = scholarships
      .filter((s) => s.title?.toLowerCase().includes(q) || s.country?.toLowerCase().includes(q) || s.organization?.toLowerCase().includes(q))
      .slice(0, 8);

    const matchingPosts = posts
      .filter((p) => p.title?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q))
      .slice(0, 8);

    const matchingUnis = universities
      .filter((u) => u.name?.toLowerCase().includes(q) || u.country?.toLowerCase().includes(q))
      .slice(0, 8);

    const matchingCountries = countries
      .filter((c) => c.name?.toLowerCase().includes(q) || c.region?.toLowerCase().includes(q))
      .slice(0, 8);

    const matchingCategories = categories
      .filter((c) => c.name?.toLowerCase().includes(q) || c.slug?.toLowerCase().includes(q))
      .slice(0, 8);

    const matchingPages = pages
      .filter((p) => p.title?.toLowerCase().includes(q) || p.slug?.toLowerCase().includes(q))
      .slice(0, 8);

    const matchingMessages = messages
      .filter((m) => m.name?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q) || m.subject?.toLowerCase().includes(q) || m.message?.toLowerCase().includes(q))
      .slice(0, 8);

    res.json({
      success: true,
      data: {
        scholarships: matchingScholarships,
        posts: matchingPosts,
        universities: matchingUnis,
        countries: matchingCountries,
        categories: matchingCategories,
        pages: matchingPages,
        messages: matchingMessages
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});


// Banner uploads stored in MongoDB (bannerUploads collection), not on disk.
adminCrudRouter.get('/banner-uploads', async (_req: AuthRequest, res: Response) => {
  const uploads = await Database.findAll('bannerUploads');
  res.json({ success: true, data: uploads });
});
adminCrudRouter.post('/banner-uploads', async (req: AuthRequest, res: Response) => {
  const { filename, mimeType, dataUrl, url, alt } = req.body || {};
  if (!dataUrl && !url) return res.status(400).json({ success: false, error: 'dataUrl or url is required' });
  if (dataUrl && (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/') || dataUrl.length > 5_000_000))
    return res.status(400).json({ success: false, error: 'dataUrl must be an image under ~3.7MB' });
  const upload = await Database.create('bannerUploads', { filename: filename || 'banner', mimeType: mimeType || null, size: dataUrl ? Math.round(dataUrl.length * 0.75) : null, dataUrl: dataUrl || null, url: url || null, alt: alt || '', uploadedBy: (req as any).admin?.username || 'admin' });
  res.status(201).json({ success: true, data: upload });
});
adminCrudRouter.delete('/banner-uploads/:id', async (req: AuthRequest, res: Response) => {
  const removed = await Database.remove('bannerUploads', req.params.id);
  res.status(removed ? 200 : 404).json({ success: removed });
});
