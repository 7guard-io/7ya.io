import {publicUrl,isPubliclyExposable,ALLOWED_METRIC_KEYS,allowedMetrics} from './public-projection-policy.mjs';
export {publicUrl,isPubliclyExposable,ALLOWED_METRIC_KEYS,allowedMetrics} from './public-projection-policy.mjs';

import fs from 'node:fs/promises';
import path from 'node:path';
import {refreshPublicSocialMetric} from './metricool-public-refresh-20261206.mjs';
import {refreshMetaSocialMetric} from './metricool-meta-refresh-20261214.mjs';

const copy={
he:{title:'כל הפרסומים. סיפור אחד.',intro:'המדיה המקורית, הכתבות וההפצות החיצוניות — חקרו את הסיפור מתוך המקורות עצמם.',feature:'רגעים מצולמים',social:'קורפוס חברתי',ledger:'מאגר ציבורי',links:'רשומות עם קישור ציבורי',indexed:'רשומות במאגר',curated:'רגעים בקורפוס',note:'השכבות עשויות לחפוף. אלו רשומות, לא מספר אנשים. מדדים ללא תאריך צילום מצב אינם מוצגים.',play:'נגן באתר',source:'למקור ↗',search:'חיפוש כותרת, תחום, פלטפורמה או מפרסם',all:'כל הפלטפורמות',result:'רשומות תואמות',more:'הצג עוד',map:'מפת מקורות לפי פלטפורמה',fallback:'המקורות המלאים זמינים בקובצי הארכיון.',owned:'תוכן שלי',external:'הפצה חיצונית',unknown:'קשר לפי המקור',undated:'תאריך לא ידוע',life:'אלבום החיים',research:'מחקר',music:'מוזיקה ומדיה',mission:'StartOn',library:'ספריית המקורות'},
en:{title:'Every publication. One life.',intro:'Original media, reporting and independent distribution — explore the story through its sources.',feature:'Moments on film',social:'Social corpus',ledger:'Public ledger',links:'Records with public links',indexed:'Ledger records',curated:'Curated moments',note:'Collections may overlap. These are records, not unique people. Counters without a snapshot date are not displayed.',play:'Play here',source:'Original source ↗',search:'Search title, topic, platform or publisher',all:'All platforms',result:'matching records',more:'Show more',map:'Source map by platform',fallback:'Full sources remain available in the archive files.',owned:'Owned content',external:'External distribution',unknown:'Source relationship',undated:'Date unknown',life:'Life album',research:'Research',music:'Music & media',mission:'StartOn',library:'Source library'},
ru:{title:'Все публикации. Одна жизнь.',intro:'Оригинальные материалы, публикации СМИ и внешние распространения — история через первоисточники.',feature:'Моменты на видео',social:'Социальный архив',ledger:'Публичный реестр',links:'Записи с публичной ссылкой',indexed:'Записи реестра',curated:'Избранные моменты',note:'Коллекции могут пересекаться. Это записи, не уникальные люди. Метрики без даты снимка не показаны.',play:'Смотреть здесь',source:'Первоисточник ↗',search:'Поиск по названию, теме, платформе или издателю',all:'Все платформы',result:'совпадающих записей',more:'Показать ещё',map:'Карта источников по платформам',fallback:'Полные источники доступны в файлах архива.',owned:'Собственный контент',external:'Внешнее распространение',unknown:'Связь с источником',undated:'Дата неизвестна',life:'Альбом жизни',research:'Исследования',music:'Музыка и медиа',mission:'StartOn',library:'Библиотека'},
ar:{title:'كل المنشورات. حياة واحدة.',intro:'المواد الأصلية والتغطية الإعلامية وإعادة النشر — استكشف القصة من مصادرها.',feature:'لحظات مصورة',social:'الأرشيف الاجتماعي',ledger:'السجل العام',links:'سجلات بروابط عامة',indexed:'سجلات الأرشيف',curated:'لحظات مختارة',note:'قد تتداخل المجموعات. هذه سجلات وليست أشخاصاً فريدين. لا تعرض المقاييس دون تاريخ توثيقها.',play:'شاهد هنا',source:'المصدر الأصلي ↗',search:'ابحث بالعنوان أو الموضوع أو المنصة أو الناشر',all:'كل المنصات',result:'سجلات مطابقة',more:'عرض المزيد',map:'خريطة المصادر حسب المنصة',fallback:'المصادر الكاملة متاحة في ملفات الأرشيف.',owned:'محتوى أصلي',external:'نشر خارجي',unknown:'علاقة المصدر',undated:'تاريخ غير معروف',life:'ألبوم الحياة',research:'الأبحاث',music:'الموسيقى والإعلام',mission:'StartOn',library:'مكتبة المصادر'}
};
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
// Published source titles are original evidence, not translated interface copy.
const sourceText=(value)=>{const text=String(value??'');const lang=/[\u0590-\u05ff]/u.test(text)?'he':/[\u0400-\u04ff]/u.test(text)?'ru':/[\u0600-\u06ff]/u.test(text)?'ar':'en';return '<span data-ya-original lang="'+lang+'" dir="auto">'+esc(text)+'</span>';};
export function withoutAtlasOriginals(html){return html.replace(/<span data-ya-original lang="(?:he|en|ru|ar)" dir="auto">[^<]*<\/span>/g,'');}
const date=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v))?String(v):'';
// These public videos returned a provider playback error in the preview. Keep
// their original permalinks without presenting an unusable embedded player.
const sourceOnlyFacebookVideos=new Set(['715032976227492','10153274636619662']);
const familyPostPhoto=/^\/Hohavim\/photos\/894091596665017\/?$/i;
// Official poster derivatives for the three films featured at the top of the homepage.
const localFilmPosters=new Set(['fxFAUrb1h0M','SOx8DUXFIEw','jRjZjpqAgEw']);
export function playerFor(value){
  try{const u=new URL(value);let id='';
    if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
    if(['www.instagram.com','instagram.com'].includes(u.hostname)){const item=u.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)\/?$/);if(item)return {url:'https://www.instagram.com/'+item[1]+'/'+item[2]+'/embed/',social:true};}
    if(['www.facebook.com','facebook.com','m.facebook.com'].includes(u.hostname)){
      const video=u.pathname.match(/^\/(?:reel\/|[\w.-]+\/videos\/(?:[^/]+\/)?)(\d+)\/?$/);
      if((video&&sourceOnlyFacebookVideos.has(video[1]))||familyPostPhoto.test(u.pathname))return null;
      const post=u.pathname.match(/^\/[\w.-]+\/(?:posts|photos)\/(?:[^/]+\/)?(?:\d+|pfbid[A-Za-z0-9]+)\/?$/);
      if(video||post){const source='https://www.facebook.com'+u.pathname;return {url:'https://www.facebook.com/plugins/'+(video?'video':'post')+'.php?'+new URLSearchParams({href:source,width:'500',show_text:'true'}).toString(),social:true};}
    }
    if(['www.youtube.com','youtube.com','m.youtube.com','youtu.be'].includes(u.hostname)){
      id=u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)$/)?.[1]||'';
      if(/^[\w-]{11}$/.test(id))return {url:'https://www.youtube-nocookie.com/embed/'+id,image:localFilmPosters.has(id)?'/assets/recordings/'+id+'.webp':'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'};
    }
    if(u.hostname==='open.spotify.com'){const item=u.pathname.match(/^\/(episode|track|show|album)\/([A-Za-z0-9]+)\/?$/);if(item)return {url:'https://open.spotify.com/embed/'+item[1]+'/'+item[2],audio:true};}
    if(['www.tiktok.com','tiktok.com'].includes(u.hostname)){id=u.pathname.match(/^\/@[^/]+\/video\/(\d+)\/?$/)?.[1];if(id)return {url:'https://www.tiktok.com/player/v1/'+id};}
  }catch{}return null;
}
const counts=(rows)=>{const map=new Map();for(const row of rows)map.set(row.platform,(map.get(row.platform)||0)+1);return [...map].sort((a,b)=>b[1]-a[1]);};
export function ledgerRelationship(row){
 const value=String(row.relationship||'').trim();
 if(/^(?:external\b|third-party\b|brand publisher\b|record-label\s+external\b)/i.test(value))return 'external';
 if(/^owned(?:\s|$)/i.test(value))return 'owned';
 return 'unknown';
}
const normalize=(row,layer)=>({id:row.id,title:row.title,platform:row.platform||'Other',publisher:row.publisher||'',kind:row.kind||row.relationship||'',theme:row.theme||row.object_type||'',url:publicUrl(row.url),date:date(row.date),sourceDate:layer==='ledger'?String(row.date||''):'',owned:layer==='ledger'?ledgerRelationship(row)==='owned':row.owned===true,affiliated:row.kind==='affiliated_starton_publication',external:layer==='ledger'?ledgerRelationship(row)==='external':(row.kind!=='affiliated_starton_publication'&&(row.owned===false||String(row.kind).startsWith('external_'))),metricDate:date(row.metric_as_of),metricSource:row.metric_source,metrics:allowedMetrics(row.metrics)});
const labels={he:{media:'וידאו ופודקאסטים',newMedia:'מקורות מדיה נפרדים',sourceDate:'תאריך המקור'},en:{media:'Video & podcasts',newMedia:'Distinct media sources',sourceDate:'Source date'},ru:{media:'Видео и подкасты',newMedia:'Отдельные медиаисточники',sourceDate:'Дата источника'},ar:{media:'فيديو وبودكاست',newMedia:'مصادر إعلامية منفصلة',sourceDate:'تاريخ المصدر'}};
const extraVideoIds=['hDcKJ46PBJ4','qOt4MSs7aOg','AE5hDzLM5XU','kS2CRiqRaXo','O3v309CA4ao','EsaD-lVsKHc','rQbAXagOZBU','2HGMUN2jDwQ','K2w_U45Q6ic'];
const featuredIds=['youtube-story-20260421','youtube-starton-20260213','youtube-bizzi-2025','youtube-nawan-external-2025','youtube-first-upload-20111027','youtube-collab-20260606','tiktok-life-story-20260909','tiktok-hiphop-20260512'];
const number=(v,l)=>new Intl.NumberFormat(l).format(v);
// Explicit archive tags drive localized editorial cross-links; never infer a
// person's story from an unclassified source or from metrics.
export function contextualRoutes(theme){
  const tags=new Set(String(theme||'').toLowerCase().split(/[^a-z0-9_]+/).filter(Boolean));
  const groups=[
    ['journey',['life','fatherhood','identity','public_service']],
    ['starton',['starton']],
    ['research',['research']],
    ['media',['music']],
    ['influence',['impact','external_amplification']],
    ['create',['creation']]
  ];
  return groups.filter(([,keys])=>keys.some(key=>tags.has(key))).map(([route])=>route).slice(0,3);
}
function contextLinks(row,l,c){
  const prefix=l==='he'?'/':'/'+l+'/';
  const impact={he:'השפעה ציבורית',en:'Public impact',ru:'Публичное влияние',ar:'التأثير العام'};
  const creation={he:'כלים ליצירה',en:'Creation tools',ru:'Инструменты творчества',ar:'أدوات الإبداع'};
  const labels={journey:c.life,starton:c.mission,research:c.research,media:c.music,influence:impact[l],create:creation[l]};
  const routes=contextualRoutes(row.theme);
  return routes.length?'<div class="ya-context-links">'+routes.map(route=>'<a data-ya-context="'+route+'" href="'+prefix+route+'/">'+esc(labels[route])+' →</a>').join(' · ')+'</div>':'';
}
const posterCopy={he:{label:'כרזת פרסום · לא צילום מסך',open:'לפרסום המקורי',metrics:'מדדים מתועדים'},en:{label:'Editorial poster · not a screenshot',open:'Open original publication',metrics:'Documented metrics'},ru:{label:'Редакционный постер · не скриншот',open:'Открыть оригинал',metrics:'Документированные показатели'},ar:{label:'ملصق تحريري · ليس لقطة شاشة',open:'افتح المنشور الأصلي',metrics:'مقاييس موثقة'}};
function sourcePoster(row,l,title,metric){
  const p=posterCopy[l];
  const brand=['Facebook','Instagram','TikTok','YouTube','Spotify','LinkedIn'].includes(row.platform)?row.platform.toLowerCase():'press';
  return '<a class="ya-post-poster ya-poster-'+brand+'" href="'+esc(row.url)+'" target="_blank" rel="noopener noreferrer" data-ya-poster><span class="ya-poster-label">'+esc(p.label)+'</span><span class="ya-poster-platform">'+sourceText(row.platform)+'</span><span class="ya-poster-title" dir="auto">'+sourceText(title)+'</span>'+(metric?'<span class="ya-poster-metrics">'+esc(p.metrics)+' · '+metric+'<small>'+sourceText(row.metricSource)+' · '+esc(row.metricDate)+'</small></span>':'')+'<span class="ya-poster-footer">'+esc(row.date||row.sourceDate||'')+'<span>'+esc(p.open)+' ↗</span></span></a>';
}
const explorerCopy={
 he:['כל המקורות הייחודיים','גלו לפי נושא','כל הנושאים','כל השנים','שנת פרסום לא ידועה','חיים וזהות','StartOn וחינוך','מחקר','מוזיקה','השפעה ציבורית','יצירה','ללא סיווג נושאי','עוד רגעים מצולמים','שנת פרסום','נושא'],
 en:['All distinct sources','Explore by topic','All topics','All years','Unknown publication year','Life & identity','StartOn & education','Research','Music','Public impact','Creation','Unclassified','More featured moments','Publication year','Topic'],
 ru:['Все отдельные источники','Темы','Все темы','Все годы','Год публикации неизвестен','Жизнь и идентичность','StartOn и образование','Исследования','Музыка','Публичное влияние','Творчество','Без темы','Другие избранные моменты','Год публикации','Тема'],
 ar:['جميع المصادر المميزة','استكشف حسب الموضوع','كل المواضيع','كل السنوات','سنة نشر غير معروفة','الحياة والهوية','StartOn والتعليم','البحث','الموسيقى','التأثير العام','الإبداع','غير مصنف','المزيد من اللحظات المختارة','سنة النشر','الموضوع']
};
const explorerThemes=['journey','starton','research','media','influence','create','unclassified'];
function atlasTopicBar(l){
 const t=explorerCopy[l];
 return '<div class="ya-topic-bar" data-ya-topic-bar><h3>'+esc(t[1])+'</h3><div>'+explorerThemes.slice(0,6).map((key,i)=>'<button type="button" data-ya-topic-jump="'+key+'">'+esc(t[i+5])+' <span aria-hidden="true">↘</span></button>').join('')+'</div></div>';
}
function atlasExplorerFilters(l){
 const t=explorerCopy[l];
 return '<div class="ya-controls ya-refine"><label>'+esc(t[14])+'<select data-ya-topic aria-label="'+esc(t[14])+'"><option value="">'+esc(t[2])+'</option>'+explorerThemes.map((key,i)=>'<option value="'+key+'">'+esc(t[i+5])+'</option>').join('')+'</select></label><label>'+esc(t[13])+'<select data-ya-year aria-label="'+esc(t[13])+'" data-all="'+esc(t[3])+'" data-unknown="'+esc(t[4])+'"><option value="">'+esc(t[3])+'</option><option value="unknown">'+esc(t[4])+'</option></select></label></div>';
}
function card(row,l,c,visual=false){
  const player=visual?playerFor(row.url):null;
  const relation=row.owned?c.owned:row.affiliated?'StartOn':row.external?c.external:c.unknown;
  const sourceLabel=!player&&row.platform==='Facebook'?({he:'פתיחה בפייסבוק ↗',en:'Open on Facebook ↗',ru:'Открыть в Facebook ↗',ar:'افتح على فيسبوك ↗'})[l]:c.source;
  const title=row.id==='facebook-mial-hohavim'?'תחילת השבוע הגננת מתקשרת':(row.title||row.id);
  const loadPost=({he:'הצגת הפוסט באתר',en:'Show post here',ru:'Открыть публикацию здесь',ar:'اعرض المنشور هنا'})[l];
  const playLabel=player?.social?loadPost+' · '+row.platform:c.play;
  const media=player?'<div class="ya-media'+(player.social?' ya-social-on-demand':player.audio?' ya-audio':!player.image?' ya-vertical':'')+'">'+(player.image?'<img src="'+esc(player.image)+'" alt="'+esc(c.play)+'" loading="lazy" decoding="async">':'')+'<button type="button" data-ya-play="'+esc(player.url)+'" data-ya-label="'+esc(playLabel)+'"><span>'+(player.social?'↗ ':'▶ ')+esc(playLabel)+'</span></button></div>':'';
  const metric=row.metricDate&&row.metricSource?Object.entries(row.metrics).filter(([k,v])=>ALLOWED_METRIC_KEYS.includes(k)&&typeof v==='number'&&Number.isFinite(v)&&v>=0).map(([k,v])=>esc(number(v,l)+' '+k)).join(' · '):'';
  return '<article class="ya-card'+(!player?' ya-source-only':'')+'" data-platform="'+esc(row.platform)+'" data-ya-key="'+esc(playerFor(row.url)?.url||row.url)+'" data-ya-year="'+esc(row.date?row.date.slice(0,4):'')+'" data-ya-topics="'+esc(contextualRoutes(row.theme).join(' '))+'">'+(!player?.image?sourcePoster(row,l,title,metric):'')+media+'<div class="ya-card-body"><p class="ya-meta">'+sourceText(row.platform)+' · '+esc([row.date||row.sourceDate||c.undated,relation].filter(Boolean).join(' · '))+' · '+sourceText([row.publisher,row.kind,row.theme].filter(Boolean).join(' · '))+'</p><h3 dir="auto">'+sourceText(title)+'</h3>'+(metric?'<p class="ya-metric">'+metric+'<br>'+sourceText(row.metricSource)+' · '+esc(row.metricDate)+'</p>':'')+'<a href="'+esc(row.url)+'" rel="noopener noreferrer" target="_blank">'+esc(sourceLabel)+'</a>'+contextLinks(row,l,c)+'</div></article>';
}
export function buildAtlas(social,master,l='he',snapshots=[],additional=[],approvedMeta=[]){
  const c={...copy[l],...labels[l]}, prefix=l==='he'?'/':'/'+l+'/';
  const updates=new Map(snapshots.map(r=>[publicUrl(r.url),r]));
  // Archive-only records remain in the source registry, not public atlas projections.
  // A metric snapshot may update observations, never identity or publication eligibility.
  const s=[...social.moments,...additional].filter(r=>isPubliclyExposable(r,'social')).map(r=>{
    const update=updates.get(publicUrl(r.url));
    const dated=update&&date(update.metric_as_of)&&typeof update.metric_source==='string'&&update.metric_source.trim()&&update.metrics&&typeof update.metrics==='object'&&!Array.isArray(update.metrics);
    return normalize(dated&&(!r.metric_as_of||update.metric_as_of>=r.metric_as_of)?{...r,metric_as_of:update.metric_as_of,metric_source:update.metric_source,metrics:allowedMetrics(update.metrics)}:r,'social');
  }).filter(r=>r.url);
  const meta=approvedMeta.filter(r=>isPubliclyExposable(r,'social')).map(r=>normalize(r,'social')).filter(r=>r.url);
  const existing=new Set(s.map(r=>playerFor(r.url)?.url||r.url));
  for(const row of meta){const key=playerFor(row.url)?.url||row.url;if(!existing.has(key)){s.push(row);existing.add(key);}}
  const m=master.records.filter(r=>isPubliclyExposable(r,'ledger')).map(r=>normalize(r,'ledger')).filter(r=>r.url);
  const distinctMedia=new Map();
  for(const row of [...s,...m]){if(social.moments.some(item=>item.id===row.id&&item.archive_only))continue;const p=playerFor(row.url);if(p&&!distinctMedia.has(p.url))distinctMedia.set(p.url,row);}
  const media=[...distinctMedia.values()].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const feature=[...featuredIds.map(id=>s.find(r=>r.id===id)).filter(r=>r&&playerFor(r.url)),...extraVideoIds.map(id=>distinctMedia.get('https://www.youtube-nocookie.com/embed/'+id)).filter(Boolean)];
  // Give newly verified, dated owned publications a visible place in the first
  // gallery, not just in a hidden collection. Compare views only within TikTok.
  const impact=additional.filter(r=>r.owned===true&&r.platform==='TikTok'&&r.verification?.checked_at&&date(r.metric_as_of)&&r.metric_source&&Number.isFinite(r.metrics?.views)&&r.metrics.views>=0)
    .sort((a,b)=>b.metrics.views-a.metrics.views||String(a.id).localeCompare(String(b.id)))
    .map(r=>s.find(item=>item.id===r.id)).filter(r=>r&&playerFor(r.url)).slice(0,3);
  // One editorial sequence: life, public reaction, music and documented publications.
  // Mix original and externally distributed sources without treating platform counters as a ranking.
  const selected=['instagram-pinned-20251024','facebook-fatherhood-statusim','instagram-russian-identity-statusim','facebook-mial-hohavim','instagram-grandmother-scam-statusim','facebook-owned-video-715032976227492','instagram-fatherhood-statusim-20230220','instagram-pinned-20250104','instagram-abba-rusi-20251114','facebook-hazinor-legacy-hit'];
  const moments=selected.map(id=>s.find(r=>r.id===id)).filter(Boolean);
  const candidates=[...feature.slice(0,1),...moments.slice(0,2),...feature.slice(1,2),...moments.slice(2,4),...impact.slice(0,1),...moments.slice(4,6),...feature.slice(2,3),...moments.slice(6),...impact.slice(1),...feature.slice(3)];
  const seen=new Set();
  const primary=candidates.filter(r=>{const key=playerFor(r.url)?.url||r.url;if(!key||seen.has(key))return false;seen.add(key);return true;});
  if(feature.length<4||!s.length||!m.length)throw new Error('Atlas source coverage unexpectedly low');
  const stats=[[master.records.length,c.indexed],[m.length,c.links],[s.length,c.curated],[media.length,c.newMedia]].map(([n,t])=>'<div class="ya-stat"><strong>'+number(n,l)+'</strong><span>'+esc(t)+'</span></div>').join('');
  const map=counts(m).map(([p,n])=>'<button type="button" data-ya-filter="'+esc(p)+'">'+sourceText(p)+' · '+number(n,l)+'</button>').join('');
  const externalBySource=new Map();
  for(const row of [...s,...m].filter(row=>row.external&&!row.owned)){
    const key=playerFor(row.url)?.url||row.url;
    if(!externalBySource.has(key))externalBySource.set(key,row);
  }
  const external=[...externalBySource.values()].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const templates=[['media',media],['social',s],['ledger',m],['external',external],... (meta.length?[['meta',meta]]:[])].map(([key,rows])=>'<template data-ya-collection="'+key+'">'+rows.map(r=>card(r,l,c,Boolean(playerFor(r.url)))).join('')+'</template>').join('');
  const links=[['igor-vepretski/',c.life],['research/',c.research],['media/',c.music],['starton/',c.mission],['library/',c.library]].map(([route,label])=>'<a href="'+prefix+route+'">'+esc(label)+' ↗</a>').join('');
  return '<section id="publication-atlas" class="ya-atlas" data-ya-atlas lang="'+l+'" dir="'+(['he','ar'].includes(l)?'rtl':'ltr')+'" aria-labelledby="ya-atlas-title"><header class="ya-atlas-head"><p class="ya-kicker">7YA / PUBLICATION &amp; MEDIA ATLAS</p><h2 id="ya-atlas-title">'+esc(c.title)+'</h2><p>'+esc(c.intro)+'</p><div class="ya-stats">'+stats+'</div><p class="ya-note">'+esc(c.note)+'</p><a class="ya-search-jump" href="#archive-search" data-ya-search-jump hidden>'+esc(searchJumpCopy[l])+'</a></header>'+atlasTopicBar(l)+'<h3>'+esc(c.feature)+'</h3><div class="ya-feature">'+primary.slice(0,6).map(r=>card(r,l,c,true)).join('')+(primary.length>6?'<details class="ya-feature-more"><summary>'+esc(explorerCopy[l][12])+' · '+number(primary.length-6,l)+'</summary><div class="ya-feature-more-grid">'+primary.slice(6).map(r=>card(r,l,c,true)).join('')+'</div></details>':'')+'</div><div data-ya-controls hidden id="archive-search" tabindex="-1" aria-labelledby="archive-search-title" role="region"><h3 id="archive-search-title">'+esc(c.map)+'</h3><div class="ya-map ya-controls">'+map+'</div><div class="ya-controls"><button type="button" data-ya-scope="all" aria-pressed="false">'+esc(explorerCopy[l][0])+'</button><button type="button" data-ya-scope="media" aria-pressed="true">'+esc(c.media)+'</button><button type="button" data-ya-scope="social" aria-pressed="false">'+esc(c.social)+'</button><button type="button" data-ya-scope="ledger" aria-pressed="false">'+esc(c.ledger)+'</button><button type="button" data-ya-scope="external" aria-pressed="false">'+esc(c.external)+' · '+number(external.length,l)+'</button>'+(meta.length?'<button type="button" data-ya-scope="meta" aria-pressed="false">Meta · '+number(meta.length,l)+'</button>':'')+'<input type="search" data-ya-search aria-label="'+esc(c.search)+'" placeholder="'+esc(c.search)+'"><select data-ya-platform aria-label="'+esc(c.all)+'" data-all="'+esc(c.all)+'"><option value="">'+esc(c.all)+'</option></select></div>'+atlasExplorerFilters(l)+'<p data-ya-status data-label="'+esc(c.result)+'" aria-live="polite" class="ya-note"></p><div data-ya-results class="ya-results"></div><button type="button" data-ya-more class="ya-more" hidden>'+esc(c.more)+'</button></div>'+templates+'<noscript><p>'+esc(c.fallback)+'</p></noscript><footer class="ya-footer">'+links+'<a href="/knowledge/social-corpus-20260918.json">Social JSON ↗</a><a href="/knowledge/master-public-record-20260918.json">Ledger JSON ↗</a></footer></section>';
}
const searchJumpCopy={he:"לחיפוש ולסינון בארכיון",en:"Search and filter the archive",ru:"Поиск и фильтры архива",ar:"البحث والتصفية في الأرشيف"};

export async function installPublicationAtlas(output){
  const read=async file=>JSON.parse(await fs.readFile(path.join(output,'knowledge',file),'utf8'));
  const [social,master,snapshot,supplemental]=await Promise.all([read('social-corpus-20260918.json'),read('master-public-record-20260918.json'),read('metricool-public-tiktok-snapshot-20261204.json'),read('verified-public-media-20261204.json')]);
  const {canonicalMetaRecords}=await import('./meta-edition.mjs');
  const approvedMeta=canonicalMetaRecords();
  for(const locale of Object.keys(copy)){
    for(const route of ['','library','influence','media']){
      const file=path.join(output,locale==='he'?'':locale,route,'index.html');
      let html=await fs.readFile(file,'utf8');
      if(html.includes('data-ya-atlas'))throw new Error('Duplicate publication atlas: '+file);
      const markup=buildAtlas({...social,moments:social.moments.map(refreshPublicSocialMetric).map(refreshMetaSocialMetric)},master,locale,snapshot.records,supplemental.records.map(refreshPublicSocialMetric).map(refreshMetaSocialMetric),approvedMeta);
      const anchor=route===''?/<section\b[^>]*\bid="personal-moments"[^>]*>[\s\S]*?<\/section>/i:route==='library'?/<section\b[^>]*class="living-explorer"[^>]*>/i:null;
      if(anchor&&anchor.test(html))html=html.replace(anchor,m=>route===''?m+'\n'+markup:markup+'\n'+m);
      else if(/<main\b[^>]*>/i.test(html))html=html.replace(/<main\b[^>]*>/i,m=>m+'\n'+markup);
      else throw new Error('Atlas mount missing: '+file);
      html=html.replace('</head>','<link rel="stylesheet" href="/styles/publication-atlas-20261204.css?v=meta-canonical-20261214">\n</head>').replace('</body>','<script src="/scripts/publication-atlas-20261204.js?v=meta-canonical-20261214" defer></script>\n</body>');
      await fs.writeFile(file,html,'utf8');
    }
  }
  console.log('PUBLICATION_ATLAS: 16 localized route projections built from '+social.moments.length+' social and '+master.records.length+' ledger rows; playback unverified');
}
