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

/* External players are opt-in. No third-party iframe is loaded before a click. */
document.querySelectorAll('[data-life-publication-player]').forEach(button=>{
  button.addEventListener('click',()=>{
    let url; try{url=new URL(button.dataset.lifePublicationPlayer)}catch{return}
    const allowed=url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&(
      (url.hostname==='www.facebook.com'&&url.pathname==='/plugins/video.php')||
      (url.hostname==='www.instagram.com'&&/^\/(?:p|reel)\/[A-Za-z0-9_-]+\/embed\/$/.test(url.pathname))||
      (url.hostname==='www.tiktok.com'&&/^\/player\/v1\/\d+$/.test(url.pathname)&&!url.search&&!url.hash)||
      (url.hostname==='www.youtube-nocookie.com'&&/^\/embed\/[A-Za-z0-9_-]{11}$/.test(url.pathname)&&!url.search&&!url.hash)
    );
    if(!allowed)return;
    const card=button.closest('[data-life-publication]');
    if(!card || card.querySelector('iframe'))return;
    const frame=document.createElement('iframe');
    frame.src=url.href;frame.title=card.querySelector('h5')?.textContent||'Original publication';
    if(url.hostname==='www.tiktok.com')frame.className='life-publication-vertical-player';
    frame.loading='lazy';frame.referrerPolicy='no-referrer';
    frame.setAttribute('allowfullscreen','');frame.setAttribute('allow','fullscreen; encrypted-media; picture-in-picture');
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation allow-popups');
    button.insertAdjacentElement('afterend',frame);
    button.disabled=true;
  });
});
