// When a playlist is present the native player starts at its first entry.
// Use one complete, ordered list. A single film uses the ID in the path.
export function filmEmbedUrl(ids) {
  if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length ||
      ids.some(id => typeof id!=='string' || !/^[\w-]{11}$/.test(id))) {
    throw new Error('Invalid film sequence');
  }
  const single = ids.length === 1;
  const embed = new URL('https://www.youtube-nocookie.com/embed/'+(single ? ids[0] : ''));
  embed.search = 'autoplay=1&playsinline=1&rel=0';
  if (!single) embed.searchParams.set('playlist', ids.join(','));
  return embed.href;
}

// Normalize diacritics, geresh, quotation marks and dashes in both queries and titles.
export function filmTerms(text) {
  return text.normalize('NFKC').toLowerCase().replace(/['’׳״"“”]/g,'')
    .replace(/[\u0591-\u05bd\u05bf\u05c1-\u05c7\u0640\u064b-\u065f\u0670]/g,'')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}

if (typeof document !== 'undefined') (() => {
  // Native horizontal scrolling works without JS. A full grid is available for
  // readers who prefer one-direction scrolling and for keyboard navigation.
  const toggleText = {
    he:['הצגת כל הפריטים','חזרה לשורה אחת'],en:['Show all items','Back to one row'],
    ru:['Показать всё','В одну строку'],ar:['عرض الكل','العودة إلى صف واحد']
  }[document.documentElement.lang.split('-')[0]] || ['Show all items','Back to one row'];
  document.querySelectorAll('.life-media-grid,.life-publications-grid,.viral-front-track').forEach((list,n)=>{
    if (list.children.length < 2) return;
    const toggle = document.createElement('button');
    list.id ||= 'iv-row-'+n;
    toggle.type = 'button';
    toggle.className = 'iv-toggle';
    toggle.setAttribute('aria-controls',list.id);
    toggle.setAttribute('aria-expanded','false');
    toggle.textContent = toggleText[0]+' ('+list.children.length+')';
    toggle.addEventListener('click',()=>{
      const expanded = list.classList.toggle('iv-all');
      toggle.setAttribute('aria-expanded',String(expanded));
      toggle.textContent = expanded ? toggleText[1] : toggleText[0]+' ('+list.children.length+')';
      if (!expanded) list.scrollLeft=0;
    });
    const fit = () => {toggle.hidden = !list.classList.contains('iv-all') && list.scrollWidth <= list.clientWidth + 1;};
    list.before(toggle);
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(list);
  });
  const root = document.querySelector('[data-films]');
  if (!root) return;
  const get = sel => root.querySelector(sel);
  const strip = get('.iv-strip');
  const cards = [...strip.querySelectorAll('[data-film-id]')];
  const filters = [...root.querySelectorAll('[data-film-filter]')];
  const search = get('input[type="search"]');
  const prev = get('[data-prev]'), next = get('[data-next]');
  const dialog = get('dialog'), screen = get('[data-screen]');
  const sequence = get('[data-sequence]'), queue = get('[data-queue]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = root.dir === 'rtl';
  let topic = '', visible = cards, playing = null, current = 0;
  const captions = new Map(cards.map(card=>[card,filmTerms([
    card.querySelector('time').dateTime.slice(0,10), card.querySelector('h3').textContent,
    card.dataset.filmTerms, card.querySelector('.iv-film-links a').textContent
  ].join(' '))]));
  const message = get('[data-link-status]'), field = get('[data-link-field]');
  let pending = 0, reset;
  function clearCopy() {
    pending++;
    clearTimeout(reset);
    field.hidden = true;
    message.textContent = '';
  }
  for (const card of cards) {
    const link = card.querySelector('[data-film-link]');
    link.hidden = false;
    link.addEventListener('click', async event=>{
      if (event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      clearCopy();
      const action = pending;
      try {
        await navigator.clipboard.writeText(link.href);
        if (action!==pending) return;
        message.textContent = message.dataset.copied;
        reset = setTimeout(clearCopy,2500);
      } catch {
        if (action!==pending) return;
        field.value = link.href;
        field.hidden = false;
        field.focus();
        field.select();
      }
    });
  }
  field.addEventListener('keydown', e=>{if (e.key==='Escape') clearCopy();});
  function position() {
    const box = strip.getBoundingClientRect();
    const edge = rtl ? 'right' : 'left';
    const dist = card => Math.abs(card.getBoundingClientRect()[edge] - box[edge]);
    if (!visible.length) {
      prev.disabled = next.disabled = true;
      get('output').value = '0 / 0';
      return;
    }
    current = visible.reduce((best, card, index) => dist(card) < dist(visible[best]) ? index : best, 0);
    const end = Math.abs(strip.scrollLeft) + strip.clientWidth >= strip.scrollWidth - 2;
    prev.disabled = Math.abs(strip.scrollLeft) < 2;
    next.disabled = end;
    const label = (end && !prev.disabled ? visible.length : current+1) + ' / ' + visible.length;
    if (get('output').value !== label) get('output').value = label;
  }
  function update() {
    clearCopy();
    const terms = filmTerms(search.value).split(/\s+/);
    visible = cards.filter(card => {
      const match = topic==='latest' ? card.hasAttribute('data-added') : !topic || card.dataset.filmTopic===topic;
      const show = match && terms.every(term=>captions.get(card).includes(term));
      card.hidden = !show;
      return show;
    });
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filmFilter===topic)));
    get('[data-film-empty]').hidden = visible.length>0;
    strip.hidden = !visible.length;
    sequence.hidden = visible.length<2 || typeof dialog.showModal!=='function';
    strip.scrollLeft = 0;
    position();
  }
  function step(direction) {
    const card = visible[current + direction];
    if (!card) return;
    const edge = rtl ? 'right' : 'left';
    strip.scrollBy({left: card.getBoundingClientRect()[edge]-strip.getBoundingClientRect()[edge],
      behavior: reduce.matches ? 'instant' : 'smooth'});
  }
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  filters.forEach(btn=>btn.addEventListener('click', () => {
    topic = btn.dataset.filmFilter;
    if (topic === 'latest' || location.hash==='#new-films') {
      history.replaceState(history.state,'',topic==='latest'?'#new-films':'#story-films');
    }
    update();
  }));
  search.addEventListener('input',update);
  get('[data-reset]').addEventListener('click', () => {
    if (location.hash==='#new-films') history.replaceState(history.state,'','#story-films');
    topic='';search.value='';update();search.focus();
  });
  let queued = false;
  strip.addEventListener('scroll',() => {
    if (!queued) requestAnimationFrame(()=>{queued=false;position();});
    queued=true;
  },{passive:true});
  window.addEventListener('resize',position);
  get('.iv-stepper').hidden = false;
  get('.iv-filters').hidden = false;
  update();

  function play(card, ordered=false) {
    const id = card.dataset.filmId;
    if (!/^[\w-]{11}$/.test(id)) return;
    const url = 'https://www.youtube.com/watch?v=' + id;
    if (card.querySelector('.iv-original').href !== url) return;
    // The native player handles advancement. Its title and source list stay
    // accurate even when a viewer skips ahead inside the YouTube controls.
    const ids = ordered ? visible.map(c=>c.dataset.filmId) : [id];
    const iframe = document.createElement('iframe');
    const list = queue.querySelector('ol');
    list.replaceChildren();
    if (ordered) {
      if (ids[0]!==id || ids.length<2 || visible.some((c,i)=>
        !/^[\w-]{11}$/.test(ids[i]) || c.querySelector('.iv-original').href !== 'https://www.youtube.com/watch?v='+ids[i])) return;
      for (const c of visible) {
        const item = document.createElement('li');
        const link = c.querySelector('.iv-original').cloneNode(false);
        link.className = '';
        link.removeAttribute('aria-label');
        link.textContent = c.querySelector('h3').textContent;
        item.append(link);
        list.append(item);
      }
    }
    queue.hidden = !ordered;
    queue.open = false;
    get('[data-original]').hidden = ordered;
    playing = card;
    iframe.title = ordered ? sequence.lastElementChild.textContent+' ('+visible.length+')' : card.querySelector('h3').textContent;
    iframe.src = filmEmbedUrl(ids);
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    get('#screen-title').textContent = iframe.title;
    get('[data-original]').href = url;
    get('[data-advance]').hidden = ordered || visible.length < 2;
    screen.replaceChildren(iframe);
    if (!dialog.open) dialog.showModal();
  }
  if (typeof dialog.showModal === 'function') {
    sequence.addEventListener('click',()=>{if (visible.length>1) play(visible[0],true);});
    cards.forEach(card => {
      const button = card.querySelector('[data-film-play]');
      button.hidden = false;
      button.addEventListener('click',()=>play(card));
    });
    get('[data-close]').addEventListener('click',()=>dialog.close());
    get('[data-advance]').addEventListener('click',()=>play(visible[(visible.indexOf(playing)+1)%visible.length]));
    dialog.addEventListener('close',()=>{screen.replaceChildren();queue.querySelector('ol').replaceChildren();playing=null;});
    dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
  }
  const reveal = () => {
    if (location.hash==='#new-films' && get('#new-films')) {
      topic='latest';
      search.value='';
      update();
      root.scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    if (location.hash==='#story-films' && topic==='latest') {
      topic='';
      update();
      return;
    }
    const target = cards.find(card=>location.hash === '#'+card.id);
    if (!target) return;
    if (target.hidden) {topic='';search.value='';update();}
    target.scrollIntoView({block:'center',inline:'start',behavior:'instant'});
    target.querySelector('[data-film-play]:not([hidden]),.iv-original').focus({preventScroll:true});
  };
  addEventListener('hashchange',reveal);
  reveal();
})();
