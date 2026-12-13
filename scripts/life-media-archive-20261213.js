(() => {
  const openTarget = (hash) => {
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    let parent = target.parentElement;
    while (parent) {
      if (parent.tagName === 'DETAILS') parent.open = true;
      parent = parent.parentElement;
    }
    return target;
  };
  // Legacy chapter anchors remain usable after the editorial archive was collapsed.
  openTarget(location.hash);
  window.addEventListener('hashchange', () => {
    const target = openTarget(location.hash);
    if (target) target.scrollIntoView({block: 'start'});
  });
  document.addEventListener('click', (event) => {
    const anchor = event.target.closest?.('a[href^="#"]');
    if (anchor) openTarget(anchor.hash);
  });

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
