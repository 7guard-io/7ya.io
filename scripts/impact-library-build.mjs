import {mergeMetaEdition} from './meta-edition.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {playerFor} from './publication-atlas-build.mjs';
import {topLevelChildren} from './compact-personal-experience.mjs';
import {refreshPublishedTikTok,snapshotDate} from './metricool-public-refresh-20261206.mjs';
import {refreshReviewedInstagram,mergeReviewedMetaMedia} from './metricool-meta-refresh-20261214.mjs';

const copy={
 he:['פוסטים בולטים והשפעה לאורך השנים','מה פרסמתי, איך הקהל הגיב, ואילו סיפורים עברו לעמודים אחרים.','לכל הפרסומים והמדדים','הפרסומים הבולטים עם נתונים','לארכיון ומסננים','חיפוש לפי כותרת','כל הפלטפורמות','כל סוגי הפרסום','מקורי','הפצה חיצונית','עוד פרסומים','לפתיחה במקור','צילומי מצב, לא מדדים חיים ולא ספירה של אנשים ייחודיים. לא מחברים צפיות בין פלטפורמות.','YouTube: פלייליסט ההעלאות הציבוריות. TikTok: פוסטים שנמצאו דרך חשבון אחד ב־2026. פייסבוק ואינסטגרם: מקורות ציבוריים שנאספו עד כה, לא כל החשבונות או השנים.','אין מדד מאומת לפרסום','צפיות','לייקים','תגובות','שיתופים','שמירות','תגובות־רגש','צילומי מצב לפרסום','פתיחת רשימת הפרסומים','אין התאמות','פרסומים','המסע המלא','ציר ההשפעה','הפרסומים לא נטענו. אפשר לנסות שוב או לפתוח את המקורות.'],
 en:['Standout posts and impact over time','What I published, how people responded, and which stories were picked up by other pages.','See posts and metrics','Standout posts with evidence','Archive and filters','Search by title','All platforms','All publication types','Original','Reposted by others','More posts','Open original source','Dated snapshots, not live counters or unique people. Views are not added across platforms.','YouTube: public uploads playlist. TikTok: posts available from one account in 2026. Facebook and Instagram: public sources found so far, not every account or year.','No verified metric for this post','views','likes','comments','shares','saves','reactions','post-level snapshots','Open searchable archive','No matches','posts','The full journey','Impact timeline','The archive could not load. Try again or open the original sources.'],
 ru:['Заметные публикации и отклик за разные годы','Что я публиковал, как отвечали люди и какие истории подхватывали другие страницы.','Публикации и показатели','Заметные публикации с данными','Архив и фильтры','Поиск по заголовку','Все платформы','Все типы публикаций','Оригинал','Публикация на другой странице','Ещё публикации','Открыть источник','Снимки показателей, а не текущие счётчики или число уникальных людей. Просмотры разных платформ не складываются.','YouTube: список публичных загрузок. TikTok: доступные публикации одного аккаунта за 2026 год. Facebook и Instagram: найденные публичные источники, не все аккаунты и годы.','Нет подтверждённых показателей','просмотров','лайков','комментариев','репостов','сохранений','реакций','снимки по публикациям','Открыть архив с поиском','Нет совпадений','публикаций','Весь путь','Хронология отклика','Архив не загрузился. Повторите попытку или откройте источники.'],
 ar:['أبرز المنشورات والأثر عبر السنوات','ما نشرته، وكيف تفاعل الجمهور، وأي القصص أعادت صفحات أخرى نشرها.','المنشورات والمؤشرات','منشورات بارزة ببيانات موثقة','الأرشيف والتصفية','البحث في العناوين','كل المنصات','كل أنواع المنشورات','أصلي','إعادة نشر من جهة أخرى','المزيد من المنشورات','فتح المصدر الأصلي','لقطات مؤرخة وليست عدادات مباشرة أو أعداد أشخاص فريدين. لا نجمع المشاهدات بين المنصات.','يوتيوب: قائمة المقاطع العامة. تيك توك: المنشورات المتاحة من حساب واحد في 2026. فيسبوك وإنستغرام: المصادر العامة المتاحة حتى الآن، لا جميع الحسابات أو السنوات.','لا توجد مؤشرات موثقة لهذا المنشور','مشاهدات','إعجابات','تعليقات','مشاركات','حفظ','تفاعلات','لقطات لكل منشور','فتح الأرشيف القابل للبحث','لا نتائج مطابقة','منشورات','المسيرة كاملة','التسلسل الزمني للأثر','تعذر تحميل الأرشيف. حاول مرة أخرى أو افتح المصادر الأصلية.']
};
const keys=['views','likes','comments','shares','saves','reactions','plays','impressions'];
const playCopy={he:'הפעלות',en:'plays',ru:'воспроизведений',ar:'مرات تشغيل'};
const sampleCopy={he:'סיכום הפוסטים הזמינים מחשבון TikTok אחד (2026)',en:'Totals across the available posts from one TikTok account (2026)',ru:'Итоги по доступным публикациям одного аккаунта TikTok (2026)',ar:'إجمالي المنشورات المتاحة من حساب تيك توك واحد (2026)'};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const original=value=>'<span data-ya-original lang="'+(/[\u0590-\u05ff]/u.test(String(value))?'he':/[\u0400-\u04ff]/u.test(String(value))?'ru':/[\u0600-\u06ff]/u.test(String(value))?'ar':'en')+'" dir="auto">'+esc(value)+'</span>';
const fmt=(n,l)=>new Intl.NumberFormat(l).format(n);
const impressionsCopy={he:'חשיפות',en:'impressions',ru:'показы',ar:'مرات الظهور'};
const stamp=x=>/^\d{4}-\d{2}(?:-\d{2})?$/.test(x??'')?x:null;
const file='impact-public-posts-20261205.json';
const prepared='impact-archive-20261205.json';

export function directPost(raw){
  try {
    const u=new URL(raw); if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
    const h=u.hostname.replace(/^(www\.|m\.)/,''); const p=u.pathname;
    if(h==='youtube.com'||h==='youtu.be') {
      const id=h==='youtu.be'?p.slice(1):u.searchParams.get('v')||p.match(/^\/(?:shorts|embed)\/([^/]+)\/?$/)?.[1];
      if(/^[\w-]{11}$/.test(id??''))return ['YouTube',id,'https://www.youtube.com/watch?v='+id];
    }
    if(h==='tiktok.com') {
      const m=p.match(/^\/@([\w.]+)\/video\/(\d{18,20})\/?$/);
      if(m)return ['TikTok',m[2],'https://www.tiktok.com/@'+m[1]+'/video/'+m[2]];
    }
    if(h==='instagram.com') {
      const m=p.match(/^\/(p|reel|tv)\/([\w-]+)\/?$/);
      if(m)return ['Instagram',m[2],'https://www.instagram.com/'+m[1]+'/'+m[2]+'/'];
    }

    if(h==='linkedin.com'){
      const decoded=decodeURIComponent(p);
      const m=decoded.match(/^\/feed\/update\/urn:li:(?:activity|share|ugcPost):(\d{19})\/?$/)||decoded.match(/^\/posts\/[\s\S]+-activity-(\d{19})-[\w-]+\/?$/);
      if(m)return ['LinkedIn',m[1],'https://www.linkedin.com/feed/update/urn:li:activity:'+m[1]+'/'];
    }
    if(h==='theoptimist.news'&&p==='/the-door-is-digital-the-change-is-human/')return ['Press','optimist-20260922','https://theoptimist.news'+p];
    if(h==='podomatic.com'&&p==='/podcasts/learningc2023/episodes/2024-01-22T23_00_00-08_00')return ['Podcast','minds-20240122','https://www.podomatic.com'+p];
    if(h==='facebook.com') {
      const m=p.match(/^\/(?:reel\/|[\w.-]+\/(?:posts|videos|photos)\/(?:[^/]+\/)*)(\d+|pfbid[a-zA-Z0-9]+)\/?$/i);
      if(m)return ['Facebook',m[1],'https://www.facebook.com'+p];
    }
  }catch{}
  return null;
}

export function compileImpact(uploads,corpus){
  const posts=new Map();
  for (const x of [...uploads,...corpus.filter(x=>!x.archive_only&&typeof x.owned==='boolean')]){
    const parsed=directPost(x.url);if(!parsed||!x.title)continue;
    const [platform,id,url]=parsed;
    const asOf=stamp(x.asOf??x.metric_as_of),source=x.source??x.metric_source;
    const metrics=asOf&&source?Object.fromEntries(keys.flatMap(k=>{let n=x.metrics?.[k]??(k==='reactions'?x.metrics?.likes_reactions:undefined);return Number.isSafeInteger(n)&&n>=0?[[k,n]]:[]})):{};
    const dated=Object.keys(metrics).length>0;
    // Do not expand the visibility of identifying details about children just because an older caption used a name.
    const title=x.id==='facebook-preschool-story-hohavim'||x.id==='facebook-preschool-story-statusim-2023'?'תחילת השבוע הגננת מתקשרת':String(x.title).trim().slice(0,220);
    const reviewed=(/^li-public-\d{19}$/.test(x.id)||['press-optimist-20260922','podomatic-minds-20240122'].includes(x.id));
    const row={platform,id,url,title,owner:x.owned!==false,...(reviewed?{publisher:x.source_note,summary:x.summary}:{}),...(Number.isSafeInteger(x.durationSeconds)&&x.durationSeconds>0?{durationSeconds:x.durationSeconds}:{}),date:/^\d{4}(?:-\d{2}-\d{2})?$/.test(x.date??'')?x.date:null,...(dated?{asOf,source,metrics}:{})};
    const key=platform+':'+id;const before=posts.get(key);
    if(!before){posts.set(key,row);continue;}
    const useNew=row.asOf&&(!before.asOf||row.asOf>before.asOf);
    posts.set(key,{...before,date:before.date||row.date,...(useNew?{asOf:row.asOf,source:row.source,metrics:row.metrics}:{})});
  }
  return [...posts.values()];
}
// Only these reviewed public interviews may enter this projection. Keep raw
// evidence observations separate from the historical upload snapshot.
const reviewedInterviewIds=new Map([
 ['ASlpxqylMSg',false],['fZklLCu7jKc',false],
 ['zx2JmfcHoL0',true],['qOt4MSs7aOg',true]
]);
export function mergeInterviewObservations(rows,observations){
 const all=new Map(rows.map(r=>[r.platform+':'+r.id,r]));
 for(const x of observations){
  const p=directPost(x.url);
  if(!p||p[0]!=='YouTube'||p[1]!==x.id||!reviewedInterviewIds.has(x.id)||
     x.owned!==reviewedInterviewIds.get(x.id)||x.public_projection!=='pending release and media verification'||
     x.verification?.method!=='public video metadata returned by exact ID; title, publisher, description and original thumbnail reference returned'||
     x.verification?.checked_at!==x.metric_as_of||!/^\d{4}-\d{2}-\d{2}$/.test(x.metric_as_of??'')||
     typeof x.title!=='string'||typeof x.publisher!=='string'||x.metric_source!=='vidIQ public YouTube video metadata by exact video ID')continue;
  const metrics=Object.fromEntries(['views','likes','comments'].flatMap(k=>Number.isSafeInteger(x.metrics?.[k])&&x.metrics[k]>=0?[[k,x.metrics[k]]]:[]));
  if(!Object.keys(metrics).length)continue;
  const key='YouTube:'+x.id,old=all.get(key);
  const date=/^\d{4}-\d{2}-\d{2}T/.test(x.published_at??'')?x.published_at.slice(0,10):null;
  const d=String(x.duration??'').match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  const durationSeconds=d?Number(d[1]||0)*3600+Number(d[2]||0)*60+Number(d[3]||0):0;
  const newer=!old?.asOf||x.metric_as_of>old.asOf;
  all.set(key,{...old,platform:'YouTube',id:x.id,url:p[2],title:x.title.slice(0,220),owner:x.owned,publisher:x.publisher.slice(0,100),
    date:date||old?.date||null,...(durationSeconds>0?{durationSeconds}:{}),
    ...(newer?{asOf:x.metric_as_of,source:x.metric_source,metrics}:{})});
 }
 return [...all.values()];
}


/* Recover public objects into the existing archive, not a second feed.
   A reviewed embed endpoint is not proof of playback or a new counter.
   Indexed links without reviewed media remain source-only. */
const recoveredAccounts={
 Facebook:new Set(['/vepretski7']),
 Instagram:new Set(['@igor.vepretski','@vepretski.igor']),
 YouTube:new Set(['@igor.vepretski'])
};
const facebookHistoryIds=['DMG-068','DMG-290','DMG-300','DMG-308','DMG-310','DMG-320','DMG-336','DMG-170','DMG-177','DMG-178','DMG-179','DMG-085','DMG-061','DMG-065','DMG-051','DMG-052','DMG-054','DMG-057','DMG-064'];
const recoveredFamilyIds=new Set(['894091596665017','646422547522809','646422504189480','845465793615751','665346958945279','845465816949082','pfbid02FW4Q9ZWvN8K1Q6vpSy9ndnDiXPYgRbEs59JC2XANo2dSnhufQJbxRVWoXzdkcfa9l','pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl']);
export function mergeRecoveredPublicMedia(rows,reviewed,ledger){
 const all=new Map(rows.map(r=>[r.platform+':'+r.id,r]));
 for(const r of reviewed){
  const p=directPost(r.url),account=recoveredAccounts[r.platform];
  if(!p||p[0]!==r.platform||p[1]!==r.id||!account?.has(r.account)||!r.title||r.archive_only||typeof r.evidence!=='string'||!/official/i.test(r.evidence))continue;
  const key=p[0]+':'+p[1],old=all.get(key);
  if(old?.owner===false)continue;
  const player=playerFor(p[2]);if(!player||!r.player)continue;
  // Require the reviewed media URL to match the exact source object.
  let target;
  try{target=new URL(r.player);}catch{continue;}
  if(target.protocol!=='https:'||target.username||target.password||target.port)continue;
  if(p[0]==='Facebook'){
   let src;try{src=new URL(target.searchParams.get('href'))}catch{continue;}
   if(target.hostname!=='www.facebook.com'||target.pathname!=='/plugins/video.php'||directPost(src.href)?.[1]!==p[1]||src.hostname!=='www.facebook.com')continue;
  }else if(target.href!==new URL(player.url).href)continue;
  const date=/^\d{4}-\d{2}-\d{2}$/.test(r.date??'')?r.date:null;
  all.set(key,{...(old||{platform:p[0],id:p[1],url:p[2],title:String(r.title).slice(0,220),owner:true,date}),date:old?.date||date,recovery:'reviewed-media',reviewedAt:['2026-12-14','2026-12-15'].includes(r.reviewedAt)?r.reviewedAt:'2026-12-08',media:{embed:player.url,...(player.image?{poster:player.image}:{})}});
 }
 for(const id of facebookHistoryIds){
  const r=ledger.find(x=>x.id===id&&x.archive_only===false&&x.source_class==='public-url'&&x.platform==='Facebook');
  const p=r&&directPost(r.url);if(!p||!r.title||!r.publisher||!r.verification)continue;
  const key=p[0]+':'+p[1],old=all.get(key);
  if(old?.recovery==='reviewed-media')continue;
  const mine=/^owned\b/.test(r.relationship||'');
  const external=/^(external|brand publisher|record-label|StartOn Facebook)/.test(r.relationship||'');
  if(!mine&&!external)continue;
  if(old&&old.owner!==mine)continue;
  // No metric is copied from legacy undated or ambiguous ledger observations.
  const date=/^\d{4}-\d{2}-\d{2}$/.test(r.date??'')?r.date:null;
  all.set(key,{...(old||{platform:'Facebook',id:p[1],url:p[2],title:String(r.title).slice(0,220),owner:mine,date}),publisher:r.publisher,recovery:'indexed-source',...(!old?{sourceOnly:true}:{}),date:old?.date||date});
 }
 for(const [key,r] of all)if(r.platform==='Facebook'&&recoveredFamilyIds.has(r.id)){
  const {media,...safe}=r;all.set(key,{...safe,sourceOnly:true,title:['894091596665017','646422547522809','646422504189480','845465793615751','665346958945279','845465816949082','pfbid02FW4Q9ZWvN8K1Q6vpSy9ndnDiXPYgRbEs59JC2XANo2dSnhufQJbxRVWoXzdkcfa9l'].includes(r.id)?'תחילת השבוע הגננת מתקשרת':r.title});
 }
 return [...all.values()];
}
const recoveryCopy={
 he:['עוד מהארכיון המקורי','מקורות שנבדקו בעבר, לצד קישורים מאונדקסים. נגן זמין אינו אישור שהווידאו יתנגן; אין דירוג ללא מדד.','נגן מקור נבדק · 08.12.2026 · הפעלה לא אומתה','קישור ארכיוני · אין אימות נגינה עדכני','עוד פרסומים מהמקור'],
 en:['More from the original archive','Previously reviewed media and indexed source links. An embed endpoint is not verified playback; undated counters are not rankings.','Source embed reviewed · 2026-12-08 · playback unverified','Indexed source · current playback not verified','More original publications'],
 ru:['Ещё из оригинального архива','Ранее проверенные адреса медиа и индексированные ссылки. Адрес плеера не гарантирует воспроизведение; без датированных метрик нет рейтинга.','Адрес плеера проверен · 08.12.2026 · воспроизведение не подтверждено','Архивная ссылка · воспроизведение не проверено','Ещё оригинальные публикации'],
 ar:['المزيد من الأرشيف الأصلي','وسائط راجعت روابطها سابقاً وروابط مؤرشفة. توفر المشغّل لا يثبت التشغيل؛ ولا ترتيب دون مؤشر مؤرخ.','رابط المشغّل مراجع · 08.12.2026 · التشغيل غير مؤكد','رابط مؤرشف · التشغيل غير مؤكد','المزيد من المنشورات الأصلية']
};
export function recoveredMediaPanel(rows,l,c,exclude=[]){
 const t=recoveryCopy[l],seen=new Set(exclude.map(r=>r.platform+':'+r.id));
 const available=rows.filter(r=>r.recovery&&!seen.has(r.platform+':'+r.id));
 if(!available.length)return '';
 const groups=['Facebook','Instagram','YouTube'].map(platform=>{
  const items=available.filter(r=>r.platform===platform).sort((a,b)=>Number(b.recovery==='reviewed-media')-Number(a.recovery==='reviewed-media')||(b.date||'').localeCompare(a.date||''));
  if(!items.length)return '';
  const render=r=>card(r,l,c).replace('</article>',()=>'<p class="yi-meta">'+esc(r.recovery==='reviewed-media'?t[2].replace('08.12.2026',r.reviewedAt==='2026-12-15'?'15.12.2026':r.reviewedAt==='2026-12-14'?'14.12.2026':'08.12.2026').replace('2026-12-08',r.reviewedAt||'2026-12-08'):t[3])+'</p></article>');
  const lead=platform==='Facebook'?items.slice(0,6):items.slice(0,3);
  const rest=items.slice(lead.length);
  return '<section data-recovery-platform="'+platform+'"><h4>'+platform+' · '+esc(t[0])+'</h4><div class="yi-grid">'+lead.map(render).join('')+'</div>'+(rest.length?'<details><summary>'+esc(t[4])+' · '+fmt(rest.length,l)+'</summary><div class="yi-grid">'+rest.map(render).join('')+'</div></details>':'')+'</section>';
 }).join('');
 return '<div class="yi-recovery" data-recovered-media><h3>'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p>'+groups+'</div>';
}

export function standout(rows){
  return [['Facebook','reactions'],['Instagram','plays'],['TikTok','views'],['YouTube','views'],['LinkedIn','comments']]
    .flatMap(([p,k])=>rows.filter(r=>r.platform===p&&r.metrics?.[k]>0).sort((a,b)=>b.metrics[k]-a.metrics[k]).slice(0,2));
}

const metaCopy={
 he:['פייסבוק ואינסטגרם — הפרסומים שהגיעו לקהל רחב','מדדי עבר ממקורות מתועדים; לא דירוג מלא ולא נתונים חיים.','לפסיפס הפוסטים הבולטים'],
 en:['Facebook and Instagram — posts that reached a wide audience','Historical observations from documented sources; not a complete ranking or live counters.','Explore standout posts'],
 ru:['Facebook и Instagram — публикации с широким откликом','Исторические показатели из документированных источников; не полный рейтинг и не текущие счётчики.','Смотреть заметные публикации'],
 ar:['فيسبوك وإنستغرام — منشورات وصلت إلى جمهور واسع','مؤشرات تاريخية من مصادر موثقة؛ ليست ترتيباً شاملاً أو عدادات مباشرة.','استكشف أبرز المنشورات']
};
const metaLedgerIds=new Set(['DMG-045','DMG-046','DMG-159']);
const metaPostIds=new Set(['DQMkhhJjA_f','DEao4K9CT5w','CoXykBwq3Zr','CsnfS5WoSw8','Co4HKRLoack','pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl','1069464309366360','1247048263980665','1236100457341531']);
export function collectMetaStandouts(rows,ledger){
 const legacy=ledger.filter(r=>metaLedgerIds.has(r.id)&&r.archive_only===false&&r.source_class==='public-url'&&r.platform==='Facebook').flatMap(r=>{
  const m=String(r.date).match(/^(?:captured|publicly indexed) (\d{4}-\d{2}-\d{2})$/);
  if(!m)return [];
  return [{...r,owned:r.relationship.startsWith('owned '),date:null,asOf:m[1],source:r.verification}];
 });
 const all=new Map(rows.map(r=>[r.platform+':'+r.id,r]));
 for(const r of compileImpact(legacy,[])){
  const key=r.platform+':'+r.id, prior=all.get(key);
  if(!prior?.asOf||r.asOf>prior.asOf)all.set(key,r);
 }
 return [...all.values()].filter(r=>metaPostIds.has(r.id)&&['Instagram','Facebook'].includes(r.platform)&&r.asOf&&r.source&&r.metrics)
 .sort((a,b)=>a.platform.localeCompare(b.platform)||((b.metrics.plays??b.metrics.views??0)-(a.metrics.plays??a.metrics.views??0))||((b.metrics.likes??b.metrics.reactions??0)-(a.metrics.likes??a.metrics.reactions??0)));
}


const metaVoices={
 'facebook-fatherhood-statusim':['צודק לגמרי.','פוסט מעולה. חזק','מהמם ומדויק!'],
 'instagram-russian-identity-statusim':['אוהבים אותך','גישה מדהימה','איגור התותח, המלא השראה וחסד.'],
 'instagram-fatherhood-statusim-20230220':['בול!!!!','כל הכבוד על הפוסט']
};
const voicesCopy={
 he:['קולות מהקהל','תגובות אוהדות נבחרות מתוך הפרסומים המקוריים; אינן מדגם מייצג של כלל התגובות.','מפת העשייה המתועדת','מיקומי אירועים ופעילות, לא מיקום הקהל.','למפה','למקור','חולון — StartOn וג׳סי כהן','לוד — הרצאה בבית ספר','ירושלים — תיעוד StartOn בבית הנשיא'],
 en:['Voices from the audience','Selected supportive comments from original publications, not a representative sample of all responses.','Map of documented activity','Locations of events and work, not audience geography.','Map','Source','Holon — StartOn and Jesse Cohen','Lod — school talk','Jerusalem — StartOn at the Presidential Residence'],
 ru:['Голоса аудитории','Избранные положительные комментарии из исходных публикаций, не репрезентативная выборка.','Карта документированных событий','Места событий и деятельности, а не география аудитории.','Карта','Источник','Холон — StartOn и Джесси Коэн','Лод — выступление в школе','Иерусалим — StartOn в резиденции президента'],
 ar:['أصوات الجمهور','تعليقات داعمة مختارة من المنشورات الأصلية، وليست عينة ممثلة لجميع الردود.','خريطة النشاط الموثق','أماكن الأحداث والنشاط، لا أماكن الجمهور.','الخريطة','المصدر','حولون — StartOn وجيسي كوهين','اللد — محاضرة مدرسية','القدس — توثيق StartOn في مقر الرئيس']
};
const activityPlaces=[
 ['Holon',32.0114,34.7748,'https://holon.mynet.co.il/local_news/article/hjxqegkiq'],
 ['Lod',31.9514,34.8953,'https://www.youtube.com/watch?v=UfvyxFbILHc'],
 ['Jerusalem',31.7683,35.2137,'https://www.youtube.com/watch?v=ZbJOUaNPmD8']
];
export function collectMetaVoices(corpus){
 return Object.entries(metaVoices).map(([id,quotes])=>{
  const row=corpus.find(r=>r.id===id&&!r.archive_only);
  if(!row||!directPost(row.url)||!quotes.every(q=>row.audience_reactions?.includes(q)))throw Error('Missing documented audience response '+id);
  return {url:directPost(row.url)[2],platform:row.platform,quotes};
 });
}
export function voicesPanel(items,l){
 const [title,note]=voicesCopy[l];
 return '<section id="meta-voices" aria-labelledby="meta-voices-title"><h3 id="meta-voices-title">'+esc(title)+'</h3><p>'+esc(note)+'</p><div class="yi-grid">'+items.map(r=>'<article><small>'+esc(r.platform)+'</small>'+r.quotes.map(q=>'<blockquote lang="he" dir="rtl">'+original(q)+'</blockquote>').join('')+'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(voicesCopy[l][5])+' ↗</a></article>').join('')+'</div></section>';
}

/* Shared editorial projection from the canonical impact archive and reviewed public comments.
   No cross-platform scores, inferred sentiment, or invented metrics. */
const conversationOrder=[['Facebook','reactions','comments','views'],['Instagram','plays','likes','comments'],['TikTok','views','comments','shares'],['YouTube','views','comments','likes'],['LinkedIn','comments','reactions','impressions']];
const facebookOpening=[['facebook-fatherhood-statusim','סטטוסים מצייצים'],['facebook-preschool-story-hohavim','Hohavim'],['facebook-preschool-story-newsonline','NewsOnlineIL']];
const conversationQuotes={...metaVoices,'facebook-preschool-story-newsonline':['אח יקר אבא מושלם','מקסים ומרגש','כל הכבוד על הגישה!!!!'],'instagram-road-remembers-20251227':['אגדה של בן אדם']};
const conversationCopy={
 he:['הפוסטים שהפכו לשיחה','Facebook ראשון. עוגנים מתועדים ומבחר לפי מדד בכל רשת. לא דירוג היסטורי ממצה; תגובות נבחרות אינן מדגם מייצג.','קולות אוהדים מהקהל','לא נבחרו ציטוטים לפרסום זה; אפשר לפתוח את השיחה במקור.','לכל השיחה והמדדים','אבהות, חינוך ושייכות','פרסומים בולטים לפי מדדי המקור'],
 en:['Posts that became conversations','Facebook first. Documented highlights and selected leaders by individual network metric. Not an exhaustive all-time ranking; selected comments are not representative.','Selected supportive voices','No excerpts selected for this post; open the original discussion.','Explore discussions and metrics','Fatherhood, education and belonging','Standout posts by source metric'],
 ru:['Публикации, ставшие диалогом','Сначала Facebook. Документированные публикации и лидеры по отдельным показателям каждой сети. Не полный исторический рейтинг; выбранные комментарии не репрезентативны.','Избранные поддерживающие комментарии','Цитаты для этой публикации не отобраны; откройте исходное обсуждение.','Обсуждения и показатели','Отцовство, воспитание и принадлежность','Заметные публикации по показателям источника'],
 ar:['منشورات تحولت إلى حوار','فيسبوك أولاً. منشورات موثقة ومختارات وفق مؤشرات كل منصة. ليس ترتيباً تاريخياً شاملاً؛ التعليقات المختارة لا تمثل جميع الردود.','تعليقات داعمة مختارة','لم تُختَر اقتباسات لهذا المنشور؛ افتح النقاش الأصلي.','النقاشات والمؤشرات','الأبوة والتربية والانتماء','أبرز المنشورات وفق مؤشر المصدر']
};
export function conversationLeaders(rows,corpus){
 const eligible=rows.filter(r=>r.asOf&&r.source&&r.metrics&&directPost(r.url)?.[0]===r.platform);
 const valid=new Map(eligible.map(r=>[r.platform+':'+r.id,r]));
 const voices=new Map();
 for(const item of corpus){
  if(item.archive_only||!Object.hasOwn(conversationQuotes,item.id))continue;
  const p=directPost(item.url);if(!p)continue;
  const quotes=conversationQuotes[item.id];
  if(!quotes.every(q=>item.audience_reactions?.includes(q)))throw Error('Missing reviewed public response '+item.id);
  voices.set(p[0]+':'+p[1],quotes);
 }
 return conversationOrder.map(([platform,...metrics])=>{
  const picked=new Map();
  const add=(r,extra={})=>{if(!r)return;const key=r.platform+':'+r.id;if(!picked.has(key))picked.set(key,{...r,...extra,quotes:voices.get(key)||[]});};
  if(platform==='Facebook')for(const [id,publisher] of facebookOpening){
   const item=corpus.find(r=>r.id===id&&!r.archive_only);
   const p=item&&directPost(item.url);const row=p&&valid.get(p[0]+':'+p[1]);
   if(row&&row.owner===false)add(row,{publisher,title:id==='facebook-fatherhood-statusim'?row.title:'תחילת השבוע הגננת מתקשרת',sourceOnly:true});
  }
  const pool=eligible.filter(r=>r.platform===platform);
  for(const metric of metrics){
   const ranked=pool.filter(r=>Number.isSafeInteger(r.metrics[metric])&&r.metrics[metric]>0).sort((a,b)=>b.metrics[metric]-a.metrics[metric]||a.id.localeCompare(b.id));
   for(const r of ranked.slice(0,2)){if(picked.size>=6)break;add(r);}
  }
  return {platform,records:[...picked.values()]};
 }).filter(g=>g.records.length);
}
export function conversationPanel(rows,corpus,l,c,prefix){
 const t=conversationCopy[l],groups=conversationLeaders(rows,corpus);
 return '<div class="yi-conversation" data-conversation-first><h3>'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p>'+groups.map(({platform,records})=>'<section class="yi-more-viral" data-conversation-platform="'+esc(platform)+'"><h4>'+esc(platform)+' · '+esc(platform==='Facebook'?t[5]:t[6])+'</h4><details'+(platform==='Facebook'?' open':'')+'><summary>'+esc(t[4])+' · '+fmt(records.length,l)+'</summary><div class="yi-grid">'+records.map(r=>{
  const voices=r.quotes.length?'<details class="yi-conversation-voices" data-yi-verified-responses><summary>'+esc(interactiveMetricCopy[l][5])+' · '+fmt(r.quotes.length,l)+'</summary><div><b>'+esc(t[2])+'</b>'+r.quotes.map(q=>'<blockquote lang="he" dir="rtl">'+original(q)+'</blockquote>').join('')+'</div></details>':'<p class="yi-meta">'+esc(t[3])+'</p>';
  return card(r,l,c).replace('</article>',()=>voices+'</article>');
 }).join('')+'</div></details></section>').join('')+'<nav class="yi-path"><a href="'+prefix+'influence/#impact-browser">'+esc(t[4])+' ↗</a> · <a href="'+prefix+'influence/#discussion-archive">'+esc(discussionArchiveCopy[l][3])+' ↗</a></nav></div>';
}


/* The full documented discussion index is separate from editorial highlights.
   A positive, dated source comment count is evidence of a discussion, not its sentiment. */
const discussionArchiveCopy={
 he:['ארכיון השיח הציבורי','כל הפרסומים באינדקס הציבורי הקיים עם מספר תגובות חיובי, מקור ותאריך מדידה. אין כאן טענה לכיסוי מלא של האינטרנט או לעמדת הקהל. הפרסומים שכבר הוצגו למעלה אינם משוכפלים.','עוד דיונים מתועדים','לארכיון השיח הציבורי'],
 en:['Public discussion archive','All posts in the existing public index with a positive comment count, source and observation date. This does not claim full internet coverage or audience sentiment. Highlights already shown above are not repeated.','More documented discussions','Public discussion archive'],
 ru:['Архив публичных обсуждений','Все публикации существующего публичного индекса с положительным числом комментариев, источником и датой наблюдения. Это не полный охват интернета и не оценка мнений аудитории. Показанные выше публикации не повторяются.','Другие документированные обсуждения','Архив публичных обсуждений'],
 ar:['أرشيف النقاش العام','جميع المنشورات في الفهرس العام الحالي التي لها عدد تعليقات موجب ومصدر وتاريخ رصد. لا يعني ذلك تغطية الإنترنت بالكامل أو قياس آراء الجمهور. لا نكرر المنشورات المعروضة أعلاه.','نقاشات موثقة إضافية','أرشيف النقاش العام']
};
export function discussionArchive(rows,excluded=[]){
 const seen=new Set(excluded.map(r=>r.platform+':'+r.id));
 const allowed=new Set(conversationOrder.map(g=>g[0]));
 const selected=[];
 for(const r of rows){
  const p=directPost(r.url),key=r.platform+':'+r.id;
  if(!allowed.has(r.platform)||!p||p[0]!==r.platform||p[1]!==r.id||seen.has(key)||!r.asOf||!r.source||!Number.isSafeInteger(r.metrics?.comments)||r.metrics.comments<=0)continue;
  seen.add(key);selected.push(r);
 }
 return conversationOrder.map(([platform])=>({platform,records:selected.filter(r=>r.platform===platform).sort((a,b)=>b.metrics.comments-a.metrics.comments||a.id.localeCompare(b.id))})).filter(g=>g.records.length);
}
export function discussionArchivePanel(rows,corpus,l,c){
 const t=discussionArchiveCopy[l],careerShown=rows.filter(r=>r.platform==='LinkedIn'&&careerConversationIds.includes('li-public-'+r.id)),groups=discussionArchive(rows,[...conversationLeaders(rows,corpus).flatMap(g=>g.records),...careerShown]);
 return '<section id="discussion-archive" aria-labelledby="discussion-archive-title"><h3 id="discussion-archive-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p>'+groups.map(g=>'<details data-discussion-platform="'+esc(g.platform)+'"><summary>'+esc(g.platform)+' · '+esc(t[2])+' ('+fmt(g.records.length,l)+')</summary><div class="yi-grid">'+g.records.map(r=>card(r,l,c)).join('')+'</div></details>').join('')+'</section>';
}

export function placesPanel(l){
 const c=voicesCopy[l];
 return '<section id="meta-activity-map" aria-labelledby="meta-map-title"><h3 id="meta-map-title">'+esc(c[2])+'</h3><p>'+esc(c[3])+'</p><div class="yi-grid">'+activityPlaces.map(([city,lat,lon,source],i)=>'<article><h4>'+esc(c[6+i])+'</h4><a href="https://www.openstreetmap.org/?mlat='+lat+'&amp;mlon='+lon+'#map=12/'+lat+'/'+lon+'" target="_blank" rel="noopener noreferrer">'+esc(c[4])+' ↗</a> · <a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">'+esc(c[5])+' ↗</a></article>').join('')+'</div></section>';
}


const mediaCopy={
 he:['הסיפור שלי בכל הערוצים','סרטונים, פוסטים, כתבות, ראיונות ופודקאסטים מקוריים.','סרטונים בולטים','הקלטות בולטות','כתיבה מקצועית','עיתונות וכתיבה','ראיונות מצולמים','פודקאסטים','חשיפות','לכל המדיה והמקורות','לספריית הראיונות','מדדים היסטוריים ממקורות מתועדים בלבד; פריטים ללא מדד אינם מדורגים.'],
 en:['My story across channels','Original videos, posts, articles, interviews and podcasts.','Standout videos','Standout recordings','Professional writing','Press and writing','Video interviews','Podcasts','impressions','Explore all media and sources','Interview library','Historical metrics from documented sources only; items without metrics are not ranked.'],
 ru:['Моя история на всех площадках','Оригинальные видео, публикации, статьи, интервью и подкасты.','Заметные видео','Заметные записи','Профессиональные публикации','Пресса и статьи','Видеоинтервью','Подкасты','показов','Все материалы и источники','Библиотека интервью','Исторические показатели из документированных источников; материалы без показателей не ранжируются.'],
 ar:['قصتي عبر جميع القنوات','مقاطع ومنشورات ومقالات ومقابلات وبودكاست أصلية.','أبرز المقاطع','أبرز التسجيلات','الكتابة المهنية','الصحافة والمقالات','المقابلات المصوّرة','البودكاست','مرات الظهور','جميع الوسائط والمصادر','مكتبة المقابلات','مؤشرات تاريخية من مصادر موثقة فقط؛ لا ترتيب للمواد التي لا تتوفر لها مؤشرات.']
};
const mediaIds=[
 ['linkedin-starton-20260913','linkedin-supernoah-20260909','linkedin-founder-led-20260701'],
 ['DMG-099','DMG-350','DMG-117','DMG-118'],
 ['DMG-016','DMG-175','DMG-087','DMG-089','DMG-093'],
 ['DMG-103','DMG-024','spotify-life-episode-20240101','DMG-020']
];
const mediaHost=new Set(['www.linkedin.com','holon.mynet.co.il','www.zman.co.il','www.youtube.com','mindset.org.il','open.spotify.com']);
export function collectCrossMedia(rows,corpus,ledger){
 const map=new Map([...ledger,...corpus].map(r=>[r.id,r]));
 const fromSource=id=>{
  const r=map.get(id);if(!r||r.archive_only||!r.title)throw Error('Missing cross-media source '+id);
  const u=new URL(r.url);if(u.protocol!=='https:'||u.username||u.password||u.port||!mediaHost.has(u.hostname))throw Error('Invalid cross-media source '+id);
  const asOf=stamp(r.metric_as_of),source=r.metric_source;
  const impressions=asOf&&source&&Number.isSafeInteger(r.metrics?.impressions)&&r.metrics.impressions>=0?r.metrics.impressions:null;
  return {id,platform:r.platform,title:r.title,url:u.href,date:/^\d{4}(?:-\d{2}-\d{2})?$/.test(r.date??'')?r.date:null,owner:r.owned===true||/^owned\b/.test(r.relationship??''),...(impressions===null?{}:{asOf,source,impressions})};
 };
 return [...['TikTok','YouTube'].map(platform=>rows.filter(r=>r.platform===platform&&r.metrics?.views>0&&r.asOf&&r.source).sort((a,b)=>b.metrics.views-a.metrics.views).slice(0,3)),...mediaIds.map(ids=>ids.map(fromSource))];
}
export function crossMediaPanel(groups,l,c,prefix){
 const t=mediaCopy[l];
 const tiles=groups.map((items,i)=>'<section aria-labelledby="cross-media-group-'+i+'"><h4 id="cross-media-group-'+i+'">'+esc(i<2?(i===0?'TikTok · ':'YouTube · ')+t[i+2]:i===2?'LinkedIn · '+t[4]:t[i+2])+'</h4><div class="yi-grid">'+items.map(r=>{
  if(i<2)return card(r,l,c);
  return '<article>'+visualMarkup(r,l)+'<p class="yi-meta">'+original(r.platform)+(r.date?' · <time>'+esc(r.date)+'</time>':'')+'</p><h5>'+original(r.title)+'</h5>'+(Number.isInteger(r.impressions)?'<p><b>'+fmt(r.impressions,l)+'</b> '+esc(t[8])+'</p><p class="yi-meta">'+esc(r.asOf)+' · '+original(r.source)+'</p>':'')+'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c[11])+' ↗</a></article>';
 }).join('')+'</div></section>').join('');
 return '<section id="cross-media" aria-labelledby="cross-media-title"><h3 id="cross-media-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p><p>'+esc(t[11])+'</p>'+tiles+'<p><a href="'+prefix+'media/">'+esc(t[9])+' ↗</a> · <a href="'+prefix+'library/">'+esc(t[10])+' ↗</a></p></section>';
}


const echoCopy={
 he:['כשהסיפור יוצא לעולם','פרסומים קשורים לפי נושא; הסדר אינו הוכחה למסלול שיתוף בפועל.','אבהות — מהרשת לעיתונות','StartOn — סיפור שהגיע לתקשורת','מוזיקה — שיתופי יוצרים והפצות חיצוניות','טורים ומאמרים שלי','מדדי המפרסם החיצוני, לא מדדי החשבון שלי','לפתיחת מפת ההפצה','צילום מצב היסטורי','מדדים לא זמינים'],
 en:['When the story travels','Related publications by subject; the order does not establish an actual sharing path.','Fatherhood — social posts and press','StartOn — a story covered by the media','Music — creator collaborations and external distribution','My columns and articles','External publisher metrics, not my account metrics','Explore the distribution map','Historical snapshot','Metrics unavailable'],
 ru:['Когда история выходит в мир','Публикации объединены по темам; порядок не доказывает цепочку репостов.','Отцовство — соцсети и пресса','StartOn — история в СМИ','Музыка — сотрудничество и внешние публикации','Мои колонки и статьи','Показатели внешнего издателя, не моего аккаунта','Карта распространения','Исторический снимок','Нет показателей'],
 ar:['عندما تنتشر القصة','منشورات مرتبطة بالموضوع؛ ترتيبها لا يثبت مسار المشاركة الفعلي.','الأبوّة — الشبكات والصحافة','StartOn — قصة في الإعلام','الموسيقى — تعاون ونشر خارجي','مقالاتي','مؤشرات الناشر الخارجي، لا حسابي','خريطة الانتشار','لقطة تاريخية','المؤشرات غير متاحة']
};
const echoGroups=[
 ['facebook-fatherhood-statusim','instagram-fatherhood-statusim-20230220','DMG-101','DMG-035'],
 ['DMG-100','DMG-099','DMG-098','DMG-016','DMG-103'],
 ['DMG-001','DMG-022','DMG-171','DMG-170','DMG-331'],
 ['DMG-117','DMG-118']
];
const echoHosts=new Set(['www.facebook.com','www.instagram.com','www.hidabroot.org','www.makorrishon.co.il','holon.mynet.co.il','prod.13tv.co.il','www.youtube.com','mindset.org.il','www.zman.co.il']);
export function collectEchoGroups(corpus,ledger){
 const all=new Map([...ledger,...corpus].map(r=>[r.id,r]));
 return echoGroups.map(ids=>ids.map(id=>{
  const r=all.get(id);
  if(!r||r.archive_only||!r.title||!r.url)throw Error('Missing external echo '+id);
  const u=new URL(r.url);if(u.protocol!=='https:'||u.username||u.password||u.port||!echoHosts.has(u.hostname))throw Error('Invalid external echo '+id);
  const captured=String(r.date??'').match(/^(?:captured|publicly indexed) (\d{4}-\d{2}-\d{2})$/)?.[1];
  const asOf=stamp(r.metric_as_of)||captured;
  const source=r.metric_source||(captured?r.verification:null);
  const metrics=asOf&&source?Object.fromEntries(keys.flatMap(k=>{const n=r.metrics?.[k]??(k==='reactions'?r.metrics?.likes_reactions:undefined);return Number.isSafeInteger(n)&&n>=0?[[k,n]]:[]})):{};
  return {id,title:r.title,platform:r.publisher||r.platform,url:u.href,date:/^\d{4}(?:-\d{2}-\d{2})?$/.test(r.date??'')?r.date:null,owner:r.owned===true||/^owned\b/.test(r.relationship??''),...(Object.keys(metrics).length?{asOf,source,metrics}:{})};
 }));
}
export function echoesPanel(groups,l,c){
 const t=echoCopy[l];
 return '<section id="external-echoes" aria-labelledby="external-echoes-title"><h3 id="external-echoes-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p><div class="yi-grid">'+groups.map((items,i)=>'<article><h4>'+esc(t[2+i])+'</h4><ol>'+items.map(r=>'<li><p class="yi-meta">'+original(r.platform)+(r.date?' · <time>'+esc(r.date)+'</time>':'')+' · '+esc(r.owner?c[8]:c[9])+'</p><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+original(r.title)+' ↗</a>'+(r.summary?'<p>'+original(r.summary)+'</p>':'')+(r.metrics?'<p>'+keys.filter(k=>Number.isInteger(r.metrics[k])).map(k=>'<strong>'+fmt(r.metrics[k],l)+'</strong> '+esc(k==='plays'?playCopy[l]:k==='impressions'?impressionsCopy[l]:c[15+keys.indexOf(k)])).join(' · ')+'</p><p class="yi-meta">'+esc(t[8])+' '+esc(r.asOf)+' · '+original(r.source)+(r.owner?'':' · '+esc(t[6]))+'</p>':'')+'</li>').join('')+'</ol></article>').join('')+'</div></section>';
}


const visualCopy={
 he:['הרגעים שהגיעו רחוק','מבחר פרסומים לפי מדדים מתועדים, לצד הופעות בתקשורת ושיתופי פעולה.','הצגת מדיה באתר','סגירה','חיפוש וצפייה בכל הפרסומים','לכתבות והראיונות','לתגובות הקהל','פרסום חיצוני','סדר לפי תאריך','צפיות','לייקים','תגובות','שיתופים','הפעלות','תגובות־רגש'],
 en:['Moments that travelled far','Selected posts with documented metrics, alongside press appearances and collaborations.','Show media here','Close','Search and watch all posts','Press and interviews','Audience voices','External publication','Sort by date','Views','Likes','Comments','Shares','Plays','Reactions'],
 ru:['Моменты, которые увидели многие','Избранные публикации с документированными показателями, интервью и совместными работами.','Показать медиа','Закрыть','Поиск и просмотр всех публикаций','Пресса и интервью','Отклики аудитории','Внешняя публикация','По дате','Просмотры','Лайки','Комментарии','Репосты','Воспроизведения','Реакции'],
 ar:['لحظات وصلت بعيداً','منشورات مختارة بمؤشرات موثقة إلى جانب المقابلات والتعاونات.','اعرض الوسائط هنا','إغلاق','ابحث وشاهد جميع المنشورات','الصحافة والمقابلات','أصوات الجمهور','منشور خارجي','حسب التاريخ','المشاهدات','الإعجابات','التعليقات','المشاركات','مرات التشغيل','التفاعلات']
};
export function withVisualMedia(row){
 const p=playerFor(row.url);
 const pressPoster=row.url==='https://theoptimist.news/the-door-is-digital-the-change-is-human/'?'https://theoptimist.news/wp-content/uploads/2026/09/TON-4.jpg':row.url==='https://www.podomatic.com/podcasts/learningc2023/episodes/2024-01-22T23_00_00-08_00'?'https://assets.podomatic.net/ts/4a/3e/51/learningc2023/240x240_16748531.jpg':row.url==='https://holon.mynet.co.il/local_news/article/hjxqegkiq'?'https://pic1.yitweb.co.il/cdn-cgi/image/f%3Dauto%2Cw%3D740%2Cq%3D75/picserver/mynet/crop_images/2022/05/11/r1F0NeKU9/r1F0NeKU9_0_0_640_360_0_large.jpg':null;
 return {...row,...(p?{media:{embed:p.url,...(p.image?{poster:p.image}:{})}}:pressPoster?{media:{poster:pressPoster}}:{})};
}

export function additionalExternalVideos(ledger){
 const ids=new Set(['DMG-025','DMG-024','DMG-015']);
 return ledger.filter(r=>ids.has(r.id)&&r.archive_only===false&&r.source_class==='public-url'&&r.platform==='YouTube'&&r.relationship.startsWith('external ')&&r.verification==='COUNTER_FOUND').flatMap(r=>{
  const asOf=String(r.date).match(/^captured (\d{4}-\d{2}-\d{2})$/)?.[1];
  const parsed=directPost(r.url);
  if(!asOf||!parsed||!r.publisher||!Number.isSafeInteger(r.metrics?.views)||r.metrics.views<=0)return [];
  return [{id:r.id,title:r.title,platform:r.publisher,url:parsed[2],date:null,owner:false,asOf,source:'Historical public counter · '+r.verification,metrics:{views:r.metrics.views}}];
 });
}

export function mergeVisualRows(rows,meta,echoes){
 const all=new Map(rows.map(r=>[r.platform+':'+r.id,r]));
 for(const r of [...meta,...echoes.flat().flatMap(r=>{
  const p=directPost(r.url);if(!p)return [];
  const [platform,id,url]=p;
  return [{...r,platform,id,url,publisher:r.platform}];
 })]){
  const key=r.platform+':'+r.id,old=all.get(key);
  if(!old){all.set(key,r);continue;}
  const newer=r.asOf&&(!old.asOf||r.asOf>old.asOf);
  all.set(key,{...old,...(r.publisher?{publisher:r.publisher}:{}),...(r.owner===false?{owner:false}:{}),...(newer?{metrics:r.metrics,asOf:r.asOf,source:r.source}:{})});
 }
 return [...all.values()].map(withVisualMedia);
}

/** Reuse approved source artwork only for an existing exact public post.
 * A poster is not a recovered video. Never widen visibility or change counters. */
export async function joinApprovedMetaPosters(rows,catalog,out){
 const index=new Map(),ambiguous=new Set();
 const assetRoot=await fs.realpath(path.join(out,'assets')).catch(()=>null);
 if(!assetRoot)return rows;
 for(const item of catalog.records??[]){
  if(!['owned','external-citation'].includes(item.rights)||item.representation!=='original-publication-poster'||item.archive_only||item.private)continue;
  const p=directPost(item.source);
  if(!p||!['Instagram','Facebook'].includes(p[0]))continue;
  if(!/^\/assets\/meta-original-20261211\/meta-vis-\d+\.webp$/.test(item.src??'')||!(/^[a-f0-9]{64}$/i.test(item.sha256??'')))continue;
  const key=p[2];
  if(ambiguous.has(key))continue;
  const previous=index.get(key);
  if(previous&&previous.src!==item.src){index.delete(key);ambiguous.add(key);continue;}
  try{
   const file=await fs.realpath(path.join(out,item.src.slice(1)));
   if(!file.startsWith(assetRoot+path.sep))continue;
   const hash=createHash('sha256').update(await fs.readFile(file)).digest('hex');
   if(hash!==item.sha256.toLowerCase())continue;
   index.set(key,item);
  }catch{continue;}
 }
 return rows.map(row=>{
  if(row.sourceOnly||row.private||row.archive_only||row.media?.poster) return row;
  const p=directPost(row.url),item=p&&index.get(p[2]);
  if(!item||row.platform!==p[0]||row.id!==p[1])return row;
  return {...row,media:{...row.media,poster:item.src,posterRepresentation:'original-publication-poster',posterSource:item.source}};
 });
}

export function viralSelection(rows){
 const output=new Map();
 const add=r=>{if(r?.media?.embed)output.set(r.platform+':'+r.id,r)};
 // External creator view counts are explicitly separate from owned publications.
 for(const r of rows.filter(r=>!r.owner&&r.platform==='YouTube'&&r.metrics?.views>0).sort((a,b)=>b.metrics.views-a.metrics.views).slice(0,2))add(r);
 for(const [p,k] of [['TikTok','views'],['YouTube','views'],['Instagram','plays'],['Instagram','views'],['Facebook','views'],['Facebook','reactions'],['Instagram','likes']]){
  for(const r of rows.filter(r=>r.platform===p&&(p!=='YouTube'||r.owner)&&r.media?.embed&&r.metrics?.[k]>0&&r.asOf&&r.source).sort((a,b)=>b.metrics[k]-a.metrics[k]).slice(0,3))add(r);
 }
 return [...output.values()];
}
function visualMarkup(row,l){
 if(row.sourceOnly)return '';
 const t=visualCopy[l],p=row.media||withVisualMedia(row).media;if(!p)return '';
 return '<div class="yi-visual">'+(p.poster?'<img src="'+esc(p.poster)+'" alt="" width="480" height="360" loading="lazy" decoding="async">':'')+(p.embed?'<button type="button" data-yi-embed="'+esc(p.embed)+'" data-yi-close="'+esc(t[3])+'" aria-expanded="false" hidden>▶ '+esc(t[2])+'</button><div class="yi-player" hidden></div>':'')+'</div>';
}

const expandedViralCopy={
 he:['עוד רגעים שהגיעו לקהל','הסרטונים שלי ב־TikTok','הסרטונים שלי ב־YouTube','Instagram · הסרטונים והפוסטים שלי','Facebook · הסרטונים והפוסטים שלי','הופעות אצל יוצרים ועמודים אחרים','כל קבוצה לפי מדד המקור שלה; אין דירוג משותף בין פלטפורמות.'],
 en:['More moments that reached an audience','My TikTok videos','My YouTube videos','Instagram · my videos and posts','Facebook · my videos and posts','Appearances on other creators’ pages','Each group uses its own source metric; no cross-platform ranking.'],
 ru:['Другие моменты, которые увидела аудитория','Мои видео в TikTok','Мои видео на YouTube','Instagram · мои видео и публикации','Facebook · мои видео и публикации','На страницах других авторов','Каждая группа использует свой показатель; общего рейтинга платформ нет.'],
 ar:['لحظات أخرى وصلت إلى الجمهور','مقاطعي على تيك توك','مقاطعي على يوتيوب','إنستغرام · مقاطعي ومنشوراتي','فيسبوك · مقاطعي ومنشوراتي','ظهور لدى صنّاع محتوى آخرين','لكل مجموعة مؤشرها من المصدر؛ لا ترتيب مشترك بين المنصات.']
};
export function additionalViralGroups(rows){
 const seen=new Set(viralSelection(rows).map(r=>r.platform+':'+r.id));
 const eligible=r=>r.media?.embed&&r.asOf&&r.source&&r.metrics;
 const groups=[];
 const group=(owner,platform,metrics,limit)=>{
  const selected=[];
  for(const metric of metrics){
   for(const r of rows.filter(r=>eligible(r)&&r.owner===owner&&r.platform===platform&&r.metrics[metric]>0).sort((a,b)=>b.metrics[metric]-a.metrics[metric])){
    if(selected.length>=limit)break;
    const key=r.platform+':'+r.id;
    if(seen.has(key))continue;
    seen.add(key);selected.push(r);
   }
  }
  return selected;
 };
 groups.push(group(true,'TikTok',['views'],10));
 groups.push(group(true,'YouTube',['views'],10));
 groups.push(group(true,'Instagram',['plays','likes'],8));
 groups.push(group(true,'Facebook',['views','reactions'],8));
 groups.push([...group(false,'YouTube',['views'],8),...group(false,'Instagram',['likes','plays'],5),...group(false,'Facebook',['reactions','views'],5)]);
 return groups;
}
function expandedViralMarkup(rows,l,c,excluded=[]){
 const seen=new Set(excluded.map(r=>r.platform+':'+r.id));
 const t=expandedViralCopy[l];
 const groups=additionalViralGroups(rows).map((group,i)=>{const items=group.filter(r=>!seen.has(r.platform+':'+r.id));return items.length?'<section class="yi-more-viral" aria-labelledby="viral-more-'+i+'"><details><summary id="viral-more-'+i+'">'+esc(t[i+1])+' · '+fmt(items.length,l)+'</summary><div class="yi-grid">'+items.map(r=>card(r,l,c)).join('')+'</div></details></section>':'';}).join('');
 return '<div id="viral-more"><h3>'+esc(t[0])+'</h3><p>'+esc(t[6])+'</p>'+groups+'</div>';
}

export function viralPanel(rows,l,c,prefix,editorial=[],corpus=[]){
 const t=visualCopy[l],conversation=corpus.length?conversationLeaders(rows,corpus).flatMap(g=>g.records):[],used=new Set(conversation.map(r=>r.platform+':'+r.id)),leaders=viralSelection(rows).filter(r=>!used.has(r.platform+':'+r.id)).sort((a,b)=>Number(Boolean(b.owner&&b.media?.poster))-Number(Boolean(a.owner&&a.media?.poster)));
 return '<section id="viral-first" class="yi yi-viral" aria-labelledby="viral-first-title"><header><h2 id="viral-first-title">'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p></header>'+'<div class="yi-grid yi-highlight-stage" data-yi-highlight-stage>'+leaders.map(r=>card(r,l,c)).join('')+'</div>'+(corpus.length?conversationPanel(rows,corpus,l,c,prefix)+recoveredMediaPanel(rows,l,c,[...conversationLeaders(rows,corpus).flatMap(g=>g.records),...viralSelection(rows),...additionalViralGroups(rows).flat()]):'')+expandedViralMarkup(rows,l,c,conversation)+(editorial.length?'<h3>'+esc(t[5])+'</h3><div class="yi-grid">'+editorial.map(r=>card(r,l,c)).join('')+'</div>':'')+'<nav class="yi-path" aria-label="'+esc(t[4])+'"><a href="'+prefix+'influence/#impact-browser">'+esc(t[4])+' ↗</a><a href="'+prefix+'influence/#external-echoes">'+esc(t[5])+' ↗</a><a href="'+prefix+'influence/#meta-voices">'+esc(t[6])+' ↗</a></nav></section>';
}
function insertAfterHome(html,markup){
 const m=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);if(!m)throw Error('Missing homepage main');
 const home=topLevelChildren(m[1]).find(e=>/\bid=["']home["']/.test(e.opening));if(!home)throw Error('Missing homepage hero');
 return html.replace(m[0],()=>m[0].replace(m[1],()=>m[1].slice(0,home.end)+markup+m[1].slice(home.end)));
}


const screeningIds=['RZZ2SdCSGac','weuWv0tBt1U','C_gIXXaeasI','ehXdF2SZ7y4','zaMtD5ZrKF0','1xKnaonFb-4','RNWrGvipAqY','d3Lz-UkVvr4','yxa7rtDrnfs'];
const screeningCopy={
 he:['מהארכיון אל המסך','רגעים מהערוץ שלי שנבחרו מחדש לצפייה. התאריך מציין את מועד ההעלאה.','ספריית הצפייה המלאה','כל השנים','תאריך לא ידוע','שנת פרסום','לכל הסרטונים'],
 en:['From the archive to the screen','Moments from my channel, selected for viewing. Dates indicate publication.','Explore the full video collection','All years','Date unknown','Publication year','All videos'],
 ru:['Из архива на экран','Моменты с моего канала. Даты обозначают время публикации.','Полная видеоколлекция','Все годы','Дата неизвестна','Год публикации','Все видео'],
 ar:['من الأرشيف إلى الشاشة','لحظات من قناتي. التاريخ يشير إلى وقت النشر.','مجموعة الفيديوهات الكاملة','جميع السنوات','التاريخ غير معروف','سنة النشر','جميع الفيديوهات']
};
const durationText=n=>Number.isSafeInteger(n)&&n>0?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'';
export function screeningSelection(rows){
 const selected=screeningIds.map(id=>rows.find(r=>r.platform==='YouTube'&&r.id===id&&r.owner&&r.media?.poster&&r.media?.embed));
 if(selected.some(r=>!r))throw Error('Missing public screening source');
 return selected;
}
function yearFilter(rows,l){
 const t=screeningCopy[l],years=[...new Set(rows.map(r=>r.date?.slice(0,4)).filter(y=>/^\d{4}$/.test(y||'')))].sort().reverse();
 return '<select data-impact-year aria-label="'+esc(t[5])+'"><option value="">'+esc(t[3])+'</option>'+years.map(y=>'<option value="'+y+'">'+y+'</option>').join('')+'<option value="unknown">'+esc(t[4])+'</option></select>';
}
export function screeningPanel(rows,l,c){
 const t=screeningCopy[l],cfg=esc(JSON.stringify({keys,labels:[...c.slice(15,21),playCopy[l],impressionsCopy[l]],fallback:c[14],source:c[11],more:c[10],owner:c[8],external:visualCopy[l][7],play:visualCopy[l][2],close:visualCopy[l][3],empty:c[23],posts:c[24],failure:c[27]}));
 return '<section class="yi yi-screening" id="screening-album" aria-labelledby="screening-title"><header><h2 id="screening-title">'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p><a href="#impact-browser">'+esc(t[6])+' ↗</a></header><div class="yi-grid">'+screeningSelection(rows).map(r=>card(r,l,c)).join('')+'</div></section><section id="media-watch-library" class="yi" aria-labelledby="media-watch-title" data-impact-index="/knowledge/'+prepared+'" data-impact-copy="'+cfg+'"><h2 id="media-watch-title">'+esc(t[2])+'</h2><details id="impact-browser" data-impact-details open><summary>'+esc(t[6])+'</summary><div class="yi-filters"><input type="search" aria-label="'+esc(c[5])+'" placeholder="'+esc(c[5])+'" data-impact-query><select aria-label="'+esc(c[6])+'" data-impact-platform><option value="YouTube">YouTube</option><option value="TikTok">TikTok</option><option value="Instagram">Instagram</option><option value="Facebook">Facebook</option></select><select aria-label="'+esc(c[7])+'" data-impact-owner><option value="">'+esc(c[7])+'</option><option value="original">'+esc(c[8])+'</option><option value="shared">'+esc(visualCopy[l][7])+'</option></select>'+yearFilter(rows,l)+'<select data-impact-sort aria-label="'+esc(visualCopy[l][8])+'">'+['date','views','likes','comments','shares','plays','reactions','impressions'].map((k,i)=>'<option value="'+k+'">'+esc(k==='impressions'?impressionsCopy[l]:visualCopy[l][8+i])+'</option>').join('')+'</select></div><p data-impact-status role="status"></p><div class="yi-grid" data-impact-results></div><button type="button" data-impact-more hidden>'+esc(c[10])+'</button><noscript><p><a href="https://www.youtube.com/playlist?list=UUyxk2AupRjm7KQ5EeWrV1Fw">YouTube ↗</a></p></noscript></details></section>';
}


const interactiveMetricCopy={
 he:['חשיפה ומעורבות','חשיפה והפעלה','מעורבות הקהל','המספרים הם מדדים נפרדים, לא אחוזים ולא מספר אנשים ייחודיים.','תגובות מתועדות','הצגת תגובות מהמקור'],
 en:['Exposure & engagement','Exposure & playback','Audience engagement','Separate counters, not percentages or unique people.','Documented responses','Read responses from the source'],
 ru:['Охват и взаимодействия','Показы и воспроизведения','Взаимодействия аудитории','Отдельные показатели, не проценты и не уникальные зрители.','Документированные отклики','Читать отклики из источника'],
 ar:['الظهور والتفاعل','الظهور والتشغيل','تفاعل الجمهور','عدادات منفصلة، وليست نسباً أو أعداد أشخاص فريدين.','ردود موثقة','قراءة الردود من المصدر']
};
function metricLabel(k,l,c){return k==='plays'?playCopy[l]:k==='impressions'?impressionsCopy[l]:c[15+keys.indexOf(k)];}
function interactionMetrics(r,l,c){
 const t=interactiveMetricCopy[l],known=keys.filter(k=>Number.isSafeInteger(r.metrics?.[k])&&r.metrics[k]>=0);
 if(!known.length||!r.asOf||!r.source)return '<p class="yi-meta">'+esc(c[14])+'</p>';
 const exposure=['views','plays','impressions'],engagement=['likes','reactions','comments','shares','saves'];
 const cells=group=>group.filter(k=>known.includes(k)).map(k=>'<div class="yi-metric-cell" data-yi-metric="'+k+'"><span>'+esc(metricLabel(k,l,c))+'</span><strong><bdi>'+fmt(r.metrics[k],l)+'</bdi></strong></div>').join('');
 const preview=known.slice(0,2).map(k=>'<bdi>'+fmt(r.metrics[k],l)+'</bdi> '+esc(metricLabel(k,l,c))).join(' · ');
 return '<details class="yi-metric-panel" data-yi-metric-panel><summary><span>'+esc(t[0])+'</span><small>'+preview+'</small></summary><div class="yi-metric-body">'+(exposure.some(k=>known.includes(k))?'<h5>'+esc(t[1])+'</h5><div class="yi-metric-grid">'+cells(exposure)+'</div>':'')+(engagement.some(k=>known.includes(k))?'<h5>'+esc(t[2])+'</h5><div class="yi-metric-grid">'+cells(engagement)+'</div>':'')+'<p class="yi-meta">'+esc(t[3])+'</p></div></details><p class="yi-meta"><time>'+esc(r.asOf)+'</time> · <span data-ya-original lang="en">'+esc(r.source)+'</span></p>';
}

function card(r,l,c){
  return '<article>'+visualMarkup(r,l)+'<p class="yi-meta">'+original(r.publisher||r.platform)+' · '+esc(r.owner?c[8]:visualCopy[l][7])+(r.date?' · <time>'+esc(r.date)+'</time>':'')+(durationText(r.durationSeconds)?' · <bdi>'+durationText(r.durationSeconds)+'</bdi>':'')+'</p><h4><span data-ya-original lang="'+(/[\u0590-\u05ff]/u.test(r.title)?'he':/[\u0400-\u04ff]/u.test(r.title)?'ru':'en')+'" dir="auto">'+esc(r.title)+'</span></h4>'
    +interactionMetrics(r,l,c)
    +'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c[11])+' ↗</a></article>';
}

const readingCopy={
 he:['כתיבה, שיחה והשפעה','קולות מהשיחה המקצועית','ראיונות ממקורות חיצוניים','פרסומים היסטוריים והתגובות שנצפו בהם. ההקשר המקורי נשמר; המספרים הם צילומי מצב.','לחיפוש לפי פלטפורמה ומדדים','למסע של StartOn'],
 en:['Writing, conversation and impact','Voices from the professional conversation','Interviews from independent publishers','Historical posts and observed responses, with their original context and dated metrics.','Search by platform and metrics','Explore StartOn'],
 ru:['Тексты, диалог и влияние','Голоса профессионального сообщества','Интервью независимых издателей','Исторические публикации и отклики с контекстом и датированными показателями.','Поиск по платформам и показателям','История StartOn'],
 ar:['الكتابة والحوار والأثر','أصوات من الحوار المهني','مقابلات من ناشرين مستقلين','منشورات تاريخية وردود موثقة مع السياق الأصلي ومؤشرات مؤرخة.','البحث حسب المنصة والمؤشرات','مسيرة StartOn']
};
// A source-linked learning journey, distinct from the popularity ranking. The
// quotes live in the canonical corpus; these labels only translate the context.
const careerConversationCopy={
 he:['הדרך מ־Jolt ל־StartOn, דרך השיחה עם הקהל','שלושה פרסומים מקוריים מ־2023: התחלת ההכשרה, יישום הידע בתפקיד חדש ופרויקט הגמר. התגובות נשמרות בשפת המקור וללא שמות. המספרים הם תצפיות מאונדקסות, לא נתוני זמן אמת.','תחילת ההסבה המקצועית','יישום הידע בעבודה','סיום הקורס ופרויקט הגמר','תגובות במונה המקור','מספר תגובות עדכני לא אומת','לפרסום ולדיון המקוריים','LinkedIn · אינדקס מאותו יום','LinkedIn · אינדקס מיומיים קודם'],
 en:['From Jolt to StartOn: the conversation along the way','Three original 2023 posts: beginning training, applying it at work and the capstone. Short anonymous comments preserve their original language. The counters are indexed observations, not live analytics.','Starting a new career','Applying the learning at work','Graduation and capstone','Comments shown by the source','Current comment count unverified','Original post and discussion','LinkedIn · same-day index','LinkedIn · index from two days earlier'],
 ru:['От Jolt к StartOn: разговор на пути','Три оригинальные публикации 2023 года: начало обучения, его применение в работе и выпускной проект. Короткие анонимные комментарии оставлены на языке оригинала. Показатели взяты из индексированных наблюдений, не в реальном времени.','Начало новой карьеры','Применение знаний в работе','Окончание курса и выпускной проект','Комментарии по счётчику источника','Текущее число комментариев не подтверждено','Исходная публикация и обсуждение','LinkedIn · индекс того же дня','LinkedIn · индекс двухдневной давности'],
 ar:['من Jolt إلى StartOn: الحوار على طول الطريق','ثلاثة منشورات أصلية من عام 2023: بداية التدريب وتطبيق المعرفة في العمل ومشروع التخرج. التعليقات القصيرة مجهولة الأسماء محفوظة بلغتها الأصلية. الأرقام لقطات مفهرسة وليست تحليلات مباشرة.','بداية مسار مهني جديد','تطبيق المعرفة في العمل','التخرج ومشروع التخرج','التعليقات وفق عداد المصدر','عدد التعليقات الحالي غير مؤكد','المنشور والنقاش الأصليان','LinkedIn · فهرس اليوم نفسه','LinkedIn · فهرس قبل يومين']
};
const careerConversationIds=['li-public-7016706339124965377','li-public-7077193146585014272','li-public-7095095389808148480'];
export function careerConversationPanel(corpus,l){
 const t=careerConversationCopy[l];
 const cards=careerConversationIds.map((id,i)=>{
  const found=corpus.filter(r=>r.id===id&&!r.archive_only&&r.owned===true);
  if(found.length!==1)throw Error('Career discussion source identity: '+id);
  const row=found[0],post=directPost(row.url);
  if(post?.[0]!=='LinkedIn'||post[1]!==id.slice(10)||!Array.isArray(row.audience_reactions)||!row.audience_reactions.length)throw Error('Career discussion source gate: '+id);
  const metric=Number.isSafeInteger(row.metrics?.comments)&&row.metrics.comments>0&&stamp(row.metric_as_of)&&row.metric_source;
  const count=metric?'<p class="yi-meta"><strong>'+fmt(row.metrics.comments,l)+'</strong> '+esc(t[5])+' · <time datetime="'+esc(row.metric_as_of)+'">'+esc(row.metric_as_of)+'</time> · '+esc(t[i===0?8:9])+'</p>':'<p class="yi-meta">'+esc(t[6])+'</p>';
  return '<article data-career-conversation="'+esc(post[1])+'"><p class="yi-meta">LinkedIn</p><h4>'+esc(t[2+i])+'</h4>'+count+row.audience_reactions.map(q=>'<blockquote lang="he" dir="rtl">'+original(q)+'</blockquote>').join('')+'<a href="'+esc(post[2])+'" target="_blank" rel="noopener noreferrer">'+esc(t[7])+' ↗</a></article>';
 });
 return '<section id="career-conversation" class="yi" aria-labelledby="career-conversation-title"><header><h3 id="career-conversation-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p></header><div class="yi-grid">'+cards.join('')+'</div></section>';
}
const readingIds=['7007644424650297344','6966619706682159104','6970732655428423680','7101517264306208768','7090233897199792128','6977884403410563072','7031536948498378752'];
export function readingPanel(rows,l,c,prefix){
 const t=readingCopy[l],press=rows.filter(r=>['optimist-20260922','minds-20240122'].includes(r.id)),voices=readingIds.map(id=>rows.find(r=>r.platform==='LinkedIn'&&r.id===id)).filter(Boolean).sort((a,b)=>(b.metrics?.comments??0)-(a.metrics?.comments??0));
 if(voices.length!==7||press.length!==2)throw Error('Reviewed reading-room records missing');
 return '<section class="yi yi-reading" id="professional-voices" aria-labelledby="reading-title"><header><h2 id="reading-title">'+esc(t[0])+'</h2><p>'+esc(t[3])+'</p></header><h3>'+esc(t[2])+'</h3><div class="yi-reading-press">'+press.map(r=>card(r,l,c)).join('')+'</div><h3>'+esc(t[1])+'</h3><div class="yi-reading-voices">'+voices.map(r=>card(r,l,c)).join('')+'</div><nav class="yi-path"><a href="'+prefix+'influence/#impact-browser">'+esc(t[4])+' ↗</a><a href="'+prefix+'starton/">'+esc(t[5])+' ↗</a></nav></section>';
}

const homeGalleryCopy={
 he:['כל הארכיון, כאן בעמוד הבית','צפו, חפשו וגלו פרסומים מקוריים והופעות אצל אחרים.','פרסומים בארכיון','עם תמונת מקור','עם נגן זמין להטמעה','הצגת הארכיון','לארכיון המלא','תמונות מקור תחילה'],
 en:['The full archive, right here','Watch, search and discover original publications and appearances on other pages.','archive entries','with source artwork','with an embed endpoint','Browse the archive','Full archive','Source artwork first'],
 ru:['Весь архив прямо здесь','Смотрите, ищите и открывайте оригинальные публикации и выступления у других авторов.','материалов','с изображением источника','с адресом плеера','Открыть архив','Весь архив','Сначала изображения источников'],
 ar:['الأرشيف الكامل هنا','شاهد وابحث واكتشف المنشورات الأصلية والظهور لدى الآخرين.','مواد في الأرشيف','مع صورة من المصدر','مع رابط مشغّل','تصفح الأرشيف','الأرشيف الكامل','صور المصدر أولاً']
};
export function homeArchivePanel(rows,l){
 const t=homeGalleryCopy[l],c=copy[l],prefix=l==='he'?'/':'/'+l+'/';
 const cfg=esc(JSON.stringify({keys,labels:[...c.slice(15,21),playCopy[l],impressionsCopy[l]],fallback:c[14],source:c[11],more:c[10],owner:c[8],external:visualCopy[l][7],play:visualCopy[l][2],close:visualCopy[l][3],empty:c[23],posts:c[24],failure:c[27],pageSize:18}));
 const counts=['YouTube','TikTok','Instagram','Facebook','LinkedIn','Press','Podcast'].map(p=>[p,rows.filter(r=>r.platform===p).length]);
 const opts=counts.filter(([,n])=>n>0).map(([p,n])=>'<option value="'+p+'">'+p+' ('+fmt(n,l)+')</option>').join('');
 const sort='<option value="visual">'+esc(t[7])+'</option>'+['date','views','likes','comments','shares','plays','reactions','impressions'].map((k,i)=>'<option value="'+k+'">'+esc(k==='impressions'?impressionsCopy[l]:visualCopy[l][8+i])+'</option>').join('');
 const stats=[[rows.length,t[2]],[rows.filter(r=>r.media?.poster).length,t[3]],[rows.filter(r=>r.media?.embed).length,t[4]]];
 return '<section id="home-media-archive" class="yi yi-home-gallery" aria-labelledby="home-media-archive-title" data-impact-index="/knowledge/'+prepared+'" data-impact-copy="'+cfg+'"><header><h2 id="home-media-archive-title">'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p></header><ul class="yi-counts">'+stats.map(([n,label])=>'<li><strong>'+fmt(n,l)+'</strong> '+esc(label)+'</li>').join('')+'</ul><p>'+esc(c[12])+'</p><details data-impact-details><summary>'+esc(t[5])+'</summary><div class="yi-filters"><input type="search" aria-label="'+esc(c[5])+'" placeholder="'+esc(c[5])+'" data-impact-query><select aria-label="'+esc(c[6])+'" data-impact-platform><option value="">'+esc(c[6])+'</option>'+opts+'</select><select aria-label="'+esc(c[7])+'" data-impact-owner><option value="">'+esc(c[7])+'</option><option value="original">'+esc(c[8])+'</option><option value="shared">'+esc(visualCopy[l][7])+'</option></select>'+yearFilter(rows,l)+'<select data-impact-sort aria-label="'+esc(visualCopy[l][8])+'">'+sort+'</select></div><p data-impact-status role="status"></p><div class="yi-grid" data-impact-results></div><button type="button" data-impact-more hidden>'+esc(c[10])+'</button></details><p><a href="'+prefix+'influence/#impact-browser">'+esc(t[6])+' ↗</a></p></section>';
}

// Legacy observations record a UTC calendar date, not a provider observation instant.
// Use the end of that date as the latest possible instant: never claim staleness prematurely.
export function metricoolStaleAfter(date){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Invalid Metricool snapshot date');
  const start=Date.parse(date+'T00:00:00Z');
  if(!Number.isFinite(start)||new Date(start).toISOString().slice(0,10)!==date)throw Error('Invalid Metricool snapshot date');
  return start+72*60*60*1000;
}
const staleCopy={
  he:'נתונים מיושנים: לא אומתה תצפית חדשה במשך יותר מ־48 שעות.',
  en:'Stale data: no newer observation verified for over 48 hours.',
  ru:'Данные устарели: новое наблюдение не подтверждено более 48 часов.',
  ar:'بيانات قديمة: لم يتم التحقق من رصد أحدث منذ أكثر من 48 ساعة.'
};
export function metricoolFreshnessMarkup(date,locale,now=Date.now()){
  const after=metricoolStaleAfter(date);
  if(!staleCopy[locale]||!Number.isFinite(now))throw Error('Invalid Metricool freshness context');
  return '<span data-metricool-stale-after="'+after+'"'+(now<=after?' hidden':'')+'> · '+esc(staleCopy[locale])+'</span>';
}
export function metricoolSummaryTotals(sample){
  if(sample.length!==118||new Set(sample.map(r=>r.id)).size!==118)throw Error('Metricool approved sample incomplete or duplicated');
  const totals={};
  for(const k of ['views','likes','comments','shares']){
    totals[k]=sample.reduce((n,r)=>{
      const v=r.metrics?.[k];
      if(!Number.isSafeInteger(v)||v<0||!Number.isSafeInteger(n+v))throw Error('Invalid Metricool counter: '+k);
      return n+v;
    },0);
  }
  return totals;
}

const externalCopy={
 he:['כשהעמודים הגדולים פרסמו אותי','לחיצה טוענת את המדיה אצל המפרסם המקורי, אם היא זמינה. אין כאן צילום מסך משוחזר.','נגן לא זמין בבדיקה קודמת; הקישור למקור נשמר.'],
 en:['Published by other pages','Click to load media from the original publisher, where available. No reconstructed screenshots.','Player unavailable in a previous check; original link retained.'],
 ru:['Публикации на других страницах','Нажмите для загрузки оригинальной публикации, если она доступна.','Плеер был недоступен; ссылка сохранена.'],
 ar:['منشورات عبر صفحات أخرى','اضغط لتحميل الوسائط الأصلية إن توفرت.','المشغل لم يكن متاحاً؛ رابط المصدر محفوظ.']
};
// Reviewed against YouTube oEmbed on 2026-12-14. Exact publisher, not assumed from the interview guest.
const reviewedHostInterviews=[
 ['DMG-016','O3v309CA4ao','C14'],
 ['DMG-021','FyWSwDXX47A','מיינדסט התפתחות אישית'],
 ['DMG-020','mXAGZawQUPM','פודקאסט מוחות בתנועה עם אדיר ואדר'],
 ['DMG-018','DHxxrglp1Gk','MNGame'],
 ['DMG-019','Q768zYsm7Cg','נדלן וירושה'],
 ['DMG-026','ASlpxqylMSg','Shahar Kaikov'],
 ['DMG-027','fZklLCu7jKc','Shahar Kaikov']
];
const hostCopy={
 he:['ראיונות מלאים אצל המארחים המקוריים','עטיפות מקור מ-YouTube · המפרסם אומת ב-14.12.2026','עוד ראיונות מקוריים'],
 en:['Full interviews on the hosts’ channels','Original YouTube covers · publisher verified 2026-12-14','More original interviews'],
 ru:['Полные интервью на каналах ведущих','Оригинальные обложки YouTube · издатель проверен 14.12.2026','Другие интервью'],
 ar:['مقابلات كاملة على قنوات المضيفين','أغلفة يوتيوب الأصلية · تم التحقق من الناشر في 2026-12-14','مزيد من المقابلات الأصلية']
};
export function originalHostInterviewPanel(ledger,l,c){
 const t=hostCopy[l];
 const cards=reviewedHostInterviews.flatMap(([id,video,publisher])=>{
  const r=ledger.find(x=>x.id===id&&x.archive_only===false&&x.source_class==='public-url'&&/^external\b/.test(x.relationship||''));
  const p=r&&directPost(r.url);if(!p||p[0]!=='YouTube'||p[1]!==video||!playerFor(p[2]))return [];
  const row={platform:p[0],id:p[1],url:p[2],title:r.title,publisher,owner:false};
  return [card(row,l,c).replace('<article>','<article data-host-interview="'+video+'">')];
 });
 if(cards.length!==reviewedHostInterviews.length)throw Error('Missing source-matched host interview');
 return '<section data-original-host-interviews aria-labelledby="original-host-interviews-title"><h3 id="original-host-interviews-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p><div class="yi-grid">'+cards.slice(0,3).join('')+'</div><details><summary>'+esc(t[2])+' · '+(cards.length-3)+'</summary><div class="yi-grid">'+cards.slice(3).join('')+'</div></details></section>';
}
export function externalPublisherPanel(corpus,ledger,l,c){
 const t=externalCopy[l];
 const selected=[
  ['facebook-russian-identity-statusim-2023','סטטוסים מצייצים',false],
  ['instagram-russian-identity-statusim','סטטוסים מצייצים · Instagram',false],
  ['DMG-159','סטטוסים מצייצים · Facebook Video',false],
  ['facebook-hazinor-legacy-hit','הצינור',true],
  ['DMG-300','Fredi Moskovich',false],
  ['DMG-308','Dennis Charkov',false],
  ['DMG-170','Kostya Kolganov',false],
  ['DMG-171','The Show Room Industry · Instagram',false]
 ];
 const byId=new Map([...ledger,...corpus].map(r=>[r.id,r]));
 const items=selected.flatMap(([id,publisher,sourceOnly])=>{
  const r=byId.get(id),p=r&&directPost(r.url);
  if(!p||r.archive_only||!(r.owned===false||/^external\b/.test(r.relationship||'')))return [];
  const reviewed=['DMG-300','DMG-308','DMG-170','DMG-171'].includes(id);
  const row={platform:p[0],id:p[1],url:p[2],title:r.title,publisher,owner:false,sourceOnly,date:/^\d{4}(?:-\d{2}-\d{2})?$/.test(r.date||'')?r.date:null};
  if(!sourceOnly&&!playerFor(row.url))return [];
  return [card(row,l,c).replace('</article>',()=> (sourceOnly?'<p class="yi-meta">'+esc(t[2])+'</p>':reviewed?'<p class="yi-meta">'+esc(({he:'תצוגת מקור נבדקה · נגינה מלאה לא אומתה',en:'Source preview reviewed · full playback unverified',ru:'Превью проверено · воспроизведение не подтверждено',ar:'تمت مراجعة معاينة المصدر · التشغيل الكامل غير مؤكد'})[l])+' · <time>2026-12-14</time></p>':'')+'</article>')];
 });
 return '<section id="external-publisher-media" class="yi" aria-labelledby="external-publisher-title"><h3 id="external-publisher-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p><div class="yi-grid">'+items.join('')+'</div>'+originalHostInterviewPanel(ledger,l,c)+'</section>';
}


export function mergeTikTokPublicIndex(rows,discovered){
 const all=new Map(rows.map(r=>[r.platform+':'+r.id,r]));
 for(const x of discovered){
  const p=directPost(x.url);if(!p||p[0]!=='TikTok'||p[1]!==x.id||p[2]!=='https://www.tiktok.com/@igor.vepretski/video/'+x.id||x.account!=='@igor.vepretski'||x.evidence!=='public-profile-index'||x.checkedAt!=='2026-12-14'||x.sourceOnly!==true)continue;
  const key='TikTok:'+x.id;if(all.has(key))continue;
  const date=/^\d{4}-\d{2}-\d{2}$/.test(x.date??'')?x.date:null;
  all.set(key,{platform:'TikTok',id:x.id,url:p[2],title:'TikTok · '+(date||x.id),owner:true,date,sourceOnly:true,discovery:'public-profile-index',indexedAt:x.checkedAt});
 }
 return [...all.values()];
}
const bulkIndexCopy={he:'אינדקס מקורות TikTok: קישורי פרסום ציבוריים מהחשבון המקורי. המדיה, הכיתוב והנגינה טרם נבדקו בפריטים החדשים.',en:'TikTok source index: public publication links from the original account. New entries are not yet visually or playback reviewed.',ru:'Индекс TikTok: публичные ссылки исходного аккаунта. Новые записи ещё не проверены визуально и на воспроизведение.',ar:'فهرس TikTok: روابط منشورات عامة من الحساب الأصلي. لم تتم مراجعة الوسائط أو التشغيل للعناصر الجديدة بعد.'};


// Exact publicly accessible source pages reviewed on 2026-12-15.
// Only links and observed title/date metadata; no visual or playback clearance.
const facebookSourceReview = new Set(["1148303418056397","2245139169733997","1708617593936516","1312568347717666","1147749361580983","2321352701765878","2176963439165833","1790000238219783","1217946059654730"]);
export function mergeFacebookPublicIndex(rows,discovered){
 const all=new Map(rows.map(r=>[r.platform+':'+r.id,r]));
 for(const x of discovered){
  const p=directPost(x.url);
  if(!p||p[0]!=='Facebook'||p[1]!==x.id||!facebookSourceReview.has(x.id)||x.account!=='Igor Ido Vepretski'||x.checkedAt!=='2026-12-15'||x.evidence!=='public-source-metadata'||x.sourceOnly!==true||typeof x.title!=='string'||!x.title.trim()||x.title.length>120)continue;
  if(p[2]!=='https://www.facebook.com/1112231098/videos/'+x.id+'/'&&p[2]!=='https://www.facebook.com/reel/'+x.id+'/')continue;
  const key='Facebook:'+x.id;if(all.has(key))continue;
  const date=/^\d{4}-\d{2}-\d{2}$/.test(x.date??'')?x.date:null;
  all.set(key,{platform:'Facebook',id:x.id,url:p[2],title:x.title,owner:true,publisher:x.account,date,sourceOnly:true,discovery:'public-source-metadata',indexedAt:x.checkedAt});
 }
 return [...all.values()];
}

const facebookDiscoveryCopy={
 he:['מה מוצאים כשמחפשים את השם שלי בפייסבוק?','הפרסומים הבולטים מתוך הארכיון המתועד, לפי מדד נפרד. לא תוצאות חיפוש חיות או דירוג של Facebook.','חיפוש ישיר לפי וריאציות השם בפייסבוק','לפי צפיות','לפי תגובות־רגש','לפי שיתופים','לכל ארכיון המדיה'],
 en:['What comes up when you search my name on Facebook?','Standout posts from the documented archive, ranked separately by metric. Not live search results or a Facebook search ranking.','Search name variants on Facebook','By views','By reactions','By shares','Full media archive'],
 ru:['Что находят по моему имени в Facebook?','Заметные публикации из документированного архива, отдельно по каждому показателю. Это не живая выдача и не рейтинг поиска Facebook.','Поиск вариантов имени в Facebook','По просмотрам','По реакциям','По репостам','Весь медиаархив'],
 ar:['ماذا تجد عند البحث عن اسمي في فيسبوك؟','أبرز المنشورات في الأرشيف الموثق، مرتبة حسب كل مؤشر على حدة. ليست نتائج بحث مباشرة أو ترتيباً من فيسبوك.','ابحث عن صيغ الاسم في فيسبوك','حسب المشاهدات','حسب التفاعلات','حسب المشاركات','أرشيف الوسائط الكامل']
};
const facebookNameQueries=['איגור ופרצקי','עידו ופרצקי','איגור עידו ופרצקי','Igor Vepretski','Ido Vepretski','Igor Ido Vepretski','Игорь Вепрецкий','Igor Vepretsky','Игорь Вепретски','igor.vepretski','igor7vepretski','vepretski7','Vepretski #7YA','איגור ופרנצקי','עידוופרצקי','Igor Vepretzki','igorvepretski','vepretski.igor','Игорь Вепрецки','إيغور فيبريتسكي'];

const facebookArchiveCopy={
 he:['כל המקורות הציבוריים שאותרו','פרסומים שלי','פרסומים עליי ובעמודים אחרים','קישורים מתועדים; פריטים ללא נתונים אינם מדורגים.','חיפוש גם במנועי חיפוש ציבוריים','לפי תגובות כתובות','לפי לייקים','חיפוש משולב: שם ומפרסם'],
 en:['All located public sources','My publications','Mentions and external publishers','Documented links; items without metrics are not ranked.','Search public web indexes too','By comments','By likes','Combined name and publisher search'],
 ru:['Все найденные публичные источники','Мои публикации','Упоминания и внешние страницы','Документированные ссылки; записи без показателей не ранжируются.','Поиск также в открытых веб-индексах','По комментариям','По отметкам «Нравится»','Поиск имени и издателя'],
 ar:['جميع المصادر العامة التي تم العثور عليها','منشوراتي','إشارات ومنشورات خارجية','روابط موثقة؛ لا يتم ترتيب المواد التي لا تحتوي على مؤشرات.','البحث أيضاً في فهارس الويب العامة','حسب التعليقات','حسب الإعجابات','البحث بالاسم والناشر']
};
export function facebookPublicSources(rows,ledger){
 const pool=new Map();
 for(const r of rows){
  const p=directPost(r.url);if(r.platform!=='Facebook'||p?.[0]!=='Facebook'||!r.title||typeof r.owner!=='boolean')continue;
  const old=pool.get(p[1]);if(!old||String(r.asOf||'')>String(old.asOf||''))pool.set(p[1],r);
 }
 for(const r of ledger){
  if(r.platform!=='Facebook'||r.archive_only!==false||r.source_class!=='public-url'||!r.title)continue;
  if(/private|digest|first-party email|native object|profile distribution surface/i.test(r.relationship+' '+r.date))continue;
  if(/survival|טבח|הישרדות/i.test(r.title))continue;
  const p=directPost(r.url);if(p?.[0]!=='Facebook'||pool.has(p[1]))continue;
  const owner=/^owned\b/i.test(r.relationship||'');
  if(!owner&&!/^(external|brand publisher|record-label|StartOn Facebook|affiliated)/i.test(r.relationship||''))continue;
  const title=/הגננת מתקשרת/.test(r.title)?'תחילת השבוע הגננת מתקשרת':String(r.title).slice(0,220);
  pool.set(p[1],{platform:'Facebook',id:p[1],url:p[2],title,publisher:r.publisher,owner,sourceOnly:true,date:/^\d{4}(?:-\d{2}-\d{2})?$/.test(r.date||'')?r.date:null});
 }
 return [...pool.values()];
}

const facebookReferenceCopy={
 he:['מקורות עצמאיים וקישורים היסטוריים','כתבות המספקות הקשר לפרסומי פייסבוק','שישה קישורים שהופיעו באוסף הציבורי שלי','קישורי שיתוף אינם פרסומים נוספים בדירוג. פתיחת המדיה המקורית תלויה בזמינות בפייסבוק.','פרופילים מקושרים ממקורות ציבוריים','מקור: Linktree','מקור: מיינדסט'],
 en:['Independent references and historic links','Articles contextualizing Facebook posts','Six links listed in my public collection','Share links are not additional ranked posts. Original playback depends on Facebook availability.','Profiles linked by public sources','Source: Linktree','Source: Mindset'],
 ru:['Независимые источники и исторические ссылки','Статьи о публикациях в Facebook','Шесть ссылок из моей открытой подборки','Ссылки для распространения не считаются отдельными публикациями в рейтинге. Доступ зависит от Facebook.','Профили из открытых источников','Источник: Linktree','Источник: Mindset'],
 ar:['مراجع مستقلة وروابط تاريخية','مقالات تشرح سياق منشورات فيسبوك','ستة روابط من مجموعتي العامة','روابط المشاركة ليست منشورات إضافية في الترتيب. يعتمد التشغيل على توفر فيسبوك.','ملفات شخصية مرتبطة بمصادر عامة','المصدر: Linktree','المصدر: Mindset']
};
const facebookIndependentReferences=[
 ['מעקב · 25.07.2023 — כתבה על פוסט האבהות','https://maakav.org.il/2023/07/25/%D7%90%D7%99%D7%92%D7%95%D7%A8-%D7%95%D7%A4%D7%A8%D7%A6%D7%A7%D7%99-%D7%90%D7%91%D7%90-%D7%9E%D7%95%D7%A9%D7%9C%D7%9D-%D7%9B%D7%99%D7%A6%D7%93-%D7%9C%D7%92%D7%93%D7%9C-%D7%92%D7%99%D7%91%D7%95%D7%A8/'],
 ['הידברות · אבא מושלם','https://www.hidabroot.org/article/1179015']
];
const facebookHistoricalLinks=[
 ['סטטוסים מצייצים · אבא מושלם','https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl'],
 ['הצינור · אבהות בגיל צעיר','https://www.facebook.com/share/dqGdZ7qSWmim9wjA/'],
 ['סטטוסים מצייצים · להיות שוטר בשומר חומות','https://www.facebook.com/share/p/8re8YuCrThhjPEse/'],
 ['סטטוסים מצייצים · הנרי האלוף','https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0fLDvPkLmF846Jhme65ETbkcNRTcTK8z3s3XojRtfe3eCdTnmSCK4icTmn5rdxcCRl'],
 ['סטטוסים מצייצים · תחילת השבוע הגננת מתקשרת','https://www.facebook.com/lan2lan.sta2sim/posts/pfbid02FW4Q9ZWvN8K1Q6vpSy9ndnDiXPYgRbEs59JC2XANo2dSnhufQJbxRVWoXzdkcfa9l'],
 ['סטטוסים מצייצים · סיפור זהות','https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0VyLgUHZ6KLoY953QnCkSnWkSUtLqmV7NeeW6NmB2bABFh1R7bkRzj8Lw5imUeHckl']
];
function facebookReferences(l,link){
 const t=facebookReferenceCopy[l],list=items=>'<ul>'+items.map(([title,url])=>'<li>'+link(url,title)+'</li>').join('')+'</ul>';
 return '<section data-facebook-references><h3>'+esc(t[0])+'</h3><h4>'+esc(t[1])+'</h4>'+list(facebookIndependentReferences)+'<h4>'+esc(t[2])+'</h4><p>'+esc(t[3])+'</p>'+list(facebookHistoricalLinks)+'<p>'+link('https://linktr.ee/igor.vepretski',t[5])+'</p><h4>'+esc(t[4])+'</h4>'+list([['Facebook /vepretski','https://www.facebook.com/vepretski/'],['Facebook /1112231098','https://www.facebook.com/1112231098/']])+'<p>'+link('https://mindsetisreal.podbean.com/e/igor-vepretzki-102/',t[6])+'</p></section>';
}

export function facebookDiscoveryPanel(rows,l,c,prefix,ledger=[]){
 const t=facebookDiscoveryCopy[l],a=facebookArchiveCopy[l],all=facebookPublicSources(rows,ledger),pool=all.filter(r=>r.asOf&&r.source&&r.metrics);
 const labels=[t[4],t[3],t[5],a[5],a[6]];
 const groups=['reactions','views','shares','comments','likes'].map((key,i)=>{
  const ranked=pool.filter(r=>Number.isSafeInteger(r.metrics[key])&&r.metrics[key]>0).sort((a,b)=>b.metrics[key]-a.metrics[key]||a.id.localeCompare(b.id)).slice(0,4);
  return ranked.length?'<section data-facebook-metric="'+key+'"><details'+(i===0?' open':'')+'><summary>'+esc(labels[i])+'</summary><div class="yi-grid">'+ranked.map(r=>card(r,l,c)).join('')+'</div></details></section>':'';
 }).join('');
 const fb=q=>'https://www.facebook.com/search/posts/?q='+encodeURIComponent(q);
 const link=(url,q)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><bdi>'+original(q)+'</bdi> ↗</a>';
 const links=facebookNameQueries.map(q=>link(fb(q),q)).join(' ');
 const web=facebookNameQueries.map(q=>link('https://www.google.com/search?q='+encodeURIComponent('site:facebook.com "'+q+'"'),q)).join(' ');
 const publishers=['סטטוסים מצייצים','הצינור','הצינור לילה','חיים מצייצים','Hohavim','NewsOnlineIL','Dennis Charkov','Fredi Moskovich','XL Israel','StartOn'];
 const targeted=publishers.flatMap(q=>['Igor Vepretski','איגור ופרצקי'].map(name=>link(fb(name+' '+q),q+' · '+name))).join(' ');
 const sourceNotice={he:'קישורי Facebook שאומתו לפי מטא־דאטה ציבורי בלבד; התוכן החזותי והנגינה טרם נבדקו.',en:'Facebook links verified from public source metadata only; visuals and playback have not been reviewed.',ru:'Ссылки Facebook проверены по открытым метаданным; изображение и воспроизведение не проверены.',ar:'تم التحقق من روابط فيسبوك من البيانات العامة فقط؛ لم تتم مراجعة المحتوى المرئي أو التشغيل.'};
 const lists=[true,false].map((owner,i)=>{
  const found=all.filter(r=>r.owner===owner).sort((x,y)=>String(y.date||'').localeCompare(String(x.date||''))||x.title.localeCompare(y.title));
  return '<details data-facebook-source-list="'+(owner?'owned':'external')+'"><summary>'+esc(a[i+1])+' · '+fmt(found.length,l)+'</summary><ul>'+found.map(r=>'<li>'+link(r.url,r.title)+(r.publisher?' · '+original(r.publisher):'')+'</li>').join('')+'</ul></details>';
 }).join('');
 return '<section id="facebook-name-discovery" class="yi" aria-labelledby="facebook-name-title"><header><h2 id="facebook-name-title">'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p></header>'+groups+'<details><summary>'+esc(t[2])+'</summary><nav class="yi-path" aria-label="'+esc(t[2])+'">'+links+'</nav></details><details><summary>'+esc(a[4])+'</summary><nav class="yi-path">'+web+'</nav></details><details><summary>'+esc(a[7])+'</summary><nav class="yi-path">'+targeted+'</nav></details><section data-facebook-source-index="'+all.length+'"><h3>'+esc(a[0])+' · '+fmt(all.length,l)+'</h3><p>'+esc(a[3])+'</p><p>'+esc(sourceNotice[l])+'</p>'+lists+'</section>'+facebookReferences(l,link)+'<p><a href="'+prefix+'influence/#impact-browser">'+esc(t[6])+' ↗</a></p></section>';
}

export async function installImpactLibrary(out){
  const read=async p=>JSON.parse(await fs.readFile(path.join(out,'knowledge',p),'utf8'));
  const {records}=await read(file);
  const snapshot=snapshotDate;
  const corpus=await read('social-corpus-20260918.json');
  const interviewEvidence=JSON.parse(await fs.readFile(new URL('../knowledge/youtube-interview-observations-20261207.json',import.meta.url),'utf8'));
  const initialRows=mergeInterviewObservations(compileImpact(refreshPublishedTikTok(records),corpus.moments),interviewEvidence.records).map(refreshReviewedInstagram);
  const ledger=(await read('master-public-record-20260918.json')).records;
  const meta=collectMetaStandouts(initialRows,ledger);
  const cross=collectCrossMedia(initialRows,corpus.moments,ledger);
  const echoes=collectEchoGroups(corpus.moments,ledger);
  const reviewed=JSON.parse(await fs.readFile(new URL('../knowledge/reviewed-public-media-expansion-20261208.json',import.meta.url),'utf8'));
  const catalogRecovery=JSON.parse(await fs.readFile(new URL('../knowledge/reviewed-public-catalog-recovery-20261214.json',import.meta.url),'utf8'));
  const recovered=mergeRecoveredPublicMedia(mergeVisualRows(initialRows,meta,[...echoes,additionalExternalVideos(ledger)]),[...reviewed.records,...catalogRecovery.records],ledger);
  const bulk=JSON.parse(await fs.readFile(new URL('../knowledge/tiktok-public-index-20261214.json',import.meta.url),'utf8'));
  const facebook=JSON.parse(await fs.readFile(new URL('../knowledge/facebook-public-index-20261215.json',import.meta.url),'utf8'));
  const mergedRows=mergeFacebookPublicIndex(mergeTikTokPublicIndex(mergeMetaEdition(mergeReviewedMetaMedia(recovered)),bulk.records),facebook.records);
  const publicMedia=JSON.parse(await fs.readFile(new URL('../data/public-media.json',import.meta.url),'utf8'));
  const rows=await joinApprovedMetaPosters(mergedRows,publicMedia,out);
  const editorial=[...echoes.flat().filter(r=>['DMG-099','DMG-016'].includes(r.id)),...cross[5].filter(r=>r.platform==='Spotify')].map(withVisualMedia);
  if(cross.slice(0,2).some(group=>group.length!==3)||cross.length!==mediaIds.length+2||cross.slice(2).some((group,i)=>group.length!==mediaIds[i].length)||new Set(cross.flat().map(r=>r.url)).size!==cross.flat().length)throw Error('Cross-media collection incomplete or duplicated');
  if(meta.length!==9)throw Error('Meta standout collection incomplete');
  const voices=collectMetaVoices(corpus.moments);
  if(rows.filter(r=>r.platform==='YouTube').length<330||rows.filter(r=>r.platform==='TikTok').length<110)throw new Error('Impact archive incomplete');
  await fs.writeFile(path.join(out,'knowledge',prepared),JSON.stringify({snapshot,records:rows}));
  const sample=rows.filter(r=>r.platform==='TikTok'&&r.asOf===snapshot&&r.source==='TikTok via Metricool');
  const totals=metricoolSummaryTotals(sample);
  const sum=k=>totals[k];
  const counts=['TikTok','YouTube','Instagram','Facebook','LinkedIn','Press','Podcast'].map(p=>[p,rows.filter(r=>r.platform===p).length]);
  for(const [l,c] of Object.entries(copy)){
    const prefix=l==='he'?'/':'/'+l+'/';const folder=path.join(out,l==='he'?'':l);
    for(const route of ['','media','journey','history','igor-vepretski','library','articles','influence']){
      const target=path.join(folder,route,'index.html');let h=await fs.readFile(target,'utf8');
      const [metaTitle,metaNote,metaLink]=metaCopy[l];
      const externalPanel=externalPublisherPanel(corpus.moments,ledger,l,c);
      const metaSection='<section id="meta-standouts" class="yi" aria-labelledby="meta-standouts-title"><h3 id="meta-standouts-title">'+esc(metaTitle)+'</h3><p>'+esc(metaNote)+'</p><div class="yi-grid">'+meta.map(r=>card(r,l,c)).join('')+'</div>'+voicesPanel(voices,l)+placesPanel(l)+'</section>'+crossMediaPanel(cross,l,c,prefix)+echoesPanel(echoes,l,c);
      const summary='<p data-metricool-summary><strong>'+esc(sampleCopy[l])+'</strong> · '+fmt(sample.length,l)+' TikTok · '+['views','likes','comments','shares'].map(k=>fmt(sum(k),l)+' '+esc(c[15+keys.indexOf(k)])).join(' · ')+' · <time datetime="'+esc(snapshot)+'">'+esc(snapshot)+'</time> · Metricool'+metricoolFreshnessMarkup(snapshot,l)+'</p>';
      if(route==='influence'){
        const opts=counts.map(([p,n])=>'<option value="'+p+'">'+p+' ('+fmt(n,l)+')</option>').join('');
        const cfg=esc(JSON.stringify({keys,labels:[...c.slice(15,21),playCopy[l],impressionsCopy[l]],fallback:c[14],source:c[11],more:c[10],owner:c[8],external:visualCopy[l][7],play:visualCopy[l][2],close:visualCopy[l][3],empty:c[23],posts:c[24],failure:c[27]}));
        const content='<section id="public-impact" class="yi" aria-labelledby="yi-title" data-impact-index="/knowledge/'+prepared+'" data-impact-copy="'+cfg+'"><header><h2 id="yi-title">'+esc(c[0])+'</h2><p>'+esc(c[1])+'</p></header>'+facebookDiscoveryPanel(rows,l,c,prefix,ledger)+externalPanel+careerConversationPanel(corpus.moments,l)+conversationPanel(rows,corpus.moments,l,c,prefix)+discussionArchivePanel(rows,corpus.moments,l,c)+recoveredMediaPanel(rows,l,c,conversationLeaders(rows,corpus.moments).flatMap(g=>g.records))+'<ul class="yi-counts">'+counts.map(([p,n])=>'<li><strong>'+fmt(n,l)+'</strong> '+p+'</li>').join('')+'</ul><p data-tiktok-source-index>'+fmt(rows.filter(r=>r.discovery==='public-profile-index').length,l)+' · '+esc(bulkIndexCopy[l])+'</p>'+summary+'<p>'+esc(c[12])+'</p><p>'+esc(c[13])+'</p><p><a href="'+prefix+'journey/">'+esc(c[25])+'</a> · <a href="#social-impact-timeline">'+esc(c[26])+'</a></p><h3>'+esc(c[3])+'</h3><div class="yi-grid">'+standout(rows).map(r=>card(r,l,c)).join('')+'</div><details id="impact-browser" data-impact-details open><summary>'+esc(c[22])+'</summary><div class="yi-filters"><input type="search" aria-label="'+esc(c[5])+'" placeholder="'+esc(c[5])+'" data-impact-query><select aria-label="'+esc(c[6])+'" data-impact-platform><option value="">'+esc(c[6])+'</option>'+opts+'</select><select aria-label="'+esc(c[7])+'" data-impact-owner><option value="">'+esc(c[7])+'</option><option value="original">'+esc(c[8])+'</option><option value="shared">'+esc(visualCopy[l][7])+'</option></select><select data-impact-sort aria-label="'+esc(visualCopy[l][8])+'">'+['date','views','likes','comments','shares','plays','reactions','impressions'].map((k,i)=>'<option value="'+k+'">'+esc(k==='impressions'?impressionsCopy[l]:visualCopy[l][8+i])+'</option>').join('')+'</select></div><p data-impact-status role="status"></p><div class="yi-grid" data-impact-results></div><button type="button" data-impact-more hidden>'+esc(c[10])+'</button><noscript><p><a href="https://www.youtube.com/playlist?list=UUyxk2AupRjm7KQ5EeWrV1Fw">YouTube ↗</a> · <a href="https://www.tiktok.com/@igor.vepretski">TikTok ↗</a></p></noscript></details>'+metaSection+'</section>';
        const before=/<section\b[^>]*\bid="publication-atlas"/i;if(!before.test(h))throw new Error('Missing impact archive mount '+target);
        h=h.replace(before,m=>content+'\n'+m).replace('</body>','<script src="/scripts/impact-library-20261205.js?v=20261215-evidence-cards" defer></script>\n</body>');
      }else{
        const link='<nav class="yi-path" aria-label="'+esc(c[2])+'"><a href="'+prefix+'influence/#public-impact">'+esc(c[2])+' ↗</a><a href="'+prefix+'influence/#discussion-archive">'+esc(discussionArchiveCopy[l][3])+' ↗</a>'+(route===''?'<a href="'+prefix+'influence/#meta-standouts">'+esc(metaLink)+' ↗</a><a href="'+prefix+'influence/#meta-voices">'+esc(voicesCopy[l][0])+' ↗</a><a href="'+prefix+'influence/#meta-activity-map">'+esc(voicesCopy[l][2])+' ↗</a><a href="'+prefix+'influence/#cross-media">'+esc(mediaCopy[l][0])+' ↗</a><a href="'+prefix+'influence/#external-echoes">'+esc(echoCopy[l][7])+' ↗</a>'+summary:'<a href="'+prefix+'influence/#cross-media">'+esc(mediaCopy[l][0])+' ↗</a><a href="'+prefix+'influence/#external-echoes">'+esc(echoCopy[l][7])+' ↗</a>')+'<a href="'+prefix+'articles/#professional-voices">'+esc(readingCopy[l][0])+' ↗</a></nav>';
        const mount=route===''?/<section\b[^>]*\bid="publication-atlas"/i:/<main\b[^>]*>/i;
        if(!mount.test(h))throw new Error('Missing impact shortcut mount '+target);
        h=h.replace(mount,m=>route===''?link+'\n'+m:m+'\n'+link);
        if(route==='articles')h=h.replace(/<main\b[^>]*>/i,m=>m+'\n'+careerConversationPanel(corpus.moments,l)+'\n'+readingPanel(rows,l,c,prefix));
        if(route==='media')h=h.replace(/<main\b[^>]*>/i,m=>m+'\n'+facebookDiscoveryPanel(rows,l,c,prefix,ledger)+externalPanel+screeningPanel(rows,l,c)+'<section class="yi" aria-label="Instagram">'+recoveredMediaPanel(rows.filter(r=>r.reviewedAt==='2026-12-14'),l,c)+'</section>').replace('</body>','<script src="/scripts/impact-library-20261205.js?v=20261215-evidence-cards" defer></script></body>');
        if(route==='')h=insertAfterHome(h,'<nav class="yi-path"><a href="'+prefix+'media/#facebook-name-discovery">'+esc(facebookDiscoveryCopy[l][0])+' ↗</a></nav>'+externalPanel+viralPanel(rows,l,c,prefix,editorial,corpus.moments)+homeArchivePanel(rows,l)).replace('</body>','<script src="/scripts/impact-library-20261205.js?v=20261215-evidence-cards" defer></script></body>');
      }
      h=h.replace('</head>','<link rel="stylesheet" href="/styles/impact-library-20261205.css?v=20261215-media-first">\n</head>');
      await fs.writeFile(target,h);
    }
  }
}
