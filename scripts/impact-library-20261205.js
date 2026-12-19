(() => {
  function embedURL(value){
    try{
      const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
      const h=u.hostname,p=u.pathname;
      if(h==='www.youtube-nocookie.com'&&/^\/embed\/[\w-]{11}$/.test(p))return u;
      if(h==='www.tiktok.com'&&/^\/player\/v1\/\d{18,20}$/.test(p))return u;
      if(h==='www.instagram.com'&&/^\/(p|reel|tv)\/[\w-]+\/embed\/$/.test(p))return u;
      if(h==='open.spotify.com'&&/^\/embed\/(episode|track|show|album)\/[A-Za-z0-9]+$/.test(p))return u;
      if(h==='www.facebook.com'&&/^\/plugins\/(video|post)\.php$/.test(p)){
        const src=new URL(u.searchParams.get('href'));if(src.protocol==='https:'&&src.hostname==='www.facebook.com'&&!src.username&&!src.password&&!src.port&&/^\/(?:reel\/|[\w.-]+\/(?:posts|videos|photos)\/)/.test(src.pathname))return u;
      }
    }catch{}return null;
  }
  function posterURL(value){
    if(typeof value!=='string')return null;
    if(/^\/assets\/meta-original-20261211\/meta-vis-\d+\.webp$/.test(value))return value;
    if(/^\/assets\/recordings\/[\w-]{11}\.(?:jpg|webp)$/.test(value))return value;
    if(/^https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/hqdefault\.jpg$/.test(value))return value;
    if(/^\/assets\/legacy-original-20261211\/[\w-]+\.webp$/.test(value))return value;
    if(value==='https://assets.podomatic.net/ts/4a/3e/51/learningc2023/240x240_16748531.jpg')return value;
    return null;
  }
  function enablePlayers(scope){scope.querySelectorAll('[data-yi-embed]').forEach(b=>{if(embedURL(b.dataset.yiEmbed))b.hidden=false;});}
  // Never hide a server-rendered stale notice; a visitor clock may be wrong.
  function showStaleMetricool(){
    document.querySelectorAll('[data-metricool-stale-after]').forEach(el=>{
      const after=Number(el.dataset.metricoolStaleAfter);
      if(Number.isFinite(after)&&Date.now()>after)el.hidden=false;
    });
  }
  showStaleMetricool();
  document.addEventListener('visibilitychange',showStaleMetricool);
  enablePlayers(document);
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('[data-yi-embed]');if(!b)return;
    const u=embedURL(b.dataset.yiEmbed),slot=b.parentElement.querySelector('.yi-player');if(!u||!slot)return;
    if(!slot.hidden){slot.replaceChildren();slot.hidden=true;b.setAttribute('aria-expanded','false');b.textContent=b.dataset.yiOpen;return;}
    document.querySelectorAll('.yi-player:not([hidden])').forEach(other=>{
      const prev=other.parentElement.querySelector('[data-yi-embed]');other.replaceChildren();other.hidden=true;
      if(prev){prev.setAttribute('aria-expanded','false');prev.textContent=prev.dataset.yiOpen;}
    });
    const frame=document.createElement('iframe');frame.src=u.href;frame.title=b.closest('article')?.querySelector('h4,h5')?.textContent||u.hostname;frame.referrerPolicy='strict-origin-when-cross-origin';frame.allow='encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;slot.replaceChildren(frame);slot.hidden=false;b.dataset.yiOpen=b.textContent;b.textContent=b.dataset.yiClose;b.setAttribute('aria-expanded','true');
  });
  const root=document.querySelector('[data-impact-index]');
  if(!root)return;
  const $=s=>root.querySelector(s),c=JSON.parse(root.dataset.impactCopy);
  const browse=$('[data-impact-details]'),output=$('[data-impact-results]'),status=$('[data-impact-status]'),more=$('[data-impact-more]');
  const search=$('[data-impact-query]'),platform=$('[data-impact-platform]'),owner=$('[data-impact-owner]'),sort=$('[data-impact-sort]'),year=$('[data-impact-year]');
  const local=document.documentElement.lang||'en',fmt=new Intl.NumberFormat(local);
  const pageSize=Number.isSafeInteger(c.pageSize)&&c.pageSize>=12&&c.pageSize<=24?c.pageSize:12;
  let records=null,pending=false,limit=pageSize;
  const norm=s=>String(s).normalize('NFKC').toLocaleLowerCase();
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const panelCopy=({he:['חשיפה ומעורבות','חשיפה והפעלה','מעורבות הקהל','המספרים הם מדדים נפרדים, לא אחוזים ולא מספר אנשים ייחודיים.'],en:['Exposure & engagement','Exposure & playback','Audience engagement','Separate counters, not percentages or unique people.'],ru:['Охват и взаимодействия','Показы и воспроизведения','Взаимодействия аудитории','Отдельные показатели, не проценты и не уникальные зрители.'],ar:['الظهور والتفاعل','الظهور والتشغيل','تفاعل الجمهور','عدادات منفصلة، وليست نسباً أو أعداد أشخاص فريدين.']})[local]||['Exposure & engagement','Exposure & playback','Audience engagement','Separate counters, not percentages or unique people.'];
  function metricsPanel(r){
    const known=c.keys.filter(k=>Number.isSafeInteger(r.metrics?.[k])&&r.metrics[k]>=0);
    if(!known.length||!r.asOf||!r.source)return [make('p',c.fallback)];
    const label=k=>c.labels[c.keys.indexOf(k)];
    const details=make('details','');details.className='yi-metric-panel';details.dataset.yiMetricPanel='';
    const summary=make('summary','');summary.append(make('span',panelCopy[0]),make('small',known.slice(0,2).map(k=>fmt.format(r.metrics[k])+' '+label(k)).join(' · ')));
    const body=make('div','');body.className='yi-metric-body';
    for(const [i,group] of [['views','plays','impressions'],['likes','reactions','comments','shares','saves']].entries()){
      const selected=group.filter(k=>known.includes(k));if(!selected.length)continue;
      const grid=make('div','');grid.className='yi-metric-grid';
      for(const k of selected){const cell=make('div','');cell.className='yi-metric-cell';cell.dataset.yiMetric=k;const value=make('strong','');value.append(make('bdi',fmt.format(r.metrics[k])));cell.append(make('span',label(k)),value);grid.append(cell);}
      body.append(make('h5',panelCopy[i+1]),grid);
    }
    const note=make('p',panelCopy[3]);note.className='yi-meta';body.append(note);details.append(summary,body);
    const provenance=make('p',r.asOf+' · '+r.source);provenance.className='yi-meta';return [details,provenance];
  }
  function render(){
    if(!records)return;
    const q=norm(search.value).trim();
    const rows=records.filter(r=>(!platform.value||r.platform===platform.value)&&(!year?.value||(year.value==='unknown'?!r.date:r.date?.startsWith(year.value)))&&(!owner.value||r.owner===(owner.value==='original'))&&(!q||norm([r.title,r.platform,r.date,r.publisher,r.summary].filter(Boolean).join(' ')).includes(q)));
    const key=sort?.value||'date';
    if(key==='visual')rows.sort((a,b)=>Number(Boolean(posterURL(b.media?.poster)))-Number(Boolean(posterURL(a.media?.poster))));
    else if(key!=='date')rows.sort((a,b)=>(b.metrics?.[key]??-1)-(a.metrics?.[key]??-1));
    const previous=output.childElementCount,restore=document.activeElement===more;
    output.replaceChildren(...rows.slice(0,limit).map(r=>{
      const item=make('article',''),meta=make('p',[r.publisher||r.platform,r.owner?c.owner:c.external,r.date,Number.isSafeInteger(r.durationSeconds)&&r.durationSeconds>0?Math.floor(r.durationSeconds/60)+':'+String(r.durationSeconds%60).padStart(2,'0'):null].filter(Boolean).join(' · ')),title=make('h4',r.title),a=make('a',c.source+' ↗');
      meta.className='yi-meta';title.dir='auto';a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';
      if(!r.sourceOnly&&r.media&&(embedURL(r.media.embed)||posterURL(r.media.poster))){
        const visual=make('div',''),slot=make('div',''),button=make('button','▶ '+c.play);visual.className='yi-visual';slot.className='yi-player';slot.hidden=true;button.type='button';button.dataset.yiEmbed=r.media.embed;button.dataset.yiClose=c.close;button.setAttribute('aria-expanded','false');
        const poster=posterURL(r.media.poster);if(poster){const img=document.createElement('img');img.src=poster;img.alt='';img.width=480;img.height=360;img.loading='lazy';img.decoding='async';visual.append(img);}
        if(embedURL(r.media.embed))visual.append(button,slot);item.append(visual);
      }
      item.append(meta,title);if(r.summary){const summary=make('p',r.summary);summary.dir='auto';item.append(summary);}
      item.append(...metricsPanel(r));
      if(r.recovery){const labels={he:['נגן מקור נבדק · 08.12.2026 · הפעלה לא אומתה','קישור ארכיוני · הפעלה לא אומתה'],en:['Source embed reviewed · 2026-12-08 · playback unverified','Indexed source · playback unverified'],ru:['Адрес плеера проверен · 08.12.2026 · воспроизведение не подтверждено','Архивная ссылка · воспроизведение не проверено'],ar:['رابط المشغّل مراجع · 08.12.2026 · التشغيل غير مؤكد','رابط مؤرشف · التشغيل غير مؤكد']};const note=make('p',(labels[local]||labels.en)[r.recovery==='reviewed-media'?0:1]);note.className='yi-meta';item.append(note);}
      item.append(a);return item;
    }));
    status.textContent=rows.length?fmt.format(rows.length)+' '+c.posts:c.empty;
    more.hidden=rows.length<=limit;
    if(restore)output.children[previous]?.querySelector('a')?.focus();
  }
  async function load(){
    if(!browse.open||pending||records)return;
    pending=true;
    try{const res=await fetch(root.dataset.impactIndex);if(!res.ok)throw new Error();const data=await res.json();if(!Array.isArray(data.records))throw new Error();
      records=data.records.filter(r=>/^https:\/\/(?:www\.)?(?:facebook|instagram|youtube|tiktok|linkedin)\.com\//.test(r.url)||r.url==='https://theoptimist.news/the-door-is-digital-the-change-is-human/'||r.url==='https://www.podomatic.com/podcasts/learningc2023/episodes/2024-01-22T23_00_00-08_00').sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      render();
    }catch{status.textContent=c.failure;}finally{pending=false;}
  }
  browse.addEventListener('toggle',load);
  if(browse.open)load();
  for(const el of [search,platform,owner,sort,year].filter(Boolean))el.addEventListener(el===search?'input':'change',()=>{limit=pageSize;render()});
  more.addEventListener('click',()=>{limit+=pageSize;render()});
})();
