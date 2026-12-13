(() => {
  const root = document.querySelector('[data-life-media-archive]');
  if (!root) return;
  const copy = {
    he: ['חיפוש בארכיון', 'לא נמצאו פריטים. נסו חיפוש אחר.', 'ניקוי חיפוש'],
    en: ['Search the archive', 'No matches. Try another search.', 'Clear search'],
    ru: ['Поиск по архиву', 'Ничего не найдено. Попробуйте другой запрос.', 'Очистить поиск'],
    ar: ['ابحث في الأرشيف', 'لا توجد نتائج. جرّب بحثاً آخر.', 'مسح البحث']
  }[document.documentElement.lang.split('-')[0]] || ['Search the archive', 'No matches. Try another search.', 'Clear search'];
  const buttons = [...root.querySelectorAll('[data-life-archive-filter]')];
  const cards = [...root.querySelectorAll('[data-life-archive-card]')];
  const countNodes = [...root.querySelectorAll('[data-life-archive-count]')];
  const controls = root.querySelector('.life-archive-controls');
  const status = root.querySelector('.life-archive-status');
  const search = document.createElement('input');
  search.type = 'search';
  search.className = 'life-archive-search';
  search.placeholder = copy[0];
  search.setAttribute('aria-label', copy[0]);
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'life-archive-filter';
  clear.textContent = copy[2];
  const toolbar = document.createElement('div');
  toolbar.className = 'life-archive-searchbar';
  toolbar.append(search, clear);
  controls?.before(toolbar);
  status?.setAttribute('role', 'status');
  const empty = document.createElement('p');
  empty.className = 'life-archive-empty';
  empty.textContent = copy[1];
  empty.hidden = true;
  root.querySelector('.life-archive-grid')?.after(empty);
  let active = 'all';
  const normalize = (s) => s.normalize('NFKC').toLocaleLowerCase().trim();
  const entries = cards.map(card => ({card, text: normalize(card.textContent + ' ' + card.dataset.archiveId)}));
  const update = () => {
    let visible = 0;
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    entries.forEach(({card,text}) => {
      const show = (active === 'all' || card.dataset.archiveChapter === active) && terms.every(term => text.includes(term));
      card.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lifeArchiveFilter === active)));
    countNodes.forEach(node => { node.textContent = String(visible); });
    empty.hidden = visible !== 0;
    clear.disabled = !search.value;
  };
  buttons.forEach(button => button.addEventListener('click', () => {
    active = button.dataset.lifeArchiveFilter || 'all';
    update();
  }));
  search.addEventListener('input', update);
  clear.addEventListener('click', () => { search.value = ''; update(); search.focus(); });
  update();
})();

(() => {
  const nav = document.querySelector('.life-media-chapters');
  if (!nav) return;
  const entries = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
    link, target: document.getElementById(link.getAttribute('href').slice(1))
  })).filter(item => item.target);
  if (!entries.length) return;
  const activate = (target) => entries.forEach(({link,target: section}) => {
    if (section === target) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  entries.forEach(({link,target}) => link.addEventListener('click', () => activate(target)));
  if (!('IntersectionObserver' in window)) return;
  let observer;
  function observeChapters() {
    observer?.disconnect();
    const height = document.documentElement.clientHeight;
    const line = Math.floor(Math.min(height * .3, 240));
    const bottom = Math.max(0, height - line - 1);
    // Percent margins use viewport width. A one-pixel band works in landscape, too.
    observer = new IntersectionObserver(changes => {
      for (const change of changes) {
        if (change.isIntersecting) activate(change.target.querySelector('.life-media-lane') || change.target);
      }
    }, {rootMargin: '-' + line + 'px 0px -' + bottom + 'px 0px'});
    entries.forEach(({target}) => observer.observe(target.closest('[data-life-chapter]') || target));
  }
  observeChapters();
  window.addEventListener('resize', observeChapters, {passive:true});
})();

/* External players are opt-in. No third-party iframe is loaded before a click. */
document.querySelectorAll('[data-life-publication-player]').forEach(button=>{
  button.addEventListener('click',()=>{
    let url; try{url=new URL(button.dataset.lifePublicationPlayer)}catch{return}
    const allowed=url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&(
      (url.hostname==='www.facebook.com'&&url.pathname==='/plugins/video.php')||
      (url.hostname==='www.instagram.com'&&/^\/(?:p|reel)\/[A-Za-z0-9_-]+\/embed\/$/.test(url.pathname))||
      (url.hostname==='www.tiktok.com'&&/^\/player\/v1\/\d+$/.test(url.pathname)&&!url.search&&!url.hash)||
      (url.hostname==='www.youtube-nocookie.com'&&/^\/embed\/[A-Za-z0-9_-]{11}$/.test(url.pathname)&&!url.search&&!url.hash)
    );
    if(!allowed)return;
    const card=button.closest('[data-life-publication]');
    if(!card || card.querySelector('iframe'))return;
    const frame=document.createElement('iframe');
    frame.src=url.href;frame.title=card.querySelector('h5')?.textContent||'Original publication';
    if(url.hostname==='www.tiktok.com')frame.className='life-publication-vertical-player';
    frame.loading='lazy';frame.referrerPolicy='no-referrer';
    frame.setAttribute('allowfullscreen','');frame.setAttribute('allow','fullscreen; encrypted-media; picture-in-picture');
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation allow-popups');
    button.insertAdjacentElement('afterend',frame);
    button.disabled=true;
  });
});
