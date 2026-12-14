
(() => {
  'use strict';
  const root = document.querySelector('[data-ya-atlas]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const templates = [...root.querySelectorAll('template[data-ya-collection]')];
  const controls = $('[data-ya-controls]'), results = $('[data-ya-results]'), status = $('[data-ya-status]');
  const search = $('[data-ya-search]'), platform = $('[data-ya-platform]'), more = $('[data-ya-more]');
  let collection = 'media', limit = 12;
  const collator = new Intl.Collator(document.documentElement.lang || 'en', {sensitivity:'base'});
  const cardsByScope = new Map(templates.map(t => [t.dataset.yaCollection, [...t.content.children]]));
  const cards = () => cardsByScope.get(collection) || [];
  const platformsByScope = new Map([...cardsByScope].map(([key,rows]) => [key, new Set(rows.map(c => c.dataset.platform).filter(Boolean))]));
  const normalize = value => String(value || '').normalize('NFKC').toLocaleLowerCase();
  function options() {
    const selected = platform.value;
    const names = [...new Set([...platformsByScope.values()].flatMap(group => [...group]))].sort(collator.compare);
    platform.replaceChildren(new Option(platform.dataset.all, ''), ...names.map(n => new Option(n,n)));
    if (names.includes(selected)) platform.value = selected;
  }
  const searchText = new WeakMap();
  const indexedText = card => {
    if (!searchText.has(card)) searchText.set(card, normalize(card.textContent));
    return searchText.get(card);
  };
  let previous = null;
  function render(append = false) {
    const query = normalize(search.value).trim();
    const matches = cards().filter(c => (!platform.value || c.dataset.platform === platform.value) && (!query || indexedText(c).includes(query)));
    // Loading more must not recreate existing cards or stop active playback.
    const sameFilter = previous && previous.collection === collection &&
      previous.platform === platform.value && previous.query === query;
    if (append && sameFilter && previous.shown === results.children.length) {
      results.append(...matches.slice(previous.shown,limit).map(c => c.cloneNode(true)));
    } else {
      results.replaceChildren(...matches.slice(0,limit).map(c => c.cloneNode(true)));
    }
    previous = {collection, platform:platform.value, query, shown:Math.min(matches.length,limit)};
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
      const iframe=document.createElement('iframe'); iframe.src=u.href; iframe.title=button.dataset.yaLabel || button.textContent;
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
      bar.append(close);media.replaceChildren(bar,iframe);close.focus({preventScroll:true});return;
    }
    if (button.dataset.yaScope) {search.value='';platform.value='';setCollection(button.dataset.yaScope);}
    if (button.dataset.yaFilter) {search.value='';setPlatform(button.dataset.yaFilter,'ledger');status.scrollIntoView({block:'nearest'});}
    if (button===more) {limit+=12;render(true);}
  });
  search.addEventListener('input',()=>{limit=12;render();});
  platform.addEventListener('change',()=>setPlatform(platform.value));
  controls.hidden=false; options();render();
  const jump = $('[data-ya-search-jump]');
  if (jump) {
    jump.hidden = false;
    jump.addEventListener('click', () => controls.focus({preventScroll:true}));
    if (location.hash === '#archive-search') requestAnimationFrame(() => controls.scrollIntoView({block:'start'}));
  }
})();
