// Exact host allowlist for the reviewed legacy source sets; additions require review.
const publicSourceHosts=new Set(["www.facebook.com","www.youtube.com","www.hidabroot.org","www.snapchat.com","www.instagram.com","www.linkedin.com","m.facebook.com","www.zman.co.il","vt.tiktok.com","m.youtube.com","x.com","music.youtube.com","www.amazon.co.uk","www.iheart.com","www.deezer.com","open.spotify.com","linktr.ee","www.qobuz.com","podtail.com","music.apple.com","mindset.org.il","podcasts.apple.com","music.amazon.com","prod.13tv.co.il","holon.mynet.co.il","www.amazon.com","www.shazam.com","www.makorrishon.co.il","www.tiktok.com","t.me","www.threads.net","commons.wikimedia.org","theoptimist.news","www.podomatic.com","youtube.com","youtu.be","facebook.com","instagram.com","tiktok.com"]);
export function publicUrl(value){
  try{
    if(typeof value!=='string')return '';
    const u=new URL(value);
    if(u.protocol!=='https:'||u.username||u.password||u.port||!publicSourceHosts.has(u.hostname))return '';
    return u.href;
  }catch{return '';}
}
// Projection eligibility, not a privacy authorization or independent fact check.
export function isPubliclyExposable(row,layer){
  if(!['social','ledger'].includes(layer)||!row||typeof row!=='object'||Array.isArray(row))return false;
  // Legacy social records omit archive_only; reject every non-boolean value.
  if(Object.hasOwn(row,'archive_only')&&row.archive_only!==false)return false;
  if(layer==='ledger'&&row.source_class!=='public-url')return false;
  if(layer==='social'&&Object.hasOwn(row,'source_class')&&row.source_class!=='public-url')return false;
  return Boolean(publicUrl(row.url));
}
export const ALLOWED_METRIC_KEYS=Object.freeze(['views','reach','likes','comments','shares','impressions','likes_reactions','reactions','plays','saves']);
export function allowedMetrics(metrics){
  return Object.fromEntries(Object.entries(metrics||{}).filter(([key,value])=>ALLOWED_METRIC_KEYS.includes(key)&&Number.isFinite(value)&&value>=0));
}
