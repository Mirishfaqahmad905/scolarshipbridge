import { Router, Request, Response } from 'express';
import { Database } from '../services/database.js';
import { ScholarshipRecord, PostRecord, UniversityRecord, CountryRecord, CategoryRecord, SettingsData } from '../types.js';

export const sitemapRobotsRouter = Router();

// ==========================================
// DYNAMIC SITEMAP.XML
// ==========================================
sitemapRobotsRouter.get(['/sitemap.xml', '/api/sitemap.xml'], async (req: Request, res: Response) => {
  try {
    const settings = await Database.readData<SettingsData>('settings', { siteUrl: 'https://scolarshipbridge.vercel.app' } as any);
    const baseUrl = 'https://scolarshipbridge.vercel.app';

    const [scholarships, posts, universities, countries, categories] = await Promise.all([
      Database.findAll<ScholarshipRecord>('scholarships'),
      Database.findAll<PostRecord>('posts'),
      Database.findAll<UniversityRecord>('universities'),
      Database.findAll<CountryRecord>('countries'),
      Database.findAll<CategoryRecord>('categories')
    ]);

    const staticUrls = [
      { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'daily' },
      { loc: `${baseUrl}/scholarships`, priority: '0.9', changefreq: 'daily' },
      { loc: `${baseUrl}/countries`, priority: '0.8', changefreq: 'weekly' },
      { loc: `${baseUrl}/universities`, priority: '0.8', changefreq: 'weekly' },
      { loc: `${baseUrl}/news`, priority: '0.8', changefreq: 'daily' },
      { loc: `${baseUrl}/calendar`, priority: '0.7', changefreq: 'daily' },
      { loc: `${baseUrl}/about`, priority: '0.6', changefreq: 'monthly' },
      { loc: `${baseUrl}/contact`, priority: '0.6', changefreq: 'monthly' }, { loc: `${baseUrl}/opportunities`, priority: '0.9', changefreq: 'daily' }, { loc: `${baseUrl}/guides`, priority: '0.9', changefreq: 'weekly' }, { loc: `${baseUrl}/services`, priority: '0.7', changefreq: 'monthly' }, { loc: `${baseUrl}/privacy`, priority: '0.3', changefreq: 'yearly' }, { loc: `${baseUrl}/terms`, priority: '0.3', changefreq: 'yearly' }, { loc: `${baseUrl}/disclaimer`, priority: '0.3', changefreq: 'yearly' }, { loc: `${baseUrl}/editorial-policy`, priority: '0.4', changefreq: 'yearly' }, { loc: `${baseUrl}/editorial-guides`, priority: '0.8', changefreq: 'weekly' }, { loc: `${baseUrl}/editorial-guides/how-to-check-a-scholarship-is-real`, priority: '0.7', changefreq: 'monthly' }, { loc: `${baseUrl}/editorial-guides/statement-of-purpose-structure-that-works`, priority: '0.7', changefreq: 'monthly' }, { loc: `${baseUrl}/editorial-guides/fully-funded-vs-partial-scholarship-budget`, priority: '0.7', changefreq: 'monthly' }
    ];

    const scholarshipUrls = scholarships
      .filter((s) => s.status === 'published')
      .map((s) => ({
        loc: `${baseUrl}/scholarships/${s.slug || s.id}`,
        lastmod: s.updatedAt || s.createdAt,
        priority: '0.8',
        changefreq: 'weekly'
      }));

    const postUrls = posts
      .filter((p) => p.status === 'published')
      .map((p) => ({
        loc: `${baseUrl}/guides/${p.slug || p.id}`,
        lastmod: p.updatedAt || p.createdAt,
        priority: '0.7',
        changefreq: 'weekly'
      }));

    const countryUrls = countries.map((c) => ({
      loc: `${baseUrl}/countries/${c.slug || c.id}`,
      lastmod: c.updatedAt || c.createdAt,
      priority: '0.7',
      changefreq: 'monthly'
    }));

    const categoryUrls = categories
      .filter((cat) => cat.status !== 'inactive')
      .map((cat) => ({
        loc: `${baseUrl}/category/${cat.slug || cat.id}`,
        lastmod: cat.updatedAt || cat.createdAt,
        priority: '0.7',
        changefreq: 'weekly'
      }));

    const allUrls = [...staticUrls, ...scholarshipUrls, ...postUrls, ...countryUrls, ...categoryUrls];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    for (const u of allUrls) {
      xml += `  <url>\n`;
      xml += `    <loc>${u.loc}</loc>\n`;
      if ((u as any).lastmod) {
        xml += `    <lastmod>${new Date((u as any).lastmod).toISOString().split('T')[0]}</lastmod>\n`;
      }
      xml += `    <changefreq>${u.changefreq}</changefreq>\n`;
      xml += `    <priority>${u.priority}</priority>\n`;
      xml += `  </url>\n`;
    }

    xml += `</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err: any) {
    res.status(500).send(`Error generating sitemap: ${err.message}`);
  }
});

// ==========================================
// ROBOTS.TXT
// ==========================================
sitemapRobotsRouter.get(['/robots.txt', '/api/robots.txt'], async (req: Request, res: Response) => {
  try {
    const settings = await Database.readData<SettingsData>('settings', { siteUrl: 'https://scolarshipbridge.vercel.app' } as any);
    const baseUrl = 'https://scolarshipbridge.vercel.app';

    const txt = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/admin',
      'Disallow: /backend',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`
    ].join('\n');

    res.header('Content-Type', 'text/plain');
    res.send(txt);
  } catch (err: any) {
    res.status(500).send(`Error: ${err.message}`);
  }
});
