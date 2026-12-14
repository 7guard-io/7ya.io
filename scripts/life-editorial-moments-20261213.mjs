import {isPubliclyExposable,publicUrl,allowedMetrics} from './public-projection-policy.mjs';
import {playerFor} from './publication-atlas-build.mjs';

// Editorial selection from existing public records; no family or minor-specific posts.
const socialChapters = {
  "li-article-education-20221208":"research","li-public-7155454127370600448":"voice","li-public-7197552505034010625":"starton","li-public-7077193146585014272":"now","li-public-7145689710412156928":"starton","li-newsletter-6995484076883234816":"research","li-article-starton-20240518":"starton",'linkedin-starton-20260913':'starton','linkedin-founder-led-20260701':'starton','instagram-help-or-dont-20231003':'voice','instagram-special-ingredient-20231123':'impact','facebook-cost-statusim-20221014':'impact','instagram-road-remembers-20251227':'now','li-public-7101517264306208768':'now','ig-public-Df6R0B_gAf8':'music','ig-public-DfZteNqAR1n':'music','ig-public-DbqUcI1Mwj9':'music','li-public-7016706339124965377':'voice','li-public-7296848193462394880':'starton',
 'facebook-left-police-20230701':'service',
 'facebook-channel13-starton-2022':'starton',
 'facebook-hazinor-legacy-hit':'music',
 'facebook-russian-identity-statusim-2023':'origin',
 'instagram-russian-identity-statusim':'origin',
 'ig-public-C-Is_PmMEZB':'impact',
 'ig-public-DfoLs0SsWwL':'voice',
 'ig-public-DfdIe_gA3sR':'voice',
 'instagram-bizzi-cmt-20250819':'music',
 'li-public-6966619706682159104':'starton',
 'li-public-6970732655428423680':'starton',
 'li-public-6977884403410563072':'starton',
 'li-public-7090233897199792128':'impact',
 'li-public-7310318568649150464':'research',
 'linkedin-identity-20260911':'now',
 'linkedin-supernoah-20260909':'research',
 'linkedin-7ya-20260912':'now',
 'linkedin-music-20260912':'music',
 'press-optimist-20260922':'starton',
 'podomatic-minds-20240122':'voice'
};
const pressChapters={
  "DMG-296":"voice","DMG-297":"voice",'DMG-300':'voice','DMG-320':'music','DMG-336':'music','DMG-178':'music','DMG-179':'music','DMG-343':'voice','DMG-106':'starton','DMG-116':'voice','DMG-290':'starton','DMG-118':'research','DMG-103':'voice','DMG-098':'starton','DMG-099':'origin','DMG-100':'service'};
const date=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v:'';
export function selectEditorialMoments(social,ledger,usedUrls){
 const seen=new Set([...usedUrls].map(v=>publicUrl(v)||v)),out=[];
 for(const [rows,layer,lanes] of [[social,'social',socialChapters],[ledger,'ledger',pressChapters]]){
  for(const r of rows){
   const chapter=Object.hasOwn(lanes,r.id)?lanes[r.id]:'';
   if(!chapter||!r.title||r.political===true||!isPubliclyExposable(r,layer))continue;
   const href=publicUrl(r.url);
   if(seen.has(href))continue;
   const relationship=String(r.relationship||'').trim().toLowerCase();
   const external=layer==='social'?r.owned===false:
     /^(?:owned)(?:[ /]|$)/.test(relationship)?false:
     /^(?:external\b|brand publisher distribution\b|record-label external distribution\b)/.test(relationship)?true:undefined;
   if(layer==='social'&&typeof r.owned!=='boolean')continue;
   const observed=date(r.metric_as_of);
   const metrics=observed&&r.metric_source?allowedMetrics(r.metrics):{};
   // Reuse existing provider policy. Facebook posts and unsupported players remain source links.
   const p=playerFor(href);
   const player=p&&((r.platform==='Instagram'&&/\/(?:p|reel)\//.test(new URL(p.url).pathname))||(r.platform==='Facebook'&&p.url.includes('/plugins/video.php'))||r.platform==='YouTube'||r.platform==='TikTok')?p.url:'';
   // Only original publisher art already registered for these exact sources.
   const reviewedLinkedIn=['linkedin-starton-20260913','linkedin-identity-20260911','linkedin-supernoah-20260909'];
   const publisherCovers={
     'DMG-103':'https://mindset.org.il/wp-content/uploads/2024/01/27-1-1024x1024.png',
     'DMG-099':'/assets/legacy-public-events-20261211/legacy-holon-newspaper-cover.webp'
   };
   let image=Object.hasOwn(publisherCovers,r.id)?publisherCovers[r.id]:'';
   if(layer==='social'&&r.owned===true&&reviewedLinkedIn.includes(r.id)&&typeof r.image==='string'&&r.image.startsWith('https://media.licdn.com/dms/image/')) image=r.image;
   if(['press-optimist-20260922','podomatic-minds-20240122'].includes(r.id)) image=r.image||'';
   seen.add(href);
   out.push({id:r.id,chapter,title:r.title,platform:r.platform,href,external,published:date(r.date),player,image,metrics,observed});
  }
 }
 return out;
}
