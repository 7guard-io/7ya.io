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
