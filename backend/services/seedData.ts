import { mockScholarships } from '../../src/data/mockScholarships.js';
import { mockCountries } from '../../src/data/mockCountries.js';
import { mockUniversities } from '../../src/data/mockUniversities.js';
import { mockNewsArticles } from '../../src/data/mockNews.js';




// Default initial datasets
const DEFAULT_CATEGORIES = [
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
];


const DEFAULT_SETTINGS = {
  siteName: 'ScholarBridge',
  siteUrl: 'https://scholarbridge.org',
  logo: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=150&q=80',
  favicon: '/favicon.ico',
  contactEmail: 'techhub905@gmail.com',
  contactPhone: '+92 346 3079238',
  copyright: `© ${new Date().getFullYear()} ScholarBridge. All rights reserved.`,
  footerText: 'ScholarBridge is an international scholarship and study-abroad intelligence portal providing verified application guidance.',
  announcementBar: {
    enabled: true,
    badge: '🔥 HOT 2026/2027 INTAKE',
    text: 'Explore Over 500+ Fully Funded International Scholarships & Study Abroad Opportunities',
    linkText: 'Explore Fully Funded',
    linkUrl: '/category/fully-funded',
    bgStyle: 'primary'
  },
  header: {
    showSearch: true,
    showLanguageSwitcher: true,
    sticky: true
  },
  defaultLanguage: 'en',
  updatedAt: new Date().toISOString()
};

const DEFAULT_SEO = {
  siteTitle: 'ScholarBridge - International Scholarships, Grants & Study Abroad',
  siteDescription: 'Search and apply for fully funded international scholarships, government grants, DAAD, Chevening, MEXT, and university fellowships worldwide.',
  keywords: ['scholarships', 'fully funded', 'study abroad', 'DAAD', 'MEXT', 'Chevening', 'without IELTS'],
  canonicalUrl: 'https://scholarbridge.org',
  defaultOgTitle: 'ScholarBridge - Verified Global Scholarships & Study Abroad Portal',
  defaultOgDescription: 'Find and track verified international scholarship deadlines and official application portals.',
  defaultOgImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  googleVerification: 'google-site-verification-scholarbridge-code',
  bingVerification: 'bing-site-verification-scholarbridge-code',
  robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  updatedAt: new Date().toISOString()
};

const DEFAULT_ABOUT = {
  title: 'About ScholarBridge',
  subtitle: 'Empowering Global Scholars with Verified Educational Funding',
  content: 'ScholarBridge was founded to democratize international higher education by providing direct, verified access to global scholarships and mentorship.',
  mission: 'To democratize access to world-class higher education globally.',
  vision: 'A world where financial status is never a barrier to academic excellence.',
  whyChooseUs: [
    '100% Verified Official Portals with zero hidden fees',
    'Real-Time Deadline Tracking and calendar alerts',
    'Clear Eligibility Checklists with IELTS exemptions'
  ],
  team: [
    {
      name: 'Mir Ishfaq Ahmad',
      role: 'Founder, MERN Stack Developer & CS Lecturer',
      bio: 'Full-Stack Software Engineer & Academic Mentor based in Pakistan.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
    }
  ],
  updatedAt: new Date().toISOString()
};

const DEFAULT_CONTACT = {
  email: 'techhub905@gmail.com',
  phone: '+92 346 3079238',
  whatsapp: '+92 346 3079238',
  address: 'Munda Qala, Dir Lower, KPK, Pakistan',
  workingHours: 'Monday - Saturday: 09:00 AM - 08:00 PM (PKT)',
  description: 'Reach out for scholarship application assistance, ATS CV designs, and research proposals.',
  updatedAt: new Date().toISOString()
};

const DEFAULT_ADS = [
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
  }
];

const DEFAULT_NAVIGATION = [
  { id: 'nav-1', label: 'Explore Scholarships', url: '/scholarships', position: 1, enabled: true, target: '_self' },
  { id: 'nav-2', label: 'By Country', url: '/countries', position: 2, enabled: true, target: '_self' },
  { id: 'nav-3', label: 'Top Universities', url: '/universities', position: 3, enabled: true, target: '_self' },
  { id: 'nav-4', label: 'Application Services', url: '/services', position: 4, enabled: true, target: '_self' },
  { id: 'nav-5', label: 'Guides & News', url: '/news', position: 5, enabled: true, target: '_self' },
  { id: 'nav-6', label: 'Deadline Calendar', url: '/calendar', position: 6, enabled: true, target: '_self' },
  { id: 'nav-7', label: 'About Us', url: '/about', position: 7, enabled: true, target: '_self' }
];

const DEFAULT_SUBSCRIBERS = [
  { id: 'sub-1', email: 'techhub905@gmail.com', subscribedAt: '2026-08-01', active: true },
  { id: 'sub-2', email: 'alex.scholar@gmail.com', subscribedAt: '2026-08-05', active: true }
];


// Seed defaults migrated from the former JSON-file database: used to seed MongoDB
// on first connect and as labelled in-memory fallback until MONGODB_URI is set.
export const SEED_DEFAULTS: Record<string, any> = {
  scholarships: [...mockScholarships], countries: [...mockCountries],
  universities: [...mockUniversities], posts: [...mockNewsArticles],
  categories: [...DEFAULT_CATEGORIES], admins: [], settings: { ...DEFAULT_SETTINGS },
  seo: { ...DEFAULT_SEO }, about: { ...DEFAULT_ABOUT },
  contact: { ...DEFAULT_CONTACT }, advertisements: [...DEFAULT_ADS],
  navigation: [...DEFAULT_NAVIGATION], subscribers: [...DEFAULT_SUBSCRIBERS],
  contactMessages: [], media: [], pages: [], auditLogs: [], bannerUploads: [],
};
