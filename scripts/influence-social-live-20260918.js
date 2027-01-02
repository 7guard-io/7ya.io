(()=>{
const grid=document.getElementById('liveSocialGrid'),count=document.getElementById('liveSocialCount'),empty=document.getElementById('liveSocialEmpty'),search=document.getElementById('liveSocialSearch'),buttons=[...document.querySelectorAll('[data-live-filter]')];
const platformList=document.querySelector('#public-channels .platform-list');
if(!grid)return;
const lang=(document.documentElement.lang||'he').toLowerCase().split('-')[0];
const copy={
 he:{media:'מדיה מקורית',owned:'שלי',external:'חיצוני',record:'רשומה',undated:'תאריך לא הושלם',source:'למקור ↗',fallback:'הקורפוס החברתי לא נטען כרגע — מוצגת תצוגת גיבוי מחוברת למקורות.',original:'רשומת מקור בשפת המקור.'},
 en:{media:'Original media',owned:'Owned',external:'External',record:'Record',undated:'Date unresolved',source:'Open source ↗',fallback:'The social corpus is unavailable right now — showing a source-linked fallback view.',original:'Original Hebrew source record — open the source for the full original text.'},
 ru:{media:'Оригинальное медиа',owned:'Моё',external:'Внешнее',record:'Запись',undated:'Дата не определена',source:'Открыть источник ↗',fallback:'Социальный корпус сейчас недоступен — показана резервная версия со ссылками на источники.',original:'Оригинальная запись на иврите — откройте источник для полного исходного текста.'},
 ar:{media:'وسائط أصلية',owned:'مملوك',external:'خارجي',record:'سجل',undated:'التاريخ غير محدد',source:'فتح المصدر ↗',fallback:'المجموعة الاجتماعية غير متاحة حالياً — يتم عرض نسخة احتياطية مرتبطة بالمصادر.',original:'سجل مصدر أصلي بالعبرية — افتح المصدر للنص الأصلي الكامل.'}
 }[lang]||null;
const c=copy||{media:'Original media',owned:'Owned',external:'External',record:'Record',undated:'Date unresolved',source:'Open source ↗',fallback:'The social corpus is unavailable right now.',original:'Original source record.'};
const hasHebrew=value=>/[\u0590-\u05ff]/u.test(String(value||''));
const locale=lang==='he'?'he-IL':lang==='ru'?'ru-RU':lang==='ar'?'ar':'en-US';
let items=[],filter='all',limit=12,loaded=false;
const pagingCopy={he:['עוד פרסומים','מוצגים','מתוך','פיד חברתי'],en:['Show more posts','Showing','of','Social feed'],ru:['Ещё публикации','Показано','из','Социальная лента'],ar:['عرض المزيد','عرض','من','المنشورات الاجتماعية']}[lang]||['Show more posts','Showing','of','Social feed'];
const pager=document.createElement('div');pager.className='live-social-pager';
pager.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px;padding:16px 0';
const progress=document.createElement('span');progress.setAttribute('role','status');progress.setAttribute('aria-live','polite');
const more=document.createElement('button');more.type='button';more.textContent=pagingCopy[0];more.setAttribute('aria-controls','liveSocialGrid');more.style.cssText='font:inherit;min-height:44px;padding:8px 18px;cursor:pointer;border:1px solid currentColor;border-radius:6px;color:inherit;background:transparent';
pager.append(progress,more);grid.after(pager);pager.hidden=true;pager.style.display='none';
const toolbar=buttons[0]?.parentElement;
for(const network of ['TikTok','Spotify']){if(toolbar&&!buttons.some(b=>b.dataset.liveFilter===network)){const b=document.createElement('button');b.type='button';b.dataset.liveFilter=network;b.textContent=network;toolbar.append(b);buttons.push(b);}}
const platforms=buttons.map(b=>b.dataset.liveFilter).filter(k=>!['all','owned','external','comments'].includes(k));
function renderPlatforms(platforms){
 if(!platformList||!Array.isArray(platforms)||!platforms.length)return;
 const fragment=document.createDocumentFragment();
 platforms.forEach(item=>{
  if(!item?.url)return;
  const a=document.createElement('a');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer me';
  const b=document.createElement('b');b.textContent=item.name||'Public profile';
  const span=document.createElement('span');span.textContent=item.handle||'';
  const i=document.createElement('i');i.textContent='↗';a.append(b,span,i);fragment.append(a);
 });
 platformList.replaceChildren(fragment);platformList.dataset.socialRegistry='canonical';
}
const metricLabels={views:'views',reach:'reach',likes:'likes',reactions:'reactions',comments:'comments',shares:'shares',saves:'saves',interactions:'interactions'};
const metricText=(m={})=>Object.entries(metricLabels).filter(([k])=>m[k]!=null).map(([k,l])=>[l,m[k]]);
function matchingSocialRecords(records,query,filter,platforms){
 const q=String(query||'').trim().toLowerCase();
 return records.filter(i=>{
  if(!i||i.archive_only===true||i.political===true)return false;
  const hay=[i.title,i.summary,i.platform,i.theme,i.kind,...(Array.isArray(i.audience_reactions)?i.audience_reactions:[])].join(' ').toLowerCase();
  if(q&&!hay.includes(q))return false;
  if(platforms.includes(filter))return i.platform===filter;
  if(filter==='owned')return i.owned===true;
  if(filter==='external')return i.owned===false;
  if(filter==='comments')return (Array.isArray(i.audience_reactions)&&i.audience_reactions.length>0)||(i.metrics?.comments||0)>0;
  return filter==='all';
 });
}
function card(i){
 const a=document.createElement('a');a.className='live-social-item'+(i.featured?' featured':'')+(i.archive_only?' archive':'');a.href=i.url||'#';a.target='_blank';a.rel='noreferrer';
 if(i.image){const media=document.createElement('img');media.className='live-social-media';media.src=i.image;media.alt=i.title||c.media;media.loading='lazy';media.decoding='async';media.referrerPolicy='no-referrer';a.append(media)}
 const meta=document.createElement('small');meta.textContent=[i.platform,i.owned===true?c.owned:i.owned===false?c.external:c.record,i.date||c.undated].join(' · ');a.append(meta);
 const h=document.createElement('h3');h.textContent=i.title||'Untitled record';if(lang!=='he'&&hasHebrew(i.title)){h.lang='he';h.dir='rtl'}a.append(h);
 const p=document.createElement('p');p.textContent=lang!=='he'&&hasHebrew(i.summary)?c.original:(i.summary||'');a.append(p);
 const metrics=metricText(i.metrics);if(metrics.length){const m=document.createElement('div');m.className='live-social-metrics';for(const [label,value] of metrics){const s=document.createElement('span');s.textContent=Number(value).toLocaleString(locale)+' '+label;m.append(s)}a.append(m)}
 if(i.audience_reactions?.length){const v=document.createElement('div');v.className='live-social-voices';for(const quote of i.audience_reactions.slice(0,3)){const q=document.createElement('q');q.textContent=quote;v.append(q)}a.append(v)}
 const foot=document.createElement('div');foot.className='live-social-foot';const source=document.createElement('span');source.textContent=i.metric_source||i.kind||'source-linked';const open=document.createElement('b');open.textContent=c.source;foot.append(source,open);a.append(foot);
 return a;
}
function render(append=false){
 if(!loaded)return;
 const visible=matchingSocialRecords(items,search?.value,filter,platforms);
 const start=append?grid.children.length:0;
 if(!append)grid.replaceChildren();
 const page=visible.slice(start,limit);
 const frag=document.createDocumentFragment();page.forEach(i=>frag.append(card(i)));const first=frag.firstElementChild;grid.append(frag);
 if(count)count.textContent=visible.length.toLocaleString(locale);
 if(empty)empty.hidden=visible.length>0;
 progress.textContent=pagingCopy[1]+' '+Math.min(limit,visible.length).toLocaleString(locale)+' '+pagingCopy[2]+' '+visible.length.toLocaleString(locale);
 pager.hidden=visible.length===0;pager.style.display=visible.length?'flex':'none';
 more.hidden=limit>=visible.length;
 if(append&&first)first.focus({preventScroll:false});
}
for(const b of buttons){b.setAttribute('aria-pressed',String(b.dataset.liveFilter===filter));b.addEventListener('click',()=>{if(!loaded)return;buttons.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});filter=b.dataset.liveFilter;limit=12;render()})}
search?.addEventListener('input',()=>{limit=12;render()});
more.addEventListener('click',()=>{limit+=12;render(true)});
fetch('/knowledge/social-corpus-20260918.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('feed');return r.json()}).then(d=>{renderPlatforms(d.platforms);items=Array.isArray(d.moments)?d.moments:[];loaded=true;render()}).catch(()=>{if(search)search.disabled=true;buttons.forEach(b=>b.disabled=true);const fallbackCount=grid.children.length;if(count)count.textContent=fallbackCount?Number(fallbackCount).toLocaleString(locale):'—';if(empty){empty.hidden=fallbackCount>0;empty.textContent=c.fallback}});

/* Keep the complete source archive reachable without making visitors scroll through every exhibit. */
function installInfluenceCollections(){
 const main=grid.closest('main');if(!main||main.dataset.influenceCollections)return;
 const labels={he:['בחרו אוסף','פתחו את האוסף','סגירת האוסף'],en:['Explore the collections','Open collection','Close collection'],ru:['Выберите коллекцию','Открыть коллекцию','Закрыть коллекцию'],ar:['استكشف المجموعات','افتح المجموعة','أغلق المجموعة']}[lang]||['Explore the collections','Open collection','Close collection'];
 const ids=['editorial-source-feature','original-facebook-gallery','impact-voices','original-standouts-gallery','original-influence-gallery','public-impact','publication-atlas','generative-canon','digital-corkboard','social-impact-timeline','music-archive','public-channels','archive'];
 const sections=[...main.children].filter(e=>ids.includes(e.id)||e.matches('section.seven-route-editorial,section.impact-snapshots,section.influence-layers,section.proof'));
 if(!sections.length)return;
 main.dataset.influenceCollections='true';
 const style=document.createElement('style');style.textContent='.iv-collection-panel{max-width:1120px;margin:12px auto;padding:0 12px;box-sizing:border-box}.iv-collection-button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:52px;padding:12px 16px;text-align:start;font:inherit;font-weight:700;cursor:pointer;color:inherit;background:transparent;border:1px solid currentColor;border-radius:8px}.iv-collection-button:focus-visible{outline:3px solid #e9a65c;outline-offset:3px}.iv-collection-button[aria-expanded=true]{border-color:#e9a65c}.iv-collection-closed{display:none!important}.iv-collection-index{max-width:1120px;margin:16px auto;padding:16px;box-sizing:border-box;border:1px solid #777;border-radius:12px}.iv-collection-index h2{margin:0 0 12px;font-size:1.4rem}.iv-collection-index div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:8px}.iv-collection-index a{display:flex;align-items:center;min-height:44px;padding:8px;border:1px solid #777;border-radius:6px;text-decoration:none;color:inherit}.iv-collection-index a:focus-visible{outline:3px solid #e9a65c;outline-offset:3px}@media print{.iv-collection-closed{display:revert!important}.iv-collection-panel,.iv-collection-index{display:none!important}}';document.head.append(style);
 const index=document.createElement('nav');index.className='iv-collection-index';index.setAttribute('aria-label',labels[0]);const heading=document.createElement('h2');heading.textContent=labels[0];const links=document.createElement('div');index.append(heading,links);
 const hero=main.querySelector(':scope > .influence-hero');if(hero)hero.after(index);else main.prepend(index);
 const controls=[];
 function open(control,expanded){control.button.setAttribute('aria-expanded',String(expanded));control.target.classList.toggle('iv-collection-closed',!expanded);control.indicator.textContent=expanded?'−':'+';}
 for(const [i,target] of sections.entries()){
  if(!target.id)target.id='influence-collection-'+i;
  const title=target.querySelector('h2,h3')?.textContent?.trim()||target.id;
  const panel=document.createElement('div');panel.className='iv-collection-panel';
  const button=document.createElement('button');button.type='button';button.className='iv-collection-button';button.setAttribute('aria-controls',target.id);button.setAttribute('aria-label',title);
  const name=document.createElement('span');name.textContent=title;
  const indicator=document.createElement('span');indicator.setAttribute('aria-hidden','true');button.append(name,indicator);panel.append(button);target.before(panel);
  const control={target,button,indicator,panel};controls.push(control);open(control,main.dataset.sevenDepth==='influence'&&['impact-voices','public-impact'].includes(target.id));
  button.addEventListener('click',()=>open(control,button.getAttribute('aria-expanded')!=='true'));
  const a=document.createElement('a');a.href='#'+target.id;a.textContent=title;links.append(a);
 }
 function fragmentId(hash){try{return hash&&hash.startsWith('#')?decodeURIComponent(hash.slice(1)):''}catch{return ''}}
 function revealTarget(hash){
  const id=fragmentId(hash);if(!id)return null;
  const target=document.getElementById(id);if(!target)return null;
  for(const control of controls)if(control.target===target||control.target.contains(target))open(control,true);
  // Nested archive disclosures also need to be expanded before navigating to an exact source.
  for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
  return target;
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');if(!a)return;
  let url;try{url=new URL(a.getAttribute('href'),location.href)}catch{return}
  if(url.origin!==location.origin||url.pathname!==location.pathname||url.search!==location.search||!url.hash)return;
  const target=revealTarget(url.hash);
  if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 });
 window.addEventListener('hashchange',()=>{const target=revealTarget(location.hash);if(target)target.scrollIntoView({block:'start'});});
 const initialTarget=revealTarget(location.hash);if(initialTarget)requestAnimationFrame(()=>initialTarget.scrollIntoView({block:'start'}));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installInfluenceCollections,{once:true});else installInfluenceCollections();

})();
