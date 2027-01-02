
(() => {
  'use strict';
  const root = document.querySelector('[data-ya-atlas]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const templates = [...root.querySelectorAll('template[data-ya-collection]')];
  const controls = $('[data-ya-controls]'), results = $('[data-ya-results]'), status = $('[data-ya-status]');
  const search = $('[data-ya-search]'), platform = $('[data-ya-platform]'), more = $('[data-ya-more]'), topic = $('[data-ya-topic]'), year = $('[data-ya-year]');
  let collection = 'media', limit = 12;
  const collator = new Intl.Collator(document.documentElement.lang || 'en', {sensitivity:'base'});
  const cardsByScope = new Map(templates.map(t => [t.dataset.yaCollection, [...t.content.children]]));
  const cards = () => cardsByScope.get(collection) || [];
  const platformsByScope = new Map();
  function indexPlatforms(){platformsByScope.clear();for(const [key,rows] of cardsByScope)platformsByScope.set(key,new Set(rows.map(c=>c.dataset.platform).filter(Boolean)));}
  function buildDistinctSources(){
    const distinct=new Map();
    for(const scope of ['social','media','ledger','external','meta']){
      for(const card of cardsByScope.get(scope)||[]){
        const key=card.dataset.yaKey;if(!key)continue;
        const old=distinct.get(key);
        if(!old){distinct.set(key,card.cloneNode(true));continue;}
        const topics=[...new Set((old.dataset.yaTopics+' '+card.dataset.yaTopics).split(/\s+/).filter(Boolean))];
        old.dataset.yaTopics=topics.join(' ');
      }
    }
    if(distinct.size)cardsByScope.set('all',[...distinct.values()].sort((a,b)=>(b.dataset.yaYear||'').localeCompare(a.dataset.yaYear||'')));
  }
  buildDistinctSources();indexPlatforms();
  const locale = document.documentElement.lang || 'en';
  const loadCopy = ({he:['פתח את כל הפרסומים','טוען את הקטלוג…','הקטלוג לא נטען. אפשר לנסות שוב או לפתוח את המקורות למטה.'],en:['Open the full collection','Loading the catalog…','The catalog could not load. Retry or open the sources below.'],ru:['Открыть полную коллекцию','Загрузка каталога…','Каталог не загрузился. Повторите попытку или откройте источники ниже.'],ar:['افتح المجموعة الكاملة','جارٍ تحميل الفهرس…','تعذر تحميل الفهرس. حاول مجددًا أو افتح المصادر أدناه.']})[locale] || ['Open the full collection','Loading the catalog…','The catalog could not load. Retry or open the sources below.'];
  const loadButton=document.createElement('button');loadButton.type='button';loadButton.className='ya-more';loadButton.dataset.yaLoad='';loadButton.textContent=loadCopy[0];
  status.after(loadButton);loadButton.hidden=cardsByScope.size>0;
  let loading=null;
  function ensureCatalog(){
    if(cardsByScope.size)return Promise.resolve(true);
    if(loading)return loading;
    const src=root.dataset.yaCatalog||'';
    if(!/^\/knowledge\/atlas-collections-[a-f0-9]{20}\.json$/.test(src)){status.textContent=loadCopy[2];return Promise.resolve(false);}
    status.textContent=loadCopy[1];loadButton.disabled=true;controls.setAttribute('aria-busy','true');
    loading=(async()=>{try{
      const res=await fetch(src,{credentials:'same-origin'});if(!res.ok)throw Error('catalog HTTP');
      const data=await res.json();if(data.version!==1||typeof data.markup!=='string')throw Error('catalog schema');
      const doc=new DOMParser().parseFromString(data.markup,'text/html');
      const found=[...doc.querySelectorAll('template[data-ya-collection]')];
      const accepted=new Set(['media','social','ledger','external','meta']);
      if(!found.length||found.some(t=>!accepted.has(t.dataset.yaCollection)))throw Error('catalog scopes');
      for(const t of found)cardsByScope.set(t.dataset.yaCollection,[...t.content.children].filter(c=>c.matches('article.ya-card')));
      if(!cardsByScope.has('media')||!cardsByScope.has('ledger')){cardsByScope.clear();throw Error('catalog incomplete');}
      buildDistinctSources();indexPlatforms();options();loadButton.hidden=true;return true;
    }catch{cardsByScope.clear();indexPlatforms();status.textContent=loadCopy[2];return false;}finally{controls.removeAttribute('aria-busy');loadButton.disabled=false;loading=null;}})();
    return loading;
  }
  const normalize = value => String(value || '').normalize('NFKC').toLocaleLowerCase();
  function options() {
    const selected = platform.value;
    const names = [...new Set([...platformsByScope.values()].flatMap(group => [...group]).concat([...root.querySelectorAll('[data-ya-filter]')].map(b=>b.dataset.yaFilter)))].sort(collator.compare);
    platform.replaceChildren(new Option(platform.dataset.all, ''), ...names.map(n => new Option(n,n)));
    if (names.includes(selected)) platform.value = selected;
    if(year){
      const selectedYear=year.value;
      const years=[...new Set([...cardsByScope.values()].flat().map(c=>c.dataset.yaYear).filter(y=>/^\d{4}$/.test(y)))].sort((a,b)=>b.localeCompare(a));
      year.replaceChildren(new Option(year.dataset.all,''),...years.map(y=>new Option(y,y)),new Option(year.dataset.unknown,'unknown'));
      if(years.includes(selectedYear)||selectedYear==='unknown')year.value=selectedYear;
    }
  }
  const searchText = new WeakMap();
  const indexedText = card => {
    if (!searchText.has(card)) searchText.set(card, normalize(card.textContent));
    return searchText.get(card);
  };
  let previous = null;
  function render(append = false, reportSearch = false) {
    const query = normalize(search.value).trim();
    const selectedTopic=topic?.value||'',selectedYear=year?.value||'';
    const matches = cards().filter(c => (!platform.value || c.dataset.platform === platform.value) && (!query || indexedText(c).includes(query)) &&
      (!selectedTopic||(selectedTopic==='unclassified'?!c.dataset.yaTopics:(c.dataset.yaTopics||'').split(' ').includes(selectedTopic))) &&
      (!selectedYear||(selectedYear==='unknown'?!c.dataset.yaYear:c.dataset.yaYear===selectedYear)));
    if(reportSearch)globalThis.sevenyaUX?.searchOutcome("publication_atlas",Boolean(query),matches.length>0);
    // Loading more must not recreate existing cards or stop active playback.
    const sameFilter = previous && previous.collection === collection &&
      previous.platform === platform.value && previous.query === query && previous.topic===selectedTopic && previous.year===selectedYear;
    if (append && sameFilter && previous.shown === results.children.length) {
      results.append(...matches.slice(previous.shown,limit).map(c => c.cloneNode(true)));
    } else {
      results.replaceChildren(...matches.slice(0,limit).map(c => c.cloneNode(true)));
    }
    previous = {collection, platform:platform.value, query, topic:selectedTopic, year:selectedYear, shown:Math.min(matches.length,limit)};
    const scopeControl = [...root.querySelectorAll('[data-ya-scope]')].find(b=>b.dataset.yaScope===collection);
    status.textContent = new Intl.NumberFormat(document.documentElement.lang || 'en').format(matches.length) + ' · ' + status.dataset.label + ' · ' + (scopeControl?.textContent || '');
    more.hidden = matches.length <= limit;
    root.querySelectorAll('[data-ya-scope]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.yaScope === collection)));
    root.querySelectorAll('[data-ya-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.yaFilter === platform.value)));
  }
  function setCollection(value) { collection = value; limit=12; render(); }
  function setPlatform(value, preferred) {
    platform.value = value;
    if (value && preferred && platformsByScope.get(preferred)?.has(value)) collection=preferred;
    if (value && !platformsByScope.get(collection)?.has(value)) {
      collection=['ledger','social','media'].find(key=>platformsByScope.get(key)?.has(value)) || collection;
    }
    limit=12;
    render();
  }
  const openMedia = new WeakMap();
  const closeLabel = ({he:'סגירת התצוגה',en:'Close viewer',ru:'Закрыть просмотр',ar:'إغلاق العرض'})[document.documentElement.lang] || 'Close viewer';
  function closeViewer(media) {
    const original=openMedia.get(media);if(!original)return;
    media.replaceChildren(...original.nodes);
    media.className=original.className;
    openMedia.delete(media);
    media.querySelector('[data-ya-play]')?.focus({preventScroll:true});
  }
  root.addEventListener('click', e => {
    const button=e.target.closest('button'); if (!button || !root.contains(button)) return;
    if(button.hasAttribute('data-ya-close')){closeViewer(button.closest('.ya-media'));return;}
    if (button.dataset.yaPlay) {
      let u; try { u = new URL(button.dataset.yaPlay); } catch { return; }
      const known=(u.hostname==='www.youtube-nocookie.com'&&/^\/embed\/[\w-]{11}$/.test(u.pathname))||
        (u.hostname==='www.tiktok.com'&&/^\/player\/v1\/\d+$/.test(u.pathname))||
        (u.hostname==='open.spotify.com'&&/^\/embed\/(episode|track|show|album)\/[A-Za-z0-9]+$/.test(u.pathname));
      const instagram=u.hostname==='www.instagram.com'&&/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/embed\/$/.test(u.pathname);
      let facebook=false;
      if(u.hostname==='www.facebook.com'&&/^\/plugins\/(post|video)\.php$/.test(u.pathname)){
        try{const source=new URL(u.searchParams.get('href'));facebook=source.protocol==='https:'&&source.hostname==='www.facebook.com'&&!source.username&&!source.password&&!source.port;}catch{}
      }
      if(!(known||instagram||facebook)||u.protocol!=='https:'||u.username||u.password||u.port)return;
      const media=button.closest('.ya-media'); if(!media)return;
      const iframe=document.createElement('iframe'); iframe.src=globalThis.sevenyaUX?.preparePlayer(u.href)||u.href; iframe.title=button.dataset.yaLabel || button.textContent;
      iframe.allow='encrypted-media; picture-in-picture; fullscreen'; iframe.allowFullscreen=true; iframe.referrerPolicy='strict-origin-when-cross-origin';
      openMedia.set(media,{nodes:[...media.childNodes],className:media.className});
      media.classList.add('ya-viewer-open');
      if (u.hostname==='www.tiktok.com'||instagram||facebook) media.classList.add('ya-vertical');
      if(instagram||facebook)media.classList.add('ya-viewer-social');
      const bar=document.createElement('div');bar.className='ya-viewer-bar';
      const close=document.createElement('button');close.type='button';close.setAttribute('data-ya-close','');close.textContent=closeLabel;
      const provider=document.createElement('span');provider.textContent=u.hostname.replace(/^www\./,'');
      const originalLink=media.closest('.ya-card')?.querySelector('.ya-card-body > a');
      bar.append(provider);
      if(originalLink){const fallback=originalLink.cloneNode(true);fallback.className='ya-viewer-source';fallback.target='_blank';fallback.rel='noopener noreferrer';bar.append(fallback);}
      bar.append(close);media.replaceChildren(bar,iframe);globalThis.sevenyaUX?.playerOpened(iframe,iframe.src);close.focus({preventScroll:true});return;
    }
    if(button.dataset.yaTopicJump && topic){
      collection='all';limit=12;search.value='';platform.value='';topic.value=button.dataset.yaTopicJump;if(year)year.value='';
      controls.scrollIntoView({block:'start'});controls.focus({preventScroll:true});
      ensureCatalog().then(ok=>{if(ok)render();});return;
    }
    if(button===loadButton){ensureCatalog().then(ok=>{if(ok)render();});return;}
    if (button.dataset.yaScope) {search.value='';platform.value='';collection=button.dataset.yaScope;limit=12;ensureCatalog().then(ok=>{if(ok)render();});}
    if (button.dataset.yaFilter) {search.value='';platform.value=button.dataset.yaFilter;ensureCatalog().then(ok=>{if(ok){setPlatform(platform.value,'ledger');status.scrollIntoView({block:'nearest'});}});}
    if (button===more) {limit+=12;render(true);}
  });
  search.addEventListener('input',()=>{limit=12;ensureCatalog().then(ok=>{if(ok)render(false,true);});});
  platform.addEventListener('change',()=>ensureCatalog().then(ok=>{if(ok)setPlatform(platform.value);}));
  for(const filter of [topic,year].filter(Boolean))filter.addEventListener('change',()=>{limit=12;ensureCatalog().then(ok=>{if(ok)render();});});
  controls.hidden=false;options();if(cardsByScope.size)render();else status.textContent=loadCopy[0];
  const jump = $('[data-ya-search-jump]');
  if (jump) {
    jump.hidden = false;
    jump.addEventListener('click', () => {controls.focus({preventScroll:true});ensureCatalog().then(ok=>{if(ok)render();});});
    if (location.hash === '#archive-search') {ensureCatalog().then(ok=>{if(ok)render();});requestAnimationFrame(() => controls.scrollIntoView({block:'start'}));}
  }
})();
