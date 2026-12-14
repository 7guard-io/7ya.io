import fs from 'node:fs/promises';
import path from 'node:path';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy={
he:['בנה את המסע שלך','בחר נושא או חפש במאגר. בכל יצירה נרקם מסלול חדש ממדיה מקורית בלבד.','חיפוש חופשי בארכיון','הכול','שורשים ושכונה','שירות ומשטרה','StartOn','תרבות ומדיה','צור מסלול','שנה הרכב','שתף מסלול','מקור','אין התאמות. נסה מונח אחר.','פריטים במסלול','קישור הועתק','תאריך הפרסום','תאריך האירוע'],
en:['Generate your own journey','Choose a theme or search the archive. Every composition connects original media, never invented facts.','Search the archive','All','Roots & neighborhood','Service & police','StartOn','Culture & media','Generate journey','Recompose','Share journey','Source','No matches. Try another search.','items in journey','Link copied','Publication date','Event date'],
ru:['Создайте свой маршрут','Выберите тему или найдите материалы в архиве. Каждый маршрут состоит из оригинальных материалов.','Поиск в архиве','Все','Корни и район','Служба и полиция','StartOn','Культура и медиа','Создать маршрут','Пересобрать','Поделиться','Источник','Нет совпадений. Попробуйте другой запрос.','материалов в маршруте','Ссылка скопирована','Дата публикации','Дата события'],
ar:['أنشئ رحلتك الخاصة','اختر موضوعًا أو ابحث في الأرشيف. كل رحلة تتكون من مواد أصلية دون اختلاق حقائق.','ابحث في الأرشيف','الكل','الجذور والحي','الخدمة والشرطة','StartOn','الثقافة والإعلام','أنشئ رحلة','أعد التركيب','شارك الرحلة','المصدر','لا توجد نتائج. جرّب كلمة أخرى.','مواد في الرحلة','تم نسخ الرابط','تاريخ النشر','تاريخ الحدث']};

const bridgeRoutes={
 media:{theme:'now',ids:['channel13-interview','music-bizzi','podcast'],anchor:/<section class="media-density-strip"/},
 journey:{theme:'roots',ids:['roots','return-interview','police-voice'],anchor:/<section class="signal"/},
 library:{theme:'all',ids:['legacy-holon-newspaper-cover','police-cert','starton-president-hall'],anchor:/<section class="stats"/},
 create:{theme:'now',ids:['legacy-creative-collaboration','vibe','research-conversation'],anchor:/<section class="workspace" id="creator"/}
};
const bridgeCopy={
 he:['המשך למסע האישי','שלושה רגעים מקוריים כנקודת פתיחה. בחר מסלול, גלה מקורות, אתגר את עצמך וצור אוסף משלך.','התחל במסע','מדיה ותרבות','מסע חיים','ספריית המקורות','יצירה והשראה'],
 en:['Continue to your discovery journey','Three original moments to start. Choose a path, discover sources, take the challenge and create your own collection.','Start discovery','Media & culture','Life journey','Source library','Creation & inspiration'],
 ru:['Продолжите личное путешествие','Три оригинальных момента для начала. Выберите маршрут, найдите источники, пройдите проверку и создайте свою коллекцию.','Начать знакомство','Медиа и культура','Жизненный путь','Библиотека источников','Творчество и вдохновение'],
 ar:['تابع رحلة الاكتشاف الشخصية','ثلاث لحظات أصلية للبداية. اختر مسارًا واكتشف المصادر وجرّب التحدي وأنشئ مجموعتك الخاصة.','ابدأ الاكتشاف','الإعلام والثقافة','رحلة الحياة','مكتبة المصادر','الإبداع والإلهام']
};
export function renderDiscoveryBridge(lang,route,eligible){
 const config=bridgeRoutes[route],t=bridgeCopy[lang],prefix=lang==='he'?'':'/'+lang;
 const records=config.ids.map(id=>eligible.find(r=>r.id===id)).filter(Boolean);
 if(!records.length)return '';
 const images=records.map(r=>'<a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(r.src)+'" alt="'+esc(r['caption_'+lang])+'" width="'+Number(r.width)+'" height="'+Number(r.height)+'" loading="lazy" decoding="async"><span>'+esc(r['caption_'+lang])+'</span></a>').join('');
 const href=prefix+'/?gcTheme='+config.theme+'#generative-canon';
 return '<aside class="gc-bridge" data-discovery-bridge="'+esc(route)+'" aria-label="'+esc(t[0])+'"><div><p class="gc-bridge-kicker">7YA / MASTER 7 / '+esc(t[3+Object.keys(bridgeRoutes).indexOf(route)])+'</p><h2>'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p><a class="gc-bridge-cta" href="'+esc(href)+'">'+esc(t[2])+' ↗</a></div><div class="gc-bridge-media">'+images+'</div></aside>';
}

export async function installGenerativeCanon(out){
 const {records}=JSON.parse(await fs.readFile('data/public-media.json','utf8'));
 const seen=new Set(), eligible=[];
 for(const r of records){
  if(!r.id||seen.has(r.id)||!['owned','external-citation','cc0'].includes(r.rights)||!/^https:\/\//i.test(r.source)||!/^\/assets\/[\w./-]+$/.test(r.src)||r.src.includes('..'))continue;
  try{await fs.access(path.join(out,r.src.slice(1)))}catch{continue}
  if(!Object.keys(copy).every(l=>r['caption_'+l]))continue;
  seen.add(r.id);eligible.push(r);
 }
 if(eligible.length<10)throw Error('Generative canon missing reviewed media');
 for(const [lang,t] of Object.entries(copy)){
  const prefix=lang==='he'?'':lang;
  const cards=eligible.map((r,i)=>'<article class="gc-card" data-gc-id="'+esc(r.id)+'" data-gc-tags="'+esc([...r.tags,...r.chapters].join(' '))+'" data-gc-search="'+esc([r.id,r.kind,...r.tags,...r.chapters,...Object.keys(copy).map(l=>r['caption_'+l])].join(' '))+'"'+(i>=6?' hidden':'')+'><a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="'+esc(r.src)+'" alt="'+esc(r['caption_'+lang])+'" width="'+Number(r.width)+'" height="'+Number(r.height)+'"></a><div><small>'+esc(r.date&&['publication','event'].includes(r.date_type)?(r.date_type==='publication'?t[15]:t[16])+': '+r.date:'')+'</small><h3>'+esc(r['caption_'+lang])+'</h3><a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer">'+esc(t[11])+' ↗</a></div></article>').join('');
  const board='<section id="generative-canon" class="gc-board" data-gc data-copy="'+esc(JSON.stringify({empty:t[12],count:t[13],copied:t[14]}))+'"><header><p class="gc-kicker">7YA / GENERATIVE CANON</p><h2>'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p></header><form class="gc-controls" hidden><label>'+esc(t[2])+'<input name="q" type="search" maxlength="100" autocomplete="off"></label><label><span class="gc-sr">'+esc(t[3])+'</span><select name="theme">'+['all','roots','police','starton','now'].map((v,i)=>'<option value="'+v+'">'+esc(t[3+i])+'</option>').join('')+'</select></label><button type="submit">'+esc(t[8])+'</button><button type="button" data-gc-next>'+esc(t[9])+'</button><button type="button" data-gc-share>'+esc(t[10])+'</button></form><p class="gc-status" role="status" aria-live="polite"></p><div class="gc-grid">'+cards+'</div></section>';
  for(const rel of ['index.html','influence/index.html']){
   const file=path.join(out,prefix,rel);let html=await fs.readFile(file,'utf8');
   if(html.includes('id="generative-canon"')||!html.includes('</head>'))throw Error('Invalid generator insertion '+file);
   // Preserve the documentary first fold; put the generator immediately before the cinematic gateway.
   const point=rel==='index.html'?/<section class="cinematic-gateway"/:/<section id="digital-corkboard"/;
   if(!point.test(html))throw Error('Missing generator anchor '+file);
   html=html.replace('</head>','<link rel="stylesheet" href="/styles/generative-canon-20261214.css?v=master7-3"><script src="/scripts/generative-canon-20261214.js?v=master7-3" defer></script>\n</head>');
   html=html.replace(point,m=>board+m);
   await fs.writeFile(file,html,'utf8');
  }
  for(const [route,config] of Object.entries(bridgeRoutes)){
   const file=path.join(out,prefix,route,'index.html');let html=await fs.readFile(file,'utf8');
   const bridge=renderDiscoveryBridge(lang,route,eligible);
   if(!bridge||html.includes('data-discovery-bridge=')||!html.includes('</head>'))throw Error('Invalid discovery bridge '+file);
   html=html.replace('</head>','<link rel="stylesheet" href="/styles/generative-canon-20261214.css?v=master7-3">\n</head>');
   const point=config.anchor.test(html)?config.anchor:/<\/main>/;
   if(!point.test(html))throw Error('Missing discovery bridge anchor '+file);
   html=html.replace(point,m=>bridge+m);
   await fs.writeFile(file,html,'utf8');
  }
 }
 console.log('GENERATIVE_CANON: '+eligible.length+' reviewed media / 8 localized pages');
}
