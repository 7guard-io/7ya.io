(() => {
  'use strict';
  document.querySelectorAll('[data-seven-media-filters]').forEach(filters => {
    const gallery=filters.closest('.seven-chapter-gallery');
    if(!gallery)return;
    const cards=[...gallery.querySelectorAll('[data-seven-platform]')];
    const controls=[...filters.querySelectorAll('[data-seven-filter]')];
    const status=filters.querySelector('[data-seven-filter-status]');
    const section=gallery.querySelector('#seven-on-demand-publications');
    const visualJump=gallery.querySelector('a[href="#seven-visual-publications"]');
    const demandJump=gallery.querySelector('a[href="#seven-on-demand-publications"]');
    const normalize=value=>String(value||'').normalize('NFKC').toLocaleLowerCase().trim();
    const updateJump=(link,count)=>{if(!link)return;link.hidden=count===0;link.textContent=link.textContent.replace(/^\d+\s*·/,count+' ·');};
    function apply(){
      const values=Object.fromEntries(controls.map(c=>[c.dataset.sevenFilter,c.value]));
      const words=normalize(values.query).split(/\s+/u).filter(Boolean);
      let visible=0,visual=0,demand=0;
      for(const card of cards){
        const {sevenPlatform,sevenYear,sevenFormat}=card.dataset;
        const matches=(!values.platform||sevenPlatform===values.platform)&&(!values.year||sevenYear===values.year)&&(!values.format||(values.format==='player'?card.hasAttribute('data-seven-embed'):sevenFormat===values.format))&&words.every(w=>normalize(card.textContent).includes(w));
        if(!matches&&card.querySelector('[data-seven-play][aria-expanded="true"]'))card.querySelector('[data-seven-play]').click();
        card.hidden=!matches;
        if(matches){visible++;if(sevenFormat==='preview')visual++;else demand++;}
      }
      if(section)section.hidden=demand===0;
      updateJump(visualJump,visual);
      updateJump(demandJump,demand);
      if(status)status.textContent=status.dataset.label+': '+visible+' / '+cards.length;
    }
    controls.forEach(c=>c.addEventListener(c.type==='search'?'input':'change',apply));
    filters.querySelector('[data-seven-filter-reset]')?.addEventListener('click',()=>{controls.forEach(c=>{c.value=''});apply();controls[0]?.focus();});
    filters.hidden=false;
    apply();
  });
  const activeReels=new WeakMap();
  document.querySelectorAll('[data-seven-embed]').forEach(card => {
    const button=card.querySelector('[data-seven-play]'), slot=card.querySelector('.seven-media-slot');
    if(!button||!slot)return;
    let u;try{u=new URL(card.dataset.sevenEmbed)}catch{return}
    if(u.protocol!=='https:'||u.username||u.password||u.port)return;
    const oldPlayer=['www.youtube-nocookie.com','open.spotify.com'].includes(u.hostname)&&u.pathname.startsWith('/embed/');
    const instagram=u.hostname==='www.instagram.com'&&/^\/(?:reel|p)\/[A-Za-z0-9_-]{11}\/embed\/$/.test(u.pathname)&&!u.search&&!u.hash;
    const facebook=u.hostname==='www.facebook.com'&&u.pathname==='/plugins/video.php'&&u.searchParams.get('show_text')==='false'&&[...u.searchParams.keys()].length===2&&/^https:\/\/www\.facebook\.com\/(vepretski|vepretski7)\/videos\/[0-9]+\/$/.test(u.searchParams.get('href')||'')&&!u.hash;
    const tiktok=u.hostname==='www.tiktok.com'&&/^\/player\/v1\/[0-9]{19}$/.test(u.pathname)&&!u.search&&!u.hash;
    if(!oldPlayer&&!instagram&&!facebook&&!tiktok)return;
    // Embedding explicitly disabled by the owner (production browser audit, 2026-12-08).
    // Keep the existing original-source link; never open a known-dead player.
    if(u.hostname==='www.youtube-nocookie.com' && u.pathname==='/embed/hDcKJ46PBJ4'){
      button.hidden=true;
      return;
    }
    button.hidden=false;
    const playLabel=button.textContent;
    const reel=card.closest('[data-human-reel]');
    const close=()=>{
      slot.replaceChildren();slot.hidden=true;button.setAttribute('aria-expanded','false');button.textContent=playLabel;
      if(reel&&activeReels.get(reel)===close)activeReels.delete(reel);
    };
    button.addEventListener('click',()=>{
      if(!slot.hidden){close();return}
      if(reel){activeReels.get(reel)?.();activeReels.set(reel,close);}
      const iframe=document.createElement('iframe');
      iframe.title=card.dataset.sevenPlayerTitle;
      iframe.src=u.href;
      iframe.referrerPolicy='strict-origin-when-cross-origin';
      iframe.allow='encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen=true;
      slot.replaceChildren(iframe);slot.hidden=false;
      button.setAttribute('aria-expanded','true');
      button.textContent=button.dataset.sevenClose || playLabel;
    });
  });
})();
