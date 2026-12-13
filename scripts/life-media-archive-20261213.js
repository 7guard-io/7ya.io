(() => {
  const root = document.querySelector('[data-life-media-archive]');
  if (!root) return;
  const buttons = [...root.querySelectorAll('[data-life-archive-filter]')];
  const cards = [...root.querySelectorAll('[data-life-archive-card]')];
  const countNodes = [...root.querySelectorAll('[data-life-archive-count]')];
  const search = root.querySelector('[data-life-archive-search]');
  const empty = root.querySelector('[data-life-archive-empty]');
  const normalize = value => String(value || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const indexed = cards.map(card => ({card, text: normalize(card.textContent + ' ' + (card.querySelector('img')?.alt || ''))}));
  let active = 'all';
  const update = () => {
    const tokens = normalize(search?.value).split(/\s+/).filter(Boolean);
    let visible = 0;
    indexed.forEach(({card, text}) => {
      const show = (active === 'all' || card.dataset.archiveChapter === active) && tokens.every(token => text.includes(token));
      card.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lifeArchiveFilter === active)));
    countNodes.forEach(node => { node.textContent = String(visible); });
    if (empty) empty.hidden = visible !== 0;
  };
  buttons.forEach(button => button.addEventListener('click', () => { active = button.dataset.lifeArchiveFilter || 'all'; update(); }));
  search?.addEventListener('input', update);
  update();
})();
