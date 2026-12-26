// Banner/poster handling. Canonical field: imageUrl; aliases kept in sync.
export function bannerUrlFor(id: string): string { return '/api/banners/' + encodeURIComponent(String(id || 'scholarship')) + '.svg'; }
function isCustom(v: unknown): v is string { if (typeof v !== 'string' || !v.trim()) return false; const s = v.trim(); return !s.startsWith('/api/banners/') && !s.includes('images.unsplash.com'); }
export function withBanner<T extends Record<string, any>>(record: T): T {
  if (!record || typeof record !== 'object') return record;
  const explicit = record.bannerSource === 'upload' || record.bannerSource === 'url';
  const cands = [record.imageUrl, record.bannerImage, record.featuredImage, record.image];
  const chosen = (explicit ? cands.find((v) => typeof v === 'string' && v.trim()) : cands.find(isCustom)) || bannerUrlFor(record.id || record.slug || record.title);
  return { ...record, image: chosen, imageUrl: chosen, banner: chosen, thumbnail: chosen, bannerImage: chosen, featuredImage: chosen, bannerSource: chosen.startsWith('/api/banners/') ? 'mongodb' : record.bannerSource || (false ? 'mongodb' : chosen.startsWith('/api/media/') || chosen.startsWith('data:image/') ? 'upload' : 'url') };
}
const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function wrap(text: string, max: number, lines: number): string[] { const out: string[] = []; let cur = ''; for (const w of String(text || 'Scholarship').split(/\s+/)) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; if (out.length === lines) break; } else cur = (cur + ' ' + w).trim(); } if (cur && out.length < lines) out.push(cur); return out; }
export function scholarshipBannerSvg(r: Record<string, any>): string {
  const seed = String(r.id || r.title || 'scholarship'); let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const hue = (h * 137) % 360; const hue2 = (hue + 55) % 360;
  const tspans = wrap(r.title || 'Scholarship Opportunity', 30, 3).map((l, i) => '<tspan x="70" dy="' + (i === 0 ? 0 : 58) + '">' + esc(l) + '</tspan>').join('');
  const meta = [r.country, r.fundingType || r.funding, r.degreeLevel || (Array.isArray(r.degreeLevels) ? r.degreeLevels[0] : '')].filter(Boolean).join('  |  ');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img" aria-label="' + esc(r.title || 'Scholarship') + '">'
    + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + hue + ',72%,34%)"/><stop offset="1" stop-color="hsl(' + hue2 + ',78%,20%)"/></linearGradient></defs>'
    + '<rect width="1200" height="675" fill="url(#g)"/><circle cx="1050" cy="90" r="230" fill="rgba(255,255,255,0.14)"/><circle cx="1120" cy="560" r="180" fill="rgba(255,255,255,0.10)"/><circle cx="90" cy="640" r="150" fill="rgba(0,0,0,0.16)"/>'
    + '<text x="70" y="105" font-family="Arial,Helvetica,sans-serif" font-size="30" font-weight="700" letter-spacing="4" fill="#fde68a">SCHOLARBRIDGE</text>'
    + '<text y="235" font-family="Arial,Helvetica,sans-serif" font-size="54" font-weight="800" fill="#ffffff">' + tspans + '</text>'
    + '<rect x="70" y="470" width="120" height="8" rx="4" fill="#f59e0b"/>'
    + '<text x="70" y="540" font-family="Arial,Helvetica,sans-serif" font-size="32" font-weight="600" fill="#e0f2fe">' + esc(meta || 'International Scholarship') + '</text>'
    + '<text x="70" y="600" font-family="Arial,Helvetica,sans-serif" font-size="26" fill="rgba(255,255,255,0.85)">' + esc(r.organization || r.university || 'Apply through ScholarBridge') + '</text></svg>';
}
// Banner/thumbnail artwork is stored in backend MongoDB (`banners` collection),
// one document per scholarship, and served from there by /api/banners/:file.
export async function ensureStoredBanners(scholarships:any[]):Promise<any[]>{
 const {Database}=await import('./database.js');
 const existing:any[]=await Database.findAll('banners').catch(()=>[]);
 const byId=new Map(existing.map((b:any)=>[String(b.scholarshipId||b.id),b]));
 let changed=false; const out:any[]=[];
 for(const s of scholarships||[]){
  if(!s?.id) continue;
  const svg=scholarshipBannerSvg(s); const url=bannerUrlFor(s.id);
  const prev=byId.get(String(s.id));
  const doc={...(prev||{}),id:String(s.id),scholarshipId:String(s.id),title:s.title||'',banner:url,thumbnail:url,image:url,featuredImage:url,svg,thumbnailSvg:svg,bannerSvg:svg,mimeType:'image/svg+xml',source:'mongodb',bannerSource:'mongodb'};
  if(!prev||prev.svg!==svg||prev.thumbnail!==url){doc.updatedAt=new Date().toISOString();changed=true;}
  byId.set(String(s.id),doc); out.push(doc);
 }
 if(changed) await Database.writeData('banners',[...byId.values()]);
 return out;
}
export async function getStoredBanner(id:string):Promise<any|null>{
 const {Database}=await import('./database.js');
 const doc:any=await Database.findById('banners',id).catch(()=>null);
 return doc?.svg?doc:null;
}
