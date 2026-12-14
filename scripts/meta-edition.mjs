import {readFileSync} from 'node:fs';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {playerFor} from './publication-atlas-build.mjs';
import {topLevelChildren} from './compact-personal-experience.mjs';
import {reviewedMetaSocialRecords,refreshMetaSocialMetric} from './metricool-meta-refresh-20261214.mjs';
import {allowedMetrics,isPubliclyExposable} from './public-projection-policy.mjs';

const edition=JSON.parse(readFileSync(new URL('../knowledge/meta-edition-20261214.json',import.meta.url),'utf8'));
// Exact reviewed public URLs matched to Metricool reach observations, 2026-12-14.
const reachByUrl=new Map(Object.entries({
  "https://www.instagram.com/p/Dgp75nOAEIm/": 406,
  "https://www.instagram.com/p/Dgf3j3dgFRp/": 113,
  "https://www.instagram.com/p/DgDJT8jALdI/": 152,
  "https://www.instagram.com/reel/Dg3YGaSgJmK/": 182,
  "https://www.instagram.com/reel/Dg2Iab3AIhK/": 470,
  "https://www.instagram.com/reel/Dgj3QvGgGRu/": 245,
  "https://www.instagram.com/reel/DgcQIpvg5hd/": 257,
  "https://www.instagram.com/reel/DgZcZ3TAUN7/": 295,
  "https://www.instagram.com/reel/DgVQSeZgk0y/": 284,
  "https://www.instagram.com/reel/DgM8czTgwm7/": 329,
  "https://www.instagram.com/reel/DgKcsCFg28G/": 170,
  "https://www.instagram.com/reel/DgJ5pbYg9F-/": 3207,
  "https://www.instagram.com/reel/DgJwndRg9Wj/": 284,
  "https://www.instagram.com/reel/DgHns9Tgp9M/": 250,
  "https://www.instagram.com/reel/DgCSkaOA4Mq/": 264,
  "https://www.instagram.com/reel/DgCOKWcABvz/": 280,
  "https://www.instagram.com/reel/DgAqYq3gBHX/": 331,
  "https://www.instagram.com/reel/Df9PyhwgTAu/": 264,
  "https://www.instagram.com/reel/Df9NTA9gJ9F/": 316,
  "https://www.instagram.com/reel/Dfq3FNEgg5V/": 3510,
  "https://www.instagram.com/reel/DfnaL08gH60/": 542,
  "https://www.instagram.com/reel/Dfm6CLBAAhN/": 676,
  "https://www.instagram.com/reel/DfmpPK_AJCW/": 596,
  "https://www.instagram.com/reel/Dfjayb-gjsw/": 450,
  "https://www.instagram.com/reel/DfiZVbHgrEZ/": 409,
  "https://www.instagram.com/reel/DfiJCV-A01K/": 381,
  "https://www.instagram.com/reel/Dfh61AxAOD4/": 331,
  "https://www.instagram.com/reel/DfhKXphga_e/": 381,
  "https://www.instagram.com/reel/Dfg2NtaAkW1/": 387,
  "https://www.instagram.com/reel/Dff2BdZALUe/": 365,
  "https://www.instagram.com/reel/DfefVAdgRHW/": 354,
  "https://www.instagram.com/reel/DfcuF9ZgRUp/": 393,
  "https://www.instagram.com/reel/Dfb5TtkgbzU/": 471,
  "https://www.instagram.com/reel/DfZ4JnBg_0Q/": 385,
  "https://www.instagram.com/reel/DfZteNqAR1n/": 672,
  "https://www.instagram.com/reel/DfXJfMjgm95/": 3975,
  "https://www.instagram.com/reel/DfViLx7g1pR/": 336,
  "https://www.instagram.com/reel/DfVaLDrgnY-/": 429,
  "https://www.instagram.com/reel/DfRj4lUg49h/": 483,
  "https://www.instagram.com/reel/DfQMcHYAMH-/": 401,
  "https://www.instagram.com/reel/DfO0CF6gvqj/": 367,
  "https://www.instagram.com/reel/DfEpqUjgapt/": 365,
  "https://www.instagram.com/reel/De83iAzAcj4/": 208,
  "https://www.instagram.com/reel/De6-167AwKk/": 237,
  "https://www.instagram.com/reel/De37_-gArjg/": 428,
  "https://www.instagram.com/reel/De30RRWgssv/": 1345,
  "https://www.instagram.com/reel/De3hEU7gHXn/": 343,
  "https://www.instagram.com/reel/DezUjM5gGs0/": 248,
  "https://www.instagram.com/reel/DeyvxNvgOum/": 392,
  "https://www.instagram.com/reel/DeqqNuYgLsQ/": 255,
  "https://www.instagram.com/reel/Deox9OaAZLp/": 235,
  "https://www.instagram.com/reel/DejCjyUg4RQ/": 308,
  "https://www.instagram.com/reel/DegRL-TguQF/": 215,
  "https://www.instagram.com/reel/DecAld4A56Q/": 256,
  "https://www.instagram.com/reel/DebbwObg72d/": 279,
  "https://www.facebook.com/1154042590758814/posts/1154023744094032": 0,
  "https://www.facebook.com/1154042590758814/posts/1150659071097166": 24,
  "https://www.facebook.com/reel/2267511497357671/": 0,
  "https://www.facebook.com/reel/3646539715498583/": 0,
  "https://www.facebook.com/reel/569729015472071/": 0,
  "https://www.facebook.com/reel/1328997451715653/": 0,
  "https://www.facebook.com/reel/631814719640642/": 0
}));
const reachObservation=url=>reachByUrl.has(url)?{reach:reachByUrl.get(url),as_of:'2026-12-14',source:'Metricool'}:null;
const reachLabels={he:'חשבונות שהגיעו אליהם',en:'accounts reached',ru:'охваченных аккаунтов',ar:'حسابات تم الوصول إليها'};
const languages=['he','en','ru','ar'];
const topics=['initiative','civic','music','dance','day'];
const links={
  photo:'https://www.facebook.com/1154042590758814/posts/',
  fbReel:'https://www.facebook.com/reel/',
  igReel:'https://www.instagram.com/reel/',
  album:'https://www.instagram.com/p/'
};

// Only the individually selected preview records are allowed in this edition.
// Facebook here is the StartOn page, separate from Igor's personal accounts.
export function metaEdition(){
  const seen=new Set();
  return edition.items.map(({id,type,date,topic,titles,metrics})=>{
    const page=type==='photo'||type==='fbReel';
    const platform=page?'Facebook':'Instagram';
    const keys=type==='photo'?['comments','impressions','reactions','shares']:
      page?['likes','views']:['comments','likes','saves','shares','views'];
    if(!Object.hasOwn(links,type)||!topics.includes(topic)||typeof id!=='string'||
       !(page?/^\d{12,20}$/:/^[\w-]{11}$/).test(id)||seen.has(id)||
       ![1,4].includes(titles.length)||!titles.every(t=>typeof t==='string'&&t.trim())||
       new Date(date).toISOString().slice(0,10)!==date||date>edition.asOf||
       keys.join()!==Object.keys(metrics).sort().join()||
       !Object.values(metrics).every(n=>Number.isSafeInteger(n)&&n>=0)) throw Error('Invalid Meta selection '+id);
    seen.add(id);
    const url=links[type]+id+(type==='photo'?'':'/');
    const player=playerFor(url);
    if(!player?.social)throw Error('No approved player for '+id);
    return {id,platform,date,url,owner:!page,publisher:page?'StartOn · Facebook':'@igor.vepretski · Instagram',
      title:titles[0],metrics,source:platform+' via Metricool',asOf:edition.asOf,
      reviewScope:'Public embed preview and publisher, not full playback',previewDate:edition.asOf,
      media:{embed:player.url},topic,titles};
  });
}


/** Approved edition -> common public atlas format. No unreviewed provider records. */
export function metaAtlasRecords(){
 return metaEdition().map(r=>({
  id:'meta-edition-'+r.id,platform:r.platform,title:r.title,url:r.url,date:r.date,
  publisher:r.publisher,owned:r.owner,kind:r.owner?'owned_meta_publication':'affiliated_starton_publication',
  theme:r.topic,metrics:{...r.metrics},metric_as_of:r.asOf,metric_source:r.source,
  archive_only:false,source_class:'public-url'
 }));
}


/** Single approved Meta catalog used by public views and the machine-readable export. */
export function canonicalMetaRecords(){
 const seen=new Set(),records=[];
 for(const r of [...metaAtlasRecords(),...reviewedMetaSocialRecords()]){
  if(!isPubliclyExposable(r,'social')||seen.has(r.url))throw Error('Invalid or duplicate approved Meta record');
  seen.add(r.url);
  records.push({id:r.id,platform:r.platform,title:r.title,url:r.url,date:r.date,publisher:r.publisher,
   owned:r.owned===true,kind:r.kind,theme:r.theme,metrics:allowedMetrics(r.metrics),metric_as_of:r.metric_as_of,
   metric_source:r.metric_source,archive_only:false,source_class:'public-url',...(reachObservation(r.url)?{reach_observation:reachObservation(r.url)}:{})});
 }
 return records.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}
export function buildMetaPublicCatalog(){
 const records=canonicalMetaRecords();
 return {schema_version:1,scope:'reviewed public Meta records only',complete_history:false,live:false,
  counts:{records:records.length,instagram:records.filter(r=>r.platform==='Instagram').length,
   facebook_starton:records.filter(r=>r.kind==='affiliated_starton_publication').length,
   owned:records.filter(r=>r.owned).length},
  records};
}

export function mergeMetaEdition(rows){
  const known=new Set(rows.map(r=>r.platform+':'+r.id));
  const urls=new Set(rows.map(r=>r.url));
  const added=metaEdition().filter(r=>!known.has(r.platform+':'+r.id)&&!urls.has(r.url));
  // Keep existing records and observations intact, including on a second pass.
  return [...added,...rows].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
}

const text={
 he:['חדש מפייסבוק ומאינסטגרם','פייסבוק ואינסטגרם מהארכיון של איגור','הצגת הפרסום כאן','סגירה','למקור','לכל הפרסומים שנוספו','עוד בפרק הזה','צפיות','חשיפות','תגובות','לחיפוש בארכיון','יוזמה חברתית','שיח ציבורי','מהאולפן','תנועה וקצב','רגע מהיום','תמונה מהארכיון להקשר','הנתונים נכונים ל־'],
 en:['New from Facebook and Instagram','Igor’s Facebook and Instagram archive','Show post here','Close','Original post','See all additions','More in this chapter','views','impressions','comments','Search the archive','Social action','Public debate','In the studio','Dance and rhythm','Everyday life','Archive photo for context','Figures as of '],
 ru:['Новые публикации в Facebook и Instagram','Facebook и Instagram из архива Игоря','Открыть здесь','Закрыть','Источник','Все новые материалы','Ещё по теме','просмотров','показов','комментариев','Поиск по архиву','Социальные проекты','Общественная дискуссия','Из студии','Танцы и ритм','Повседневность','Фото из архива для контекста','Данные на '],
 ar:['جديد فيسبوك وإنستغرام','فيسبوك وإنستغرام من أرشيف إيغور','عرض المنشور هنا','إغلاق','المصدر','كل الإضافات','المزيد في هذا الفصل','مشاهدة','مرات الظهور','تعليق','البحث في الأرشيف','مبادرة اجتماعية','نقاش عام','من الاستوديو','رقص وإيقاع','من الحياة اليومية','صورة من الأرشيف للسياق','البيانات بتاريخ ']
};
const finderText={
 he:['חיפוש בפרסומי Meta','חיפוש לפי כותרת או מפרסם','כל הפלטפורמות','פרסומים תואמים','לא נמצאו פרסומים','ניקוי'],
 en:['Find Meta posts','Search titles or publishers','All platforms','matching posts','No matching posts','Clear'],
 ru:['Поиск публикаций Meta','Название или автор','Все платформы','подходящих публикаций','Нет результатов','Сбросить'],
 ar:['البحث في منشورات ميتا','البحث بالعنوان أو الناشر','كل المنصات','منشورات مطابقة','لا توجد نتائج','مسح']
};
const feature={
  '1154023744094032':'recordings/cRdXv2txHwA-reviewed.jpg',
  '1150659071097166':'recordings/R58T4DQu33w.jpg',
  'Dgf3j3dgFRp':'legacy-original-20261211/legacy-dfine-studio-conversation.webp',
  'DfEpqUjgapt':'starton-public-portfolio-20261211/starton-tv-cover-1.webp',
  'DgAqYq3gBHX':'legacy-original-20261211/legacy-studio-behind-scenes.webp',
  'Dgp75nOAEIm':'legacy-original-20261211/legacy-lecture-presentation.webp'
};
const picks={
  '':['1154023744094032','Dgf3j3dgFRp','1150659071097166'],
  starton:['1154023744094032','DfEpqUjgapt'],
  articles:['Dgp75nOAEIm','Dgf3j3dgFRp'],
  media:['1154023744094032','DgAqYq3gBHX','Dgp75nOAEIm']
};
const esc=value=>String(value).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// The public catalog and the visitor-facing edition must expose the same reviewed records.
const recoveredEditorial={
  'DfXJfMjgm95':{topic:'day',titles:['ישראלים VS קווקזים','Israelis vs. Caucasians','Израильтяне и кавказцы','إسرائيليون مقابل قوقازيين']},
  'Dfq3FNEgg5V':{topic:'music',titles:['קטע עם ״מת על אקסל״','Clip featuring “Met Al Excel”','Фрагмент с «Met Al Excel»','مقطع مع Met Al Excel']},
  'DgJ5pbYg9F-':{topic:'music',titles:['קטע מול המיקרופון','A moment at the microphone','Фрагмент у микрофона','لحظة أمام الميكروفون']}
};
export function visitorMetaEdition(){
  const items=metaEdition();
  const known=new Set(items.map(r=>r.url));
  for(const row of reviewedMetaSocialRecords()){
    if(known.has(row.url))continue;
    const id=new URL(row.url).pathname.split('/')[2];
    const editorial=recoveredEditorial[id];
    const player=playerFor(row.url);
    if(!editorial||!player?.social)throw Error('Missing reviewed Meta presentation '+id);
    items.push({id,platform:row.platform,date:row.date,url:row.url,publisher:row.publisher,
      title:row.title,owner:row.owned,metrics:row.metrics,source:row.metric_source,asOf:row.metric_as_of,
      media:{embed:player.url},...editorial});
    known.add(row.url);
  }
  return items;
}

const showcaseCopy={
 he:['המובילים ב־Meta','פרופילים ומקורות','פרסומים מובילים לפי מדד','צפיות · Instagram','ניגונים היסטוריים · Instagram','הכי הרבה תגובות לפרסום','שיתופים','חשיפות · Facebook','תגובות רגשיות · Facebook','פתחו את המקור והדיון','דירוג מתוך רשומות ציבוריות שנבדקו בלבד, לא כל היסטוריית החשבון. טקסט התגובות ודירוג תגובות בודדות אינם זמינים במקור הנתונים.','מדדים זמינים חלקית','קישור לפרופיל · דירוג לא מאומת','עמוד משויך, לא פרופיל אישי','פרסומים היסטוריים · מדדים מקורבים לפי המקור'],
 en:['Meta highlights','Profiles and sources','Top publications by metric','Views · Instagram','Historical plays · Instagram','Most-commented posts','Shares','Impressions · Facebook','Reactions · Facebook','Open original post and discussion','Ranked from reviewed public records only, not the entire account history. Individual comment text and comment rankings are unavailable in the data source.','Partial metrics available','Profile link · ranking unverified','Affiliated page, not a personal profile','Historical posts · rounded figures as reported'],
 ru:['Лучшее в Meta','Профили и источники','Лучшие публикации по метрике','Просмотры · Instagram','Исторические воспроизведения · Instagram','Больше всего комментариев','Репосты','Показы · Facebook','Реакции · Facebook','Открыть оригинал и обсуждение','Рейтинг только по проверенным публичным записям, не по всей истории аккаунта. Тексты отдельных комментариев и их рейтинг недоступны.','Частичные метрики','Ссылка на профиль · рейтинг не проверен','Связанная страница, не личный профиль','Исторические публикации · округлённые данные источника'],
 ar:['أبرز منشورات ميتا','الملفات والمصادر','أفضل المنشورات حسب المقياس','المشاهدات · إنستغرام','مرات التشغيل التاريخية · إنستغرام','المنشورات الأكثر تعليقًا','المشاركات','مرات الظهور · فيسبوك','التفاعلات · فيسبوك','افتح المنشور الأصلي والنقاش','الترتيب ضمن السجلات العامة التي تمت مراجعتها فقط، وليس كامل تاريخ الحساب. نصوص التعليقات الفردية وترتيبها غير متاحين في مصدر البيانات.','مقاييس جزئية متاحة','رابط الملف · الترتيب غير موثق','صفحة مرتبطة وليست ملفًا شخصيًا','منشورات تاريخية · أرقام مقربة وفق المصدر']
};
const showcaseProfiles=[
 ['Instagram · @igor.vepretski','https://www.instagram.com/igor.vepretski/',11],
 ['Instagram · @vepretski.igor','https://www.instagram.com/vepretski.igor/',12],
 ['Facebook · /vepretski7','https://www.facebook.com/vepretski7',12],
 ['Facebook · /vepretski (legacy)','https://www.facebook.com/vepretski',12],
 ['Threads · @igor.vepretski','https://www.threads.net/@igor.vepretski',12],
 ['StartOn · Facebook','https://www.facebook.com/1154042590758814',13]
];
// Already published historical records with exact post URLs; never rank account aggregates.
const showcaseHistoricalIds=new Set(['ig-public-C-Is_PmMEZB','instagram-pinned-20251024','instagram-pinned-20250104','ig-public-DgHYVMmgbuz','ig-public-Df6R0B_gAf8']);
const showcaseCorpus=JSON.parse(readFileSync(new URL('../knowledge/social-corpus-20260918.json',import.meta.url),'utf8')).moments;
export function metaShowcaseRanks(items=visitorMetaEdition()){
 const rows=items.map(r=>({...r}));
 const urls=new Set(rows.map(r=>r.url));
 for(const row of showcaseCorpus){
  if(!showcaseHistoricalIds.has(row.id)||!row.owned||!isPubliclyExposable(row,'social')||urls.has(row.url))continue;
  const current=refreshMetaSocialMetric(row);
  rows.push({id:row.id,platform:row.platform,title:row.title,url:row.url,date:row.date,publisher:'@igor.vepretski · Instagram',metrics:allowedMetrics(current.metrics),source:current.metric_source,asOf:current.metric_as_of});
  urls.add(row.url);
 }
 const top=(key,platform)=>rows.filter(r=>(!platform||r.platform===platform)&&Number.isFinite(r.metrics?.[key])&&r.metrics[key]>0).sort((a,b)=>b.metrics[key]-a.metrics[key]||a.url.localeCompare(b.url)).slice(0,5);
 return [['views','Instagram'],['plays','Instagram'],['comments'],['shares'],['impressions','Facebook'],['reactions','Facebook']].map(([key,platform])=>({key,rows:top(key,platform)}));
}
export function renderMetaShowcase(locale,items){
 const t=showcaseCopy[locale],fmt=new Intl.NumberFormat(locale),i=languages.indexOf(locale);
 const profiles=showcaseProfiles.map(([label,url,status])=>'<article><div class="me-copy"><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><bdi>'+esc(label)+'</bdi> ↗</a><small>'+t[status]+'</small></div></article>').join('');
 const ranks=metaShowcaseRanks(items).map(({key,rows},idx)=>{
  if(!rows.length)return '';
  return '<article><div class="me-copy"><h4>'+t[3+idx]+'</h4><ol>'+rows.map(r=>'<li><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(t[9])+'"><bdi>'+esc(r.titles?.[i]||r.title)+'</bdi> ↗</a><p><strong>'+fmt.format(r.metrics[key])+'</strong></p><small><bdi>'+esc(r.publisher)+'</bdi> · <time dir="ltr">'+esc(r.asOf)+'</time> · '+esc(r.source)+'</small></li>').join('')+'</ol></div></article>';
 }).join('');
 return '<div class="me-showcase" id="meta-top-showcase"><h3>'+t[0]+'</h3><p>'+t[10]+'</p><h4>'+t[1]+'</h4><div class="me-grid">'+profiles+'</div><h3>'+t[2]+'</h3><div class="me-grid">'+ranks+'</div></div>';
}

export function renderMetaEdition(locale,route,items=visitorMetaEdition()){
  const t=text[locale],index=languages.indexOf(locale),prefix=locale==='he'?'/':'/'+locale+'/';
  const fmt=new Intl.NumberFormat(locale);
  const isMedia=route==='media',ids=picks[route];
  function card(r,hero=false){
    const title=esc(r.titles[index]||r.title);
    const {views,impressions,comments}=r.metrics;
    const measure=views??impressions;
    const caption=measure>0?fmt.format(measure)+' '+t[views===undefined?8:7]:'';
    const reach=reachObservation(r.url);
    const reachLine=reach?'<p class="me-reach">'+fmt.format(reach.reach)+' '+reachLabels[locale]+' · <time dir="ltr">'+reach.as_of+'</time></p>':'';
    const engagement=comments>0?' · '+fmt.format(comments)+' '+t[9]:'';
    const cover=hero?'<figure><img src="/assets/'+feature[r.id]+'" loading="lazy" alt="" decoding="async" width="480" height="270"><figcaption>'+t[16]+'</figcaption></figure>':'';
    return '<article data-social-item="'+r.id+'" data-me-platform="'+esc(r.platform)+'"'+(hero?'':' class="me-native-card"')+'>'+cover+'<div class="me-copy">'+
      '<small><bdi dir="ltr">'+esc(r.publisher)+'</bdi> · <time dir="ltr">'+r.date+'</time></small>'+
      '<h4 dir="auto">'+title+'</h4>'+(caption?'<p>'+caption+engagement+'</p>':'')+reachLine+
      '<div class="me-actions"><button type="button" hidden data-yi-embed="'+esc(r.media.embed)+'" data-yi-close="'+t[3]+'" aria-expanded="false">'+t[2]+'</button>'+
      '<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+t[4]+' ↗</a><div class="yi-player" hidden></div></div></div></article>';
  }
  const leads=ids.map(id=>card(items.find(r=>r.id===id),true)).join('')+(route==='starton'?['631814719640642','1328997451715653'].map(id=>card(items.find(r=>r.id===id))).join(''):'');
  const groups=isMedia?topics.map((topic,i)=>{
    const list=items.filter(r=>r.topic===topic&&!ids.includes(r.id));
    if(!list.length)return '';
    const first=list.slice(0,3).map(r=>card(r)).join('');
    const rest=list.slice(3);
    const more=rest.length?'<details><summary>'+t[6]+' · '+fmt.format(rest.length)+'</summary><div class="me-grid">'+rest.map(r=>card(r)).join('')+'</div></details>':'';
    return '<div class="me-topic" id="meta-'+topic+'"><h3>'+t[11+i]+'</h3><div class="me-grid">'+first+'</div>'+more+'</div>';
  }).join(''):'';
  const f=finderText[locale];
  const finder=isMedia?'<div class="me-finder" hidden data-me-finder><h3>'+f[0]+'</h3><div class="me-finder-controls"><label><span>'+f[1]+'</span><input type="search" data-me-query placeholder="'+f[1]+'"></label><label><span>'+f[2]+'</span><select data-me-platform-filter><option value="">'+f[2]+'</option><option>Instagram</option><option>Facebook</option></select></label><button type="button" data-me-clear>'+f[5]+'</button></div><p role="status" data-me-results data-label="'+f[3]+'" data-empty="'+f[4]+'"></p></div>':'';
  const link=isMedia?'influence/#impact-browser':'media/#meta-edition';
  return '<section class="meta-edition" id="meta-edition" aria-labelledby="meta-edition-title">'+
    '<div class="me-top"><h2 id="meta-edition-title">'+t[route?1:0]+'</h2><a href="'+prefix+link+'">'+t[isMedia?10:5]+(isMedia?'':' ('+fmt.format(items.length)+')')+' ↗</a></div>'+
    ((!route||isMedia)?renderMetaShowcase(locale,items):'')+finder+'<div class="me-grid">'+leads+'</div>'+groups+'<small>'+t[17]+'<time dir="ltr">'+edition.asOf+'</time> · Metricool · <a href="/api/meta-public.json">Meta JSON ↗</a></small></section>';
}

// Insert into the final visible page after route composition, outside the folded archive.
export async function installMetaEdition(out){
  await writeFile(path.join(out,'api','meta-public.json'),JSON.stringify(buildMetaPublicCatalog(),null,2)+'\n');
  for(const locale of languages)for(const route of Object.keys(picks)){
    const file=path.join(out,locale==='he'?'':locale,route,'index.html');
    const html=await readFile(file,'utf8');
    const main=html.match(/(<main\b[^>]*>)([\s\S]*?)<\/main>/i);
    const children=topLevelChildren(main[2]);
    const marker=route==='articles'?'id="professional-voices"':route?'id="story-films"':'class="viral-front"';
    const target=children.find(el=>el.opening.includes(marker));
    if(!target||html.includes('id="meta-edition"'))throw Error('Missing or duplicate Meta mount '+file);
    const at=main.index+main[1].length+(route==='media'||!route?target.start:target.end);
    let next=html.slice(0,at)+renderMetaEdition(locale,route)+html.slice(at);
    if(!next.includes('src="/scripts/impact-library-20261205.js'))next=next.replace('</body>','<script src="/scripts/impact-library-20261205.js?v=20261210-recovery" defer></script></body>');
    if(route==='media')next=next.replace('</body>','<script src="/scripts/meta-finder-20261214.js" defer></script></body>');
    await writeFile(file,next.replace('</head>','<link rel="stylesheet" href="/styles/meta-edition.css?v=20261214-find1"></head>'));
  }
}