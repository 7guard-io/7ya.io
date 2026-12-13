import {viralFront,viralFrontStyle} from './viral-front-20261213.mjs';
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
 return '<script data-seven-compact-runtime>(()=>{const openHash=()=>{let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}if(!id)return;const target=document.getElementById(id);if(!target)return;let e=target;while(e){if(e.matches("details"))e.open=true;e=e.parentElement;}requestAnimationFrame(()=>target.scrollIntoView({block:"start",behavior:id==="service-visual-gallery"?"instant":"auto"}));};addEventListener("hashchange",openHash);openHash();document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a)return;const u=new URL(a.href,location.href);if(u.pathname===location.pathname&&u.origin===location.origin&&u.hash===location.hash)openHash();});const f=document.querySelector("[data-seven-compact-search]"),list=document.querySelector("[data-seven-compact-results]"),status=document.querySelector("[data-seven-compact-status]");if(!f||!list||!status)return;let data;const norm=x=>String(x||"").normalize("NFKC").toLocaleLowerCase();const c='+JSON.stringify([l[4],l[5],l[11],l[12]]).replace(/</g,'\\u003c')+';f.addEventListener("submit",async e=>{e.preventDefault();list.replaceChildren();const q=norm(f.elements.q.value).trim();if(!q)return;status.textContent="…";try{if(!data){const r=await fetch("/knowledge/impact-archive-20261205.json");if(!r.ok)throw Error();data=(await r.json()).records;}const tokens=q.split(/\\s+/),hits=data.filter(r=>tokens.every(t=>norm([r.title,r.platform,r.date].join(" ")).includes(t)));status.textContent=hits.length+" "+c[3];if(!hits.length){status.textContent=c[0];return;}for(const r of hits.slice(0,12)){let u;try{u=new URL(r.url)}catch{continue}if(u.protocol!=="https:"||!["www.youtube.com","www.tiktok.com","www.instagram.com","www.facebook.com","youtube.com","tiktok.com","instagram.com","facebook.com","youtu.be"].includes(u.hostname))continue;const li=document.createElement("li"),a=document.createElement("a"),small=document.createElement("small");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=r.title||c[2];a.dir="auto";small.textContent=[r.platform,r.date].filter(Boolean).join(" · ");li.append(a,small);list.append(li);}}catch{status.textContent=c[1];}});})();</script>';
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
 ['/assets/recordings/qOt4MSs7aOg.jpg','Minds in Motion · YouTube'],
 ['/assets/recordings/tL8ofb9d2dY.webp','Pimp My Vibe · Igor Vepretski']
];
const worldDescriptions={
 he:['מחרקיב וג׳סי כהן אל הדרך שבחרתי.','צה״ל, השירות במיאמי, המשטרה והשירות העירוני — עם תיעוד מקורי.','רגעים, ראיונות, הומור, פרסומים ותגובות מתוך החיים.','מהיצירה הראשונה עד BIZZI — להאזין ולראות את המקור.','לחזור לשכונה עם StartOn: טכנולוגיה, למידה ושייכות.','קרימינולוגיה, אדם, זהות דיגיטלית ומחקר SUPERNOAH.','מהניסיון שלי אל הרעיון שלכם: כתיבה, מדיה וצעדים מעשיים.'],
 en:['From Kharkiv and Jesse Cohen to the path I chose.','Military service, Miami, police and municipal service — original records.','Moments, interviews, humor, publications and responses from life.','From early music to BIZZI — listen and open the original sources.','Back to the neighborhood with StartOn: technology, learning and belonging.','Criminology, humanity, digital identity and SUPERNOAH research.','From my experience to your idea: writing, media and practical steps.'],
 ru:['Из Харькова и Джесси Коэн — к выбранному мной пути.','Армия, служба в Майами, полиция и муниципальная служба — оригинальные материалы.','Моменты жизни, интервью, юмор, публикации и отклики.','От первых записей до BIZZI — слушайте и открывайте оригиналы.','Возвращение в район со StartOn: технологии, обучение и сопричастность.','Криминология, человек, цифровая идентичность и исследования SUPERNOAH.','От моего опыта к вашей идее: тексты, медиа и практические шаги.'],
 ar:['من خاركيف وجيسي كوهين إلى المسار الذي اخترته.','الخدمة العسكرية وميامي والشرطة والعمل البلدي — وثائق أصلية.','لحظات الحياة والمقابلات والفكاهة والمنشورات وردود الفعل.','من البدايات الموسيقية إلى BIZZI — استمعوا وافتحوا المصادر الأصلية.','العودة إلى الحي مع StartOn: التقنية والتعلم والانتماء.','علم الجريمة والإنسان والهوية الرقمية وأبحاث SUPERNOAH.','من تجربتي إلى فكرتكم: الكتابة والوسائط والخطوات العملية.']
};
const memoryPaths=[
 ['library/','history/','museum/'],
 ['media/','influence/','articles/'],
 ['chat/','create/','research/','evidence/','go/']
];
const memoryCopy={
 he:['הזיכרון שלי, פתוח בפניכם','הספריות והכלים שכבר בנינו — מהמסע האישי אל המקור, ומהמקור אל היצירה שלכם.',['לגלות את הזיכרונות','הספרייה החיה','שיר ההיסטוריה','מוזיאון התוכן'],['לראות ולשמוע','ראיונות ומוזיקה','פרסומים ותגובות','כתבות וטורים'],['ללמוד, ליצור ולשאול','שאלו את איגור · AI','אקדמיית היצירה','ספריית המחקר','ראיות ומקורות','כל הפרופילים']],
 en:['My memory, open to you','The libraries and tools we have built — from my journey to the source, and from the source to your creation.',['Discover the memories','Living library','History Song','Content museum'],['Watch and listen','Interviews and music','Posts and responses','Articles and columns'],['Learn, create and ask','Ask Igor · AI','Creation academy','Research library','Evidence and sources','All profiles']],
 ru:['Моя память открыта вам','Наши библиотеки и инструменты — от жизненного пути к источнику и от источника к вашему творчеству.',['Открыть воспоминания','Живая библиотека','Песня истории','Музей контента'],['Смотреть и слушать','Интервью и музыка','Публикации и отклики','Статьи и колонки'],['Учиться, создавать и спрашивать','Спросите Игоря · ИИ','Академия творчества','Библиотека исследований','Доказательства и источники','Все профили']],
 ar:['ذاكرتي مفتوحة أمامكم','المكتبات والأدوات التي بنيناها — من مسيرتي إلى المصدر، ومن المصدر إلى إبداعكم.',['اكتشفوا الذكريات','المكتبة الحية','أغنية التاريخ','متحف المحتوى'],['شاهدوا واستمعوا','المقابلات والموسيقى','المنشورات وردود الفعل','المقالات والأعمدة'],['تعلموا وأبدعوا واسألوا','اسأل إيغور · ذكاء اصطناعي','أكاديمية الإبداع','مكتبة الأبحاث','الأدلة والمصادر','جميع الحسابات']]
};
const memoryImages=[
 ['/assets/recordings/hisArYLNszw-reviewed.jpg','Igor Vepretski · YouTube'],
 ['/assets/recordings/KFbjQv243x8.webp','103FM · YouTube'],
 ['/assets/recordings/D8E876SaWpI.webp','Minds in Motion · YouTube']
];
export function memoryNavigation(locale){
 const t=memoryCopy[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 return '<div class="living-memory" id="living-memory" aria-labelledby="living-memory-title"><h3 id="living-memory-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p><div class="living-memory-grid">'+memoryPaths.map((routes,i)=>'<section class="living-memory-group"><figure class="living-memory-media"><img src="'+memoryImages[i][0]+'" alt="" width="480" height="360" loading="lazy" decoding="async"><figcaption><bdi>'+esc(memoryImages[i][1])+'</bdi></figcaption></figure><h4>'+esc(t[i+2][0])+'</h4><ul>'+routes.map((route,j)=>'<li><a href="'+prefix+route+'">'+esc(t[i+2][j+1])+' <b aria-hidden="true">↗</b></a></li>').join('')+'</ul></section>').join('')+'</div></div>';
}
const researchGatewayCopy={
 he:['מהחיים אל המחקר','שלוש יצירות מהארכיון המקורי. כל שער פותח את פרק המחקר ואת מקורותיו.','גרפיקת פרסום מקורית','אמנות מושגית מקורית'],
 en:['From life to research','Three works from the original archive. Each opens the research chapter and its sources.','Original publication artwork','Original conceptual artwork'],
 ru:['От жизни к исследованию','Три работы из оригинального архива. Каждая ведёт к главе исследования и её источникам.','Оригинальная графика публикации','Оригинальная концептуальная графика'],
 ar:['من الحياة إلى البحث','ثلاثة أعمال من الأرشيف الأصلي. كل عمل يفتح فصل البحث ومصادره.','رسم المنشور الأصلي','عمل فني مفاهيمي أصلي']
};
const researchGatewayItems=[
 ['resonant-self-cover.jpg','work-resonant-self','The Resonant Self','2025-03-26',2],
 ['strategic-sedation-release.jpg','work-strategic-sedation','Strategic Sedation','2026-01-03',2],
 ['supernoah-carousel-01-ark.jpg','work-supernoah-research','SUPERNOAH','2026-06-02',3]
];
export function researchGateway(locale){
 const t=researchGatewayCopy[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 return '<section class="cinematic-gateway" aria-labelledby="cinematic-gateway-title"><header><small>THE MIND BEHIND THE LIFE</small><h3 id="cinematic-gateway-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p></header><div class="cinematic-gateway-grid">'+researchGatewayItems.map(([file,id,title,date,kind])=>'<a href="'+prefix+'research/#'+id+'"><figure><img src="/assets/research-original-20261210/'+file+'" alt="" loading="lazy" decoding="async"><figcaption><bdi>'+esc(title)+'</bdi><span>'+esc(t[kind])+' · <time datetime="'+date+'">'+date+'</time></span></figcaption></figure></a>').join('')+'</div></section>';
}
export function livingWorlds(locale){
 const l=worldsCopy[locale],desc=worldDescriptions[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 return '<nav class="living-worlds" data-living-worlds aria-label="'+esc(l[0])+'"><h2>'+esc(l[0])+'</h2><div class="living-worlds-track">'+worldTargets.map(([key,target],i)=>{
 const source=worldImages[i];
 if(!source)throw Error('Missing documentary media for world '+key);
 const visual='<figure class="living-world-image"><img src="'+source[0]+'" alt="" width="480" height="360" loading="lazy" decoding="async"><figcaption><bdi>'+esc(source[1])+'</bdi></figcaption></figure>';
 return '<a data-world="'+key+'" href="'+(target.startsWith('#')?target:prefix+target)+'">'+visual+'<div class="living-world-copy"><strong>'+esc(l[i+1])+'</strong><span>'+esc(desc[i])+'</span><b aria-hidden="true">↗</b></div></a>';
 }).join('')+'</div>'+researchGateway(locale)+memoryNavigation(locale)+'</nav>';
}
const livingStyle=`<style data-living-human-experience>
.cinematic-gateway{margin:1.25rem 0;padding:clamp(14px,2.5vw,24px);border-radius:12px;background:#1c2522;color:#f4efe5;min-width:0;overflow:hidden}
.cinematic-gateway header{margin:0 0 1rem}.cinematic-gateway header small{color:#dcc19a;letter-spacing:.12em;font-size:.7rem}.cinematic-gateway h3{color:#fffaf0!important;margin:.35rem 0!important;font-size:clamp(1.25rem,2.5vw,1.85rem)!important}.cinematic-gateway p{color:#e6e0d5!important;margin:0!important;line-height:1.55}
.cinematic-gateway-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.cinematic-gateway-grid a{display:block;min-width:0;background:#303a34;border:1px solid #526056;border-radius:9px;overflow:hidden;text-decoration:none!important;color:#fffaf0!important}.cinematic-gateway-grid a:focus-visible{outline:3px solid #dcc19a;outline-offset:3px}.cinematic-gateway-grid figure{margin:0!important}.cinematic-gateway-grid img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain!important;opacity:1!important;filter:none!important;background:#131a17}.cinematic-gateway-grid figcaption{position:static!important;display:grid!important;gap:.3rem;padding:10px!important;color:#fffaf0!important;background:#303a34!important;font-size:.95rem;line-height:1.4;overflow-wrap:anywhere}.cinematic-gateway-grid figcaption span{display:block;color:#ddd6c9;font-size:.72rem}.cinematic-gateway time{white-space:nowrap;direction:ltr;unicode-bidi:isolate}
@media(max-width:600px){.cinematic-gateway-grid{grid-template-columns:1fr;gap:10px}.cinematic-gateway-grid img{aspect-ratio:16/10}}
.living-memory-media{margin:0 0 .75rem!important;display:block;overflow:hidden;border-radius:8px;background:#272e27;color:#f4efe5}
.living-memory-media img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:contain!important;opacity:1!important;filter:none!important}
.living-memory-media figcaption{padding:.35rem .6rem;font-size:.72rem;color:#f4efe5!important;line-height:1.3}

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
html[data-7ya-locale] body.home-page #home.hero .hero-copy .human-service-preview{display:flex!important;align-items:center;gap:.65rem;min-height:58px;padding:.3rem .5rem;border:1px solid currentColor;text-decoration:none!important;line-height:1.3}html[data-7ya-locale] body.home-page #home.hero .hero-copy .human-service-preview img{display:block!important;width:40px!important;height:50px!important;object-fit:cover;border-radius:2px;flex:none}html[data-7ya-locale] body.home-page #home.hero .hero-copy .human-service-preview span{font-weight:700}html[data-7ya-locale] body.home-page #home.hero .hero-copy .human-service-preview:focus-visible{outline:3px solid currentColor;outline-offset:3px}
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
.living-memory{margin-block-start:clamp(1.3rem,3vw,2.25rem);border-block-start:1px solid #bcb4a4;padding-block-start:1.2rem;scroll-margin-top:5rem}
.living-memory h3{color:#222b25!important;font-size:clamp(1.4rem,2.8vw,2.15rem)!important;letter-spacing:normal;margin:0 0 .45rem!important;line-height:1.2}
.living-memory p{margin:0 0 1rem;color:#475246!important;line-height:1.55;font-size:.95rem}
.living-memory-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}
.living-memory-group{min-width:0;background:#fffaf0;border:1px solid #c8c1b4;border-radius:8px;padding:.8rem 1rem}
.living-memory-group h4{color:#354a32!important;font-size:1.03rem!important;line-height:1.4;letter-spacing:normal;margin:0 0 .45rem!important}
.living-memory-group ul{margin:0;padding:0;list-style:none}
.living-memory-group li+li{border-block-start:1px solid #d8d0c1}
.living-memory-group a{display:flex;justify-content:space-between;align-items:center;gap:.6rem;min-height:44px;color:#354a32!important;text-decoration:none!important;font-size:.9rem;line-height:1.45;overflow-wrap:anywhere}
.living-memory-group a:hover{text-decoration:underline!important;text-underline-offset:3px}
.living-memory-group a:focus-visible{outline:3px solid #456243;outline-offset:2px}
@media(max-width:760px){.living-memory-grid{grid-template-columns:minmax(0,1fr);gap:.65rem}.living-memory-group{padding:.7rem .85rem}}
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

/* Original-media HYBRID: documentary opening, full-width public record, life album. */
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut]{background:#22282b!important;grid-template-rows:auto auto auto auto!important;border-radius:16px!important;border-color:#75817f!important;box-shadow:inset 0 0 0 6px rgba(185,196,190,.11)!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .hero-copy{background:#22282b!important;padding:clamp(1.5rem,4vw,4rem)!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .hero-copy :is(h1,.human-deck,.lead,.mobile-home-intro,.hero-bio,summary,.source-note,.eyebrow,.human-paths a,.human-paths small){color:#f5f4f0!important;-webkit-text-fill-color:currentColor!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .hero-copy .eyebrow{color:#c8cdca!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .hero-copy .actions .btn{background:#343d40!important;color:#f5f4f0!important;border-color:#8c9997!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .hero-copy .actions .btn.primary{background:#c8cdca!important;color:#22282b!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .portrait{background:#22282b!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .portrait img{max-height:72vh!important;object-fit:contain!important;filter:none!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition{grid-area:2/1/3/3!important;margin:0!important;padding:clamp(1rem,3vw,2.5rem)!important;background:#2b3234!important;border:0!important;border-radius:0!important;border-block-start:1px solid #75817f!important;color:#f5f4f0!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition :is(h2,h3,p,strong,small,summary,a){color:#f5f4f0!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition h2{font-size:clamp(2rem,5vw,4rem)!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition ul{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:clamp(.5rem,1.4vw,1.25rem)!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:has(img){grid-column:span 2}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li a{display:flex!important;flex-direction:column!important;gap:.55rem!important;height:100%;box-sizing:border-box;background:#343c3e!important;border:1px solid #64716f!important;border-radius:8px!important;padding:.8rem!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li a:has(img){padding:0 0 .8rem!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li a:has(img) :is(strong,small){padding-inline:.8rem}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li img{display:block!important;width:100%!important;height:auto!important;aspect-ratio:16/9!important;object-fit:contain!important;background:#1a2021!important;border-radius:0!important;filter:none!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li strong{font-size:clamp(1rem,1.5vw,1.35rem)!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li small{color:#dce1de!important;line-height:1.6!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition :focus-visible{outline:3px solid #e1e8e3!important;outline-offset:3px!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-reel{grid-area:3/1/4/3!important;background:#22282b!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .living-worlds{grid-area:4/1/5/3!important;background:#f5f4f0!important}
/* Editorial hierarchy: authentic frames as lead scenes; text-only sources as compact citations. */
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition>ul>li:first-child{grid-column:1/-1}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition>ul>li:first-child img{aspect-ratio:16/9;max-height:65svh}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition>ul>li:first-child strong{font-size:clamp(1.5rem,3vw,2.6rem)!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:not(:has(img)){grid-column:1/-1}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:not(:has(img)) a{background:transparent!important;border:0!important;border-block-start:1px solid #64716f!important;padding:.8rem 0!important;height:auto}
@media(min-width:761px){
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:not(:has(img)) a{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,2fr);align-items:baseline;gap:1.25rem!important}
}
@media(max-width:760px){
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li{grid-column:1/-1}
}
.living-worlds-track a,.living-memory-group{border-radius:0!important}
.living-world-image img{height:auto!important;aspect-ratio:16/10;object-fit:contain!important;filter:none!important}
@media(max-width:760px){
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut]{grid-template-rows:auto auto auto auto auto!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .portrait img{max-height:52svh!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition{grid-area:3/1!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition ul{grid-template-columns:repeat(2,minmax(0,1fr))!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-reel{grid-area:4/1!important}
html[data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .living-worlds{grid-area:5/1!important}
}
</style>`;


const recognitionCopy={
 he:['הפנים מוכרות לכם?','אולי נפגשנו כבר — דרך סרטון, ראיון בטלוויזיה, פוסט ששיתפתם או מוזיקה. אלה כמה מהמקומות שבהם הסיפור שלי הגיע לקהלים שונים.','Joy stick · NAWAN1','5,132,419 צפיות בפרסום חיצוני שבו אני מתויג · צילום מצב 7.12.2026 (vidIQ).','mynet חולון','כתבה על החזרה לג׳סי כהן · 13.5.2022 · צילום: קובי קואנקס.','אבהות ברשת','סיפור אישי שהגיע לכתבה בהידברות.','TikTok · הערוץ שלי','סרטונים, הומור ושיחות עם הקהל.','לכל הפרסומים וההופעות','צפיות אינן אנשים ייחודיים; המקורות אינם מוכיחים מדוע אדם מסוים מזהה אותי.'],
 en:['Do I look familiar?','Maybe we have crossed paths through a video, a TV interview, a shared post or music. Here are some of the places my story reached different audiences.','Joy stick · NAWAN1','5,132,419 views on an external post tagging me · snapshot 7 Dec 2026 (vidIQ).','mynet Holon','Coverage of the return to Jesse Cohen · 13 May 2022 · photo: Kobi Koanx.','Fatherhood online','A personal story covered by Hidabroot.','TikTok · my channel','Videos, humor and conversations with viewers.','Explore all publications and appearances','Views are not unique people; these sources cannot establish why a particular person recognizes me.'],
 ru:['Лицо кажется знакомым?','Возможно, мы уже встречались через видео, телеинтервью, публикацию или музыку. Вот некоторые источники, через которые моя история дошла до разных аудиторий.','Joy stick · NAWAN1','5 132 419 просмотров внешней публикации с моей отметкой · снимок на 7.12.2026 (vidIQ).','mynet Холон','Материал о возвращении в Джесси Коэн · 13.05.2022 · фото: Коби Коанкс.','Отцовство в сети','Личная история в публикации Hidabroot.','TikTok · мой канал','Видео, юмор и общение с аудиторией.','Все публикации и выступления','Просмотры не равны числу уникальных людей; источники не доказывают, почему конкретный человек узнаёт меня.'],
 ar:['هل يبدو وجهي مألوفًا؟','ربما التقينا من قبل عبر فيديو أو مقابلة تلفزيونية أو منشور مشترك أو الموسيقى. هذه بعض المصادر التي وصلت قصتي من خلالها إلى جماهير مختلفة.','Joy stick · NAWAN1','5,132,419 مشاهدة لمنشور خارجي يشير إليّ · لقطة 7 ديسمبر 2026 (vidIQ).','mynet حولون','تغطية العودة إلى جيسي كوهين · 13 مايو 2022 · تصوير: كوبي كوانكس.','الأبوة على الإنترنت','قصة شخصية تناولها موقع Hidabroot.','TikTok · قناتي','فيديوهات وفكاهة وحوارات مع الجمهور.','كل المنشورات والظهور الإعلامي','المشاهدات لا تعني عدد أشخاص فريدين، ولا تثبت المصادر سبب تعرّف شخص معين إليّ.']
};
const recognitionSources=['https://www.youtube.com/shorts/k9haTADKG3M','https://holon.mynet.co.il/local_news/article/hjxqegkiq','https://www.hidabroot.org/article/1179015','https://www.tiktok.com/@igor.vepretski'];
const recognitionImages=['/assets/recordings/k9haTADKG3M.jpg','https://pic1.yitweb.co.il/cdn-cgi/image/f%3Dauto%2Cw%3D740%2Cq%3D75/picserver/mynet/crop_images/2022/05/11/r1F0NeKU9/r1F0NeKU9_0_0_640_360_0_large.jpg'];
const recognitionExtra={
 he:[['ערוץ 13','ריאיון על הונאת קשישים'],['ערוץ 14','הריאיון על החזרה לג׳סי כהן'],['מת על אקסל','129,731 צפיות · שיתוף פעולה מוזיקלי · 7.12.2026 (vidIQ)'],['פייסבוק · אבהות','4,124 סימוני רגש, 148 תגובות ו־26 שיתופים · פרסום חיצוני, צילום מצב בארכיון (מועד לא צוין)']],
 en:[['Channel 13','Interview on fraud against older people'],['Channel 14','Interview about returning to Jesse Cohen'],['Met Al Excel','129,731 views · music collaboration · 7 Dec 2026 (vidIQ)'],['Facebook · fatherhood','4,124 reactions, 148 comments and 26 shares · external post, archived snapshot (undated)']],
 ru:[['13-й канал','Интервью о мошенничестве против пожилых'],['14-й канал','Интервью о возвращении в Джесси Коэн'],['Met Al Excel','129 731 просмотр · музыкальная работа · 7.12.2026 (vidIQ)'],['Facebook · отцовство','4 124 реакции, 148 комментариев и 26 репостов · внешняя публикация, архивный снимок без даты']],
 ar:[['القناة 13','مقابلة عن الاحتيال على كبار السن'],['القناة 14','مقابلة عن العودة إلى جيسي كوهين'],['Met Al Excel','129,731 مشاهدة · تعاون موسيقي · 7 ديسمبر 2026 (vidIQ)'],['Facebook · الأبوّة','4,124 تفاعلًا و148 تعليقًا و26 مشاركة · منشور خارجي، لقطة أرشيفية غير مؤرخة']]
};
const recognitionExtraSources=[
 ['https://www.youtube.com/watch?v=AE5hDzLM5XU','/assets/recordings/AE5hDzLM5XU.webp'],
 ['https://www.youtube.com/watch?v=O3v309CA4ao','/assets/recordings/O3v309CA4ao.webp'],
 ['https://www.youtube.com/watch?v=2HGMUN2jDwQ','/assets/recordings/2HGMUN2jDwQ.webp'],
 ['https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl','']
];
const recognitionArchive={
 he:['אינסטגרם · גובה וזוגיות','כ־1.2 מיליון הפעלות · צילום מצב מעוגל, 7.12.2026 (vidIQ).','חדשות 13 · הדרך ל־StartOn','כתבת ״העולם הבוקר״ על העזיבה מהמשטרה והחזרה לשכונה · 22.5.2022.','TikTok · עברית וקווקזית','סרטון מקורי · 91,170 צפיות בצילום המצב של Metricool מ־6.12.2026.','עוד רגעים מוכרים','פוסטים ותגובות','סיקור והפצות','כל ארכיון הפרסומים','כל הפרופילים'],
 en:['Instagram · Height and dating','About 1.2 million plays, rounded snapshot on 7 Dec 2026 (vidIQ).','Channel 13 News · The road to StartOn','Morning show coverage of leaving the police and returning to the neighborhood · 22 May 2022.','TikTok · Hebrew and Caucasian languages','Original video · 91,170 views in the 6 Dec 2026 Metricool snapshot.','More familiar moments','Posts and comments','Coverage and reposts','Full publication archive','All profiles'],
 ru:['Instagram · Рост и отношения','Около 1,2 млн воспроизведений, округлённые данные на 7.12.2026 (vidIQ).','Новости 13-го канала · Путь к StartOn','Сюжет об уходе из полиции и возвращении в родной район · 22.05.2022.','TikTok · Иврит и кавказская речь','Моё видео · 91 170 просмотров по данным Metricool на 6.12.2026.','Другие знакомые эпизоды','Публикации и комментарии','СМИ и перепубликации','Полный архив публикаций','Все профили'],
 ar:['إنستغرام · الطول والعلاقات','نحو 1.2 مليون تشغيل، رقم تقريبي في 7 ديسمبر 2026 (vidIQ).','أخبار القناة 13 · الطريق إلى StartOn','تقرير عن مغادرة الشرطة والعودة إلى الحي · 22 مايو 2022.','تيك توك · العبرية ولهجات القوقاز','فيديو أصلي · 91,170 مشاهدة في لقطة Metricool بتاريخ 6 ديسمبر 2026.','لحظات أخرى مألوفة','المنشورات والتعليقات','التغطية وإعادة النشر','أرشيف المنشورات الكامل','كل الحسابات']
};
const recognitionArchiveSources=[
 'https://www.instagram.com/reel/C-Is_PmMEZB/',
 'https://13tv.co.il/item/news/haolam-haboker/season-01/clips/u0uoy-903061791/',
 'https://www.tiktok.com/@igor.vepretski/video/7704679704673996053',
];
const recognitionArchivePaths=['influence/#meta-standouts','influence/#external-echoes','library/#publication-atlas','go/#public-profiles'];
// Historical observations are not live counters. A missing exact permalink
// links to the existing evidence archive rather than impersonating the source.
const viralRecognitionCopy={
 he:{label:'VIRAL ALL TIME · שיאים מתועדים (ארכיון חלקי)',special:['The Special Ingredient · Instagram','213,000 צפיות · פרסום מקורי · יצוא נתוני החשבון 20.04.2026 · כתובת הריל בשחזור; לרשומת הארכיון'],linkedin:['נתי זרצקי · LinkedIn','126 תגובות · הפצה חיצונית · תועד במחקר 09.12.2026; 192 תגובות־רגש בצילום מצב 06.12.2026'],joy:'5.13 מיליון צפיות · NAWAN1, הפצה חיצונית · 5,132,272 בתיעוד 19.08.2026; צילום מצב נוסף: 5,132,419 ב־07.12.2026 (vidIQ).',height:'כ־1.2 מיליון הפעלות · @igor.vepretski, מקורי · אינדקס מעוגל 07.12.2026; ניגון לא אומת ישירות.',father:'4,124 תגובות־רגש · סטטוסים מצייצים, הפצה חיצונית · צילום מצב 08.2026; 148 תגובות, 26 שיתופים.',excel:'129.7 אלף צפיות · Igor Vepretski ורון נשר · 129,728 ב־05.12.2026; צילום מצב נוסף: 129,731 ב־07.12.2026 (vidIQ).'},
 en:{label:'VIRAL ALL TIME · documented peaks (partial archive)',special:['The Special Ingredient · Instagram','213,000 views · original post · owner export 20 Apr 2026 · exact reel URL unresolved; open archive record'],linkedin:['Natan Zaretsky · LinkedIn','126 comments · external publication · documented 9 Dec 2026; 192 reactions in 6 Dec 2026 snapshot'],joy:'5.13 million views · NAWAN1, external post · 5,132,272 on 19 Aug 2026; separate snapshot: 5,132,419 on 7 Dec 2026 (vidIQ).',height:'About 1.2 million plays · @igor.vepretski, original · rounded index 7 Dec 2026; playback not directly verified.',father:'4,124 reactions · Statustim Metzaytzim, external repost · Aug 2026 snapshot; 148 comments, 26 shares.',excel:'129.7K views · Igor Vepretski and Ron Nesher · 129,728 on 5 Dec 2026; separate snapshot: 129,731 on 7 Dec 2026 (vidIQ).'},
 ru:{label:'VIRAL ALL TIME · подтверждённые пики (неполный архив)',special:['The Special Ingredient · Instagram','213 000 просмотров · оригинал · выгрузка автора 20.04.2026 · точная ссылка не найдена; запись архива'],linkedin:['Натан Зарецкий · LinkedIn','126 комментариев · внешняя публикация · зафиксировано 09.12.2026; 192 реакции в снимке 06.12.2026'],joy:'5,13 млн просмотров · NAWAN1, внешняя публикация · 5 132 272 на 19.08.2026; отдельный снимок: 5 132 419 на 07.12.2026 (vidIQ).',height:'Около 1,2 млн воспроизведений · @igor.vepretski, оригинал · округлённый индекс 07.12.2026; воспроизведение не проверено напрямую.',father:'4 124 реакции · Statustim Metzaytzim, внешняя публикация · снимок 08.2026; 148 комментариев, 26 репостов.',excel:'129,7 тыс. просмотров · Игорь Вепрецкий и Рон Нешер · 129 728 на 05.12.2026; отдельный снимок: 129 731 на 07.12.2026 (vidIQ).'},
 ar:{label:'VIRAL ALL TIME · أبرز الأرقام الموثقة (أرشيف جزئي)',special:['The Special Ingredient · Instagram','213,000 مشاهدة · منشور أصلي · تصدير الحساب 20.04.2026 · رابط الفيديو الدقيق غير مستعاد؛ سجل الأرشيف'],linkedin:['Natan Zaretsky · LinkedIn','126 تعليقًا · منشور خارجي · موثق 09.12.2026؛ 192 تفاعلًا في لقطة 06.12.2026'],joy:'5.13 مليون مشاهدة · NAWAN1، منشور خارجي · 5,132,272 في 19.08.2026؛ لقطة منفصلة: 5,132,419 في 07.12.2026 (vidIQ).',height:'نحو 1.2 مليون تشغيل · @igor.vepretski، أصلي · مؤشر تقريبي 07.12.2026؛ لم يُتحقق مباشرة من التشغيل.',father:'4,124 تفاعلًا · Statustim Metzaytzim، إعادة نشر خارجية · لقطة 08.2026؛ 148 تعليقًا و26 مشاركة.',excel:'129.7 ألف مشاهدة · إيغور فيبريتسكي ورون نيشر · 129,728 في 05.12.2026؛ لقطة منفصلة: 129,731 في 07.12.2026 (vidIQ).'}
};
export function recognitionPanel(locale){
 const t=recognitionCopy[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 const records=recognitionSources.map((url,i)=>[url,recognitionImages[i],t[2+i*2],t[3+i*2]]).concat(recognitionExtraSources.map(([url,img],i)=>[url,img,...recognitionExtra[locale][i]]));
 const a=recognitionArchive[locale];
 const featured=recognitionArchiveSources.map((url,i)=>[url,'',a[i*2],a[i*2+1]]);
 const v=viralRecognitionCopy[locale];
 records[0][3]=v.joy;featured[0][3]=v.height;records[7][3]=v.father;records[6][3]=v.excel;
 const special=[prefix+'influence/#meta-standouts','',...v.special];
 const linkedin=['https://www.linkedin.com/posts/nati-zaretsky_%D7%A4%D7%92%D7%A9%D7%AA%D7%99-%D7%A1%D7%9C%D7%91-%D7%9E%D7%90%D7%9E%D7%99%D7%A0%D7%99%D7%9D-%D7%9E%D7%93%D7%95%D7%91%D7%A8-%D7%91igor-vepretski-activity-6977884403410563072-1izE','',...v.linkedin];
 const lead=[records[4],records[5],records[1],featured[1],records[0],featured[0]],rest=[special,records[6],records[7],featured[2],records[2],linkedin,records[3]];
 const momentsLabel={"he":"רגעים משמעותיים · ראיונות, כתבות והשפעה","en":"Defining moments · interviews, press and impact","ru":"Ключевые моменты · интервью, пресса и влияние","ar":"لحظات مفصلية · مقابلات وصحافة وتأثير"}[locale];
 const card=([url,img,title,desc])=>'<li><a href="'+url+'"'+(url.startsWith('/')?'':' target="_blank" rel="noopener noreferrer"')+'>'+(img?'<img src="'+img+'" alt="'+esc(title)+'" width="480" height="360" loading="lazy" decoding="async">':'')+'<strong>'+esc(title)+' <span aria-hidden="true">↗</span></strong><small>'+esc(desc)+'</small></a></li>';
 return '<aside class="human-recognition" data-human-recognition aria-labelledby="human-recognition-title"><h2 id="human-recognition-title">'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p><h3 class="viral-recognition-label">'+esc(momentsLabel)+'</h3><ul>'+lead.map(card).join('')+'</ul><details><summary>'+esc(a[6])+'</summary><h3>'+esc(v.label)+'</h3><ul>'+rest.map(card).join('')+'</ul></details><nav aria-label="'+esc(t[10])+'">'+recognitionArchivePaths.map((path,i)=>'<a href="'+prefix+path+'">'+esc(a[7+i])+' ↗</a>').join('')+'</nav><a class="human-recognition-more" href="'+prefix+'influence/">'+esc(t[10])+' ↗</a><p class="human-recognition-note">'+esc(t[11])+'</p></aside>';
}
const recognitionStyle='<style data-human-recognition-style>.human-recognition{margin:1.15rem 0;padding:clamp(.75rem,2vw,1.1rem);border:1px solid #bcb4a4;border-radius:12px;background:#fffaf0;color:#222b25;text-align:start;min-width:0}.human-recognition h2{font-size:clamp(1.35rem,2.6vw,2rem)!important;line-height:1.2;margin:0 0 .5rem!important;color:#222b25!important;letter-spacing:normal}.human-recognition p{font-size:.94rem;line-height:1.55;margin:.35rem 0 .7rem;color:#344438!important}.human-recognition ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.4rem;list-style:none;margin:0 0 .7rem;padding:0}.human-recognition li{min-width:0;margin:0}.human-recognition li a{display:flex;flex-direction:column;gap:.25rem;min-height:44px;padding:.55rem .6rem;border:1px solid #d4cbbb;border-radius:7px;text-decoration:none;color:#354a32!important;overflow-wrap:anywhere}.human-recognition li img{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#e7e0d4;border-radius:4px;display:block}.human-recognition li:first-child strong{font-size:1.06rem}.human-recognition li:first-child a{border-color:#8c9a7e;background:#eef2e7}.human-recognition strong{font-size:.92rem;line-height:1.3;color:#354a32!important}.human-recognition small{font-size:.8rem;line-height:1.4;color:#475246!important}.human-recognition a:hover{text-decoration:underline}.human-recognition a:focus-visible{outline:3px solid #456243;outline-offset:2px}.human-recognition-more{display:inline-flex;align-items:center;min-height:44px;font-weight:700;color:#354a32!important}.human-recognition p.human-recognition-note{font-size:.75rem;margin:0;color:#475246!important}.human-recognition details summary{cursor:pointer;padding:.58rem 0;min-height:44px;font-weight:700}.human-recognition nav{display:flex;flex-wrap:wrap;gap:0 .7rem;margin-top:.3rem}.human-recognition nav a{display:inline-flex;align-items:center;min-height:44px;font-size:.83rem;text-decoration:underline;color:#354a32!important}.human-recognition summary:focus-visible{outline:3px solid #456243;outline-offset:2px}@media(max-width:700px){.human-recognition ul{grid-template-columns:1fr}.human-recognition li a:has(img){display:grid;grid-template-columns:minmax(72px,30%) minmax(0,1fr);align-items:start;column-gap:.6rem}.human-recognition li img{grid-row:1/span 2}.human-recognition li strong,.human-recognition li small{min-width:0}}</style>';

const premiereCopy={"he":["רגעים שעיצבו את חיי","לכל הרגעים","ערוץ 13","ערוץ 14","בבית הנשיא","שער העיתון","שנות השירות","מיינדסט"],"en":["Moments that shaped my life","Explore all moments","Channel 13","Channel 14","President’s Residence","On the front page","Years of service","Mindset"],"ru":["Моменты, изменившие мою жизнь","Все моменты","13-й канал","14-й канал","В резиденции президента","На первой полосе","Годы службы","Mindset"],"ar":["لحظات صنعت حياتي","كل اللحظات","القناة 13","القناة 14","في مقر الرئيس","على الصفحة الأولى","سنوات الخدمة","Mindset"]};
const premiereRows=[["/assets/recordings/AE5hDzLM5XU.webp","https://www.youtube.com/watch?v=AE5hDzLM5XU","video"],["/assets/recordings/O3v309CA4ao.webp","https://www.youtube.com/watch?v=O3v309CA4ao","video"],["/assets/starton-original-20261211/starton-president-hall.webp","https://www.izi.co.il/app/assets/images/uploads_album/e18fcb6477/297227868_101515722676064_9027628710241410207_n.jpg","photo"],["/assets/legacy-public-events-20261211/legacy-holon-newspaper-cover.webp","https://holon.mynet.co.il/local_news/article/hjxqegkiq","press"],["/assets/service-archive-20261208/police-archive.webp","#service-visual-gallery","photo"],["/assets/recordings/NX5NHRfDNUQ.webp","https://www.youtube.com/watch?v=NX5NHRfDNUQ","video"]];
const premiereStyle="<style data-life-premiere-style>\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]{background:#111318!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:clamp(10px,2vw,24px)!important;gap:18px!important;grid-template-rows:repeat(5,auto)!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.life-premiere{grid-area:1/1/2/3!important;min-width:0;display:block!important;color:#f8f5ef;background:#111318;padding:0;overflow:hidden}\n.life-premiere>header{display:flex;align-items:end;justify-content:space-between;gap:12px;padding:10px 0 14px;border:0!important;background:transparent!important}\n.life-premiere>header h2{font-family:inherit!important;color:#f8f5ef!important;line-height:1.12!important;font-size:clamp(24px,4vw,48px)!important;letter-spacing:-.025em!important;margin:0!important}\n.life-premiere>header>a{font-size:13px;font-weight:700;color:#f5d390!important;text-decoration:underline;text-underline-offset:4px;flex-shrink:0}\n.life-premiere-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(2,clamp(160px,16vw,225px));gap:7px}\n.life-premiere-grid>a{position:relative;display:block;isolation:isolate;min-width:0;overflow:hidden;background:#22252b;color:white!important;border:0!important;border-radius:3px;text-decoration:none!important}\n.life-premiere-grid>a:first-child{grid-area:1/1/3/4}\n.life-premiere-grid>a:nth-child(2){grid-area:1/4/2/6}\n.life-premiere-grid>a:nth-child(3){grid-area:1/6/2/7}\n.life-premiere-grid>a:nth-child(4){grid-area:2/4/3/5}\n.life-premiere-grid>a:nth-child(5){grid-area:2/5/3/6}\n.life-premiere-grid>a:nth-child(6){grid-area:2/6/3/7}\n.life-premiere-grid>a img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-height:none!important;object-fit:cover!important;object-position:center!important;filter:none!important;border-radius:0!important}\n.life-premiere-grid>a::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.88),transparent 60%);z-index:1;pointer-events:none}\n.life-premiere-grid>a>span{position:absolute;z-index:2;bottom:12px;inset-inline:12px;display:flex;justify-content:space-between;align-items:center;gap:5px;font-weight:750;font-size:clamp(13px,1.6vw,22px);line-height:1.2;color:#fff!important}\n.life-premiere-grid>a:first-child>span{font-size:clamp(21px,3vw,38px)}\n.life-premiere-grid>a[data-premiere-kind=press] img{object-fit:contain!important;background:#29292a}\n.life-premiere-grid>a:focus-visible{outline:3px solid #f5d390;outline-offset:-3px}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.hero-copy{grid-area:2/1/3/2!important;min-height:0!important;padding:16px!important;background:transparent!important;align-self:center!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.hero-copy h1{font-size:clamp(32px,4vw,58px)!important;line-height:1.05!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.portrait{grid-area:2/2/3/3!important;min-height:0!important;max-height:280px!important;background:transparent!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.portrait img{max-height:220px!important;aspect-ratio:auto!important;object-fit:contain!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.human-recognition{grid-area:3/1/4/3!important;background:transparent!important;padding:16px 0!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.human-recognition>ul{grid-template-columns:repeat(3,minmax(0,1fr))!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.human-recognition>ul>li{grid-column:auto!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.human-recognition>ul>li a{display:flex!important;background:transparent!important;border:0!important;padding:0!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.human-recognition>ul>li img{max-height:140px!important;object-fit:contain!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.human-recognition>ul>li strong{font-size:1rem!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.human-reel{grid-area:4/1/5/3!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.living-worlds{grid-area:5/1/6/3!important}\n@media(max-width:760px){\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]{grid-template-columns:minmax(0,1fr) minmax(0,90px)!important;gap:9px!important}\n.life-premiere>header{align-items:center;padding:4px 0 10px}\n.life-premiere>header h2{font-size:22px!important}\n.life-premiere>header>a{font-size:11px}\n.life-premiere-grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:190px 106px 106px 106px;gap:5px}\n.life-premiere-grid>a:first-child{grid-area:1/1/2/3}\n.life-premiere-grid>a:nth-child(2){grid-area:2/1/3/2}\n.life-premiere-grid>a:nth-child(3){grid-area:2/2/3/3}\n.life-premiere-grid>a:nth-child(4){grid-area:3/1/4/2}\n.life-premiere-grid>a:nth-child(5){grid-area:3/2/4/3}\n.life-premiere-grid>a:nth-child(6){grid-area:4/1/5/3;height:auto}\n.life-premiere-grid>a>span{bottom:7px;inset-inline:7px;font-size:13px}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.hero-copy{grid-area:2/1/3/2!important;padding:8px 0!important;max-width:100%!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.hero-copy h1{font-size:30px!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.portrait{grid-area:2/2/3/3!important;max-height:130px!important;align-self:start!important;margin:12px 0 0!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.portrait img{max-height:100px!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.portrait figcaption{font-size:9px!important;padding:3px!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.human-recognition>ul{grid-template-columns:repeat(2,minmax(0,1fr))!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.living-worlds .living-worlds-track{grid-template-columns:repeat(2,minmax(0,1fr))!important}\nhtml[data-7ya-locale] body.home-page #home.hero[data-human-cut]>.living-worlds .living-world-image img{max-height:115px!important}\n}\n\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]{display:block!important;min-height:0!important;height:auto!important;overflow:visible!important;background:#111318!important;border:0!important;box-shadow:none!important;border-radius:0!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.life-premiere-identity{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,240px);align-items:center;gap:20px;padding:22px 0;margin:0;width:100%;min-width:0}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.hero-copy,html[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.portrait{position:relative!important;inset:auto!important;transform:none!important;grid-area:auto!important;min-height:0!important;height:auto!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;background:transparent!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.hero-copy h1{font-size:clamp(32px,4vw,55px)!important;line-height:1.1!important;letter-spacing:normal!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.hero-copy .human-deck{font-size:clamp(15px,1.6vw,22px)!important;line-height:1.35!important;margin:6px 0!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.hero-copy .actions{display:flex!important;flex-wrap:wrap!important;gap:8px!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.portrait img{max-height:220px!important;min-height:0!important;aspect-ratio:auto!important;object-fit:contain!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>:is(.human-recognition,.human-reel,.living-worlds){position:relative!important;inset:auto!important;transform:none!important;display:block!important;width:100%!important;max-width:none!important;min-width:0!important;margin:12px 0!important;padding:14px 0!important;box-sizing:border-box!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.human-reel{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:7px!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.living-worlds{padding:16px!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.living-worlds .living-worlds-track{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.living-worlds .living-world-image img{height:120px!important;max-height:120px!important;object-fit:cover!important}\n@media(max-width:760px){\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.life-premiere-identity{grid-template-columns:minmax(0,1fr) 90px;align-items:start;gap:8px;padding:12px 0}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.hero-copy h1{font-size:29px!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.portrait img{max-height:100px!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout] .life-premiere-identity>.portrait figcaption{font-size:9px!important;padding:3px!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.living-worlds .living-worlds-track{grid-template-columns:repeat(2,minmax(0,1fr))!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.living-worlds .living-world-image img{height:95px!important;max-height:95px!important}\nhtml[data-7ya-locale] body.home-page main #home.hero[data-first-fold-life][data-human-cut][data-premiere-layout]>.human-recognition>ul{grid-template-columns:repeat(2,minmax(0,1fr))!important}\n}\n</style>";
export function lifePremiere(locale){const l=premiereCopy[locale];return '<div class="life-premiere" data-life-premiere><header><h2>'+esc(l[0])+'</h2><a href="#life-media-route">'+esc(l[1])+' &#8595;</a></header><div class="life-premiere-grid">'+premiereRows.map(([src,url,kind],i)=>'<a data-premiere-kind="'+kind+'" href="'+esc(url)+'"'+(url.startsWith("#")?"":' target="_blank" rel="noopener noreferrer"')+'><img src="'+src+'" alt="" decoding="async" ' +(i===0?'fetchpriority="high"':'loading="lazy"')+'><span>'+esc(l[i+2])+' <b aria-hidden="true">'+(kind==="video"?"&#9654;":"&#8599;")+'</b></span></a>').join("")+'</div></div>';}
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
 const serviceLabel={he:'שנות השירות בתמונות',en:'Service years in pictures',ru:'Годы службы в фотографиях',ar:'سنوات الخدمة بالصور'}[locale];
 const servicePreview='<a class="human-service-preview" href="#service-visual-gallery"><img src="/assets/service-archive-20261208/police-archive.webp" width="1120" height="1400" alt="" loading="lazy" decoding="async"><span>'+esc(serviceLabel)+' ↗</span></a>';
 const albumLabel={he:'אלבום החיים בתמונות',en:'Life in pictures',ru:'Жизнь в фотографиях',ar:'الحياة بالصور'}[locale];
 const albumLink='<a href="#life-media-route">'+esc(albumLabel)+' ↓</a>';
 const extra='<div class="human-paths">'+albumLink+servicePreview+serviceJump(locale)+'<a href="'+prefix+'starton/">'+esc(l[5])+' ↗</a><a href="'+prefix+'chat/">'+esc(l[6])+' ↗ <small>'+esc(l[7])+'</small></a></div>';
 return hero.replace('data-first-fold-life','data-first-fold-life data-human-cut="v3" data-premiere-layout')
 .replace(/(<p class="eyebrow">)[\s\S]*?(<\/p>)/,(_,a,b)=>a+'7YA · THE HUMAN CUT'+b)
 .replace(/(<h1 id="home-title">)[\s\S]*?(<\/h1>)/,(_,a,b)=>a+esc(l[0])+b)
 .replace(/(<p class="mobile-home-intro">)/, '<p class="human-deck">'+esc(l[1])+'</p>$1')
 .replace(/(<\/div>)(\s*<figure class="portrait">)/,extra+'$1$2')
 .replace(/(<div class="hero-copy"(?:\s[^>]*?)?>)/,lifePremiere(locale)+viralFront(locale)+'<div class="life-premiere-identity">$1')
 .replace('</figure>','</figure></div>'+recognitionPanel(locale)+montage+livingWorlds(locale));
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
 return html.replace(main[0],()=>main[0].replace(body,()=>out)).replace('</head>',style+albumStyle+serviceStyle+livingStyle+recognitionStyle+premiereStyle+viralFrontStyle+'</head>').replace('</body>',runtime(locale)+'</body>');
}
export async function installCompactExperience(out){
 for(const locale of Object.keys(copy)){
  const file=path.join(out,locale==='he'?'':locale,'index.html');
  await fs.writeFile(file,compactHomepage(await fs.readFile(file,'utf8'),locale));
 }
}
