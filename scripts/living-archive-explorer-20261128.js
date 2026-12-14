(()=>{
  const root=document.querySelector('[data-living-explorer]'); if(!root)return;
  const ui={search:root.querySelector('[data-archive-search]'),year:root.querySelector('[data-archive-year]'),domain:root.querySelector('[data-archive-domain]'),status:root.querySelector('[data-archive-status]'),grid:root.querySelector('[data-archive-grid]')};
  if(Object.values(ui).some(e=>!e))return;
  const language=document.documentElement.lang;
  const copy={
   he:{names:['מאגר החיים','קורפוס חברתי','מפת מקורות'],loading:'טוען את שכבת המקור…',error:'לא הצלחנו לטעון את המקור. אפשר לנסות שוב או לפתוח את הקובץ המקורי.',retry:'ניסיון נוסף',raw:'לקובץ המקור',empty:'אין תוצאות. נסו ניסוח אחר או נקו את הסינון.',clear:'ניקוי סינון',more:'הצגת תוצאות נוספות',years:'כל השנים',domains:'כל התחומים',undated:'ללא תאריך',untitled:'רשומה ללא כותרת',platform:'מקור ציבורי',type:'רשומה',status:'אימות ממתין',open:'פתיחת המקור',noUrl:'אין קישור ציבורי',count:(a,b,c)=>`${a} מתוך ${b} תוצאות · ${c}`},
   en:{names:['Life archive','Social corpus','Source map'],loading:'Loading this collection…',error:'This collection could not load. Retry or open the source file directly.',retry:'Retry',raw:'Open source file',empty:'No results. Try different keywords or clear the filters.',clear:'Clear filters',more:'Show more results',years:'All years',domains:'All topics',undated:'Undated',untitled:'Untitled record',platform:'Public source',type:'Record',status:'Verification pending',open:'Open source',noUrl:'No public link',count:(a,b,c)=>`${a} of ${b} results · ${c}`},
   ru:{names:['Архив жизни','Социальные публикации','Карта источников'],loading:'Загружаем коллекцию…',error:'Не удалось загрузить коллекцию. Повторите попытку или откройте исходный файл.',retry:'Повторить',raw:'Открыть исходный файл',empty:'Ничего не найдено. Измените запрос или сбросьте фильтры.',clear:'Сбросить фильтры',more:'Показать ещё',years:'Все годы',domains:'Все темы',undated:'Без даты',untitled:'Запись без названия',platform:'Публичный источник',type:'Запись',status:'Ожидает проверки',open:'Открыть источник',noUrl:'Нет публичной ссылки',count:(a,b,c)=>`${a} из ${b} результатов · ${c}`},
   ar:{names:['أرشيف الحياة','المنشورات الاجتماعية','خريطة المصادر'],loading:'جارٍ تحميل المجموعة…',error:'تعذّر تحميل المجموعة. أعد المحاولة أو افتح ملف المصدر مباشرة.',retry:'إعادة المحاولة',raw:'فتح ملف المصدر',empty:'لا نتائج. جرّب كلمات أخرى أو امسح عوامل التصفية.',clear:'مسح عوامل التصفية',more:'عرض المزيد من النتائج',years:'كل السنوات',domains:'كل المواضيع',undated:'بلا تاريخ',untitled:'سجل بلا عنوان',platform:'مصدر عام',type:'سجل',status:'التحقق قيد الانتظار',open:'فتح المصدر',noUrl:'لا رابط عام',count:(a,b,c)=>`${a} من ${b} نتيجة · ${c}`}
  }[language]??null;
  if(!copy)return;
  const labels=({he:{platforms:'כל הפלטפורמות',filter:'סינון לפי פלטפורמה',preview:'תצוגה ממקור מקורי',text:'כרטיס ארכיון · ללא תמונה מאומתת',snapshot:'מדדי ארכיון · מועד המדידה לא צוין'},en:{platforms:'All platforms',filter:'Filter by platform',preview:'Original source preview',text:'Archive card · no verified image',snapshot:'Archive counters · capture date not supplied'},ru:{platforms:'Все платформы',filter:'Фильтр по платформе',preview:'Кадр из оригинального источника',text:'Архивная карточка · без проверенного изображения',snapshot:'Архивные показатели · дата замера не указана'},ar:{platforms:'كل المنصات',filter:'التصفية حسب المنصة',preview:'معاينة المصدر الأصلي',text:'بطاقة أرشيفية · لا صورة موثقة',snapshot:'مؤشرات الأرشيف · تاريخ القياس غير محدد'}})[language];
  const platform=document.createElement('select');platform.setAttribute('aria-label',labels.filter);ui.domain.after(platform);ui.platform=platform;
  const numbers=new Intl.NumberFormat(language);
  const mediaCopy=({he:{name:'מדיה מקורית',source:'ארכיון מדיה ציבורי',photo:'צילום',video:'סרטון',document:'מסמך'},en:{name:'Original media',source:'Reviewed public media',photo:'Photograph',video:'Video',document:'Document'},ru:{name:'Оригинальные материалы',source:'Проверенные публичные материалы',photo:'Фотография',video:'Видео',document:'Документ'},ar:{name:'الوسائط الأصلية',source:'وسائط عامة مراجعة',photo:'صورة',video:'فيديو',document:'وثيقة'}})[language];
  const photoCopy=({he:{name:'תצלומים אישיים',credit:'7YA · האלבום האישי · טווח ארכיון 2011–2015',exhibit:'לפרק המלא'},en:{name:'Original photographs',credit:'7YA · Personal album · Archive range 2011–2015',exhibit:'Full exhibit'},ru:{name:'Оригинальные фотографии',credit:'7YA · Личный альбом · Архив 2011–2015',exhibit:'Вся выставка'},ar:{name:'الصور الأصلية',credit:'7YA · الألبوم الشخصي · نطاق الأرشيف 2011–2015',exhibit:'المعرض الكامل'}})[language];
  const collectionCopy=({he:{videos:'סרטונים וראיונות',documents:'מסמכים מקוריים',poster:'תמונת פרסום מקורית · YouTube',redacted:'מוצג ציבורי מושחר · 7YA'},en:{videos:'Videos & interviews',documents:'Original documents',poster:'Original publication thumbnail · YouTube',redacted:'Public redacted exhibit · 7YA'},ru:{videos:'Видео и интервью',documents:'Оригинальные документы',poster:'Кадр оригинальной публикации · YouTube',redacted:'Публичный обезличенный документ · 7YA'},ar:{videos:'فيديوهات ومقابلات',documents:'وثائق أصلية',poster:'صورة المنشور الأصلي · YouTube',redacted:'وثيقة عامة منقحة · 7YA'}})[language];
  const expandedCopy=({he:{art:'יצירות ועיצובי מחקר',artCredit:'יצירה מקורית · לא תצלום תיעודי',press:'עיתונות ופודקאסטים',pressCredit:'תמונת המקור של המפרסם'},en:{art:'Research artwork',artCredit:'Original artwork · not a documentary photograph',press:'Press & podcasts',pressCredit:'Original publisher image'},ru:{art:'Исследовательские иллюстрации',artCredit:'Авторская иллюстрация · не документальная фотография',press:'Пресса и подкасты',pressCredit:'Изображение издателя'},ar:{art:'تصاميم وأعمال بحثية',artCredit:'عمل فني أصلي · ليس صورة وثائقية',press:'الصحافة والبودكاست',pressCredit:'صورة الناشر الأصلية'}})[language];
  const publisherImages=new Map([
    ['https://theoptimist.news/the-door-is-digital-the-change-is-human/','https://theoptimist.news/wp-content/uploads/2026/09/TON-4.jpg'],
    ['https://www.podomatic.com/podcasts/learningc2023/episodes/2024-01-22T23_00_00-08_00','https://assets.podomatic.net/ts/4a/3e/51/learningc2023/240x240_16748531.jpg'],
    ['https://holon.mynet.co.il/local_news/article/hjxqegkiq','https://pic1.yitweb.co.il/cdn-cgi/image/f%3Dauto%2Cw%3D740%2Cq%3D75/picserver/mynet/crop_images/2022/05/11/r1F0NeKU9/r1F0NeKU9_0_0_640_360_0_large.jpg']
  ]);
  const previews=new Map();
  async function optionalPublicJSON(path){
    try{
      const opts=typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?{signal:AbortSignal.timeout(8000)}:{};
      const r=await fetch(path,opts);return r.ok?await r.json():null;
    }catch{return null;}
  }
  // Read the already-built public impact index, not private exports or raw captions.
  // An exact poster ID is required. Never infer an image for an unrelated publication.
  function impactVisuals(d){
    if(!Array.isArray(d?.records))return [];
    return d.records.flatMap(r=>{
      if(!r||r.sourceOnly||typeof r.title!=='string'||!r.title.trim()||!publicUrl(r.url))return [];
      const key=sourceKey(r.url),id=key.match(/^yt:([\w-]{11})$/)?.[1],src=r.media?.poster;
      const common={source:r.url,caption_en:r.title,alt:r.title,date:r.date,rights:'external-citation',chapters:['archive'],publisher:typeof r.publisher==='string'?r.publisher:''};
      if(id&&r.platform==='YouTube'&&r.media?.embed==='https://www.youtube-nocookie.com/embed/'+id&&(src==='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'||src==='/assets/recordings/'+id+'.webp'||src==='/assets/recordings/'+id+'.jpg')){
        return [{...common,src,kind:'video',credit:collectionCopy.poster,providerPoster:true,platform:'YouTube'}];
      }
      if(publisherImages.get(r.url)===src&&typeof src==='string'){
        return [{...common,src,kind:'press',credit:expandedCopy.pressCredit,providerPoster:true,platform:r.platform||'Press'}];
      }
      return [];
    });
  }
  // The research builder validates provenance hashes before exposing these artwork references.
  // Images are categorized as artwork, never as personal or historical photographs.
  function researchVisuals(d){
    if(!Array.isArray(d?.works))return [];
    return d.works.flatMap(work=>{
      if(!work||typeof work.key!=='string'||!/^[a-z0-9-]+$/.test(work.key)||!Array.isArray(work.original_artwork))return [];
      return work.original_artwork.flatMap(a=>{
        if(!a||!['conceptual-illustration','publication-artwork'].includes(a.kind)||typeof a.url!=='string'||!/^\/assets\/research-original-20261210\/[a-zA-Z0-9_.-]+\.(?:webp|jpg|png)$/.test(a.url)||a.url.includes('..'))return [];
        const title=a.labels?.[language]||a.caption||work.title;
        if(typeof title!=='string'||!title.trim())return [];
        return [{src:a.url,source:'https://7ya.io'+a.url,caption_en:title,alt:title,kind:'art',rights:'external-citation',credit:expandedCopy.artCredit,context:(language==='he'?'/':'/'+language+'/')+'research/#work-'+work.key,chapters:['research']}];
      });
    });
  }
  // The existing server-rendered atlas has already applied public-projection policy.
  // Reuse its exact YouTube video identities and source thumbnails, never create new claims.
  function atlasVideos(){
    const template=document.querySelector('template[data-ya-collection="media"]');
    if(!template)return [];
    return [...template.content.querySelectorAll('.ya-card')].flatMap(card=>{
      const player=card.querySelector('[data-ya-play]')?.getAttribute('data-ya-play')||'';
      const id=player.match(/^https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{11})$/)?.[1];
      const src=card.querySelector('.ya-media img')?.getAttribute('src')||'';
      const title=card.querySelector('h3')?.textContent?.trim();
      if(!id||!title||!(src==='/assets/recordings/'+id+'.webp'||src==='/assets/recordings/'+id+'.jpg'||src==='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'))return [];
      const original=card.querySelector('.ya-card-body a[href]')?.href;
      if(sourceKey(original)!=='yt:'+id)return [];
      return [{src,source:original,caption_en:title,alt:title,kind:'video',rights:'external-citation',credit:collectionCopy.poster,providerPoster:true,chapters:['archive']}];
    });
  }
  const docTitles={
    'academic-results':['תוצאות לימודים באוניברסיטה העברית','Hebrew University academic results','Результаты обучения в Еврейском университете','النتائج الأكاديمية للجامعة العبرية'],
    'professional-recommendation':['המלצה מקצועית','Professional recommendation','Профессиональная рекомендация','توصية مهنية'],
    'municipal-role':['אישור תפקיד עירוני','Municipal role confirmation','Подтверждение муниципальной должности','إثبات الدور البلدي'],
    'jolt-dm':['תעודת שיווק דיגיטלי · Jolt','Digital marketing certificate · Jolt','Сертификат цифрового маркетинга · Jolt','شهادة التسويق الرقمي · Jolt'],
    'jolt-meta':['תעודת Meta Ads · Jolt','Meta Ads certificate · Jolt','Сертификат Meta Ads · Jolt','شهادة Meta Ads · Jolt'],
    'jolt-google':['תעודת Google Ads · Jolt','Google Ads certificate · Jolt','Сертификат Google Ads · Jolt','شهادة Google Ads · Jolt'],
    'academic-reference':['המלצה אקדמית','Academic reference','Академическая рекомендация','توصية أكاديمية'],
    'academic-courses-1':['גיליון קורסים · חלק 1','Course results · part 1','Результаты курсов · часть 1','نتائج المقررات · الجزء 1'],
    'academic-courses-2':['גיליון קורסים · חלק 2','Course results · part 2','Результаты курсов · часть 2','نتائج المقررات · الجزء 2']
  };
  // This list points only to the public, redacted derivatives already on the Evidence page.
  // The internal evidence manifest and its provenance metadata are not part of the browser build.
  function achievementDocuments(){
    const i=['he','en','ru','ar'].indexOf(language);
    return Object.entries(docTitles).map(([slug,titles])=>{
      const src='/assets/achievement-evidence-20261210/'+slug+(slug==='academic-results'?'.png':'.webp');
      const title=titles[i];
      return {src,source:'https://7ya.io'+src,caption_en:title,alt:title,kind:'document',rights:'external-citation',credit:collectionCopy.redacted,context:(language==='he'?'/':'/'+language+'/')+'evidence/',chapters:['archive']};
    });
  }
  // Reuse the owner-cleared U.S. archive teaser installed by us-archive-exhibit.
  // Only the three reviewed public derivatives are eligible; no Drive URLs or inferred dates.
  function exhibitPhotos(){
    const approved={'times-square':761,'welcome':1200,'beach':1194};
    const context=(language==='he'?'/':'/'+language+'/')+'journey/#us-archive';
    return [...document.querySelectorAll('[data-us-archive-teaser] .us-archive-teaser-images img')].flatMap(img=>{
      const src=img.getAttribute('src')||'';
      const match=src.match(/^\/assets\/us-archive-20261209\/(times-square|welcome|beach)-480\.webp$/);
      if(!match||!img.alt)return [];
      const slug=match[1],full=src.replace('-480.webp','-'+approved[slug]+'.webp');
      return [{src:full,source:'https://7ya.io'+full,caption_en:img.alt,alt:img.alt,kind:'photo',rights:'owned',credit:photoCopy.credit,context,chapters:['miami']}];
    });
  }
  function sourceKey(value){try{const u=new URL(value);const host=u.hostname.replace(/^www\./,'');if(host==='youtu.be')return 'yt:'+u.pathname.slice(1);if(host==='youtube.com'||host==='m.youtube.com'){const id=u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|live)\/([^/]+)/)?.[1];if(id)return 'yt:'+id;}return u.origin+u.pathname+u.search;}catch{return '';}}
  function reviewedMedia(m){
    if(!m||!['owned','cc0','external-citation'].includes(m.rights)||typeof m.src!=='string'||!publicUrl(m.source))return false;
    if(/^\/assets\/[a-zA-Z0-9_./-]+\.(?:webp|jpg|jpeg|png)$/i.test(m.src)&&!m.src.includes('..'))return true;
    const id=sourceKey(m.source).match(/^yt:([\w-]{11})$/)?.[1];
    return m.providerPoster===true&&((m.kind==='video'&&!!id&&m.src==='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg')||(m.kind==='press'&&publisherImages.get(m.source)===m.src));
  }
  function indexMedia(records){const accepted=[];for(const m of records){if(!reviewedMedia(m))continue;const key=sourceKey(m.source);if(!key||previews.has(key))continue;previews.set(key,m);accepted.push(m);}return accepted;}
  let mediaPromise;
  function loadMedia(){if(!mediaPromise)mediaPromise=Promise.all([fetch('/data/public-media.json').then(r=>{if(!r.ok)throw Error(String(r.status));return r.json();}),achievementDocuments(),optionalPublicJSON('/knowledge/impact-archive-20261205.json'),optionalPublicJSON('/knowledge/research-library-20261204.json')]).then(([d,docs,impact,research])=>{if(!Array.isArray(d.records))throw Error('Invalid media collection');const rank={photo:0,video:1,press:2,document:3,art:4};return indexMedia([...d.records,...exhibitPhotos(),...docs,...researchVisuals(research),...atlasVideos(),...impactVisuals(impact)]).sort((a,b)=>(rank[a.kind]??5)-(rank[b.kind]??5));}).catch(e=>{mediaPromise=null;throw e;});return mediaPromise;}
  function mediaRecord(m){const caption=m['caption_'+language]||m.caption_en||m.alt||copy.untitled;return normalized({title:caption,summary:m.credit||'',date:m.date,platform:m.platform||(sourceKey(m.source).startsWith('yt:')?'YouTube':mediaCopy.source),publisher:m.publisher||'',kind:mediaCopy[m.kind]||(m.kind==='art'?expandedCopy.art:m.kind==='press'?expandedCopy.press:copy.type),url:m.source,verification:mediaCopy.source,theme:m.chapters?.[0]||'archive'},mediaCopy.name);}
  function visual(item){const m=previews.get(sourceKey(item.url));if(!m)return '<div class="archive-explorer-card__placeholder"><span dir="auto">'+esc(item.platform)+'</span><small>'+esc(labels.text)+'</small></div>';return '<a class="archive-explorer-card__visual'+(['photo','document','art'].includes(m.kind)?' archive-explorer-card__visual--photo':'')+'" href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+esc(m.src)+'" alt="'+esc(m['caption_'+language]||m.alt||item.title)+'"><span>'+esc(labels.preview)+' · '+esc(m.credit||item.platform)+'</span></a>'+(m.context?'<a class="archive-explorer-card__context" href="'+esc(m.context)+'">'+esc(photoCopy.exhibit)+' ↗</a>':'');}
  const unifiedCopy={he:['ארכיון מאוחד','פרסום עצמי','הפצה חיצונית','בעלות לא הוכרעה','כל סוגי המקור','מועד מדידה','תצפיות מקור'],en:['Unified archive','Self-published','External distribution','Ownership unresolved','All source types','Metric date','Source observations'],ru:['Единый архив','Своя публикация','Внешнее распространение','Владелец не установлен','Все типы источников','Дата замера','Наблюдения'],ar:['الأرشيف الموحد','نشر ذاتي','توزيع خارجي','ملكية غير محسومة','كل أنواع المصادر','تاريخ القياس','مشاهدات المصدر']}[language];
  const ownershipFilter=document.createElement('select');ownershipFilter.setAttribute('aria-label',unifiedCopy[4]);ownershipFilter.hidden=true;ui.platform.after(ownershipFilter);
  ownershipFilter.replaceChildren(new Option(unifiedCopy[4],'all'),...['owned','external','unknown'].map((v,i)=>new Option(unifiedCopy[i+1],v)));
  const collections=new Map([
    ['unified',{label:unifiedCopy[0],path:'/knowledge/unified-public-sources.json',key:'records'}],
    ['media',{label:mediaCopy.name,path:'/data/public-media.json',key:'records'}],
    ['photos',{label:photoCopy.name,path:'/data/public-media.json',key:'records'}],
    ['videos',{label:collectionCopy.videos,path:'/data/public-media.json',key:'records'}],
    ['documents',{label:collectionCopy.documents}],
    ['press',{label:expandedCopy.press,path:'/knowledge/impact-archive-20261205.json',key:'records'}],
    ['art',{label:expandedCopy.art,path:'/knowledge/research-library-20261204.json',key:'works'}],
    ['life',{label:copy.names[0],path:'/knowledge/master-public-record-20260918.json',key:'records'}],
    ['social',{label:copy.names[1],path:'/knowledge/social-corpus-20260918.json',key:'moments'}],
    ['universe',{label:copy.names[2],path:'/knowledge/public-universe-records-20260715.json',key:'records'}]
  ]);
  const state={collection:'media',records:[],query:'',year:'all',domain:'all',platform:'all',limit:24,phase:'loading'};
  const buttons=[...root.querySelectorAll('[data-archive-collection]')];
  if(buttons.length){for(const id of ['art','documents','press','videos','photos','media','unified']){const button=document.createElement('button');button.type='button';button.dataset.archiveCollection=id;button.textContent=collections.get(id).label;button.setAttribute('aria-pressed','false');buttons[0].before(button);buttons.unshift(button);}}
  for(const b of buttons){const c=collections.get(b.dataset.archiveCollection);if(c)b.textContent=c.label;}
  const text=v=>String(v??'');
  const normalize=s=>text(s).normalize('NFKC').toLocaleLowerCase(language);
  const esc=v=>text(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  function publicUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}}
  const normalized=(item,source)=>({
    source,year:text(item.year||item.date).slice(0,4),title:text(item.title||copy.untitled),
    summary:text(item.summary||item.relationship||item.object_type||''),platform:text(item.platform||item.publisher||copy.platform),publisher:text(item.publisher||''),
    type:text(item.kind||item.type||item.object_type||copy.type),url:publicUrl(item.url),
    verification:text(item.verification||item.evidence_tier||copy.status),
    metric:item.metric_display||item.metric?.value||Object.entries(item.metrics||{}).filter(([,v])=>v!==null&&v!==undefined).map(([k,v])=>`${k}: ${v}`).join(' · '),
    ownership:item.ownership||'',observations:Array.isArray(item.observations)?item.observations.length:0,metricDate:text(item.metric_as_of),metricSource:text(item.metric_source),
    domain:text(item.act||item.theme||item.themes?.[0]||'archive')
  });
  const action=(name,label)=>`<button type="button" data-explorer-action="${name}">${esc(label)}</button>`;
  // Bounded automatic continuation preserves access to the footer and manual keyboard navigation.
  let autoBudget=2;
  let moreObserver=null;
  function observeMore(){
    moreObserver?.disconnect();moreObserver=null;
    const button=ui.grid.querySelector('[data-explorer-action="more"]');
    if(!button||autoBudget<=0||typeof IntersectionObserver==='undefined')return;
    const observer=new IntersectionObserver(entries=>{
      if(moreObserver!==observer||!entries.some(entry=>entry.isIntersecting)||state.phase!=='ready'||document.activeElement===button||autoBudget<=0)return;
      observer.disconnect();
      autoBudget--;state.limit+=24;render(true);
    },{rootMargin:'0px 0px 200px 0px'});
    moreObserver=observer;observer.observe(button);
  }
  function render(append=false){
    if(state.phase!=='ready')return;
    const query=normalize(state.query).trim();
    const items=state.records.filter(item=>(state.collection!=='unified'||ownershipFilter.value==='all'||item.ownership===ownershipFilter.value)&&(!query||normalize([item.title,item.summary,item.platform,item.publisher,item.type,item.domain].join(' ')).includes(query))&&(state.year==='all'||item.year===state.year)&&(state.domain==='all'||item.domain===state.domain)&&(state.platform==='all'||item.platform===state.platform));
    const shown=items.slice(0,state.limit);
    ui.status.textContent=copy.count(numbers.format(shown.length),numbers.format(items.length),collections.get(state.collection).label);
    const existing=append?ui.grid.querySelectorAll('article').length:0;
    const cards=shown.slice(existing).map(item=>`<article class="archive-explorer-card" tabindex="-1">${visual(item)}<small>${esc(item.source)} · ${esc(item.verification)}${item.ownership?' · '+esc(unifiedCopy[['owned','external','unknown'].indexOf(item.ownership)+1]):''}${item.observations?' · '+esc(numbers.format(item.observations)+' '+unifiedCopy[6]):''}</small><h3 dir="auto">${esc(item.title)}</h3><p dir="auto">${esc(item.summary)}</p><div class="archive-explorer-card__meta">${esc(/^\d{4}$/.test(item.year)?item.year:copy.undated)} · ${esc(item.platform)}${item.publisher?` · ${esc(item.publisher)}`:''} · ${esc(item.type)}${item.metric?`<br>${esc(item.metricDate?unifiedCopy[5]+': '+item.metricDate+' · '+item.metricSource:labels.snapshot)}<br>${esc(item.metric)}`:''}<br>${item.url?`<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(copy.open)} ↗</a>`:esc(copy.noUrl)}</div></article>`).join('');
    if(append){
      ui.grid.querySelector('[data-explorer-action="more"]')?.remove();
      ui.grid.insertAdjacentHTML('beforeend',cards);
    }else{
      ui.grid.innerHTML=shown.length?cards:`<div class="living-explorer__notice"><p>${esc(copy.empty)}</p>${action('clear',copy.clear)}</div>`;
    }
    if(items.length>shown.length)ui.grid.insertAdjacentHTML('beforeend',action('more',copy.more));
    observeMore();
  }
  function options(){
    const years=[...new Set(state.records.map(x=>x.year).filter(y=>/^\d{4}$/.test(y)))].sort().reverse();
    const domains=[...new Set(state.records.map(x=>x.domain).filter(Boolean))].sort((a,b)=>a.localeCompare(b,language));
    ui.year.replaceChildren(new Option(copy.years,'all'),...years.map(y=>new Option(y,y)));
    ui.domain.replaceChildren(new Option(copy.domains,'all'),...domains.map(x=>new Option(x,x)));ui.platform.replaceChildren(new Option(labels.platforms,'all'),...[...new Set(state.records.map(x=>x.platform))].sort((a,b)=>a.localeCompare(b,language)).map(x=>new Option(x,x)));
  }
  let pending;
  async function load(id){
    const c=collections.get(id);if(!c)return;
    moreObserver?.disconnect();moreObserver=null;autoBudget=2;
    pending?.abort();const current=new AbortController();pending=current;
    Object.assign(state,{collection:id,records:[],year:'all',domain:'all',platform:'all',limit:24,phase:'loading'});
    ownershipFilter.hidden=id!=='unified';ownershipFilter.value='all';
    options();
    ui.status.textContent=copy.loading;ui.grid.replaceChildren();ui.grid.setAttribute('aria-busy','true');ui.year.disabled=true;ui.domain.disabled=true;ui.platform.disabled=true;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.archiveCollection===id)));
    try{
      let rows;
      if(['media','photos','videos','documents','press','art'].includes(id)){const kind={photos:'photo',videos:'video',documents:'document',press:'press',art:'art'}[id];rows=(await loadMedia()).filter(m=>!kind||m.kind===kind).map(mediaRecord);}
      else{
        const [response]=await Promise.all([fetch(c.path,{cache:'no-store',signal:current.signal}),loadMedia().catch(()=>[])]);
        if(!response.ok)throw Error(String(response.status));
        const json=await response.json();if(!Array.isArray(json[c.key]))throw Error('Invalid collection');
        rows=json[c.key].filter(x=>x&&typeof x==='object').map(x=>normalized(x,c.label));
      }
      if(pending!==current)return;
      state.records=rows;
      state.phase='ready';options();ui.year.disabled=false;ui.domain.disabled=false;ui.platform.disabled=false;render();
    }catch{
      if(pending!==current)return;
      state.phase='error';ui.status.textContent=copy.error;
      ui.grid.innerHTML=`<div class="living-explorer__notice">${action('retry',copy.retry)} <a href="${c.path}">${esc(copy.raw)} ↗</a></div>`;
    }finally{if(pending===current)ui.grid.setAttribute('aria-busy','false');}
  }
  buttons.forEach(b=>b.addEventListener('click',()=>load(b.dataset.archiveCollection)));
  ownershipFilter.addEventListener('change',()=>{state.limit=24;autoBudget=2;render();});
  ui.search.addEventListener('input',e=>{state.query=e.target.value;state.limit=24;autoBudget=2;render();});
  ui.year.addEventListener('change',e=>{state.year=e.target.value;state.limit=24;autoBudget=2;render();});
  ui.domain.addEventListener('change',e=>{state.domain=e.target.value;state.limit=24;autoBudget=2;render();});
  ui.platform.addEventListener('change',e=>{state.platform=e.target.value;state.limit=24;autoBudget=2;render();});
  ui.grid.addEventListener('error',e=>{const img=e.target;if(img?.tagName!=='IMG')return;const link=img.closest('.archive-explorer-card__visual');if(!link)return;const note=document.createElement('small');note.textContent=labels.text;link.replaceChild(note,img);},true);
  ui.grid.addEventListener('click',e=>{
    const a=e.target.closest('[data-explorer-action]');if(!a)return;
    if(a.dataset.explorerAction==='retry'){buttons.find(b=>b.dataset.archiveCollection===state.collection)?.focus();load(state.collection);return;}
    if(a.dataset.explorerAction==='clear'){
      ownershipFilter.value='all';state.query='';state.year='all';state.domain='all';state.platform='all';state.limit=24;autoBudget=2;ui.search.value='';ui.year.value='all';ui.domain.value='all';ui.platform.value='all';render();ui.search.focus();
    }
    if(a.dataset.explorerAction==='more'){
      const before=ui.grid.querySelectorAll('article').length;autoBudget=0;state.limit+=24;render(true);
      ui.grid.querySelectorAll('article')[before]?.focus();
    }
  });
  load('media');
})();
