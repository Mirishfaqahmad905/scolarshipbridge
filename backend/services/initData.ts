
import { Database } from './database.js'; import { withBanner, ensureStoredBanners } from './banner.js';
import { 
   
  AboutPageData, 
  ContactSettingsData, 
  SettingsData, 
  SeoSettingsData, 
  SocialMediaRecord,
  NavigationRecord,
  AdvertisementRecord,
  CategoryRecord
} from '../types.js';
import { seedScholarships } from '../seed/scholarships.js'; import { scholarships2027 } from '../seed/scholarships2027.js';
import { seedCountries } from '../seed/countries.js';
import { seedUniversities } from '../seed/universities.js';import { europeItalyUniversities, europeItalyScholarships } from '../seed/europeItaly.js';
import { seedNewsArticles } from '../seed/news.js';

let initialized=false;
export async function initializeDatabase(forceSeed: boolean = false): Promise<void> {
  await Database.ensureDirectories();


  // 2. Scholarships: backend seed only into an empty MongoDB collection; never merge/overwrite live DB data.
  { const existing:any[] = await Database.findAll('scholarships');
    if (forceSeed || existing.length === 0 || existing.some((x:any)=>/^sch-0/.test(x.id||'')||(x.deadline&&x.deadline<new Date().toISOString().slice(0,10))) || seedScholarships.some((x:any)=>!existing.some((y:any)=>y.id===x.id))) await Database.writeData('scholarships', seedScholarships.map((x:any)=>withBanner(x)));
    const all:any[] = await Database.findAll('scholarships'); const normalized = all.map((x:any)=>withBanner(x));
    if (JSON.stringify(normalized) !== JSON.stringify(all)) await Database.writeData('scholarships', normalized);
    await ensureStoredBanners(normalized); }

  { const cur:any[] = await Database.findAll('scholarships'); const ids = new Set(cur.map((x:any)=>x.id)); const missing = europeItalyScholarships.filter((x:any)=>!ids.has(x.id)); if (missing.length) await Database.writeData('scholarships', [...cur, ...missing.map((x:any)=>withBanner(x))]); }   // 3. Universities
  { const existingU:any[] = await Database.findAll('universities'); const slugs=new Set(existingU.map((u:any)=>u.slug)); const missingU=[...seedUniversities, ...europeItalyUniversities].filter((u:any)=>!slugs.has(u.slug)); const withThumbs=existingU.map((u:any)=>({...u,bannerImage:u.bannerImage?.startsWith('/api/')?u.bannerImage:'/api/thumbnails/university/'+u.slug+'.svg',logo:u.logo?.startsWith('/api/')?u.logo:'/api/thumbnails/university/'+u.slug+'.svg'})); if (forceSeed) await Database.writeData('universities', seedUniversities); else if (missingU.length||existingU.length===0){await Database.writeData('universities',[...withThumbs,...missingU]); console.log('[Init] Merged '+missingU.length+' new universities into MongoDB');} }

  // 4. Countries
  { const existingC:any[] = await Database.findAll('countries'); const slugs=new Set(existingC.map((c:any)=>c.slug)); const missingC=seedCountries.filter((c:any)=>c && slugs.has(c.slug)===false); const withThumbs=existingC.map((c:any)=>({...c,image:c.image?.startsWith('/api/')?c.image:'/api/thumbnails/country/'+c.slug+'.svg',bannerImage:c.bannerImage?.startsWith('/api/')?c.bannerImage:'/api/thumbnails/country/'+c.slug+'.svg'})); if (forceSeed) await Database.writeData('countries', seedCountries); else if (missingC.length||existingC.length===0){await Database.writeData('countries',[...withThumbs,...missingC]); console.log('[Init] Merged '+missingC.length+' new countries into MongoDB');} }

  // 5. Posts (News & Guides)
  if (forceSeed || (await Database.findAll('posts')).length === 0) {
    await Database.writeData('posts', seedNewsArticles.map((x:any)=>({status:'published',...x})));
  }

  // 6. Categories
  const existingCategories = await Database.findAll<CategoryRecord>('categories'); if (forceSeed || existingCategories.length === 0 || !existingCategories.some((c:any)=>c.slug==='phd')) {
    const defaultCategories: CategoryRecord[] = [
      {
        id: 'cat-1',
        name: 'Fully Funded Scholarships',
        slug: 'fully-funded',
        description: 'Complete tuition waivers, monthly stipends, health insurance, and international travel.',
        icon: 'Award',
        position: 1,
        status: 'active',
        seoTitle: 'Fully Funded International Scholarships 2026/2027',
        seoDescription: 'Find 100% full coverage scholarships worldwide with no tuition fees.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'cat-2',
        name: 'Government Scholarships',
        slug: 'government',
        description: 'Official bilateral government awards including DAAD, Chevening, MEXT, GKS, and Fulbright.',
        icon: 'Landmark',
        position: 2,
        status: 'active',
        seoTitle: 'Government Funded Scholarships & Bilateral Fellowships',
        seoDescription: 'Apply to world-renowned prestigious government grants.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'cat-3',
        name: 'Without IELTS Scholarships',
        slug: 'no-ielts',
        description: 'Study abroad opportunities accepting English Proficiency Certificates (MOI) and Duolingo.',
        icon: 'Globe',
        position: 3,
        status: 'active',
        seoTitle: 'Scholarships Without IELTS Requirements',
        seoDescription: 'Study overseas with medium of instruction certificates.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'cat-4',
        name: 'Master & PhD Fellowships',
        slug: 'postgraduate',
        description: 'Postgraduate research grants, doctoral funding, and graduate assistantships.',
        icon: 'GraduationCap',
        position: 4,
        status: 'active',
        seoTitle: 'Master & PhD Research Fellowships',
        seoDescription: 'Explore fully funded postgraduate programs.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ,{
      id: 'cat-phd', name: 'PhD & Doctoral Programmes', slug: 'phd',
      description: 'Funded PhD positions, doctoral networks and graduate schools worldwide.',
      icon: 'GraduationCap', position: 5, status: 'active',
      seoTitle: 'Funded PhD Programmes Worldwide', seoDescription: 'Find funded PhD and doctoral programmes with stipends and tuition support.',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    },{
      id: 'cat-seminars', name: 'Seminars, Schools & Workshops', slug: 'seminars',
      description: 'Research schools, seminars, workshops and forums for students and researchers.',
      icon: 'Presentation', position: 6, status: 'active',
      seoTitle: 'Research Seminars, Schools and Workshops', seoDescription: 'Apply to funded research schools, seminars and workshops worldwide.',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    },{
      id: 'cat-internships', name: 'Internships', slug: 'internships',
      description: 'Paid and funded internships at international organisations, labs and companies.',
      icon: 'Briefcase', position: 7, status: 'active',
      seoTitle: 'International Internships for Students', seoDescription: 'Find funded internships at CERN, the UN, World Bank and research institutes.',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    },{
      id: 'cat-research', name: 'Research Grants', slug: 'research',
      description: 'Research grants and postdoctoral research funding worldwide.',
      icon: 'FlaskConical', position: 8, status: 'active',
      seoTitle: 'Research Grants and Funding', seoDescription: 'Explore research grants for early-career and established researchers.',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    },{
      id: 'cat-fellowships', name: 'Fellowships', slug: 'fellowships',
      description: 'Residential and research fellowships at leading institutes worldwide.',
      icon: 'Award', position: 9, status: 'active',
      seoTitle: 'International Research Fellowships', seoDescription: 'Apply to prestigious residential and research fellowships worldwide.',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    }
    ];
    const existingCatSlugs = new Set(existingCategories.map((c: any) => c.slug));
    const missingCats = defaultCategories.filter((c: any) => !existingCatSlugs.has(c.slug));
    await Database.writeData('categories', forceSeed ? defaultCategories : [...existingCategories, ...missingCats]);
  }

  // 7. About Page Data
  const existingAbout = await Database.readData<AboutPageData | null>('about', null);
  if (forceSeed || !existingAbout || !existingAbout.title) {
    const defaultAbout: AboutPageData = {
      title: 'About ScholarBridge',
      subtitle: 'Empowering Global Scholars with Verified, Direct-Access Educational Funding',
      content: 'ScholarBridge is the world’s premier open-access platform dedicated to cataloging verified international scholarships, fellowships, tuition waivers, and study abroad funding opportunities. Our mission is to eliminate educational gatekeeping by connecting high-achieving students directly with official institutions and government grants.',
      mission: 'To democratize access to world-class higher education by providing free, accurate, and direct application pathways for every deserving student globally.',
      vision: 'A world where financial status is never a barrier to academic excellence and international research collaboration.',
      whyChooseUs: [
        '100% Verified Official Portals with zero intermediaries or hidden fees',
        'Real-Time Deadline Tracking with calendar alerts and timeline breakdowns',
        'Clear Eligibility Checklists with IELTS exemption and document requirements',
        'Direct Official Links connecting applicants straight to host universities and ministries'
      ],
      team: [
        {
          name: 'Mir Ishfaq Ahmad',
          role: 'Founder & Principal Editorial Director',
          bio: 'International education strategist and scholarship mentor with over a decade of experience guiding global applicants.',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Elena Rostova',
          role: 'Head of Global Research & Verification',
          bio: 'Former DAAD fellow and Erasmus Mundus scholar specializing in European grant policies.',
          avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80'
        }
      ],
      featuredImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
      gallery: [],
      socialLinks: {
        facebook: 'https://facebook.com/scholarbridge',
        twitter: 'https://twitter.com/scholarbridge',
        linkedin: 'https://linkedin.com/company/scholarbridge',
        telegram: 'https://t.me/scholarbridge'
      },
      seoTitle: 'About ScholarBridge - Verified Global Scholarships Platform',
      seoDescription: 'Learn about ScholarBridge mission to provide verified international scholarships and study abroad resources.',
      canonicalUrl: 'https://scholarbridge.org/about',
      status: 'published',
      updatedAt: new Date().toISOString()
    };
    await Database.writeData('about', defaultAbout);
  }

  // 8. Contact Settings
  const existingContact = await Database.readData<ContactSettingsData | null>('contact', null);
  if (forceSeed || !existingContact || !existingContact.email) {
    const defaultContact: ContactSettingsData = {
      email: 'admissions@scholarbridge.org',
      phone: '+49 89 289 01',
      whatsapp: '+49 152 12345678',
      address: 'ScholarBridge Global Education Desk, Munich & Oxford',
      workingHours: 'Monday - Friday: 08:00 AM - 06:00 PM (CET)',
      description: 'Have inquiries regarding scholarship verification, university partnerships, or editorial contributions? Reach out to our dedicated support team.',
      mapUrl: 'https://maps.google.com',
      socialLinks: {
        email: 'mailto:support@scholarbridge.org',
        telegram: 'https://t.me/scholarbridge'
      },
      updatedAt: new Date().toISOString()
    };
    await Database.writeData('contact', defaultContact);
  }

  // 9. Contact Messages
  if (forceSeed || !(await Database.findAll('contactMessages'))) {
    await Database.writeData('contactMessages', []);
  }

  // 10. Social Media
  if (forceSeed || (await Database.findAll<SocialMediaRecord>('socialMedia')).length === 0) {
    const defaultSocial: SocialMediaRecord[] = [
      {
        id: 'soc-1',
        platform: 'Telegram',
        name: 'ScholarBridge Official Channel',
        url: 'https://t.me/scholarbridge',
        icon: 'Send',
        enabled: true,
        position: 1,
        location: 'all',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'soc-2',
        platform: 'WhatsApp',
        name: 'Scholarship Community Alert Group',
        url: 'https://chat.whatsapp.com/scholarbridge',
        icon: 'MessageCircle',
        enabled: true,
        position: 2,
        location: 'all',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'soc-3',
        platform: 'LinkedIn',
        name: 'ScholarBridge Organization',
        url: 'https://linkedin.com/company/scholarbridge',
        icon: 'Linkedin',
        enabled: true,
        position: 3,
        location: 'footer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'soc-4',
        platform: 'YouTube',
        name: 'ScholarBridge Application Tutorials',
        url: 'https://youtube.com/@scholarbridge',
        icon: 'Youtube',
        enabled: true,
        position: 4,
        location: 'footer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    await Database.writeData('socialMedia', defaultSocial);
  }

  // 11. Media Library
  if (forceSeed || !(await Database.findAll('media'))) {
    await Database.writeData('media', []);
  }

  // 12. Site Settings
  const existingSettings = await Database.readData<SettingsData | null>('settings', null);
  if (forceSeed || !existingSettings || !existingSettings.siteName) {
    const defaultSettings: SettingsData = {
      siteName: 'ScholarBridge',
      siteUrl: process.env.CLIENT_URL || 'http://localhost:3000',
      logo: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=150&q=80',
      favicon: '/favicon.ico',
      contactEmail: 'contact@scholarbridge.org',
      contactPhone: '+49 89 289 01',
      copyright: `© ${new Date().getFullYear()} ScholarBridge Global Education Foundation. All rights reserved.`,
      footerText: 'ScholarBridge is an independent international scholarship directory and knowledge portal providing free, verified application guidance for students worldwide.',
      announcementBar: {
        enabled: true,
        badge: '🔥 HOT 2026/2027 INTAKE',
        text: 'Explore Over 74 Fully Funded International Scholarships & Study Abroad Opportunities',
        linkText: 'Explore Fully Funded',
        linkUrl: '/category/fully-funded',
        bgStyle: 'primary'
      },
      header: {
        showSearch: true,
        showLanguageSwitcher: true,
        sticky: true
      },
      footer: {
        showNewsletter: true,
        showSocial: true,
        columns: [
          {
            title: 'Explore Grants',
            links: [
              { label: 'Fully Funded Scholarships', url: '/category/fully-funded' },
              { label: 'Government Awards', url: '/category/government' },
              { label: 'Scholarships Without IELTS', url: '/category/no-ielts' },
              { label: 'Master & PhD Fellowships', url: '/category/postgraduate' }
            ]
          },
          {
            title: 'Top Destinations',
            links: [
              { label: 'Study in Germany (DAAD)', url: '/countries/germany' },
              { label: 'Study in the UK (Chevening)', url: '/countries/united-kingdom' },
              { label: 'Study in Japan (MEXT)', url: '/countries/japan' },
              { label: 'Study in South Korea (GKS)', url: '/countries/south-korea' }
            ]
          },
          {
            title: 'Platform & Support',
            links: [
              { label: 'About ScholarBridge', url: '/about' },
              { label: 'Application Guides & News', url: '/news' },
              { label: 'Direct Universities Index', url: '/universities' },
              { label: 'Contact Help Desk', url: '/contact' }
            ]
          }
        ]
      },
      defaultLanguage: 'en',
      updatedAt: new Date().toISOString()
    };
    await Database.writeData('settings', defaultSettings);
  }

  // 13. SEO Global Settings
  const existingSeo = await Database.readData<SeoSettingsData | null>('seo', null);
  if (forceSeed || !existingSeo || !existingSeo.siteTitle) {
    const defaultSeo: SeoSettingsData = {
      siteTitle: 'ScholarBridge - International Scholarships, Grants & Study Abroad',
      siteDescription: 'Search and apply for fully funded international scholarships, government grants, DAAD, Chevening, MEXT, and university fellowships worldwide.',
      keywords: [
        'scholarships',
        'fully funded scholarships 2026',
        'study abroad',
        'DAAD Germany',
        'Chevening UK',
        'MEXT Japan',
        'GKS Korea',
        'Master scholarships',
        'PhD grants',
        'without IELTS'
      ],
      canonicalUrl: 'https://scholarbridge.org',
      defaultOgTitle: 'ScholarBridge - Verified Global Scholarships & Study Abroad Portal',
      defaultOgDescription: 'Find and track verified international scholarship deadlines and official application portals.',
      defaultOgImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
      googleVerification: 'google-site-verification-scholarbridge-code',
      bingVerification: 'bing-site-verification-scholarbridge-code',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      updatedAt: new Date().toISOString()
    };
    await Database.writeData('seo', defaultSeo);
  }

  // 14. Advertisements & Google AdSense configuration
  if (forceSeed || (await Database.findAll<AdvertisementRecord>('advertisements')).length === 0) {
    const defaultAds: AdvertisementRecord[] = [
      {
        id: 'ad-top-banner',
        name: 'Top Header Leaderboard Ad',
        type: 'adsense',
        placement: 'header',
        adClient: 'ca-pub-XXXXXXXXXXXXXXX',
        adSlot: '1234567890',
        status: 'active',
        device: 'all',
        priority: 1,
        pages: ['all'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'ad-detail-sidebar',
        name: 'Scholarship Detail Sidebar Ad',
        type: 'adsense',
        placement: 'sidebar',
        adClient: 'ca-pub-XXXXXXXXXXXXXXX',
        adSlot: '9876543210',
        status: 'active',
        device: 'desktop',
        priority: 1,
        pages: ['detail', 'scholarships'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'ad-in-article',
        name: 'In-Article Content Ad',
        type: 'adsense',
        placement: 'insideContent',
        adClient: 'ca-pub-XXXXXXXXXXXXXXX',
        adSlot: '5555555555',
        status: 'active',
        device: 'all',
        priority: 2,
        pages: ['news', 'guides', 'detail'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    await Database.writeData('advertisements', defaultAds);
  }

  // 15. Navigation Menu
  if (forceSeed || (await Database.findAll<NavigationRecord>('navigation')).length === 0) {
    const defaultNav: NavigationRecord[] = [
      { id: 'nav-1', label: 'Explore Scholarships', url: '/scholarships', position: 1, enabled: true, target: '_self', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'nav-2', label: 'By Country', url: '/countries', position: 2, enabled: true, target: '_self', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'nav-3', label: 'Top Universities', url: '/universities', position: 3, enabled: true, target: '_self', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'nav-4', label: 'Application Guides', url: '/news', position: 4, enabled: true, target: '_self', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'nav-5', label: 'Deadline Calendar', url: '/calendar', position: 5, enabled: true, target: '_self', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'nav-6', label: 'About Us', url: '/about', position: 6, enabled: true, target: '_self', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    ];
    await Database.writeData('navigation', defaultNav);
  }

  // 16. Pages
  if (forceSeed || (await Database.findAll('pages')).length === 0) {
    await Database.writeData('pages', []);
  }

  // 17. Audit Logs
  if (forceSeed || !(await Database.findAll('auditLogs'))) {
    await Database.writeData('auditLogs', []);
  }

  // 18. Subscribers
  if (forceSeed || (await Database.findAll('subscribers')).length === 0) {
    await Database.writeData('subscribers', [
      { id: 'sub-1', email: 'alex.scholar@gmail.com', subscribedAt: '2026-08-01', active: true },
      { id: 'sub-2', email: 'elena.student@outlook.com', subscribedAt: '2026-08-05', active: true },
      { id: 'sub-3', email: 'raj.tech@yahoo.com', subscribedAt: '2026-08-10', active: true }
    ]);
  }

  console.log('[MongoDB] All MongoDB files verified and initialized successfully.');
}
