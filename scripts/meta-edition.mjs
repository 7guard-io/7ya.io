import {readFileSync} from 'node:fs';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {playerFor} from './publication-atlas-build.mjs';
import {topLevelChildren} from './compact-personal-experience.mjs';
import {reviewedMetaSocialRecords,refreshMetaSocialMetric} from './metricool-meta-refresh-20261214.mjs';
import {allowedMetrics,isPubliclyExposable,publicUrl} from './public-projection-policy.mjs';

const edition=JSON.parse(readFileSync(new URL('../knowledge/meta-edition-20261214.json',import.meta.url),'utf8'));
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
   metric_source:r.metric_source,archive_only:false,source_class:'public-url'});
 }
 return records.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}

/** Reuse explicitly selected, previously public and reviewed archive sources.
 * This is historical recovery, never a fresh Meta API observation.
 * No profile pages, family/minor candidates, or new political records.
 */
const historyReviewIds=new Set(['DZL8R4mIsNx','DTCDBnmjCwg','DXp34xCjA6D','DbsmmH6MJD9','DJP8IEvC4GT','2104798440468728','2540787639682821','2880007062346246','1570058141427278','DUtryxIDLQ2','DZxDp1UAO0k','DNulVGVWOO7']);
const historyCorpusIds=new Set(['instagram-public-reel-20231017','instagram-help-or-dont-20231003','instagram-verified-archive-dcq','facebook-channel13-starton-2022','facebook-left-police-20230701','instagram-pinned-20251024','instagram-pinned-20250104','ig-public-DfoLs0SsWwL','ig-public-DfdIe_gA3sR','ig-public-Df6R0B_gAf8','ig-public-DfZteNqAR1n','ig-public-DgHYVMmgbuz','ig-public-DbqUcI1Mwj9','ig-public-C-Is_PmMEZB']);
const historyDate=v=>/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(v||'')?v:null;
export function canonicalMetaHistoryRecords(reviewed,corpus){
 const known=new Set(canonicalMetaRecords().map(r=>r.url)),records=[];
 function add(r){
  const url=publicUrl(r.url);
  if(!url||known.has(url)||!['Instagram','Facebook'].includes(r.platform)||!playerFor(url)?.social||!isPubliclyExposable(r,'social')||r.owned!==true)return;
  known.add(url);
  const metrics=r.metric_as_of&&r.metric_source?allowedMetrics(r.metrics):{};
  records.push({id:r.id,platform:r.platform,title:r.title,url,date:historyDate(r.date),publisher:r.publisher||null,
   owned:true,kind:'owned_meta_historical',theme:r.theme||'archive',metrics,
   metric_as_of:Object.keys(metrics).length?r.metric_as_of:null,metric_source:Object.keys(metrics).length?r.metric_source:null,
   evidence_source:r.evidence_source,reviewed_at:r.reviewed_at||null,archive_only:false,source_class:'public-url'});
 }
 for(const r of reviewed.records){
  if(!historyReviewIds.has(r.id)||!isPubliclyExposable(r,'social')||!r.title||!/official/i.test(r.evidence||''))continue;
  const u=new URL(publicUrl(r.url)),p=playerFor(r.url);
  if(!p?.social)continue;
  if(r.platform==='Instagram'){
   if(!['@igor.vepretski','@vepretski.igor'].includes(r.account)||!['www.instagram.com','instagram.com'].includes(u.hostname)||u.pathname.split('/').filter(Boolean).at(-1)!==r.id||p.url!==r.player)continue;
  }else if(r.platform==='Facebook'){
   if(r.account!=='/vepretski7'||u.hostname!=='www.facebook.com'||u.pathname!=='/vepretski7/videos/'+r.id+'/')continue;
   try{const embed=new URL(r.player);if(embed.origin!=='https://www.facebook.com'||embed.pathname!=='/plugins/video.php'||embed.searchParams.get('href')!==r.url)continue;}catch{continue}
  }else continue;
  add({id:'meta-history-'+r.id,platform:r.platform,url:r.url,title:r.title,date:r.date,publisher:r.account,owned:true,theme:r.kind,evidence_source:'Previously reviewed original source; playback unverified',reviewed_at:'2026-12-08'});
 }
 for(const raw of corpus.moments){
  if(!historyCorpusIds.has(raw.id)||raw.owned!==true||!isPubliclyExposable(raw,'social'))continue;
  const r=refreshMetaSocialMetric(raw);
  add({...r,evidence_source:'Previously published public social corpus',publisher:r.publisher||null});
 }
 return records.sort((a,b)=>(b.date||'').localeCompare(a.date||'')||a.id.localeCompare(b.id));
}
export function loadMetaHistoryRecords(){
 const read=file=>JSON.parse(readFileSync(new URL('../knowledge/'+file,import.meta.url),'utf8'));
 return canonicalMetaHistoryRecords(read('reviewed-public-media-expansion-20261208.json'),read('social-corpus-20260918.json'));
}

export function buildMetaPublicCatalog(history=[]){
 const records=canonicalMetaRecords();
 return {schema_version:1,scope:'reviewed public Meta records only',complete_history:false,live:false,
  counts:{records:records.length,instagram:records.filter(r=>r.platform==='Instagram').length,
   facebook_starton:records.filter(r=>r.kind==='affiliated_starton_publication').length,
   owned:records.filter(r=>r.owned).length},
  records,historical_counts:{records:history.length,instagram:history.filter(r=>r.platform==='Instagram').length,facebook_personal:history.filter(r=>r.platform==='Facebook').length},historical_records:history};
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
export function renderMetaEdition(locale,route,items=metaEdition()){
  const t=text[locale],index=languages.indexOf(locale),prefix=locale==='he'?'/':'/'+locale+'/';
  const fmt=new Intl.NumberFormat(locale);
  const isMedia=route==='media',ids=picks[route];
  function card(r,hero=false){
    const title=esc(r.titles[index]||r.title);
    const {views,impressions,comments}=r.metrics;
    const measure=views??impressions;
    const caption=measure>0?fmt.format(measure)+' '+t[views===undefined?8:7]:'';
    const engagement=comments>0?' · '+fmt.format(comments)+' '+t[9]:'';
    const cover=hero?'<figure><img src="/assets/'+feature[r.id]+'" loading="lazy" alt="" decoding="async" width="480" height="270"><figcaption>'+t[16]+'</figcaption></figure>':'';
    return '<article data-social-item="'+r.id+'">'+cover+'<div class="me-copy">'+
      '<small><bdi dir="ltr">'+esc(r.publisher)+'</bdi> · <time dir="ltr">'+r.date+'</time></small>'+
      '<h4 dir="auto">'+title+'</h4>'+(caption?'<p>'+caption+engagement+'</p>':'')+
      '<div class="me-actions"><button type="button" hidden data-yi-embed="'+esc(r.media.embed)+'" data-yi-close="'+t[3]+'" aria-expanded="false">'+t[2]+'</button>'+
      '<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+t[4]+' ↗</a><div class="yi-player" hidden></div></div></div></article>';
  }
  const leads=ids.map(id=>card(items.find(r=>r.id===id),true)).join('');
  const groups=isMedia?topics.map((topic,i)=>{
    const list=items.filter(r=>r.topic===topic&&!ids.includes(r.id));
    if(!list.length)return '';
    const first=list.slice(0,3).map(r=>card(r)).join('');
    const rest=list.slice(3);
    const more=rest.length?'<details><summary>'+t[6]+' · '+fmt.format(rest.length)+'</summary><div class="me-grid">'+rest.map(r=>card(r)).join('')+'</div></details>':'';
    return '<div class="me-topic" id="meta-'+topic+'"><h3>'+t[11+i]+'</h3><div class="me-grid">'+first+'</div>'+more+'</div>';
  }).join(''):'';
  const link=isMedia?'influence/#impact-browser':'media/#meta-edition';
  return '<section class="meta-edition" id="meta-edition" aria-labelledby="meta-edition-title">'+
    '<div class="me-top"><h2 id="meta-edition-title">'+t[route?1:0]+'</h2><a href="'+prefix+link+'">'+t[isMedia?10:5]+(isMedia?'':' ('+fmt.format(items.length)+')')+' ↗</a></div>'+
    '<div class="me-grid">'+leads+'</div>'+groups+'<small>'+t[17]+'<time dir="ltr">'+edition.asOf+'</time> · Metricool · <a href="/api/meta-public.json">Meta JSON ↗</a></small></section>';
}

// Insert into the final visible page after route composition, outside the folded archive.
export async function installMetaEdition(out){
  await writeFile(path.join(out,'api','meta-public.json'),JSON.stringify(buildMetaPublicCatalog(loadMetaHistoryRecords()),null,2)+'\n');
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
    await writeFile(file,next.replace('</head>','<link rel="stylesheet" href="/styles/meta-edition.css?v=20261214"></head>'));
  }
}
