(() => {
  const root = document.querySelector('[data-life-media-archive]');
  if (!root) return;

  const buttons = [...root.querySelectorAll('[data-life-archive-filter]')];
  const cards = [...root.querySelectorAll('[data-life-archive-card]')];
  const countNodes = [...root.querySelectorAll('[data-life-archive-count]')];

  const update = (key) => {
    let visible = 0;
    cards.forEach((card) => {
      const show = key === 'all' || card.dataset.archiveChapter === key;
      card.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', button.dataset.lifeArchiveFilter === key ? 'true' : 'false');
    });
    countNodes.forEach((node) => {
      node.textContent = String(visible);
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => update(button.dataset.lifeArchiveFilter || 'all'));
  });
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
  const observer = new IntersectionObserver(() => {
    const line = Math.min(window.innerHeight * .3, 240);
    const current = entries.filter(({target}) => {
      const rect = target.getBoundingClientRect();
      return rect.top <= line && rect.bottom > line;
    }).pop();
    if (current) activate(current.target);
  }, {rootMargin:'-20% 0px -65% 0px',threshold:0});
  entries.forEach(({target}) => observer.observe(target));
})();
