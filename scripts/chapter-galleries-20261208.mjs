import fs from 'node:fs/promises';
import path from 'node:path';
import {readFileSync} from 'node:fs';
import {serviceArchive,serviceStyle} from './service-archive-20261208.mjs';
import {topLevelChildren} from './compact-personal-experience.mjs';
import {isPubliclyExposable} from './public-projection-policy.mjs';
import {playerFor} from './publication-atlas-build.mjs';
const locales=['he','en','ru','ar'];
const texts={
he:['המדיה שלי, מקרוב','ראיונות, יצירה ומוזיקה מתוך הפרסומים המקוריים.','המוזיקה שלי','עטיפות מקוריות של סינגלים ויצירות שיצאו לאור.','StartOn — הרעיון בקול שלי','החזון, הדרך והפעילות החברתית מתוך הסרטונים המקוריים.','למקור','לצפייה / האזנה','סגירה','שנות השירות'],
en:['My media, up close','Interviews, creative work and music from original publications.','My music','Original artwork for published singles and releases.','StartOn — in my own words','The vision, journey and social initiative through original recordings.','Original source','Watch / listen','Close','Years of service'],
ru:['Мои медиа крупным планом','Интервью, творчество и музыка из оригинальных публикаций.','Моя музыка','Оригинальные обложки выпущенных синглов и записей.','StartOn — моими словами','Идея, путь и общественная инициатива в оригинальных записях.','Источник','Смотреть / слушать','Закрыть','Годы службы'],
ar:['أعمالي الإعلامية عن قرب','مقابلات وإبداع وموسيقى من المنشورات الأصلية.','موسيقاي','الأغلفة الأصلية للأغاني والإصدارات المنشورة.','StartOn — بصوتي','الرؤية والمسيرة والمبادرة الاجتماعية من التسجيلات الأصلية.','المصدر الأصلي','شاهد / استمع','إغلاق','سنوات الخدمة']
};
const records=JSON.parse(readFileSync(new URL('../knowledge/reviewed-media-chapters-20261208.json',import.meta.url),'utf8')).records;
const expandedOriginals=JSON.parse(readFileSync(new URL('../knowledge/reviewed-public-media-expansion-20261208.json',import.meta.url),'utf8')).records;
const featuredOriginals=expandedOriginals.filter(r=>r.featured===true&&r.platform==='YouTube');
const additionalOriginals=expandedOriginals.filter(r=>!featuredOriginals.some(x=>x.id===r.id)&&!records.some(x=>x.id===r.id));

 // Expand from already-public registry sources, never raw private exports.
 // Exact editorial allowlist; platform previews are source-linked, not downloaded.
 const selectedLedgerIds=new Set(["DMG-086","DMG-088","DMG-089","DMG-093","DMG-120","DMG-292","DMG-322","DMG-349","DMG-024","DMG-026","DMG-027","DMG-173","DMG-176","DMG-001","DMG-016","DMG-018","DMG-020","DMG-021","DMG-022","DMG-081","DMG-082","DMG-293","DMG-326","DMG-327","DMG-333","DMG-087","DMG-294","DMG-083","DMG-341"]);
 const selectedSocialIds=new Set(["youtube-starton-20260213","youtube-story-20260421","youtube-collab-20260606","youtube-bizzi-2025","youtube-nawan-external-2025","youtube-owned-nawan-2025","youtube-first-upload-20111027"]);
 const readRegistry=name=>JSON.parse(readFileSync(new URL('../knowledge/'+name,import.meta.url),'utf8'));
 const gallerySeen=new Set([...records,...expandedOriginals].map(r=>r.id));
 const archiveCandidates=[
  ...readRegistry('social-corpus-20260918.json').moments.filter(r=>selectedSocialIds.has(r.id)&&r.political!==true&&isPubliclyExposable(r,'social')).map(r=>[r,'social']),
  ...readRegistry('master-public-record-20260918.json').records.filter(r=>selectedLedgerIds.has(r.id)&&r.political===false&&isPubliclyExposable(r,'ledger')).map(r=>[r,'ledger']),
  ...readRegistry('verified-public-media-20261204.json').records.filter(r=>isPubliclyExposable(r,'social')&&(r.id==='youtube-verified-zx2JmfcHoL0'||(r.platform==='TikTok'&&r.owned===true&&r.verification?.method?.includes('matching player video ID')&&r.verification?.checked_at==='2026-12-04'))).map(r=>[r,'social'])
 ];
 const archiveOriginals=archiveCandidates.flatMap(([r,layer])=>{
  const p=playerFor(r.url);if(!p)return [];
  const u=new URL(p.url);
  const yt=u.hostname==='www.youtube-nocookie.com'&&u.pathname.match(/^\/embed\/([\w-]{11})$/);
  const tk=u.hostname==='www.tiktok.com'&&/^https:\/\/www\.tiktok\.com\/@igor\.vepretski\/video\/\d{19}\/?$/.test(r.url)&&u.pathname.match(/^\/player\/v1\/(\d{19})$/);
  const id=yt?.[1]||tk?.[1];
  if(!id||gallerySeen.has(id)||id==='hDcKJ46PBJ4')return [];
  gallerySeen.add(id);
  // TikTok records lack cleared stills: keep opt-in native player and the original link.
  return [{id,platform:yt?'YouTube':'TikTok',kind:'video',account:r.publisher||(layer==='social'&&r.owned===true?'Igor Vepretski':''),title:r.title,date:/^\d{4}-\d{2}-\d{2}$/.test(r.date||'')?r.date:'',url:r.url,player:p.url,image:yt?p.image:undefined}];
 });


 // Previously published, exact-ID metadata-backed creator recordings; use provider-hosted previews only.
 const creatorVideoIds=new Set(["ZRrVRuSF4cA","eDtVMFWmf1I","C0v8GwOoXoQ","cScvxSNbutk","d3Lz-UkVvr4","lLOTStCqRpI","BzKzKyicLE4","n9Xyx-96bNw","jE97U69fmEc","RNWrGvipAqY","M25mWyG7TLg","Xsea3ePcDDw","C_gIXXaeasI","aoV7Geh2Lus","TkLu_dOWKB8","1xKnaonFb-4","zaMtD5ZrKF0","2fTGH_s_btw","RZZ2SdCSGac","yxa7rtDrnfs","xYkj997RRMg"]);
 const creatorVideos=readRegistry('impact-public-posts-20261205.json').records.flatMap(r=>{
  if(r.platform!=='YouTube'||!creatorVideoIds.has(r.id)||r.metadataSource!=='YouTube via vidIQ'||r.metadataAsOf!=='2026-12-06'||r.url!=='https://www.youtube.com/watch?v='+r.id||gallerySeen.has(r.id)||!r.title)return [];
  const p=playerFor(r.url);if(!p?.image)return [];
  gallerySeen.add(r.id);
  return [{id:r.id,platform:'YouTube',kind:'video',account:'',title:r.title,date:r.date,url:r.url,player:p.url,image:p.image}];
 });
 // Native Instagram reels previously checked for exact uploader and video ID.
 const creatorReelIds=new Set(["Df6R0B_gAf8","DfZteNqAR1n","DgHYVMmgbuz","DbqUcI1Mwj9","Dbdgi9TMR2n"]);
 const ownerPosts=readRegistry('social-corpus-20260918.json').moments;
 const rootPost=readRegistry('meta-source-ledger-20260917.json').reconciled_records.find(r=>r.id==='meta-src-root-testimony-20260731'&&r.evidence_state==='FIRST_PARTY');
 const creatorReels=readRegistry('meta-reviewed-covers-20261208.json').records.flatMap(r=>{
  const id=r.url.match(/^https:\/\/www\.instagram\.com\/reel\/([\w-]{11})\/$/)?.[1];
  if(!id||!creatorReelIds.has(id)||gallerySeen.has(id)||!['@igor.vepretski','@vepretski.igor'].includes(r.account)||r.checked_at!=='2026-12-08'||!r.method.includes('exact reel ID and uploader matched'))return [];
  const post=ownerPosts.find(x=>x.url===r.url&&x.owned===true&&x.political!==true&&isPubliclyExposable(x,'social'));
  const root=rootPost?.url===r.url&&rootPost.account===r.account?rootPost:null;
  if(!post&&!root)return [];
  const p=playerFor(r.url);if(!p?.social)return [];
  gallerySeen.add(id);
  return [{id,platform:'Instagram',kind:'video',account:r.account,title:post?.title||'First-person testimony · עדות בגוף ראשון',date:post?.date||root.published_at.slice(0,10),url:r.url,player:p.url}];
 });


// Exact owned public embed reviewed on 2026-12-15; no cleared thumbnail or full-playback claim.
const cafeUrl='https://www.instagram.com/reel/DfC5yqqAh_M/';
const cafePlayer=playerFor(cafeUrl);
if(!cafePlayer?.social||gallerySeen.has('DfC5yqqAh_M'))throw Error('Invalid personal reel');
gallerySeen.add('DfC5yqqAh_M');
const reviewedPersonalReels=[{id:'DfC5yqqAh_M',platform:'Instagram',kind:'video',account:'@igor.vepretski · @vepretski.igor',title:'קטע בבית קפה',image:"/assets/meta-original-20261215/cafe-reel-preview.jpg",previewLabel:true,date:'2026-10-28',url:cafeUrl,player:cafePlayer.url,metric:{views:3585,likes:53,comments:2,shares:37,saves:8},asOf:'2026-12-15',metricSource:'Instagram via Metricool'}];
// Public Facebook video objects, drawn from the existing ledger, not guessed URLs.
const facebookGroups=[["music",["DMG-068","DMG-045","DMG-046","DMG-170","DMG-053"]],["creation",["DMG-051","DMG-054","DMG-057","DMG-052"]],["voice",["DMG-069","DMG-066","DMG-311","DMG-159"]],["moments",["DMG-062","DMG-060","DMG-070","DMG-061","DMG-065","DMG-056","DMG-064","DMG-055"]],["collaboration",["DMG-308"]]];
const facebookVideoIds=facebookGroups.flatMap(([,ids])=>ids);
const facebookThemeById=new Map(facebookGroups.flatMap(([theme,ids])=>ids.map(id=>[id,theme])));
const facebookThemeCopy={"he":{"music":"מוזיקה וקצב · פרסומים מקוריים והפצות","creation":"יצירה ושיתופי פעולה","voice":"ראיונות, קול אישי ושיח","moments":"רגעים מהחשבונות האישיים · כותרות מקור","collaboration":"הופעות והפצות של יוצרים אחרים"},"en":{"music":"Music and rhythm · originals and releases","creation":"Creative work and collaborations","voice":"Interviews, personal voice and dialogue","moments":"Personal account moments · original titles","collaboration":"Appearances and other creators’ publications"},"ru":{"music":"Музыка и ритм · оригиналы и публикации","creation":"Творчество и сотрудничество","voice":"Интервью, личный голос и диалог","moments":"Моменты личных аккаунтов · оригинальные заголовки","collaboration":"Публикации других авторов"},"ar":{"music":"الموسيقى والإيقاع · منشورات أصلية وإصدارات","creation":"الإبداع والتعاون","voice":"مقابلات وصوت شخصي وحوار","moments":"لحظات من الحسابات الشخصية · العناوين الأصلية","collaboration":"ظهور في منشورات صناع محتوى آخرين"}};
const facebookRows=readRegistry('master-public-record-20260918.json').records;
const facebookOriginals=facebookVideoIds.map(id=>{
 const r=facebookRows.find(x=>x.id===id);
 if(!r||r.platform!=='Facebook'||r.archive_only!==false||r.political!==false||!isPubliclyExposable(r,'ledger'))throw Error('Facebook editorial source rejected: '+id);
 const source=new URL(r.url);
 if(!['www.facebook.com','m.facebook.com'].includes(source.hostname)||!/^\/[\w.-]+\/videos\/(?:[^/]+\/)?\d+\/$/.test(source.pathname))throw Error('Not an exact public Facebook video: '+id);
 return {id,platform:'Facebook',kind:'video',account:r.publisher,title:r.title,url:r.url,player:'https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(r.url)+'&show_text=false',relation:/^external /i.test(r.relationship)?'external':'owned',metric:r.metrics,sourceDate:r.date};
});
// Separate public editions of the same work, never claimed to be Facebook thumbnails.
const facebookCompanionIds={'DMG-068':'DMG-081','DMG-170':'DMG-022','DMG-069':'DMG-021'};
const facebookCompanions=Object.fromEntries(Object.entries(facebookCompanionIds).flatMap(([id,other])=>{
 const r=facebookRows.find(x=>x.id===other);
 if(!r||r.platform!=='YouTube'||r.archive_only!==false||r.political!==false||!isPubliclyExposable(r,'ledger'))return [];
 const p=playerFor(r.url);if(!p?.image)return [];
 return [[id,{url:r.url,image:p.image}]];
}));
const companionLabel={he:'גרסה מקבילה ב־YouTube · לא תמונה מפייסבוק',en:'Related YouTube edition · not a Facebook image',ru:'Версия на YouTube · не изображение из Facebook',ar:'نسخة على يوتيوب · ليست صورة من فيسبوك'};
const facebookCopy={
 he:['פייסבוק — הפרסומים שלי וההפצות שלהם','פרסומים מקוריים שלי והפצות בעמודים אחרים. נגן הפלטפורמה נפתח רק לפי בקשה; הזמינות תלויה בפייסבוק.','פרסום שלי','פרסום חיצוני','מדדים היסטוריים מהארכיון, לא נתוני זמן אמת'],
 en:['Facebook — my original posts and their distribution','My original publications and posts by other creators. The native player opens on request; availability depends on Facebook.','My publication','External publication','Historical archive observations, not live counters'],
 ru:['Facebook — мои публикации и их распространение','Мои публикации и материалы других авторов. Плеер открывается по запросу; доступность зависит от Facebook.','Моя публикация','Внешняя публикация','Исторические данные архива, не текущие счётчики'],
 ar:['فيسبوك — منشوراتي الأصلية وانتشارها','منشوراتي الأصلية ومنشورات ناشرين آخرين. يفتح المشغّل عند الطلب؛ يعتمد توفره على فيسبوك.','منشوري','منشور خارجي','ملاحظات تاريخية من الأرشيف، لا عدادات مباشرة']
};
// Exact public video IDs with dated creator-channel observations from vidIQ.
// Do not promote family/children-related entries without separate visual review.
const standoutVideoIds=['0O3tpLwJg4Y','OlRQXxjvTfA','aujS3Zi37Os','TwU-ZUez9tQ','u17wnYVB96o'];
const standoutOriginals=standoutVideoIds.map(id=>{
 const r=readRegistry('impact-public-posts-20261205.json').records.find(x=>x.id===id&&x.platform==='YouTube'&&x.source==='YouTube public uploads via vidIQ'&&x.asOf==='2026-12-07'&&x.url==='https://www.youtube.com/watch?v='+id);
 if(!r||!r.title||!Number.isFinite(r.metrics?.views)||gallerySeen.has(id))throw Error('Invalid standout original: '+id);
 const p=playerFor(r.url);if(!p?.image)throw Error('Missing source preview: '+id);
 gallerySeen.add(id);
 return {id,platform:'YouTube',kind:'video',account:'Igor Vepretski',title:r.title,url:r.url,player:p.url,image:p.image,metric:r.metrics,asOf:r.asOf};
});
const standoutCopy={
 he:['רגעים שהגיעו לאלפי צפיות','סרטונים מתוך הערוץ שלי, לפי תצפית מתוארכת.','צפיות','נתוני vidIQ'],
 en:['Moments that reached thousands of views','Original videos from my channel, with dated observations.','views','vidIQ observation'],
 ru:['Моменты с тысячами просмотров','Оригинальные видео моего канала с датированными показателями.','просмотров','Данные vidIQ'],
 ar:['لحظات حصدت آلاف المشاهدات','فيديوهات أصلية من قناتي مع رصد مؤرخ.','مشاهدة','رصد vidIQ']
};
const sourceOnlyCopy={he:'לפרסום המקורי · אין תמונת תצוגה מאושרת',en:'Original publication · no cleared preview image',ru:'Первоисточник · нет разрешённого изображения',ar:'المنشور الأصلي · لا توجد صورة معاينة مجازة'};
const archiveCountCopy={"he":"פרסומים מקוריים · תמונות מקור ונגנים לפי זמינות","en":"Original publications · previews and players where available","ru":"Оригинальные публикации · превью и плееры при наличии","ar":"منشورات أصلية · صور معاينة ومشغلات عند توفرها"};
const startonIds=new Set(['cRdXv2txHwA','s8aZjA0Kc2o','hMe1S0F_9EA','vGLT5uKnll0']);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=`<style data-seven-chapter-gallery>
.seven-chapter-gallery{box-sizing:border-box;margin:1.25rem auto 2.5rem;width:min(100% - 1.5rem,74rem);padding:clamp(1rem,3vw,2.5rem);background:#f6f1e6;color:#20271f;border-radius:12px;scroll-margin-top:5rem}
.seven-chapter-gallery *{box-sizing:border-box}
.seven-chapter-gallery h2{font-size:clamp(1.6rem,4vw,2.8rem);line-height:1.15;margin:0;color:#20271f!important;letter-spacing:normal}
.seven-chapter-gallery header p{margin:.65rem 0 1.4rem;color:#495343!important;line-height:1.6}
.seven-chapter-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}
.seven-chapter-card{display:flex;flex-direction:column;min-width:0;overflow:hidden;background:#fffdf7;border:1px solid #d8d3c7;border-radius:8px}
.seven-chapter-card>a:first-child{display:block;background:#252921}
.seven-chapter-card img{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;opacity:1!important;filter:none!important}
.seven-chapter-card .seven-source-only{min-height:7rem;display:flex;flex-direction:column;justify-content:center;padding:1rem;gap:.5rem;color:#fffdf7!important;text-decoration:none}.seven-source-only span{font-size:1.35rem;font-weight:700}.seven-source-only small{color:#eee9dd!important}.seven-chapter-card[data-release] img{aspect-ratio:1;object-fit:contain}
.seven-chapter-copy{padding:1rem;flex:1;display:flex;flex-direction:column;gap:.6rem}
.seven-chapter-copy small{font-size:.76rem;color:#56624c!important}
.seven-chapter-copy h3{font-size:clamp(1rem,2vw,1.3rem);line-height:1.4;letter-spacing:normal;color:#20271f!important;margin:0;overflow-wrap:anywhere}
.seven-chapter-actions{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:auto}
.seven-chapter-actions :is(a,button){display:inline-flex;align-items:center;min-height:44px;font:inherit;font-size:.86rem;padding:.45rem .6rem;border-radius:4px}
.seven-chapter-actions a{color:#354b32!important;text-decoration:underline}
.seven-chapter-actions button{color:#fffdf7;background:#252f23;border:1px solid #252f23;cursor:pointer}
.seven-gallery-jumps{display:flex;flex-wrap:wrap;gap:.65rem;margin:0 0 1rem}.seven-gallery-jumps a{display:inline-flex;align-items:center;min-height:44px;padding:.5rem .75rem;color:#f0dfbf!important;border:1px solid #8a795e;text-decoration:underline;border-radius:4px}#seven-visual-publications{scroll-margin-top:5rem}.seven-gallery-section{grid-column:1/-1;scroll-margin-top:5rem;font-size:clamp(1.25rem,3vw,2rem);color:#f5f0e6!important;margin:.7rem 0 0;padding:.5rem 0;border-bottom:1px solid #655c4e}
#original-facebook-gallery{background:#24241f;color:#f5f0e6;border:1px solid #655c4e}
#original-facebook-gallery h2,#original-facebook-gallery .seven-chapter-copy h3{color:#f5f0e6!important}
#original-facebook-gallery header p,#original-facebook-gallery .seven-chapter-copy small{color:#d3c6b2!important}
#original-facebook-gallery .seven-chapter-card{background:#302e28;border-color:#655c4e}
#original-facebook-gallery .seven-chapter-actions a{color:#f0dfbf!important}
#original-facebook-gallery .seven-chapter-actions button{background:#e1cba5;color:#252119;border-color:#e1cba5}
#original-facebook-gallery .seven-facebook-companion{display:block;background:#181815;color:#f0dfbf!important;text-decoration:none}
#original-facebook-gallery .seven-facebook-companion small{display:block;padding:.65rem;line-height:1.4}
#original-facebook-gallery .seven-chapter-card:has(button[aria-expanded="true"]){grid-column:1/-1}
#original-facebook-gallery .seven-media-slot{width:min(100%,56rem);margin:auto}
.facebook-archive-observation{display:flex;flex-direction:column;gap:.25rem;margin:0;font-size:.9rem;overflow-wrap:anywhere}.seven-chapter-gallery [hidden]{display:none!important}
.seven-chapter-gallery iframe{width:100%;display:block;border:0;min-height:160px;aspect-ratio:16/9}
.seven-chapter-card[data-release] iframe{aspect-ratio:auto;height:352px}
.seven-chapter-gallery :focus-visible{outline:3px solid #52664c;outline-offset:3px}
@media(max-width:850px){.seven-chapter-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.seven-chapter-grid{grid-template-columns:minmax(0,1fr)}.seven-chapter-gallery{padding:.85rem}.seven-chapter-copy{padding:.85rem}}

/* Editorial screening room: keep the existing gallery, but give the newly surfaced films a cinematic lead. */
#original-media-gallery{background:#24241f;color:#f5f0e6;border:1px solid #5a5145;border-radius:12px}
#original-media-gallery h2,#original-media-gallery .seven-chapter-copy h3{color:#f5f0e6!important}
#original-media-gallery header p,#original-media-gallery .seven-chapter-copy small{color:#d3c6b2!important}
#original-media-gallery .seven-chapter-card{background:#302e28;border-color:#655c4e}
#original-media-gallery .seven-chapter-card>a:first-child{background:#181815}
#original-media-gallery .seven-chapter-actions a{color:#f0dfbf!important}
#original-media-gallery .seven-chapter-actions button{background:#e1cba5;color:#252119;border-color:#e1cba5}
#original-media-gallery .seven-chapter-card[data-featured-original] img{aspect-ratio:16/9;object-fit:contain}
#original-media-gallery .seven-chapter-card[data-featured-original] h3{font-size:clamp(1.15rem,2.1vw,1.7rem)}
#original-media-gallery .seven-chapter-card[data-featured-original] .seven-chapter-copy{padding:clamp(.85rem,2vw,1.5rem)}
#original-media-gallery .seven-chapter-card:has(button[aria-expanded="true"]){grid-column:1/-1}
#original-media-gallery .seven-chapter-card:has(button[aria-expanded="true"]) .seven-media-slot{max-width:62rem;width:100%;margin:auto}
#original-media-gallery :focus-visible{outline-color:#e1cba5}
@media(min-width:851px){
 #original-media-gallery .seven-chapter-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
 #original-media-gallery .seven-chapter-card[data-featured-original]:first-child{grid-column:span 2;grid-row:span 2}
 #original-media-gallery .seven-chapter-card[data-featured-original]:nth-child(2),#original-media-gallery .seven-chapter-card[data-featured-original]:nth-child(3){grid-column:span 2}
 #original-media-gallery .seven-chapter-card[data-featured-original]:not(:first-child) .seven-chapter-copy{padding:.85rem 1rem}
 #original-media-gallery .seven-chapter-card[data-featured-original]:first-child:has(button[aria-expanded="true"]){grid-column:1/-1;grid-row:auto}
 #original-media-gallery .seven-chapter-card[data-featured-original]:nth-child(n+2):has(button[aria-expanded="true"]){grid-column:1/-1}
}
</style>`;
export function chapterGallery(locale,route,facebookTheme=null){
 const t=texts[locale], candidates=route==='standouts'?standoutOriginals:route==='facebook'?facebookOriginals.filter(r=>!facebookTheme||facebookThemeById.get(r.id)===facebookTheme):route==='influence'?records.filter(r=>r.kind==='music'):route==='starton'?[...records.filter(r=>startonIds.has(r.id)),...additionalOriginals.filter(r=>r.editorialTheme==='starton')]:[...featuredOriginals.filter(r=>!records.some(x=>x.id===r.id)),...records,...additionalOriginals,...archiveOriginals,...creatorVideos,...creatorReels,...reviewedPersonalReels];
 const selection=route==='media'?[...candidates.filter(r=>r.image),...candidates.filter(r=>!r.image).sort((a,b)=>Number(Boolean(b.metricSource))-Number(Boolean(a.metricSource)))]:candidates;
 const previewCount=selection.filter(r=>r.image).length;
 const splitCopy={he:['תמונות וקטעי וידאו','פרסומים נוספים לצפייה לפי דרישה'],en:['Images and films','More publications on demand'],ru:['Изображения и видео','Другие публикации по запросу'],ar:['صور ومقاطع فيديو','منشورات إضافية عند الطلب']}[locale];
 const mediaNav=route==='facebook'?'<nav class="seven-gallery-jumps" aria-label="Facebook">'+facebookGroups.filter(([theme])=>!facebookTheme||theme===facebookTheme).map(([theme,ids])=>'<a href="#facebook-theme-'+theme+'">'+esc(facebookThemeCopy[locale][theme])+' · '+ids.length+'</a>').join('')+'</nav>':route==='media'?'<nav class="seven-gallery-jumps" aria-label="'+esc(archiveCountCopy[locale])+'"><a href="#seven-visual-publications">'+previewCount+' · '+esc(splitCopy[0])+'</a><a href="#seven-on-demand-publications">'+(selection.length-previewCount)+' · '+esc(splitCopy[1])+'</a></nav>':'';
 const offset=route==='influence'?2:route==='starton'?4:0;
 const id='original-'+route+'-gallery';
 const cards=selection.map((r,i)=>{
  const slot=id+'-'+i,href=esc(r.url),title=esc(r.title),image=esc(r.image);
  const fbTheme=route==='facebook'?facebookThemeById.get(r.id):null;
  const themeHeader=fbTheme&&(i===0||facebookThemeById.get(selection[i-1].id)!==fbTheme)?'<h3 class="seven-gallery-section" id="facebook-theme-'+fbTheme+'">'+esc(facebookThemeCopy[locale][fbTheme])+'</h3>':'';
  const lang=/[\u0590-\u05ff]/u.test(r.title)?'he':/[\u0400-\u04ff]/u.test(r.title)?'ru':/[\u0600-\u06ff]/u.test(r.title)?'ar':'en';
  const original='<span data-ya-original lang="'+lang+'" dir="auto">'+title+'</span>';
  const accessible=esc(t[7]+' ? '+r.platform);
  const fb=route==='facebook'?facebookCopy[locale]:null;
  const so=route==='standouts'?standoutCopy[locale]:null;
  const account=r.account==='סטטוסים מצייצים / lan2lan.sta2sim'&&locale!=='he'?'Statusim Metzaytzim / lan2lan.sta2sim':r.account;
  const standoutObservation=so?'<p class="facebook-archive-observation"><strong>'+esc(new Intl.NumberFormat(locale).format(r.metric.views)+' '+so[2])+'</strong><small>'+esc(so[3]+' · '+r.asOf)+'</small></p>':'';

  const metricLabels={he:['צפיות','לייקים','תגובות','שיתופים','שמירות'],en:['views','likes','comments','shares','saves'],ru:['просмотры','лайки','комментарии','репосты','сохранения'],ar:['مشاهدات','إعجابات','تعليقات','مشاركات','حفظ']}[locale];
  const previewNote=r.previewLabel?'<small>'+esc({he:'צילום מסך מהפרסום המקורי · 15.12.2026',en:'Original publication preview screenshot · 2026-12-15',ru:'Снимок превью оригинальной публикации · 15.12.2026',ar:'لقطة شاشة لمعاينة المنشور الأصلي · 2026-12-15'}[locale])+'</small>':'';
  const personalObservation=r.metricSource?'<p class="facebook-archive-observation"><small>'+esc(r.metricSource+' · '+r.asOf)+'</small><span>'+['views','likes','comments','shares','saves'].map((key,j)=>'<bdi>'+esc(new Intl.NumberFormat(locale).format(r.metric[key])+' '+metricLabels[j])+'</bdi>').join(' · ')+'</span></p>':'';
  const relation=fb?'<small>'+esc(fb[r.relation==='external'?3:2])+'</small>':'';
  const observation=fb&&Object.keys(r.metric||{}).length?'<p class="facebook-archive-observation"><small>'+esc(fb[4])+' · 2026-08-20</small><span dir="ltr">'+esc(Object.entries(r.metric).filter(([key,value])=>['views','likes_reactions','comments'].includes(key)&&Number.isFinite(value)).map(([key,value])=>new Intl.NumberFormat(locale).format(value)+' '+key.replace('_',' / ')).join(' · '))+'</span></p>':'';

  const companion=fb?facebookCompanions[r.id]:null;
  const companionVisual=companion?'<a class="seven-facebook-companion" href="'+esc(companion.url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(companion.image)+'" alt="" loading="lazy" decoding="async" width="480" height="360"><small>'+esc(companionLabel[locale])+' ↗</small></a>':'';
  const player=r.player?' data-seven-embed="'+esc(r.player)+'" data-seven-player-title="'+accessible+'"':'';
  const button=r.player?'<button type="button" data-seven-play data-seven-close="'+esc(t[8])+'" aria-expanded="false" aria-controls="'+slot+'" hidden>'+esc(t[7])+' ▶</button>':'';
  return themeHeader+(route==='media'&&i===previewCount?'<h3 class="seven-gallery-section" id="seven-on-demand-publications">'+esc(splitCopy[1])+'</h3>':'')+'<article class="seven-chapter-card"'+(r.kind==='music'?' data-release':'')+(r.featured===true?' data-featured-original':'')+player+'>'+(companionVisual|| (r.image?'<a href="'+href+'" aria-labelledby="'+slot+'-title" target="_blank" rel="noopener noreferrer"><img src="'+image+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="480" height="360"></a>':'<a class="seven-source-only" href="'+href+'" target="_blank" rel="noopener noreferrer"><span>'+esc(r.platform)+'</span><small>'+esc(sourceOnlyCopy[locale])+' ↗</small></a>'))+'<div class="seven-chapter-copy"><small dir="auto">'+esc(r.platform+' · '+account+(r.date?' · '+r.date:''))+'</small><h3 id="'+slot+'-title" dir="auto">'+original+'</h3>'+relation+observation+standoutObservation+personalObservation+previewNote+'<div class="seven-chapter-actions">'+button+'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+esc(t[6])+' ↗</a></div></div>'+(r.player?'<div class="seven-media-slot" id="'+slot+'" hidden></div>':'')+'</article>';
 }).join('');
 return '<section id="'+id+'" class="seven-chapter-gallery" aria-labelledby="'+id+'-title"><header><h2 id="'+id+'-title">'+esc(route==='standouts'?standoutCopy[locale][0]:route==='facebook'?(facebookTheme?facebookThemeCopy[locale][facebookTheme]:facebookCopy[locale][0]):t[offset])+'</h2><p>'+esc(route==='standouts'?standoutCopy[locale][1]:route==='facebook'?facebookCopy[locale][1]:t[offset+1])+'</p>'+(route==='media'?'<p class="seven-archive-count">'+selection.length+' · '+esc(archiveCountCopy[locale])+'</p>':'')+mediaNav+'</header><div class="seven-chapter-grid"'+(route==='media'?' id="seven-visual-publications"':'')+'>'+cards+'</div></section>';
}
export async function installChapterGalleries(out){
 for(const locale of locales){
  for(const route of ['media','influence','starton','journey','create','library']){
   const f=path.join(out,locale==='he'?'':locale,route,'index.html');let h=await fs.readFile(f,'utf8');
   if(!/<main\b[^>]*>/.test(h)||!h.includes('</head>'))throw Error('Missing chapter target '+locale+'/'+route);
   const scoped={create:'creation',library:'voice'}[route];
   const gallery=scoped?chapterGallery(locale,'facebook',scoped):route==='journey'?serviceArchive(locale):(['media','influence'].includes(route)?chapterGallery(locale,'facebook')+chapterGallery(locale,'standouts'):'')+chapterGallery(locale,route);
   if(route==='journey'&&h.includes('id="service-archive"'))continue;
   // Insert at a balanced top-level boundary, never inside an existing section.
   const main=h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
   if(!main)throw Error('Missing main body '+locale+'/'+route);
   const body=main[1];let at=0;
   try{at=topLevelChildren(body)[0]?.end||0;}catch{at=0;}
   const offset=main.index+main[0].indexOf('>')+1+at;
   h=h.slice(0,offset)+gallery+h.slice(offset);
   const runtime=h.includes('/scripts/media-facades-20261204.js')?'':'<script src="/scripts/media-facades-20261204.js" defer></script>';
   h=h.replace('</head>',(route==='journey'?serviceStyle:css)+runtime+'</head>');
   if(route==='influence'){const music=h.indexOf('id="music-archive"');if(music<0)throw Error('Missing music archive');const at=h.indexOf('</header>',music);if(at<0)throw Error('Missing music header');const link={he:'עוד קטעי מוזיקה וקצב מהפייסבוק שלי',en:'More music and rhythm from my Facebook',ru:'Ещё музыка и ритм из моего Facebook',ar:'المزيد من الموسيقى والإيقاع من فيسبوك الخاص بي'}[locale];h=h.slice(0,at)+'<p><a href="#facebook-theme-music">'+esc(link)+' ↗</a></p>'+h.slice(at);}
   await fs.writeFile(f,h,'utf8');
  }
 }
}
