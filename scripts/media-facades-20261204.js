(() => {
  'use strict';
  const activeReels=new WeakMap();
  const reviewedFacebookVideos=new Set(["https://www.facebook.com/lan2lan.sta2sim/videos/1236100457341531/","https://www.facebook.com/igor7vepretski/videos/1069464309366360/","https://www.facebook.com/Dennischarkov/videos/%D7%A4%D7%99%D7%A6%D7%95%D7%A5-%D7%A9%D7%9C-%D7%9E%D7%AA%D7%99%D7%97%D7%94-semion-grafman-%D7%A1%D7%9E%D7%99%D7%95%D7%9F-%D7%92%D7%A8%D7%A4%D7%9E%D7%9Fido-vepretski%D7%AA%D7%95%D7%93%D7%94-%D7%A2%D7%A0%D7%A7%D7%99%D7%AA-%D7%9C-%D7%A2%D7%A0%D7%A7-%D7%94%D7%A8%D7%9B%D7%91%D7%99%D7%9D-%D7%A9%D7%96/731638290351809/","https://www.facebook.com/kostya.kolganov/videos/nawan-bizzi/751802867623766/","https://www.facebook.com/vepretski7/videos/1247048263980665/","https://www.facebook.com/igor.vepretski/videos/221123750227575/","https://www.facebook.com/igor.vepretski/videos/876372697314475/","https://www.facebook.com/vepretski7/videos/2104798440468728/","https://www.facebook.com/vepretski7/videos/28150098377949271/","https://www.facebook.com/igor7vepretski/videos/1367964045385344/","https://www.facebook.com/igor7vepretski/videos/778868551953354/","https://www.facebook.com/igor7vepretski/videos/1442778250946558/","https://m.facebook.com/igor.vepretski/videos/362448100223836/","https://www.facebook.com/igor.vepretski/videos/%D7%A8%D7%90%D7%99%D7%95%D7%9F-%D7%91%D7%9C%D7%A2%D7%93%D7%99-%D7%A1%D7%99%D7%A4%D7%95%D7%A8-%D7%94%D7%99%D7%A9%D7%A8%D7%93%D7%95%D7%AA-%D7%9E%D7%98%D7%91%D7%97-%D7%9E%D7%A1%D7%99%D7%91%D7%AA-%D7%A0%D7%95%D7%91%D7%94-7-%D7%91%D7%90%D7%95%D7%A7%D7%98%D7%95%D7%91%D7%A8-%EF%B8%8F-%D7%A2%D7%93%D7%95%D7%AA-%D7%9E%D7%A8%D7%92%D7%A9%D7%AA-%D7%9E%D7%9E%D7%99-%D7%A9%D7%A0%D7%99%D7%A6%D7%9C-%D7%9E%D7%94%D7%96%D7%95/1509026479692452/","https://www.facebook.com/vepretski7/videos/2540787639682821/","https://www.facebook.com/vepretski7/videos/2880007062346246/","https://www.facebook.com/vepretski7/videos/1570058141427278/","https://www.facebook.com/igor7vepretski/videos/898348509438388/","https://www.facebook.com/igor7vepretski/videos/1326253289662560/","https://www.facebook.com/vepretski7/videos/1921955431805562/","https://www.facebook.com/igor7vepretski/videos/1204285618085889/","https://www.facebook.com/vepretski7/videos/1603267174687309/"]);
  document.querySelectorAll('[data-seven-embed]').forEach(card => {
    const button=card.querySelector('[data-seven-play]'), slot=card.querySelector('.seven-media-slot');
    if(!button||!slot)return;
    let u;try{u=new URL(card.dataset.sevenEmbed)}catch{return}
    if(u.protocol!=='https:'||u.username||u.password||u.port)return;
    const oldPlayer=['www.youtube-nocookie.com','open.spotify.com'].includes(u.hostname)&&u.pathname.startsWith('/embed/');
    const instagram=u.hostname==='www.instagram.com'&&/^\/(?:reel|p)\/[A-Za-z0-9_-]{11}\/embed\/$/.test(u.pathname)&&!u.search&&!u.hash;
    const facebook=u.hostname==='www.facebook.com'&&u.pathname==='/plugins/video.php'&&u.searchParams.get('show_text')==='false'&&[...u.searchParams.keys()].length===2&&(/^https:\/\/www\.facebook\.com\/(vepretski|vepretski7)\/videos\/[0-9]+\/$/.test(u.searchParams.get('href')||'')||reviewedFacebookVideos.has(u.searchParams.get('href')))&&!u.hash;
    const tiktok=u.hostname==='www.tiktok.com'&&/^\/player\/v1\/[0-9]{19}$/.test(u.pathname)&&!u.search&&!u.hash;
    if(!oldPlayer&&!instagram&&!facebook&&!tiktok)return;
    if(typeof card.dataset.contextFilmCard==='string'&&(u.hostname!=='www.youtube-nocookie.com'||!/^\/embed\/[A-Za-z0-9_-]{11}$/.test(u.pathname)||u.search||u.hash))return;
    // Embedding explicitly disabled by the owner (production browser audit, 2026-12-08).
    // Keep the existing original-source link; never open a known-dead player.
    if(u.hostname==='www.youtube-nocookie.com' && u.pathname==='/embed/hDcKJ46PBJ4'){
      button.hidden=true;
      return;
    }
    button.hidden=false;
    const playLabel=button.textContent;
    const reel=card.closest('[data-human-reel],[data-seven-context-films]');
    const close=()=>{
      slot.replaceChildren();slot.hidden=true;button.setAttribute('aria-expanded','false');button.textContent=playLabel;if(typeof card.dataset.contextFilmCard==='string')button.setAttribute('aria-label',playLabel+' — '+card.dataset.sevenPlayerTitle);
      if(reel&&activeReels.get(reel)===close)activeReels.delete(reel);
    };
    button.addEventListener('click',()=>{
      if(!slot.hidden){close();return}
      if(reel){activeReels.get(reel)?.();activeReels.set(reel,close);}
      const iframe=document.createElement('iframe');
      iframe.title=card.dataset.sevenPlayerTitle;
      iframe.src=globalThis.sevenyaUX?.preparePlayer(u.href)||u.href;
      iframe.referrerPolicy='strict-origin-when-cross-origin';
      iframe.allow='encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen=true;
      slot.replaceChildren(iframe);slot.hidden=false;globalThis.sevenyaUX?.playerOpened(iframe,iframe.src);
      button.setAttribute('aria-expanded','true');
      button.textContent=button.dataset.sevenClose || playLabel;
      if(typeof card.dataset.contextFilmCard==='string')button.setAttribute('aria-label',button.textContent+' — '+card.dataset.sevenPlayerTitle);
    });
  });
})();
