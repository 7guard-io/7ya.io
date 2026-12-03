/* 7YA · LIFE ALBUM CHAPTER NAVIGATION · 2026-12-03 */
(() => {
  const nav = document.querySelector('[data-life-album-index]');
  if (!nav) return;

  const links = [...nav.querySelectorAll('.life-album-chapters a[href^="#"]')];
  const items = links
    .map((link) => ({
      link,
      target: document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)))
    }))
    .filter((item) => item.target);

  if (!items.length) return;

  const current = nav.querySelector('[data-life-album-current]');
  const progress = nav.querySelector('[data-life-album-progress]');
  const progressTrack = nav.querySelector('[role="progressbar"]');
  const total = items.length;
  let activeIndex = -1;

  const activate = (index) => {
    const bounded = Math.max(0, Math.min(total - 1, index));
    if (bounded === activeIndex) return;
    activeIndex = bounded;

    items.forEach((item, itemIndex) => {
      if (itemIndex === bounded) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });

    const number = String(bounded + 1).padStart(2, '0');
    const label = items[bounded].link.querySelector('.life-album-chapter-name')?.textContent?.trim() || '';
    if (current) current.textContent = number + ' / ' + String(total).padStart(2, '0') + ' · ' + label;
    if (progress) progress.style.width = (((bounded + 1) / total) * 100) + '%';
    if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(bounded + 1));
  };

  items.forEach((item, index) => {
    item.link.addEventListener('click', () => activate(index));
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      if (!visible.length) return;
      visible.sort((a, b) =>
        Math.abs(a.boundingClientRect.top - window.innerHeight * 0.3) -
        Math.abs(b.boundingClientRect.top - window.innerHeight * 0.3)
      );
      const index = items.findIndex((item) => item.target === visible[0].target);
      if (index >= 0) activate(index);
    }, { rootMargin: '-18% 0px -62% 0px', threshold: 0 });
    items.forEach((item) => observer.observe(item.target));
  } else {
    let ticking = false;
    const updateFromScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const marker = window.innerHeight * 0.3;
        let nearest = 0;
        let distance = Infinity;
        items.forEach((item, index) => {
          const next = Math.abs(item.target.getBoundingClientRect().top - marker);
          if (next < distance) {
            nearest = index;
            distance = next;
          }
        });
        activate(nearest);
        ticking = false;
      });
    };
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    updateFromScroll();
  }

  activate(0);
})();
