document.querySelector('.recording-edition')?.addEventListener('click', event => {
  const cover = event.target.closest('a[data-recording]');
  if (!cover || !/^[\w-]{11}$/.test(cover.dataset.recording) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const player = document.createElement('iframe');
  player.className = 'recording-cover';
  player.title = cover.getAttribute('aria-label');
  const source = 'https://www.youtube-nocookie.com/embed/' + cover.dataset.recording + '?autoplay=1';
  player.src = globalThis.sevenyaUX?.preparePlayer(source)||source;
  player.allow = 'autoplay; encrypted-media; picture-in-picture';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'recording-close';
  close.textContent = {
    he: 'סגירת נגן', en: 'Close player', ru: 'Закрыть плеер', ar: 'إغلاق المشغّل'
  }[document.documentElement.lang] || 'Close player';
  close.addEventListener('click', () => {
    player.replaceWith(cover);
    close.remove();
    cover.focus();
  });
  cover.replaceWith(player);
  globalThis.sevenyaUX?.playerOpened(player,player.src);
  player.parentElement.append(close);
  close.focus();
});
