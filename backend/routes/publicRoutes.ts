import { Router, Request, Response } from 'express';
import { Database } from '../services/database.js'; import { withBanner, scholarshipBannerSvg, getStoredBanner, ensureStoredBanners, ensureStoredThumbnail, thumbnailSvg } from '../services/banner.js';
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
  SettingsData, 
  NavigationRecord, 
  SeoSettingsData, 
  AdvertisementRecord, 
  PageRecord, 
  SubscriberRecord,
  MediaRecord
} from '../types.js';

import { verifiedOnly, isVerifiedReal, sanitizeScholarship } from '../services/verifiedFilter.js';export const publicRouter = Router();

// ==========================================
// SCHOLARSHIPS (PUBLIC)
// ==========================================
publicRouter.get('/scholarships', async (req: Request, res: Response) => {
  try {
    const list = verifiedOnly(await Database.findAll<ScholarshipRecord>('scholarships')).map((s:any)=>withBanner(s));
    
    // Query params
    const search = ((req.query.search || req.query.q || '') as string).toLowerCase().trim();
    const country = (req.query.country || 'all') as string;
    const region = (req.query.region || 'all') as string;
    const degree = (req.query.degree || 'all') as string;
    const funding = (req.query.funding || 'all') as string;
    const field = (req.query.field || 'all') as string;
    const category = (req.query.category || 'all') as string;
    const type = (req.query.type || 'all') as string;
    const ielts = (req.query.ielts || 'all') as string;
    const fee = (req.query.fee || 'all') as string;
    const deadlineStatus = (req.query.deadlineStatus || 'all') as string;
    const sortBy = (req.query.sortBy || 'deadline') as string;
    const status = (req.query.status || 'published') as string;

    const page = Math.max(1, parseInt((req.query.page as string) || '1', 10) || 1);
    const limit = Math.max(1, Math.min(200, parseInt((req.query.limit as string) || '50', 10) || 50));

    let filtered = (Array.isArray(list) ? list : []).filter((item) => {
      if (!item) return false;
      
      const itemStatus = item.status || 'published';
      if (status !== 'all' && itemStatus !== status && !(status === 'published' && itemStatus === 'expired')) {
        return false;
      }

      if (search) {
        const matchesTitle = (item.title || '').toLowerCase().includes(search);
        const matchesOrg = (item.organization || '').toLowerCase().includes(search);
        const matchesUni = (item.university || '').toLowerCase().includes(search);
        const matchesCountry = (item.country || '').toLowerCase().includes(search);
        const matchesDesc = (item.description || '').toLowerCase().includes(search);
        const matchesFields = Array.isArray(item.fields) && item.fields.some((f) => String(f).toLowerCase().includes(search));
        const matchesTags = Array.isArray(item.tags) && item.tags.some((t) => String(t).toLowerCase().includes(search));

        if (!matchesTitle && !matchesOrg && !matchesUni && !matchesCountry && !matchesDesc && !matchesFields && !matchesTags) {
          return false;
        }
      }

      if (country !== 'all' && (item.country || '').toLowerCase() !== country.toLowerCase()) {
        return false;
      }

      if (region !== 'all' && (item.region || '').toLowerCase() !== region.toLowerCase()) {
        return false;
      }

      if (degree !== 'all') {
        const dLower = degree.toLowerCase();
        const hasDegree = Array.isArray(item.degreeLevels) && item.degreeLevels.some((d) => String(d).toLowerCase() === dLower || (dLower === 'bachelor' && String(d) === 'Undergraduate'));
        if (!hasDegree) return false;
      }

      if (funding !== 'all') {
        const fLower = funding.toLowerCase();
        const itemFunding = (item.fundingType || '').toLowerCase().replace(/\s+/g, '-');
        if (fLower === 'fully-funded' && item.fundingType !== 'Fully Funded') return false;
        if (fLower === 'partial' && item.fundingType !== 'Partial Funding') return false;
        if (fLower === 'tuition-free' && !(item.tuitionCoverage || '').toLowerCase().includes('free') && !(item.tuitionCoverage || '').toLowerCase().includes('100%')) return false;
        if (fLower === 'stipend' && !item.monthlyStipend) return false;
      }

      if (field !== 'all') {
        const fTarget = field.toLowerCase();
        if (!Array.isArray(item.fields) || !item.fields.some((f) => String(f).toLowerCase().includes(fTarget))) return false;
      }

      if (category !== 'all' && (item.category || '').toLowerCase() !== category.toLowerCase()) {
        return false;
      }

      if (type !== 'all' && (item.type || '').toLowerCase() !== type.toLowerCase()) {
        return false;
      }

      if (ielts !== 'all') {
        const reqIelts = Boolean(item.languageRequirements?.ieltsRequired);
        if (ielts === 'no-ielts' && reqIelts) return false;
        if (ielts === 'ielts-required' && !reqIelts) return false;
      }

      if (fee !== 'all') {
        const isFree = (item.applicationFee || '').toLowerCase() === 'free' || !item.applicationFee;
        if (fee === 'free' && !isFree) return false;
        if (fee === 'paid' && isFree) return false;
      }

      if (deadlineStatus !== 'all' && item.deadline) {
        const today = new Date();
        const deadlineDate = new Date(item.deadline);
        if (!isNaN(deadlineDate.getTime())) {
          const diffDays = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          if (deadlineStatus === 'open' && diffDays < 0) return false;
          if (deadlineStatus === 'closing-soon' && (diffDays < 0 || diffDays > 30)) return false;
          if (deadlineStatus === 'closed' && diffDays >= 0) return false;
        }
      }

      return true;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === 'newest') {
        const timeB = new Date(b.createdAt || b.publishedAt || 0).getTime() || 0;
        const timeA = new Date(a.createdAt || a.publishedAt || 0).getTime() || 0;
        return timeB - timeA;
      }
      if (sortBy === 'deadline') {
        const timeA = new Date(a.deadline || '9999-12-31').getTime() || 0;
        const timeB = new Date(b.deadline || '9999-12-31').getTime() || 0;
        return timeA - timeB;
      }
      if (sortBy === 'popular') return (b.bookmarksCount || 0) - (a.bookmarksCount || 0);
      if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
      if (sortBy === 'title-asc') return (a.title || '').localeCompare(b.title || '');
      if (sortBy === 'title-desc') return (b.title || '').localeCompare(a.title || '');
      return 0;
    });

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
        pages: Math.ceil(total / limit) || 1
      }
    });
  } catch (err: any) {
    console.error('[Public API Error] /scholarships:', err);
    res.json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 50, total: 0, pages: 1 }
    });
  }
});

publicRouter.get('/scholarships/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const list = verifiedOnly(await Database.findAll<ScholarshipRecord>('scholarships')).map((s:any)=>withBanner(s));
    const item = list.find((s) => s.slug === slug || s.id === slug);

    if (!item) {
      res.status(404).json({ success: false, message: 'Scholarship opportunity not found' });
      return;
    }

    // Increment view count asynchronously
    item.views = (item.views || 0) + 1;
    Database.update<ScholarshipRecord>('scholarships', item.id, { views: item.views }).catch(() => {});

    res.json({ success: true, data: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// POSTS & GUIDES (PUBLIC)
// ==========================================
publicRouter.get('/posts', async (req: Request, res: Response) => {
  try {
    const list = await Database.findAll<PostRecord>('posts');
    const category = req.query.category as string;
    const search = ((req.query.search || '') as string).toLowerCase();

    let filtered = list.filter((p) => {
      if (p.status && p.status !== 'published') return false;
      if (category && category !== 'all' && p.category !== category) return false;
      if (search && !p.title.toLowerCase().includes(search) && !p.excerpt?.toLowerCase().includes(search)) return false;
      return true;
    });

    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({ success: true, data: filtered });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

publicRouter.get('/posts/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const list = await Database.findAll<PostRecord>('posts');
    const item = list.find((p) => p.slug === slug || p.id === slug);

    if (!item) {
      res.status(404).json({ success: false, message: 'Post or guide article not found' });
      return;
    }

    item.views = (item.views || 0) + 1;
    Database.update<PostRecord>('posts', item.id, { views: item.views }).catch(() => {});

    res.json({ success: true, data: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// UNIVERSITIES (PUBLIC)
// ==========================================
publicRouter.get('/universities', async (_req: Request, res: Response) => {
  try {
    const list = await Database.findAll<UniversityRecord>('universities');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// COUNTRIES (PUBLIC)
// ==========================================
publicRouter.get('/countries', async (_req: Request, res: Response) => {
  try {
    const list = await Database.findAll<CountryRecord>('countries');
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// CATEGORIES (PUBLIC)
// ==========================================
publicRouter.get('/categories', async (_req: Request, res: Response) => {
  try {
    const list = await Database.findAll<CategoryRecord>('categories');
    const active = list.filter((c) => c.status !== 'inactive').sort((a, b) => (a.position || 0) - (b.position || 0));
    res.json({ success: true, data: active });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// ABOUT PAGE (PUBLIC)
// ==========================================
publicRouter.get('/about', async (_req: Request, res: Response) => {
  try {
    const data = await Database.readData<AboutPageData>('about');
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// CONTACT SETTINGS & SUBMISSION (PUBLIC)
// ==========================================
publicRouter.get('/contact/settings', async (_req: Request, res: Response) => {
  try {
    const data = await Database.readData<ContactSettingsData>('contact');
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

publicRouter.post('/contact/messages', async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message, category } = req.body;

    if (!name || !email || !message) {
      res.status(400).json({ success: false, message: 'Name, email, and message content are required.' });
      return;
    }

    const newMessage: ContactMessageRecord = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      email: email.trim(),
      subject: (subject || 'Inquiry from Portal').trim(),
      message: message.trim(),
      category: category || 'General Inquiry',
      status: 'new',
      submittedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const created = await Database.create('contactMessages', newMessage);

    res.status(201).json({
      success: true,
      message: 'Your message has been sent to our admissions advisory desk.',
      data: created
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// SOCIAL MEDIA (PUBLIC)
// ==========================================
publicRouter.get('/social', async (req: Request, res: Response) => {
  try {
    const list = await Database.findAll<SocialMediaRecord>('socialMedia');
    const location = req.query.location as string;

    const enabled = list
      .filter((s) => s.enabled)
      .filter((s) => !location || s.location === 'all' || s.location === location)
      .sort((a, b) => (a.position || 0) - (b.position || 0));

    res.json({ success: true, data: enabled });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// SETTINGS (PUBLIC)
// ==========================================
publicRouter.get('/settings', async (_req: Request, res: Response) => {
  try {
    const data = await Database.readData<SettingsData>('settings');
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// NAVIGATION (PUBLIC)
// ==========================================
publicRouter.get('/navigation', async (_req: Request, res: Response) => {
  try {
    const list = await Database.findAll<NavigationRecord>('navigation');
    const enabled = list.filter((n) => n.enabled).sort((a, b) => (a.position || 0) - (b.position || 0));
    res.json({ success: true, data: enabled });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// SEO SETTINGS (PUBLIC)
// ==========================================
publicRouter.get('/seo', async (_req: Request, res: Response) => {
  try {
    const data = await Database.readData<SeoSettingsData>('seo');
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// ADVERTISEMENTS (PUBLIC)
// ==========================================
publicRouter.get('/ads', async (req: Request, res: Response) => {
  try {
    const list = await Database.findAll<AdvertisementRecord>('advertisements');
    const placement = req.query.placement as string;
    const page = req.query.page as string;

    const active = list.filter((ad) => {
      if (ad.status !== 'active') return false;
      if (placement && ad.placement !== placement) return false;
      if (page && !ad.pages?.includes('all') && !ad.pages?.includes(page)) return false;
      return true;
    }).sort((a, b) => (a.priority || 0) - (b.priority || 0));

    res.json({ success: true, data: active });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// CUSTOM PAGES (PUBLIC)
// ==========================================
publicRouter.get('/pages/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const list = await Database.findAll<PageRecord>('pages');
    const page = list.find((p) => p.slug === slug && (p.status === undefined || p.status === 'published'));

    if (!page) {
      res.status(404).json({ success: false, message: 'Page not found' });
      return;
    }

    res.json({ success: true, data: page });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// GLOBAL MULTI-RESOURCE SEARCH (PUBLIC)
// ==========================================
publicRouter.get('/search', async (req: Request, res: Response) => {
  try {
    const q = ((req.query.q || req.query.search || '') as string).toLowerCase().trim();

    if (!q) {
      res.json({
        success: true,
        data: {
          scholarships: [],
          posts: [],
          universities: [],
          countries: [],
          categories: []
        }
      });
      return;
    }

    const [scholarships, posts, universities, countries, categories] = await Promise.all([
      Database.findAll<ScholarshipRecord>('scholarships'),
      Database.findAll<PostRecord>('posts'),
      Database.findAll<UniversityRecord>('universities'),
      Database.findAll<CountryRecord>('countries'),
      Database.findAll<CategoryRecord>('categories')
    ]);

    const matchingScholarships = scholarships
      .filter((s) => s.title?.toLowerCase().includes(q) || s.country?.toLowerCase().includes(q) || s.fields?.some((f) => f.toLowerCase().includes(q)))
      .slice(0, 10);

    const matchingPosts = posts
      .filter((p) => p.title?.toLowerCase().includes(q) || p.excerpt?.toLowerCase().includes(q))
      .slice(0, 5);

    const matchingUnis = universities
      .filter((u) => u.name?.toLowerCase().includes(q) || u.country?.toLowerCase().includes(q))
      .slice(0, 5);

    const matchingCountries = countries
      .filter((c) => c.name?.toLowerCase().includes(q) || c.region?.toLowerCase().includes(q))
      .slice(0, 5);

    const matchingCategories = categories
      .filter((cat) => cat.name?.toLowerCase().includes(q) || cat.description?.toLowerCase().includes(q))
      .slice(0, 5);

    res.json({
      success: true,
      data: {
        scholarships: matchingScholarships,
        posts: matchingPosts,
        universities: matchingUnis,
        countries: matchingCountries,
        categories: matchingCategories
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// NEWSLETTER SUBSCRIBER (PUBLIC)
// ==========================================
publicRouter.post('/newsletter/subscribe', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ success: false, message: 'Valid email address is required.' });
      return;
    }

    const cleanEmail = email.toLowerCase().trim();
    const list = await Database.findAll<SubscriberRecord>('subscribers');
    const existing = list.find((s) => s.email.toLowerCase() === cleanEmail);

    if (existing) {
      res.json({
        success: true,
        alreadySubscribed: true,
        email: cleanEmail,
        message: 'This email address is already subscribed to weekly scholarship updates.'
      });
      return;
    }

    const newSub: SubscriberRecord = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      email: cleanEmail,
      subscribedAt: new Date().toISOString().split('T')[0],
      active: true
    };

    await Database.create('subscribers', newSub);

    res.status(201).json({
      success: true,
      alreadySubscribed: false,
      email: cleanEmail,
      message: 'Subscribed successfully! You will receive weekly verified scholarship updates.'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// MEDIA (PUBLIC RETRIEVAL)
// ==========================================
publicRouter.get('/media/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const media = await Database.findById<MediaRecord>('media', id);

    if (!media) {
      res.status(404).json({ success: false, message: 'Media item not found' });
      return;
    }

    res.json({ success: true, data: media });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Unique poster/banner per scholarship, stored in MongoDB banners collection and served from there.
publicRouter.get('/banners', async (_req: Request, res: Response) => { try { const banners:any[] = await Database.findAll('banners'); res.json({ success:true, storage:'backend-mongodb-only', total:banners.length, data:banners.map((b:any)=>({id:b.id,scholarshipId:b.scholarshipId,title:b.title,banner:b.banner,thumbnail:b.thumbnail,mimeType:b.mimeType,source:b.source||'mongodb',hasSvg:!!b.svg,hasThumbnailSvg:!!b.thumbnailSvg,updatedAt:b.updatedAt})) }); } catch { res.status(500).json({success:false}); } });
publicRouter.get('/banners/:file', async (req: Request, res: Response) => { try { const id = decodeURIComponent(String(req.params.file || '')).replace(/\.svg$/i, ''); let stored:any = await getStoredBanner(id); if (!stored) { const list:any[] = await Database.findAll('scholarships'); const record = list.find((s:any)=>String(s.id)===id || String(s.slug||'')===id); if (!record) return res.status(404).send('banner not found'); stored = (await ensureStoredBanners([record]))[0]; } res.setHeader('Content-Type','image/svg+xml; charset=utf-8'); res.setHeader('Cache-Control','public, max-age=86400'); res.setHeader('X-Banner-Source','mongodb'); res.send(stored.svg); } catch { res.status(500).send('banner error'); } });

// Generic thumbnails stored in MongoDB (universities, countries, categories, opportunities)
publicRouter.get('/thumbnails/:kind/:file', async (req: Request, res: Response) => { try {
  const kind = String(req.params.kind || '').toLowerCase();
  const slug = decodeURIComponent(String(req.params.file || '')).replace(/\.svg$/i, '');
  const collections: Record<string,string> = { university:'universities', country:'countries', category:'categories', scholarship:'scholarships' };
  const coll = collections[kind]; if (!coll) return res.status(404).send('unknown thumbnail kind');
  const list:any[] = await Database.findAll(coll).catch(()=>[]);
  const rec = list.find((x:any)=>String(x.slug||x.id)===slug);
  const title = rec?.name || rec?.title || slug.replace(/-/g,' ');
  const subtitle = rec?.country || rec?.city || rec?.region || kind;
  const svg = await ensureStoredThumbnail(kind, slug, title, subtitle);
  res.setHeader('Content-Type','image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control','public, max-age=86400');
  res.setHeader('X-Thumbnail-Source','mongodb');
  res.send(svg);
} catch { res.status(500).send('thumbnail error'); } });

// Public dashboard counts (verified against MongoDB collections)
publicRouter.get('/stats', async (_req: Request, res: Response) => { try {
  const [scholarships, universities, countries, categories, banners]:any[][] = await Promise.all([
    Database.findAll('scholarships'), Database.findAll('universities'), Database.findAll('countries'), Database.findAll('categories'), Database.findAll('banners').catch(()=>[])]);
  const byCategory: Record<string,number> = {};
  for (const x of scholarships) byCategory[x.category||'scholarships'] = (byCategory[x.category||'scholarships']||0)+1;
  const now = Date.now();
  res.json({ totalOpportunities: scholarships.length, totalScholarships: byCategory['scholarships']||0,
    byCategory, fullyFunded: scholarships.filter((x:any)=>x.isFullyFunded||x.fundingType==='Fully Funded').length,
    openOpportunities: scholarships.filter((x:any)=>!x.deadline || new Date(x.deadline).getTime()>=now).length,
    totalUniversities: universities.length, totalCountries: countries.length, totalCategories: categories.length,
    totalThumbnails: banners.length, countriesCovered: new Set(scholarships.map((x:any)=>x.country).filter(Boolean)).size });
} catch (e:any) { res.status(500).json({ error: e?.message || 'stats error' }); } });
