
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
  const cards = () => [...(templates.find(t => t.dataset.yaCollection === collection)?.content.children || [])];
  const normalize = value => String(value || '').normalize('NFKC').toLocaleLowerCase();
  function options() {
    const selected = platform.value;
    const names = [...new Set(cards().map(c => c.dataset.platform).filter(Boolean))].sort(collator.compare);
    platform.replaceChildren(new Option(platform.dataset.all, ''), ...names.map(n => new Option(n,n)));
    if (names.includes(selected)) platform.value = selected;
  }
  function render() {
    const query = normalize(search.value).trim();
    const matches = cards().filter(c => (!platform.value || c.dataset.platform === platform.value) && (!query || normalize(c.textContent).includes(query)));
    results.replaceChildren(...matches.slice(0,limit).map(c => c.cloneNode(true)));
    status.textContent = new Intl.NumberFormat(document.documentElement.lang || 'en').format(matches.length) + ' · ' + status.dataset.label;
    more.hidden = matches.length <= limit;
    root.querySelectorAll('[data-ya-scope]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.yaScope === collection)));
  }
  function setCollection(value) { collection = value; limit=12; options(); render(); }
  root.addEventListener('click', e => {
    const button=e.target.closest('button'); if (!button || !root.contains(button)) return;
    if (button.dataset.yaPlay) {
      let u; try { u = new URL(button.dataset.yaPlay); } catch { return; }
      const known=['www.youtube-nocookie.com','www.tiktok.com','open.spotify.com'].includes(u.hostname);
      const instagram=u.hostname==='www.instagram.com'&&/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/embed\/$/.test(u.pathname);
      let facebook=false;
      if(u.hostname==='www.facebook.com'&&/^\/plugins\/(post|video)\.php$/.test(u.pathname)){
        try{const source=new URL(u.searchParams.get('href'));facebook=source.protocol==='https:'&&source.hostname==='www.facebook.com'&&!source.username&&!source.password&&!source.port;}catch{}
      }
      if(!(known||instagram||facebook)||u.protocol!=='https:'||u.username||u.password||u.port)return;
      const media=button.closest('.ya-media'); if(!media)return;
      const iframe=document.createElement('iframe'); iframe.src=u.href; iframe.title=button.dataset.yaLabel || button.textContent;
      iframe.allow='encrypted-media; picture-in-picture; fullscreen'; iframe.allowFullscreen=true; iframe.referrerPolicy='strict-origin-when-cross-origin';
      if (u.hostname==='www.tiktok.com'||instagram||facebook) media.classList.add('ya-vertical');
      media.replaceChildren(iframe); iframe.focus(); return;
    }
    if (button.dataset.yaScope) {search.value='';platform.value='';setCollection(button.dataset.yaScope);}
    if (button.dataset.yaFilter) {search.value=''; if(collection!=='ledger'){collection='ledger';options();} platform.value=button.dataset.yaFilter; limit=12;render();status.scrollIntoView({block:'nearest'});}
    if (button===more) {limit+=12;render();}
  });
  search.addEventListener('input',()=>{limit=12;render();});
  platform.addEventListener('change',()=>{limit=12;render();});
  controls.hidden=false; options();render();
})();
