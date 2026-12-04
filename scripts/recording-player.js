document.querySelector('.recording-edition')?.addEventListener('click', event => {
  const cover = event.target.closest('a[data-recording]');
  if (!cover || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const player = document.createElement('iframe');
  player.className = 'recording-cover';
  player.title = cover.getAttribute('aria-label');
  player.src = 'https://www.youtube-nocookie.com/embed/' + cover.dataset.recording + '?autoplay=1';
  player.allow = 'autoplay; encrypted-media; picture-in-picture';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  cover.replaceWith(player);
  player.focus();
});
