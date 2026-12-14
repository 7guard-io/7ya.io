(() => {
  const root = document.querySelector('#meta-edition');
  const finder = root?.querySelector('[data-me-finder]');
  if (!finder) return;
  const query = finder.querySelector('[data-me-query]');
  const platform = finder.querySelector('[data-me-platform-filter]');
  const results = finder.querySelector('[data-me-results]');
  const cards = [...root.querySelectorAll('[data-social-item]')];
  const topics = [...root.querySelectorAll('.me-topic')];
  const details = [...root.querySelectorAll('.me-topic details')];
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase().trim();
  const saved = new Map();
  let wasActive = false;
  function apply() {
    const words = normalize(query.value).split(/\s+/).filter(Boolean);
    const active = words.length > 0 || platform.value !== '';
    if (active && !wasActive) details.forEach(d => saved.set(d, d.open));
    let count = 0;
    for (const card of cards) {
      const searchable = normalize((card.querySelector('h4')?.textContent || '') + ' ' + (card.querySelector('bdi')?.textContent || ''));
      const visible = words.every(w => searchable.includes(w)) && (!platform.value || platform.value === card.dataset.mePlatform);
      if (!visible && !card.hidden) card.querySelector('button[aria-expanded="true"]')?.click();
      card.hidden = !visible;
      if (visible) count++;
    }
    for (const detail of details) {
      const visible = [...detail.querySelectorAll('[data-social-item]')].some(c => !c.hidden);
      detail.hidden = active && !visible;
      if (active) detail.open = visible;
      else if (wasActive) detail.open = saved.get(detail) ?? false;
    }
    for (const topic of topics) topic.hidden = ![...topic.querySelectorAll('[data-social-item]')].some(c => !c.hidden);
    results.textContent = count ? new Intl.NumberFormat(document.documentElement.lang || 'he').format(count) + ' ' + results.dataset.label : results.dataset.empty;
    wasActive = active;
    if (!active) saved.clear();
  }
  query.addEventListener('input', apply);
  platform.addEventListener('change', apply);
  finder.querySelector('[data-me-clear]').addEventListener('click', () => { query.value = ''; platform.value = ''; apply(); query.focus(); });
  finder.hidden = false;
  apply();
})();
