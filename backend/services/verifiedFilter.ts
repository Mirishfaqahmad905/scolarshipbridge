// Verified-real scholarship gate for AdSense / copyright safety.
// A listing is public only when it is published, editorially verified,
// has a future deadline, and links to an official (non-aggregator,
// non-social) source. Copied long-form text and hotlinked third-party
// images/avatars are stripped and replaced with an original summary
// generated from factual structured fields.
const BLOCKED_HOSTS = [
  'blogspot.', 'wordpress.', 'medium.com', 'substack.com', 'youtube.com',
  'facebook.com', 'instagram.com', 'telegram.', 't.me', 'whatsapp.com',
  'linkedin.com', 'x.com', 'twitter.com', 'pinterest.', 'reddit.com',
  'scholarship-positions.com', 'opportunitiescorners.com', 'youthop.com',
  'afterschoolafrica.com', 'opportunitydesk.org', 'globalscholarships.com',
  'scholarshipsads.com', 'opportunitiesforyouth.org', 'scholarshiproar.com',
  'unsplash.com', 'images.unsplash.com', 'pexels.com', 'pixabay.com',
];
const OFFICIAL_SUFFIX = /(\.(gov|edu|ac|sch|mil)(\.[a-z]{2})?|\.gov\.[a-z]{2}|\.edu\.[a-z]{2}|\.ac\.[a-z]{2})$/i;
const KNOWN_OFFICIAL = [
  'daad.de', 'chevening.org', 'fulbrightonline.org', 'iie.org', 'europa.eu',
  'csc.edu.cn', 'campuschina.org', 'studyinchina.edu.cn', 'mext.go.jp',
  'jasso.go.jp', 'niied.go.kr', 'studyinkorea.go.kr', 'turkiyeburslari.gov.tr',
  'stipendiumhungaricum.hu', 'studyinhungary.hu', 'swedishinstitute.se',
  'studyinsweden.se', 'studyindenmark.dk', 'studyinfinland.fi',
  'studyinnorway.no', 'studyinnl.org', 'campusfrance.org', 'educanada.ca',
  'studyaustralia.gov.au', 'studyuk.britishcouncil.org', 'britishcouncil.org',
  'educationusa.state.gov', 'opendoorsdata.org', 'gatescambridgescholarship.org',
  'rhodeshouse.ox.ac.uk', 'knight-hennessy.stanford.edu', 'schwarzman.org',
  'yale.edu', 'harvard.edu', 'stanford.edu', 'mit.edu', 'ox.ac.uk', 'cam.ac.uk',
];

export function officialHost(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    if (BLOCKED_HOSTS.some((b) => host.includes(b))) return null;
    return host;
  } catch { return null; }
}

export function isOfficialUrl(raw?: string): boolean {
  const host = officialHost(raw);
  if (!host) return false;
  if (OFFICIAL_SUFFIX.test(host)) return true;
  if (KNOWN_OFFICIAL.some((d) => host === d || host.endsWith('.' + d))) return true;
  // University / ministry / embassy hosts on country domains
  if (/(univ|university|ministry|embassy|gov|edu|ac\.|scholarship)/i.test(host) && /\.[a-z]{2}$/.test(host)) return true;
  return false;
}

export function isVerifiedReal(s: any): boolean {
  if (!s || !s.title || !(s.organization || s.university || s.provider)) return false;
  if (s.status && String(s.status).toLowerCase() !== 'published') return false;
  if (s.verified === false) return false;
  const deadline = s.deadline ? new Date(s.deadline) : null;
  if (!deadline || isNaN(deadline.getTime())) return false;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (deadline < today) return false; // expired: remove from public directory
  const urls = [s.officialUrl, s.officialWebsite, s.sourceUrl, s.applicationUrl, s.applyUrl, s.link, s.url];
  return urls.some((u) => isOfficialUrl(u));
}

export function sanitizeScholarship(s: any): any {
  const out = { ...(s?.toObject ? s.toObject() : s) };
  const org = out.organization || out.university || out.provider || 'the awarding institution';
  const degree = Array.isArray(out.degreeLevel) ? out.degreeLevel.join(', ') : (out.degreeLevel || out.level || 'degree');
  const summary = `${out.title} is listed by ScholarBridge as a ${out.fundingType || out.funding || 'funded'} opportunity from ${org} in ${out.country || 'the host country'} for ${degree} study. This is an original editorial summary of factual listing details, not a copy of the official announcement. Eligibility, benefits, documents, and the closing date are set by ${org}; confirm every detail on the official portal linked from this page before applying.`;
  out.description = summary;
  out.shortDescription = summary;
  if ('fullOverview' in out) out.fullOverview = summary;
  if ('overview' in out) out.overview = summary;
  // Strip hotlinked third-party images/avatars (copyright risk); keep own banners.
  const img = String(out.image || out.imageUrl || out.banner || '');
  if (img && !img.startsWith('/api/banners') && !img.startsWith('/')) {
    if ('image' in out) out.image = '';
    if ('imageUrl' in out) out.imageUrl = '';
    if ('banner' in out) out.banner = '';
  }
  if (out.author) out.author = { name: 'Mir Ishfaq Ahmad', role: 'Editor, ScholarBridge', avatar: '' };
  return out;
}

export function verifiedOnly(list: any[]): any[] {
  return sortUpcoming((Array.isArray(list) ? list : []).filter(isVerifiedReal).map(sanitizeScholarship));
}

// Automatic ordering: expired removed above; soonest upcoming deadline first.
// The first 12 are highlighted as top/featured scholarships.
export function sortUpcoming(list:any[]):any[]{
  const seen=new Set<string>(); const today=new Date(); today.setHours(0,0,0,0);
  const clean=(Array.isArray(list)?list:[]).filter((s:any)=>{const k=String(s.title||'').toLowerCase().replace(/[^a-z0-9]+/g,' ')+'|'+String(s.deadline||''); if(seen.has(k))return false; seen.add(k); return true;});
  clean.sort((a:any,b:any)=>(new Date(a.deadline).getTime()-new Date(b.deadline).getTime())||(Number(!!b.featured)-Number(!!a.featured))||String(a.title).localeCompare(String(b.title)));
  return clean.map((s:any,i:number)=>{const daysLeft=Math.ceil((new Date(s.deadline).getTime()-today.getTime())/86400000); const isTop=i<12; return {...s,priorityRank:i+1,daysLeft,isTopScholarship:isTop,isClosingSoon:daysLeft<=60,featured:isTop?true:s.featured,status:'published'};});
}
