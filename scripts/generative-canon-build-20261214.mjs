import fs from 'node:fs/promises';
import path from 'node:path';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy={
he:['בנה את המסע שלך','בחר נושא או חפש במאגר. בכל יצירה נרקם מסלול חדש ממדיה מקורית בלבד.','חיפוש חופשי בארכיון','הכול','שורשים ושכונה','שירות ומשטרה','StartOn','תרבות ומדיה','צור מסלול','שנה הרכב','שתף מסלול','מקור','אין התאמות. נסה מונח אחר.','פריטים במסלול','קישור הועתק','תאריך הפרסום','תאריך האירוע'],
en:['Generate your own journey','Choose a theme or search the archive. Every composition connects original media, never invented facts.','Search the archive','All','Roots & neighborhood','Service & police','StartOn','Culture & media','Generate journey','Recompose','Share journey','Source','No matches. Try another search.','items in journey','Link copied','Publication date','Event date'],
ru:['Создайте свой маршрут','Выберите тему или найдите материалы в архиве. Каждый маршрут состоит из оригинальных материалов.','Поиск в архиве','Все','Корни и район','Служба и полиция','StartOn','Культура и медиа','Создать маршрут','Пересобрать','Поделиться','Источник','Нет совпадений. Попробуйте другой запрос.','материалов в маршруте','Ссылка скопирована','Дата публикации','Дата события'],
ar:['أنشئ رحلتك الخاصة','اختر موضوعًا أو ابحث في الأرشيف. كل رحلة تتكون من مواد أصلية دون اختلاق حقائق.','ابحث في الأرشيف','الكل','الجذور والحي','الخدمة والشرطة','StartOn','الثقافة والإعلام','أنشئ رحلة','أعد التركيب','شارك الرحلة','المصدر','لا توجد نتائج. جرّب كلمة أخرى.','مواد في الرحلة','تم نسخ الرابط','تاريخ النشر','تاريخ الحدث']};

const actionCopy={"he":["מה תרצו לעשות עכשיו?","שמרו אוסף מקורות","פתחו את 7YA Create","גלו את StartOn","דברו איתי","עוד מדיה מקורית"],"en":["What would you like to do next?","Save source collection","Open 7YA Create","Explore StartOn","Get in touch","More original media"],"ru":["Что вы хотите сделать дальше?","Сохранить подборку источников","Открыть 7YA Create","Узнать о StartOn","Связаться","Больше оригинальных материалов"],"ar":["ماذا تريد أن تفعل الآن؟","احفظ مجموعة المصادر","افتح 7YA Create","اكتشف StartOn","تواصل معي","المزيد من الوسائط الأصلية"]};
const bridgeRoutes={
 media:{theme:'now',ids:['channel13-interview','music-bizzi','podcast'],anchor:/<section class="media-density-strip"/},
 journey:{theme:'roots',ids:['roots','return-interview','police-voice'],anchor:/<section class="signal"/},
 library:{theme:'all',ids:['legacy-holon-newspaper-cover','police-cert','starton-president-hall'],anchor:/<section class="stats"/},
 create:{theme:'now',ids:['legacy-creative-collaboration','vibe','research-conversation'],anchor:/<section class="workspace" id="creator"/}
};
const bridgeCopy={
 he:['המשך למסע האישי','שלושה רגעים מקוריים כנקודת פתיחה. בחר מסלול, גלה מקורות, צור אוסף משלך.','התחל במסע','מדיה ותרבות','מסע חיים','ספריית המקורות','יצירה והשראה'],
 en:['Continue to your discovery journey','Three original moments to start. Choose a path, discover sources, create your own collection.','Start discovery','Media & culture','Life journey','Source library','Creation & inspiration'],
 ru:['Продолжите личное путешествие','Три оригинальных момента для начала. Выберите маршрут, найдите источники, создайте свою коллекцию.','Начать знакомство','Медиа и культура','Жизненный путь','Библиотека источников','Творчество и вдохновение'],
 ar:['تابع رحلة الاكتشاف الشخصية','ثلاث لحظات أصلية للبداية. اختر مسارًا واكتشف المصادر وأنشئ مجموعتك الخاصة.','ابدأ الاكتشاف','الإعلام والثقافة','رحلة الحياة','مكتبة المصادر','الإبداع والإلهام']
};
export function renderDiscoveryBridge(lang,route,eligible){
 const config=bridgeRoutes[route],t=bridgeCopy[lang],prefix=lang==='he'?'':'/'+lang;
 const records=config.ids.map(id=>eligible.find(r=>r.id===id)).filter(Boolean);
 if(!records.length)return '';
 const images=records.map(r=>'<a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(r.src)+'" alt="'+esc(r['caption_'+lang])+'" width="'+Number(r.width)+'" height="'+Number(r.height)+'" loading="lazy" decoding="async"><span>'+esc(r['caption_'+lang])+'</span></a>').join('');
 const href=prefix+'/?gcTheme='+config.theme+'#generative-canon';
 return '<aside class="gc-bridge" data-discovery-bridge="'+esc(route)+'" aria-label="'+esc(t[0])+'"><div><p class="gc-bridge-kicker">7YA / EXPLORE / '+esc(t[3+Object.keys(bridgeRoutes).indexOf(route)])+'</p><h2>'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p><a class="gc-bridge-cta" href="'+esc(href)+'">'+esc(t[2])+' ↗</a></div><div class="gc-bridge-media">'+images+'</div></aside>';
}


const connectionCopy={
 he:['מפת קשרים בין רגעים','בחר עולם כדי לפתוח מסלול. הקשרים נוצרים אך ורק מתגיות משותפות במאגר המאושר, לא מהשערות על השפעה.','רגעים מאושרים','רגעים המחברים עולמות','מקור מקורי'],
 en:['Moment connections','Choose a world to explore. Connections reflect shared catalog tags, not inferred influence.','reviewed moments','Moments connecting worlds','Original source'],
 ru:['Связи между моментами','Выберите мир для знакомства. Связи отражают общие метки каталога, а не предполагаемое влияние.','проверенных записей','Моменты, соединяющие миры','Первоисточник'],
 ar:['روابط اللحظات','اختر عالمًا لاستكشافه. الروابط تعكس وسوم الأرشيف المشتركة، لا تأثيرًا مفترضًا.','لحظات مراجعة','لحظات تربط العوالم','المصدر الأصلي']
};
export function renderMomentConnections(lang,eligible){
 const t=copy[lang],c=connectionCopy[lang];
 const themes=[['roots',['immigration','jersey'],t[4]],['police',['police'],t[5]],['starton',['starton'],t[6]],['now',['now'],t[7]]];
 const has=(r,tags)=>tags.some(tag=>[...r.tags,...r.chapters].includes(tag));
 const nodes=themes.map(([key,tags,label])=>{
  const matches=eligible.filter(r=>has(r,tags));if(!matches.length)return '';
  const r=matches[0];
  return '<a class="gc-map-node" data-gc-map-theme="'+esc(key)+'" href="?gcTheme='+esc(key)+'#generative-canon"><img src="'+esc(r.src)+'" alt="'+esc(r['caption_'+lang])+'" width="'+Number(r.width)+'" height="'+Number(r.height)+'" loading="lazy" decoding="async"><span><strong>'+esc(label)+'</strong><small>'+matches.length+' '+esc(c[2])+'</small></span></a>';
 }).join('');
 const edges=[];
 for(let i=0;i<themes.length;i++)for(let j=i+1;j<themes.length;j++){
  const a=themes[i],b=themes[j],matches=eligible.filter(r=>has(r,a[1])&&has(r,b[1]));
  if(!matches.length)continue;
  const r=matches[0];
  edges.push('<a class="gc-map-edge" data-gc-map-edge="'+esc(a[0]+'-'+b[0])+'" href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(r.src)+'" alt="" width="'+Number(r.width)+'" height="'+Number(r.height)+'" loading="lazy" decoding="async"><span><strong>'+esc(a[2])+' ↔ '+esc(b[2])+'</strong><small>'+matches.length+' '+esc(c[2])+' · '+esc(r['caption_'+lang])+'</small><small>'+esc(c[4])+' ↗</small></span></a>');
 }
 return '<div class="gc-moment-map" data-gc-moment-map><h3>'+esc(c[0])+'</h3><p>'+esc(c[1])+'</p><div class="gc-map-nodes">'+nodes+'</div>'+(edges.length?'<h4>'+esc(c[3])+'</h4><div class="gc-map-edges">'+edges.join('')+'</div>':'')+'</div>';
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
  const board='<section id="generative-canon" class="gc-board" data-gc data-copy="'+esc(JSON.stringify({empty:t[12],count:t[13],copied:t[14]}))+'"><header><p class="gc-kicker">7YA / GENERATIVE CANON</p><h2>'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p></header>'+renderMomentConnections(lang,eligible)+'<form class="gc-controls" hidden><label>'+esc(t[2])+'<input name="q" type="search" maxlength="100" autocomplete="off"></label><label><span class="gc-sr">'+esc(t[3])+'</span><select name="theme">'+['all','roots','police','starton','now'].map((v,i)=>'<option value="'+v+'">'+esc(t[3+i])+'</option>').join('')+'</select></label><button type="submit">'+esc(t[8])+'</button><button type="button" data-gc-next>'+esc(t[9])+'</button><button type="button" data-gc-share>'+esc(t[10])+'</button></form><p class="gc-status" role="status" aria-live="polite"></p><div class="gc-grid">'+cards+'</div><div class="gc-discovery" data-gc-action-hub><h3>'+esc(actionCopy[lang][0])+'</h3><div class="gc-discovery-actions"><button type="button" data-gc-save>'+esc(actionCopy[lang][1])+'</button>'+['create','starton','contact','media'].map((route,i)=>'<a class="gc-bridge-cta" href="/'+(prefix?prefix+'/':'')+route+'/">'+esc(actionCopy[lang][i+2])+' ↗</a>').join('')+'</div></div></section>';
  for(const rel of ['index.html','influence/index.html']){
   const file=path.join(out,prefix,rel);let html=await fs.readFile(file,'utf8');
   if(html.includes('id="generative-canon"')||!html.includes('</head>'))throw Error('Invalid generator insertion '+file);
   // Keep the generator outside the documentary hero and its collapsed navigation.
   const point=rel==='index.html'?/<section class="life-media-route" data-life-media-route id="life-media-route"/:/<section id="digital-corkboard"/;
   if(!point.test(html))throw Error('Missing generator anchor '+file);
   html=html.replace('</head>','<link rel="stylesheet" href="/styles/generative-canon-20261214.css?v=action-1"><script src="/scripts/generative-canon-20261214.js?v=action-1" defer></script>\n</head>');
   html=html.replace(point,m=>board+m);
   await fs.writeFile(file,html,'utf8');
  }
  for(const [route,config] of Object.entries(bridgeRoutes)){
   const file=path.join(out,prefix,route,'index.html');let html=await fs.readFile(file,'utf8');
   const bridge=renderDiscoveryBridge(lang,route,eligible);
   if(!bridge||html.includes('data-discovery-bridge=')||!html.includes('</head>'))throw Error('Invalid discovery bridge '+file);
   html=html.replace('</head>','<link rel="stylesheet" href="/styles/generative-canon-20261214.css?v=action-1">\n</head>');
   const point=config.anchor.test(html)?config.anchor:/<\/main>/;
   if(!point.test(html))throw Error('Missing discovery bridge anchor '+file);
   html=html.replace(point,m=>bridge+m);
   await fs.writeFile(file,html,'utf8');
  }
 }
 console.log('GENERATIVE_CANON: '+eligible.length+' reviewed media / 8 localized pages');
}
