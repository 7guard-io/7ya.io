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
  const previews=new Map();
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
  async function achievementDocuments(){
    try{
      const response=await fetch('/data/achievement-evidence-20261210.json');
      if(!response.ok)return [];
      const d=await response.json();
      if(d.classification!=='PUBLIC_REDACTED_EXCERPTS'||!Array.isArray(d.records))return [];
      const i=['he','en','ru','ar'].indexOf(language);
      return d.records.flatMap(m=>{
        const slug=typeof m.sourceLink==='string'&&m.sourceLink.match(/^\/assets\/achievement-evidence-20261210\/([a-z0-9-]+)\.(?:webp|png)$/)?.[1];
        const title=slug&&docTitles[slug]?.[i];
        if(!title||m.status!=='DOCUMENTED'||!/^[a-f0-9]{64}$/.test(m.sha256))return [];
        return [{src:m.sourceLink,source:'https://7ya.io'+m.sourceLink,caption_en:title,alt:title,date:m.sourceDate,kind:'document',rights:'external-citation',credit:collectionCopy.redacted,context:(language==='he'?'/':'/'+language+'/')+'evidence/',chapters:['archive']}];
      });
    }catch{return [];}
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
    return m.providerPoster===true&&m.kind==='video'&&!!id&&m.src==='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
  }
  function indexMedia(records){const accepted=[];for(const m of records){if(!reviewedMedia(m))continue;const key=sourceKey(m.source);if(!key||previews.has(key))continue;previews.set(key,m);accepted.push(m);}return accepted;}
  let mediaPromise;
  function loadMedia(){if(!mediaPromise)mediaPromise=Promise.all([fetch('/data/public-media.json').then(r=>{if(!r.ok)throw Error(String(r.status));return r.json();}),achievementDocuments()]).then(([d,docs])=>{if(!Array.isArray(d.records))throw Error('Invalid media collection');const rank={photo:0,video:1,document:2};return indexMedia([...d.records,...exhibitPhotos(),...docs,...atlasVideos()]).sort((a,b)=>(rank[a.kind]??3)-(rank[b.kind]??3));}).catch(e=>{mediaPromise=null;throw e;});return mediaPromise;}
  function mediaRecord(m){const caption=m['caption_'+language]||m.caption_en||m.alt||copy.untitled;return normalized({title:caption,summary:m.credit||'',date:m.date,platform:sourceKey(m.source).startsWith('yt:')?'YouTube':mediaCopy.source,kind:mediaCopy[m.kind]||copy.type,url:m.source,verification:mediaCopy.source,theme:m.chapters?.[0]||'archive'},mediaCopy.name);}
  function visual(item){const m=previews.get(sourceKey(item.url));if(!m)return '<div class="archive-explorer-card__placeholder"><span dir="auto">'+esc(item.platform)+'</span><small>'+esc(labels.text)+'</small></div>';return '<a class="archive-explorer-card__visual'+(['photo','document'].includes(m.kind)?' archive-explorer-card__visual--photo':'')+'" href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" decoding="async" src="'+esc(m.src)+'" alt="'+esc(m['caption_'+language]||m.alt||item.title)+'"><span>'+esc(labels.preview)+' · '+esc(m.credit||item.platform)+'</span></a>'+(m.context?'<a class="archive-explorer-card__context" href="'+esc(m.context)+'">'+esc(photoCopy.exhibit)+' ↗</a>':'');}
  const collections=new Map([
    ['media',{label:mediaCopy.name,path:'/data/public-media.json',key:'records'}],
    ['photos',{label:photoCopy.name,path:'/data/public-media.json',key:'records'}],
    ['videos',{label:collectionCopy.videos,path:'/data/public-media.json',key:'records'}],
    ['documents',{label:collectionCopy.documents,path:'/data/achievement-evidence-20261210.json',key:'records'}],
    ['life',{label:copy.names[0],path:'/knowledge/master-public-record-20260918.json',key:'records'}],
    ['social',{label:copy.names[1],path:'/knowledge/social-corpus-20260918.json',key:'moments'}],
    ['universe',{label:copy.names[2],path:'/knowledge/public-universe-records-20260715.json',key:'records'}]
  ]);
  const state={collection:'media',records:[],query:'',year:'all',domain:'all',platform:'all',limit:24,phase:'loading'};
  const buttons=[...root.querySelectorAll('[data-archive-collection]')];
  if(buttons.length){for(const id of ['documents','videos','photos','media']){const button=document.createElement('button');button.type='button';button.dataset.archiveCollection=id;button.textContent=collections.get(id).label;button.setAttribute('aria-pressed','false');buttons[0].before(button);buttons.unshift(button);}}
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
    const items=state.records.filter(item=>(!query||normalize([item.title,item.summary,item.platform,item.publisher,item.type,item.domain].join(' ')).includes(query))&&(state.year==='all'||item.year===state.year)&&(state.domain==='all'||item.domain===state.domain)&&(state.platform==='all'||item.platform===state.platform));
    const shown=items.slice(0,state.limit);
    ui.status.textContent=copy.count(numbers.format(shown.length),numbers.format(items.length),collections.get(state.collection).label);
    const existing=append?ui.grid.querySelectorAll('article').length:0;
    const cards=shown.slice(existing).map(item=>`<article class="archive-explorer-card" tabindex="-1">${visual(item)}<small>${esc(item.source)} · ${esc(item.verification)}</small><h3 dir="auto">${esc(item.title)}</h3><p dir="auto">${esc(item.summary)}</p><div class="archive-explorer-card__meta">${esc(/^\d{4}$/.test(item.year)?item.year:copy.undated)} · ${esc(item.platform)}${item.publisher?` · ${esc(item.publisher)}`:''} · ${esc(item.type)}${item.metric?`<br>${esc(labels.snapshot)}<br>${esc(item.metric)}`:''}<br>${item.url?`<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(copy.open)} ↗</a>`:esc(copy.noUrl)}</div></article>`).join('');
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
    options();
    ui.status.textContent=copy.loading;ui.grid.replaceChildren();ui.grid.setAttribute('aria-busy','true');ui.year.disabled=true;ui.domain.disabled=true;ui.platform.disabled=true;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.archiveCollection===id)));
    try{
      let rows;
      if(['media','photos','videos','documents'].includes(id)){const kind={photos:'photo',videos:'video',documents:'document'}[id];rows=(await loadMedia()).filter(m=>!kind||m.kind===kind).map(mediaRecord);}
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
  ui.search.addEventListener('input',e=>{state.query=e.target.value;state.limit=24;autoBudget=2;render();});
  ui.year.addEventListener('change',e=>{state.year=e.target.value;state.limit=24;autoBudget=2;render();});
  ui.domain.addEventListener('change',e=>{state.domain=e.target.value;state.limit=24;autoBudget=2;render();});
  ui.platform.addEventListener('change',e=>{state.platform=e.target.value;state.limit=24;autoBudget=2;render();});
  ui.grid.addEventListener('click',e=>{
    const a=e.target.closest('[data-explorer-action]');if(!a)return;
    if(a.dataset.explorerAction==='retry'){buttons.find(b=>b.dataset.archiveCollection===state.collection)?.focus();load(state.collection);return;}
    if(a.dataset.explorerAction==='clear'){
      state.query='';state.year='all';state.domain='all';state.platform='all';state.limit=24;autoBudget=2;ui.search.value='';ui.year.value='all';ui.domain.value='all';ui.platform.value='all';render();ui.search.focus();
    }
    if(a.dataset.explorerAction==='more'){
      const before=ui.grid.querySelectorAll('article').length;autoBudget=0;state.limit+=24;render(true);
      ui.grid.querySelectorAll('article')[before]?.focus();
    }
  });
  load('media');
})();
