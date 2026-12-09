import fs from 'node:fs/promises';
import path from 'node:path';
import { lifePublications, albumStyle } from './life-publications.mjs';
import { serviceArchive, serviceStyle, serviceJump } from './service-archive-20261208.mjs';

const copy={
 he:['לצפות, להאזין ולגלות','חפשו סרטון, נושא, שם או שנה','חיפוש','חיפוש בארכיון הציבורי','לא נמצאו תוצאות','לא ניתן לטעון את החיפוש כרגע','לארכיון המלא','עוד מהחיים שלי','הפרסומים והתגובות','המשך הסיפור והמקורות','הרחבת הארכיון והמדיה','פתיחת המקור','תוצאות','הסיפור שלי','המדיה שלי','העשייה שלי','דברו איתי'],
 en:['Watch, listen and discover','Find a video, topic, name or year','Search','Search the public archive','No results','Search is temporarily unavailable','Full archive','More from my life','Publications and responses','More of the story and sources','Explore the full media archive','Original source','results','My story','My media','My work','Get in touch'],
 ru:['Смотреть, слушать и открывать','Найдите видео, тему, имя или год','Поиск','Поиск по публичному архиву','Нет результатов','Поиск временно недоступен','Весь архив','Больше из моей жизни','Публикации и отклики','Продолжение истории и источники','Весь медиаархив','Первоисточник','результатов','Моя история','Мои медиа','Мои проекты','Связаться'],
 ar:['شاهد واستمع واكتشف','ابحث عن فيديو أو موضوع أو اسم أو سنة','بحث','البحث في الأرشيف العام','لا توجد نتائج','البحث غير متاح مؤقتاً','الأرشيف الكامل','المزيد من حياتي','المنشورات وردود الفعل','متابعة القصة والمصادر','استكشف أرشيف الوسائط','المصدر الأصلي','نتائج','قصتي','وسائطي','أعمالي','تواصل معي']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Tokenize only HTML element boundaries. Skip comments, raw text elements and quoted attributes.
export function topLevelChildren(html){
 const token=/<!--[\s\S]*?-->|<(script|style|textarea)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<\/?[a-z][\w:-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
 const voids=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
 const result=[];let stack=[],start=0,opening='';
 for(const m of html.matchAll(token)){
  const t=m[0];if(t.startsWith('<!--'))continue;
  const name=t.match(/^<\/?([\w:-]+)/)?.[1].toLowerCase();
  if(!name)continue;
  if(t.startsWith('</')){
   if(stack.at(-1)!==name)throw Error('Unbalanced homepage element: '+name+' expected '+stack.at(-1));
   stack.pop();if(!stack.length)result.push({start,end:m.index+t.length,opening});
  }else if(m[1]||voids.has(name)||t.endsWith('/>')){
   if(!stack.length)result.push({start:m.index,end:m.index+t.length,opening:t});
  }else{
   if(!stack.length){start=m.index;opening=t;}
   stack.push(name);
  }
 }
 if(stack.length)throw Error('Unclosed homepage element: '+stack.at(-1));
 return result;
}
const style=`<style data-seven-compact-style>
.seven-compact-tools,.seven-compact-fold{box-sizing:border-box;width:min(100% - 2rem,72rem);margin:1rem auto;color:inherit;border:1px solid #7777;border-radius:14px;background:transparent}
.seven-compact-tools{padding:clamp(1rem,3vw,2rem)}.seven-compact-tools h2{font-size:clamp(1.4rem,3vw,2.1rem);margin:0 0 .7rem}.seven-compact-tools form{display:flex;gap:.6rem;flex-wrap:wrap;align-items:center}.seven-compact-tools input{min-width:0;flex:1 1 12rem;border:1px solid #888;border-radius:8px;padding:.75rem;background:#171916;color:#f5f4ef;font:inherit}.seven-compact-tools button,.seven-compact-tools a,.seven-compact-fold summary{min-height:44px;line-height:1.4}.seven-compact-tools button{padding:.6rem 1rem;border-radius:8px;border:1px solid #aaa;background:#e7e4db;color:#141613;font:inherit;cursor:pointer}.seven-compact-links{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.7rem}.seven-compact-links a{display:inline-flex;align-items:center;text-decoration:underline;text-underline-offset:4px;padding:.25rem .45rem}.seven-compact-fold summary{box-sizing:border-box;cursor:pointer;padding:.85rem 1rem;font-size:1rem;font-weight:600;display:list-item;list-style-position:inside}.seven-compact-fold:not([open])>.seven-compact-content{display:none!important}.seven-compact-results{display:grid;gap:.45rem;padding:0;list-style:none}.seven-compact-results li{border-top:1px solid #8885;padding:.6rem 0;min-width:0;overflow-wrap:anywhere}.seven-compact-results a{display:block;color:inherit}.seven-compact-results small{display:block;opacity:.8}.seven-compact-tools :focus-visible,.seven-compact-fold summary:focus-visible{outline:2px solid currentColor;outline-offset:3px}
</style>`;
function tools(locale){
 const l=copy[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 return '<section class="seven-compact-tools" data-seven-compact-tools aria-labelledby="seven-compact-title"><h2 id="seven-compact-title">'+esc(l[0])+'</h2><form data-seven-compact-search role="search"><input name="q" type="search" maxlength="120" aria-label="'+esc(l[3])+'" placeholder="'+esc(l[1])+'" required><button type="submit">'+esc(l[2])+'</button></form><p data-seven-compact-status role="status"></p><ul class="seven-compact-results" data-seven-compact-results></ul><nav class="seven-compact-links" aria-label="'+esc(l[0])+'">'+[['journey/',l[13]],['media/',l[14]],['starton/',l[15]],['contact/',l[16]],['influence/#public-impact',l[6]]].map(([r,t])=>'<a href="'+prefix+r+'">'+esc(t)+' ↗</a>').join('')+'</nav></section>';
}
function runtime(locale){
 const l=copy[locale];
 return '<script data-seven-compact-runtime>(()=>{const openHash=()=>{let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}if(!id)return;const target=document.getElementById(id);if(!target)return;let e=target;while(e){if(e.matches("details.seven-compact-fold"))e.open=true;e=e.parentElement;}requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));};addEventListener("hashchange",openHash);openHash();document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a)return;const u=new URL(a.href,location.href);if(u.pathname===location.pathname&&u.origin===location.origin&&u.hash===location.hash)openHash();});const f=document.querySelector("[data-seven-compact-search]"),list=document.querySelector("[data-seven-compact-results]"),status=document.querySelector("[data-seven-compact-status]");if(!f||!list||!status)return;let data;const norm=x=>String(x||"").normalize("NFKC").toLocaleLowerCase();const c='+JSON.stringify([l[4],l[5],l[11],l[12]]).replace(/</g,'\\u003c')+';f.addEventListener("submit",async e=>{e.preventDefault();list.replaceChildren();const q=norm(f.elements.q.value).trim();if(!q)return;status.textContent="…";try{if(!data){const r=await fetch("/knowledge/impact-archive-20261205.json");if(!r.ok)throw Error();data=(await r.json()).records;}const tokens=q.split(/\\s+/),hits=data.filter(r=>tokens.every(t=>norm([r.title,r.platform,r.date].join(" ")).includes(t)));status.textContent=hits.length+" "+c[3];if(!hits.length){status.textContent=c[0];return;}for(const r of hits.slice(0,12)){let u;try{u=new URL(r.url)}catch{continue}if(u.protocol!=="https:"||!["www.youtube.com","www.tiktok.com","www.instagram.com","www.facebook.com","youtube.com","tiktok.com","instagram.com","facebook.com","youtu.be"].includes(u.hostname))continue;const li=document.createElement("li"),a=document.createElement("a"),small=document.createElement("small");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=r.title||c[2];a.dir="auto";small.textContent=[r.platform,r.date].filter(Boolean).join(" · ");li.append(a,small);list.append(li);}}catch{status.textContent=c[1];}});})();</script>';
}

const humanCopy={
 he:['איגור ופרצקי','מהשכונה אל הבמה. מהבמה אל העשייה.','הסיפור בקולי','מוזיקה','הומור','StartOn','שאלו את איגור','AI מבוסס מקורות ציבוריים'],
 en:['Igor Vepretski','From the neighborhood to the stage. From the stage to action.','My story, in my voice','Music','Humor','StartOn','Ask Igor','AI grounded in public sources'],
 ru:['Игорь Вепрецкий','От своего района к сцене. От сцены к делу.','Моя история моим голосом','Музыка','Юмор','StartOn','Спросите Игоря','ИИ на основе публичных источников'],
 ar:['إيغور فيبريتسكي','من الحي إلى المسرح. ومن المسرح إلى العمل.','قصتي بصوتي','موسيقى','فكاهة','StartOn','اسأل إيغور','ذكاء اصطناعي يستند إلى مصادر عامة']
};

const worldsCopy={
 he:['שבעה עולמות. סיפור חיים אחד.','שורשים','השירות','רגעי החיים','מוזיקה','עשייה חברתית','מחשבה ומחקר','יצירה משלכם'],
 en:['Seven worlds. One life story.','Roots','Service','Life moments','Music','Social action','Thought and research','Create your own'],
 ru:['Семь миров. Одна история жизни.','Истоки','Служба','Моменты жизни','Музыка','Общественные дела','Мысль и исследования','Ваше творчество'],
 ar:['سبعة عوالم. قصة حياة واحدة.','الجذور','الخدمة','لحظات الحياة','الموسيقى','العمل الاجتماعي','الفكر والبحث','إبداعكم']
};
const worldTargets=[
 ['roots','journey/','#a68b65'],
 ['service','#service-archive','#69795d'],
 ['moments','#mixed-life-mosaic','#a7765d'],
 ['vibe','media/','#b98a74'],
 ['impact','starton/','#658b81'],
 ['mind','research/','#8395b0'],
 ['create','create/','#d6c29c']
];
const worldImages=[
 ['/assets/recordings/xyNS6o07uEo.webp','NDI · YouTube'],
 ['/assets/service-archive-20261208/police-archive.webp','7YA · Archive'],
 ['/assets/recordings/5qxA4hgUhV8.jpg','Igor Vepretski · YouTube'],
 ['/assets/personal-moments-20261204/jRjZjpqAgEw.webp','BIZZI · NAWAN'],
 ['/assets/personal-moments-20261204/SOx8DUXFIEw.webp','StartOn · YouTube'],
 ['/assets/personal-hero-20260716/igor-executive.webp','7YA · Archive']
];
const worldDescriptions={
 he:['לגדול, להשתנות ולמצוא את המקום שלי.','רגעים ותעודות משנות השירות.','הומור, אנשים והחיים שבין הכותרות.','הקול שלי, גם מחוץ למילים.','מהשכונה בחזרה אל הקהילה.','רעיונות, שאלות ומחקר פתוח.','קחו השראה והפכו אותה ליצירה משלכם.'],
 en:['Growing up, changing and finding my place.','Moments and records from the years of service.','Humor, people and life between the headlines.','My voice, beyond words.','From my neighborhood back to the community.','Ideas, questions and open research.','Turn inspiration into something of your own.'],
 ru:['Взрослеть, меняться и искать своё место.','Моменты и документы из лет службы.','Юмор, люди и жизнь между заголовками.','Мой голос за пределами слов.','Из своего района — обратно к людям.','Идеи, вопросы и открытые исследования.','Превратите вдохновение в собственное творчество.'],
 ar:['النمو والتغيير والعثور على مكاني.','لحظات ووثائق من سنوات الخدمة.','الفكاهة والناس والحياة بين العناوين.','صوتي خارج حدود الكلمات.','من الحي إلى المجتمع من جديد.','أفكار وأسئلة وأبحاث مفتوحة.','حوّلوا الإلهام إلى إبداعكم الخاص.']
};
export function livingWorlds(locale){
 const l=worldsCopy[locale],desc=worldDescriptions[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 return '<nav class="living-worlds" data-living-worlds aria-label="'+esc(l[0])+'"><h2>'+esc(l[0])+'</h2><div class="living-worlds-track">'+worldTargets.map(([key,target],i)=>{
 const source=worldImages[i],visual=source?'<figure class="living-world-image"><img src="'+source[0]+'" alt="" width="480" height="360" loading="lazy" decoding="async"><figcaption><bdi>'+esc(source[1])+'</bdi></figcaption></figure>':'<div class="living-world-signature" aria-hidden="true">7YA<span>CREATE</span></div>';
 return '<a data-world="'+key+'" href="'+(target.startsWith('#')?target:prefix+target)+'">'+visual+'<div class="living-world-copy"><strong>'+esc(l[i+1])+'</strong><span>'+esc(desc[i])+'</span><b aria-hidden="true">↗</b></div></a>';
 }).join('')+'</div></nav>';
}
const livingStyle=`<style data-living-human-experience>
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life]{
 --living-ink:#222b25;--living-paper:#f4efe5;--living-gold:#bba17c;
 background:var(--living-paper)!important;isolation:isolate;grid-template-rows:auto auto auto!important;border-radius:18px!important;overflow:hidden;
}
/* Light-surface contrast must win against the legacy dark desktop hero. */
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy{
 color:#222b25!important; background:transparent!important; text-shadow:none!important;
}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy :is(h1,.human-deck,.lead,.mobile-home-intro,.hero-bio,summary,.source-note,.eyebrow){
 color:#222b25!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important;opacity:1!important;
}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy h1{
 font-family:Arial,sans-serif!important;font-weight:800!important;background:none!important;letter-spacing:-.035em!important;line-height:1.1!important;
}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .eyebrow{color:#496044!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .actions .btn{
 color:#222b25!important;-webkit-text-fill-color:currentColor!important;border-color:#68775e!important;background:#f4efe5!important;min-height:44px;
}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .actions .btn.primary{background:#354a32!important;color:#fff!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .human-paths a{color:#354a32!important;-webkit-text-fill-color:currentColor!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy .human-paths small{color:#455349!important}
@keyframes living-arrival{from{transform:translateY(6px)}to{transform:translateY(0)}}
@media(prefers-reduced-motion:no-preference){html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .hero-copy{animation:living-arrival .45s ease-out both}}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait{
 background:#222b25!important;display:flex!important;flex-direction:column;justify-content:center;
}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait img{
 object-fit:contain!important;object-position:center!important;min-height:0!important;height:auto!important;max-height:65vh!important;width:100%!important;aspect-ratio:1!important;
}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait figcaption{position:relative!important;background:#222b25!important;padding:10px 16px!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-reel{
 grid-area:2/1/3/3!important;padding:clamp(.65rem,2vw,1.5rem);gap:clamp(.4rem,1vw,.8rem);background:#242c26;box-sizing:border-box
}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-scene{border-radius:10px;outline:1px solid #ffffff20;outline-offset:-1px}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-scene img{aspect-ratio:16/10;object-fit:contain;background:#161b17}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-scene span{padding:10px;color:#f4efe5!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-scene b{color:#ddc39b}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .living-worlds{grid-area:3/1/4/3!important;min-width:0;max-width:100%;box-sizing:border-box;padding:clamp(1rem,3vw,2rem);background:#f4efe5;color:#222b25}
.living-worlds h2{color:#222b25!important;font-size:clamp(1.15rem,2.4vw,1.8rem)!important;line-height:1.35;margin:0 0 .8rem!important;letter-spacing:normal!important}
.living-worlds-track{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:7px}
.living-worlds-track a{--world:#a68b65;box-sizing:border-box;display:grid;grid-template-columns:1fr auto;align-content:space-between;gap:.3rem;min-height:88px;padding:12px 9px;border:1px solid #c8c1b4;border-block-start:4px solid var(--world);border-radius:6px;background:#fffaf0;color:#222b25!important;text-decoration:none!important}
.living-worlds-track a[data-world=service]{--world:#69795d}.living-worlds-track a[data-world=moments]{--world:#a7765d}.living-worlds-track a[data-world=vibe]{--world:#b98a74}.living-worlds-track a[data-world=impact]{--world:#658b81}.living-worlds-track a[data-world=mind]{--world:#8395b0}.living-worlds-track a[data-world=create]{--world:#d6c29c}
.living-worlds-track a span{font-size:.72rem;color:#586056;font-variant-numeric:tabular-nums;grid-column:1/-1}.living-worlds-track a strong{font-size:clamp(.8rem,1.25vw,1rem);line-height:1.35;overflow-wrap:anywhere}.living-worlds-track a b{color:#57614f}
.living-worlds-track a:focus-visible,.human-reel a:focus-visible{outline:3px solid #456243!important;outline-offset:3px!important}
@media(hover:hover) and (prefers-reduced-motion:no-preference){.living-worlds-track a,.human-reel a{transition:transform .22s ease,box-shadow .22s ease}.living-worlds-track a:hover,.human-reel a:hover{transform:translateY(-3px);box-shadow:0 8px 18px #0002}}
@media(prefers-reduced-motion:no-preference){.human-reel .human-scene img{transition:filter .3s ease,transform .35s ease}.human-reel .human-scene:focus-visible img{filter:brightness(1.08)}}
@media(max-width:1000px){.living-worlds-track{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:760px){
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life]{grid-template-rows:auto auto auto auto!important}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .portrait img{max-height:36svh!important;max-width:100%;aspect-ratio:1}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .human-reel{grid-area:3/1!important;gap:5px;padding:8px}
 html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .living-worlds{grid-area:4/1!important;padding:16px 12px}
 .living-worlds-track{display:flex;overflow-x:auto;scroll-snap-type:x proximity;overscroll-behavior-inline:contain;padding:4px 3px 9px;gap:8px}
 .living-worlds-track a{flex:0 0 clamp(118px,38%,160px);scroll-snap-align:start;min-height:76px}
}
/* An editorial chapter index rather than seven utility buttons. */
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life] .living-worlds{padding:clamp(1rem,3vw,2.1rem)!important}
.living-worlds-track{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.living-worlds-track a{display:flex;flex-direction:column;gap:0;padding:0;min-height:0;overflow:hidden;border:1px solid #c8c1b4;border-block-start:3px solid var(--world);border-radius:10px;background:#fffaf0}
.living-worlds-track a[data-world=roots]{grid-column:span 2}
.living-world-image{position:relative;display:block;margin:0!important;width:100%;min-width:0;background:#232923;overflow:hidden}
.living-world-image img{display:block;width:100%;height:clamp(100px,13vw,180px);object-fit:contain;background:#232923;object-position:center}
.living-world-image figcaption{position:relative!important;display:block;padding:5px 9px!important;background:#232923!important;color:#f4efe5!important;font:500 10px/1.4 Arial,sans-serif!important;overflow-wrap:anywhere}
.living-world-copy{position:relative;display:grid;gap:4px;padding:12px 13px 15px;align-content:start;flex:1}
.living-world-copy strong{font-size:clamp(1.05rem,1.7vw,1.45rem)!important;color:#222b25!important;line-height:1.2}
.living-world-copy span{font-size:.83rem!important;color:#475246!important;line-height:1.5;padding-inline-end:18px}
.living-world-copy b{position:absolute;inset-inline-end:12px;inset-block-end:12px}
.living-world-signature{display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:clamp(100px,13vw,180px);background:#354a32;color:#f4efe5;font:800 clamp(2rem,5vw,4rem)/1 Arial,sans-serif;letter-spacing:.06em}
.living-world-signature span{color:#f4efe5!important;letter-spacing:.22em;font-size:.65rem!important;margin-top:8px}
@media(max-width:760px){
 .living-worlds-track{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible;scroll-snap-type:none;gap:8px;padding:0}
 .living-worlds-track a[data-world=create]{grid-column:auto;display:flex;flex-direction:column}
 .living-world-signature{min-height:122px}
 .living-world-image img{height:108px}
 .living-worlds-track a[data-world=roots] img{height:145px}
 .living-world-copy{padding:9px 10px 12px}
 .living-world-copy strong{font-size:1rem!important}
 .living-world-copy span{font-size:.77rem!important}
}
@supports (animation-timeline: view()){
 @media(prefers-reduced-motion:no-preference){
  @keyframes living-chapter-in{from{opacity:.88;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
  .living-worlds-track a{animation:living-chapter-in linear both;animation-timeline:view();animation-range:entry 0% entry 75%}
  .living-worlds-track a:focus-visible{animation:none}
 }
}
/* Original-source links remain usable without JavaScript; the shared facade loads media only on demand. */
.human-screening{display:flex;flex-direction:column;gap:8px;min-width:0}
.human-screening .human-scene{flex:1}
.human-screening-play{font:inherit;font-weight:650;line-height:1.3;min-height:44px;padding:7px 9px;border:1px solid #bba17c;background:#f4efe5;color:#222b25;border-radius:6px;cursor:pointer}
.human-screening-play[hidden],.human-screening .seven-media-slot[hidden]{display:none!important}
.human-screening-play:focus-visible{outline:3px solid #f4efe5;outline-offset:3px}
.human-screening .seven-media-slot{width:100%;min-width:0}
.human-screening .seven-media-slot iframe{width:100%;height:auto;aspect-ratio:16/9;display:block;border:0}
@supports selector(:has(*)){.human-screening:has(.seven-media-slot:not([hidden])){grid-column:1/-1}}
@media(max-width:760px){.human-screening-play{font-size:.8rem;padding:6px 3px;overflow-wrap:anywhere}}
@media(prefers-reduced-motion:reduce){.living-worlds-track a,.human-reel a,.human-reel img{animation:none!important;transition:none!important;transform:none!important}}
</style>`;

export function humanOpening(hero,locale){
 if(!hero.includes('data-first-fold-life'))return hero;
 const l=humanCopy[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 const playerCopy={he:['לצפייה כאן','סגירת נגן','שלושה רגעים מתוך החיים'],en:['Watch here','Close player','Three moments from life'],ru:['Смотреть здесь','Закрыть плеер','Три момента жизни'],ar:['شاهد هنا','إغلاق المشغّل','ثلاث لحظات من الحياة']};
 const [play,close,reelLabel]=playerCopy[locale];
 const tile=(id,ext,label)=>{
  const slot='human-reel-player-'+id,source='https://www.youtube.com/watch?v='+id;
  return '<article class="human-screening" data-seven-embed="https://www.youtube-nocookie.com/embed/'+id+'" data-seven-player-title="'+esc(label)+'"><a class="human-scene" href="'+source+'" target="_blank" rel="noopener noreferrer"><img src="/assets/recordings/'+id+'.'+ext+'" width="480" height="360" decoding="async" loading="lazy" alt=""><span>'+esc(label)+' <b aria-hidden="true">↗</b></span></a><button class="human-screening-play" type="button" data-seven-play data-seven-close="'+esc(close)+'" aria-expanded="false" aria-controls="'+slot+'" hidden>'+esc(play)+'</button><div id="'+slot+'" class="seven-media-slot" hidden></div></article>';
 };
 const montage='<div class="human-reel" data-human-reel role="group" aria-label="'+esc(reelLabel)+'">'+tile('fxFAUrb1h0M','webp',l[2])+tile('R58T4DQu33w','jpg',l[3])+tile('5qxA4hgUhV8','jpg',l[4])+'</div>';
 const extra='<div class="human-paths">'+serviceJump(locale)+'<a href="'+prefix+'starton/">'+esc(l[5])+' ↗</a><a href="'+prefix+'chat/">'+esc(l[6])+' ↗ <small>'+esc(l[7])+'</small></a></div>';
 return hero.replace('data-first-fold-life','data-first-fold-life data-human-cut="v3"')
 .replace(/(<p class="eyebrow">)[\s\S]*?(<\/p>)/,(_,a,b)=>a+'7YA · THE HUMAN CUT'+b)
 .replace(/(<h1 id="home-title">)[\s\S]*?(<\/h1>)/,(_,a,b)=>a+esc(l[0])+b)
 .replace(/(<p class="mobile-home-intro">)/, '<p class="human-deck">'+esc(l[1])+'</p>$1')
 .replace(/(<\/div>)(<figure class="portrait">)/,extra+'$1$2')
 .replace('</figure>','</figure>'+montage+livingWorlds(locale));
}

export function compactHomepage(html,locale){
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
 if(!main)throw Error('Missing homepage main '+locale);
 const body=main[1],children=topLevelChildren(body),l=copy[locale];
 const keep=e=>/\bid=["'](?:home|home-media-archive|viral-first|editorial-opening|visitor-path|work)["']/.test(e.opening)||/\bclass=["']yi-path["']/.test(e.opening);
 let out='',cursor=0,group=null,n=0;
 const close=()=>{if(group!==null){out+='</div></details>';group=null;}};
 for(const e of children){
  out+=body.slice(cursor,e.start);
  if(keep(e)){
   close();const isHome=/\bid=["']home["']/.test(e.opening);out+=isHome?humanOpening(body.slice(e.start,e.end),locale):body.slice(e.start,e.end);
   if(isHome)out+=serviceArchive(locale)+lifePublications(locale);
   if(/\bid=["']editorial-opening["']/.test(e.opening))out+=tools(locale);
  }else{
   if(group===null){group=n++;out+='<details class="seven-compact-fold"><summary>'+esc(l[7+Math.min(group,3)])+'</summary><div class="seven-compact-content">';}
   out+=body.slice(e.start,e.end);
  }
  cursor=e.end;
 }
 close();out+=body.slice(cursor);
 if(n<2||!out.includes('data-seven-compact-tools'))throw Error('Homepage grouping incomplete '+locale);
 return html.replace(main[0],()=>main[0].replace(body,()=>out)).replace('</head>',style+albumStyle+serviceStyle+livingStyle+'</head>').replace('</body>',runtime(locale)+'</body>');
}
export async function installCompactExperience(out){
 for(const locale of Object.keys(copy)){
  const file=path.join(out,locale==='he'?'':locale,'index.html');
  await fs.writeFile(file,compactHomepage(await fs.readFile(file,'utf8'),locale));
 }
}
