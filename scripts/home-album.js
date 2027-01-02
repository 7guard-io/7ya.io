(() => {
  const strip = document.getElementById('album-strip');
  const steps = document.querySelectorAll('[aria-controls="album-strip"]');
  const rtl = document.documentElement.dir === 'rtl';
  function updateSteps() {
    const offset = Math.abs(strip.scrollLeft);
    const limit = strip.scrollWidth - strip.clientWidth;
    for (const button of steps) {
      button.hidden = limit <= 1;
      button.disabled = button.dataset.step === 'previous' ? offset < 1 : offset >= limit - 1;
    }
  }
  for (const button of steps) {
    button.addEventListener('click', () => {
      const [first, second] = strip.children;
      const width = Math.abs(first.offsetLeft - second.offsetLeft);
      const forward = button.dataset.step === 'next';
      strip.scrollBy({left: (forward !== rtl ? 1 : -1) * width});
    });
  }
  strip.addEventListener('scroll', updateSteps, {passive: true});
  new ResizeObserver(updateSteps).observe(strip);
  updateSteps();

  // Use the same localized destinations as the navigation. The link to the
  // public catalog still works when a browser lacks dialog support.
  const finder = document.getElementById('album-finder');
  if (!finder?.showModal) return;
  // Enhance the original image links in place. Native dialogs keep the
  // visitor's position in the strip and return focus to the selected photo.
  const viewer = document.createElement('dialog');
  viewer.id = 'album-viewer';
  const close = finder.querySelector('[data-close]').cloneNode(true);
  const photo = document.createElement('img');
  const caption = document.createElement('p');
  caption.id = 'album-caption';
  viewer.setAttribute('aria-labelledby', caption.id);
  const date = document.createElement('time');
  const source = document.createElement('a');
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  viewer.append(close, photo, caption, date, source);
  document.body.append(viewer);
  close.addEventListener('click', () => viewer.close());
  const originals = [...strip.querySelectorAll('[data-photo]')];
  const nav = document.createElement('div');
  nav.className = 'photo-navigation';
  const counter = document.createElement('bdi');
  counter.dir = 'ltr';
  let current = 0;
  function selectPhoto(index) {
    current = (index + originals.length) % originals.length;
    const link = originals[current];
    photo.src = source.href = link.href;
    photo.alt = '';
    date.dateTime = link.dataset.date;
    date.textContent = link.dataset.published + ' · ' + link.dataset.date;
    source.textContent = link.dataset.source;
    caption.textContent = link.querySelector('img').alt;
    counter.textContent = (current + 1) + ' / ' + originals.length;
  }
  function photoStep(key, delta) {
    const step = strip.parentElement.querySelector('[data-step="' + key + '"]') ||
      document.querySelector('[aria-controls="album-strip"][data-step="' + key + '"]');
    const button = step.cloneNode(true);
    button.removeAttribute('data-step');
    button.setAttribute('aria-controls', 'album-caption');
    button.disabled = button.hidden = false;
    button.addEventListener('click', () => selectPhoto(current + delta));
    return button;
  }
  caption.setAttribute('aria-live', 'polite');
  nav.append(photoStep('previous', -1), counter, photoStep('next', 1));
  viewer.insertBefore(nav, caption);
  viewer.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    selectPhoto(current + ((event.key === 'ArrowRight') !== rtl ? 1 : -1));
  });
  let touch;
  photo.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  photo.addEventListener('touchcancel', () => { touch = null; });
  photo.addEventListener('touchend', event => {
    if (!touch || event.touches.length || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      selectPhoto(current + ((dx < 0) !== rtl ? 1 : -1));
    }
  }, {passive:true});
  originals.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectPhoto(index);
      viewer.showModal();
    });
  });

  const input = finder.querySelector('input');
  const pageList = finder.querySelector('[data-pages]');
  const postList = finder.querySelector('[data-posts]');
  const status = finder.querySelector('[role=status]');
  const retry = finder.querySelector('[data-retry]');
  const more = finder.querySelector('[data-more]');
  const pages = new Map();
  for (const link of document.querySelectorAll('.visitor-action-nav.exhibit a, .mobile-site-links > a, .footer a, .album-profile')) {
    if (link.origin !== location.origin) continue;
    const title = link.textContent.trim() || link.getAttribute('aria-label');
    if (!title) continue;
    const existing = pages.get(link.href);
    if (existing) existing.path += ' ' + title;
    else pages.set(link.href, {title, url: link.href, path: link.pathname});

  }
  const spotlight = [...document.querySelectorAll('[data-social-post-edition] li > a')].map(link => ({
    url: link.href, title: link.querySelector('strong').textContent, source: link.querySelector('small').textContent
  }));
  const originalTitle = document.querySelector('.embed-copy h3[data-original-name]');
  const normalize = value => value.normalize('NFKC').toLowerCase()
    .replace(/[\u0591-\u05bd\u064b-\u065f]/g, '')
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632));
  const format = new Intl.NumberFormat(document.documentElement.lang);
  let catalog, matches = [], shown = 0, loading = false;

  function result(item, external) {
    const link = document.createElement('a');
    link.href = item.url;
    const title = document.createElement('bdi');
    title.textContent = item.title;
    link.append(title);
    if (external) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const source = document.createElement('small');
      source.dir = 'auto';
      source.textContent = [item.source || item.platform, item.date].filter(Boolean).join(' · ');
      link.append(source);
    }
    return link;
  }

  function appendBatch() {
    const batch = matches.slice(shown, shown + 10);
    postList.append(...batch.map(item => result(item, true)));
    shown += batch.length;
    more.hidden = shown >= matches.length;
  }

  function render() {
    const terms = normalize(input.value.trim()).split(/\s+/);
    const searching = Boolean(terms[0]);
    const includesTerms = value => terms.every(term => value.includes(term));
    const local = [...pages.values()].filter(item => includesTerms(normalize(item.title + ' ' + item.path)));
    pageList.replaceChildren(...local.map(item => result(item, false)));
    pageList.parentElement.hidden = !local.length;
    matches = searching && catalog ? catalog.filter(item => includesTerms(item.index)) : [];
    postList.replaceChildren();
    postList.parentElement.hidden = !matches.length;
    shown = 0;
    appendBatch();
    const total = local.length + matches.length;
    status.textContent = !searching ? '' : loading ? status.dataset.loading :
      total ? format.format(total) + ' · ' + [pageList, postList]
        .filter(list => !list.parentElement.hidden)
        .map(list => list.previousElementSibling.textContent).join(' + ') :
      catalog ? status.dataset.empty : '';
    retry.hidden = !searching || loading || Boolean(catalog);
    finder.querySelector('.finder-scroll').scrollTop = 0;
  }

  async function load() {
    if (loading || catalog) return;
    loading = true;
    render();
    try {
      const response = await fetch('/knowledge/culture-social-catalog-20261223.json');
      if (!response.ok) return;
      const {items} = await response.json();
      const publications = new Map(items.map(item => [item.url, item]));
      for (const post of spotlight) {
        const archived = publications.get(post.url);
        publications.set(post.url, {...archived, ...post, original: archived?.title});
      }
      catalog = [...publications.values()].filter(item => /^https:\/\//i.test(item.url)).map(item => ({
        ...item, index: normalize([item.title, item.original, item.source, item.platform, item.date,
          item.url.includes('/episode/42PO14etZLk1D1hvkTUP1h') ? originalTitle?.dataset.originalName : ''].join(' '))
      }));
    } catch {
      // Page links remain usable offline. The retry control requests a fresh copy.
    } finally {
      loading = false;
      render();
    }
  }

  input.addEventListener('input', render);
  retry.addEventListener('click', () => { input.focus(); load(); });
  more.addEventListener('click', () => {
    const last = postList.lastElementChild;
    appendBatch();
    last.nextElementSibling.focus();
  });
  finder.querySelector('[data-close]').addEventListener('click', () => finder.close());
  finder.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      finder.close();
    }
  });
  for (const dialog of [finder, viewer]) {
    dialog.addEventListener('click', event => {
      const box = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
    });
  }
  finder.addEventListener('close', () => { input.value = ''; });
  for (const link of document.querySelectorAll('.launch-header .album-search')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      render();
      finder.showModal();
      input.focus();
      load();
    });
  }
})();
