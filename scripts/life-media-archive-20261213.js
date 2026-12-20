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
let activeLifePlayer=null;
document.querySelectorAll('[data-life-publication-player]').forEach(button=>{
  const openLabel=button.textContent;
  const close=()=>{
    const frame=button.closest('[data-life-publication]')?.querySelector('iframe');
    frame?.remove();
    button.textContent=openLabel;
    button.setAttribute('aria-expanded','false');
    if(activeLifePlayer?.button===button)activeLifePlayer=null;
  };
  button.addEventListener('click',()=>{
    if(activeLifePlayer?.button===button){close();return;}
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
    activeLifePlayer?.close();
    const frame=document.createElement('iframe');
    frame.src=url.href;frame.title=card.querySelector('h5, .viral-front-card strong, .human-recognition li strong')?.textContent||'Original publication';
    if(url.hostname==='www.tiktok.com'||url.hostname==='www.instagram.com')frame.className='life-publication-vertical-player';
    frame.loading='lazy';
    // YouTube requires the embedding origin (error 153 if missing). Keep the path private.
    frame.referrerPolicy=url.hostname==='www.youtube-nocookie.com'?'strict-origin-when-cross-origin':'no-referrer';
    frame.setAttribute('allowfullscreen','');frame.setAttribute('allow','fullscreen; encrypted-media; picture-in-picture');
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation allow-popups');
    button.insertAdjacentElement('afterend',frame);
    button.textContent=button.dataset.playerClose || 'Close player';
    button.setAttribute('aria-expanded','true');
    activeLifePlayer={button,close};
  });
});


/* Browse the already-rendered, local original-media exhibits without leaving the story.
 * External source links remain unchanged; no new media, storage or third-party requests. */
(() => {
  const album = document.querySelector('[data-life-media-route]');
  if (!album || typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const lang = (document.documentElement.lang || 'en').split('-')[0];
  const labels = ({
    he: ['הגדלת תמונה','אלבום תמונות','סגירה','הקודמת','הבאה','פתיחת המקור','התמונה לא נטענה'],
    en: ['Enlarge image','Photo album','Close','Previous','Next','Open source','Image could not load'],
    ru: ['Увеличить снимок','Фотоальбом','Закрыть','Предыдущий','Следующий','Открыть источник','Не удалось загрузить снимок'],
    ar: ['تكبير الصورة','ألبوم الصور','إغلاق','السابق','التالي','فتح المصدر','تعذر تحميل الصورة']
  })[lang] || ['Enlarge image','Photo album','Close','Previous','Next','Open source','Image could not load'];
  const entries = [...album.querySelectorAll('.life-media-scene > .life-media-card')].flatMap(card => {
    const img = card.querySelector('img');
    const path = img?.getAttribute('src') || '';
    if (!/^\/assets\/[\w/-]+\.(?:webp|jpg|jpeg|png)$/i.test(path)) return [];
    return [{card, path, title: img.alt || labels[1], lane: card.closest('.life-media-lane')}];
  });
  if (!entries.length) return;
  const node = (tag, className, value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value) el.textContent = value;
    return el;
  };
  const button = (value) => { const b = node('button','life-photo-action',value); b.type = 'button'; return b; };
  const dialog = node('dialog','life-photo-viewer');
  dialog.setAttribute('aria-label',labels[1]);
  const bar = node('div','life-photo-bar');
  const heading = node('strong','',labels[1]);
  const close = button(labels[2]);
  bar.append(heading,close);
  const image = node('img','life-photo-full');
  image.decoding='async';
  const caption = node('p','life-photo-caption');
  caption.setAttribute('aria-live','polite');
  const error = node('p','life-photo-error',labels[6]);
  error.setAttribute('role','status');error.hidden=true;
  const controls = node('div','life-photo-bar');
  const prev=button(labels[3]),next=button(labels[4]),source=node('a','life-photo-action',labels[5]);
  controls.append(prev,source,next);
  dialog.append(bar,image,error,caption,controls);
  document.body.append(dialog);
  let group=[],index=0,opener=null;
  const show = () => {
    const item=group[index];
    if(!item)return;
    error.hidden=true;image.hidden=false;image.alt=item.title;image.src=item.path;
    caption.textContent=item.title+' · '+(index+1)+' / '+group.length;
    source.href=item.card.href;
    if(item.card.target==='_blank'){source.target='_blank';source.rel='noopener noreferrer';}else{source.removeAttribute('target');source.removeAttribute('rel');}
    prev.disabled=index===0;next.disabled=index===group.length-1;
  };
  image.addEventListener('error',()=>{error.hidden=false;image.hidden=true;});
  close.addEventListener('click',()=>dialog.close());
  prev.addEventListener('click',()=>{if(index>0){index--;show();if(prev.disabled)next.disabled?close.focus():next.focus();}});
  next.addEventListener('click',()=>{if(index<group.length-1){index++;show();if(next.disabled)prev.disabled?close.focus():prev.focus();}});
  dialog.addEventListener('close',()=>{image.removeAttribute('src');opener?.focus();opener=null;});
  for(const entry of entries){
    const open=button(labels[0]);open.classList.add('life-photo-open');
    open.setAttribute('aria-label',labels[0]+': '+entry.title);
    entry.card.after(open);
    open.addEventListener('click',()=>{
      group=entries.filter(item=>item.lane===entry.lane);index=group.indexOf(entry);opener=open;
      show();dialog.showModal();close.focus();
    });
  }

  /* Auto-expand collapsed album disclosure when navigated via #life-media-route or chapter anchors */
  const revealAlbumTarget = (hash) => {
    if (!hash || !/^#life-media(?:-route|-[a-z-]+)$/.test(hash)) return;
    const target = document.querySelector(hash);
    if (!target) return;
    let node = target;
    while (node && node !== document.body) {
      if (node.tagName === 'DETAILS' && !node.open) node.open = true;
      if (node.hidden) {
        const ctrl = node.id ? document.querySelector(`[aria-controls="${CSS.escape(node.id)}"][aria-expanded="false"]`) : null;
        if (ctrl) ctrl.click();
        else node.hidden = false;
      }
      node = node.parentElement;
    }
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#life-media"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname === location.pathname && /^#life-media/.test(url.hash)) {
      revealAlbumTarget(url.hash);
    }
  });
  window.addEventListener('hashchange', () => revealAlbumTarget(location.hash));
  if (/^#life-media/.test(location.hash)) revealAlbumTarget(location.hash);
})();
