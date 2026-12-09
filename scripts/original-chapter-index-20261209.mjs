import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const locales=['he','en','ru','ar'];
const read=async name=>JSON.parse(await fs.readFile(new URL('../data/'+name,import.meta.url),'utf8'));
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={
he:['פרקי החיים דרך המקורות','כל תצלום וסרטון מוביל לפרסום או למוצג המקורי.','למקור','לפרק המלא','אין עדיין מדיה מאושרת לפרק זה.','בחזרה למסע החיים'],
en:['Life chapters, through the originals','Each image and film leads to its original publication or exhibit.','Original source','Full chapter','No cleared media is available for this chapter yet.','Explore the journey'],
ru:['Главы жизни в первоисточниках','Каждое изображение и видео ведёт к оригинальной публикации или экспонату.','Первоисточник','Вся глава','Для этой главы пока нет разрешённых материалов.','Путь жизни'],
ar:['فصول الحياة عبر المصادر الأصلية','تقود كل صورة وفيديو إلى المنشور أو المعروض الأصلي.','المصدر الأصلي','الفصل الكامل','لا توجد وسائط مجازة لهذا الفصل بعد.','استكشف الرحلة']
};
const css="<style data-original-chapter-index> .original-chapter-index{box-sizing:border-box;width:min(calc(100% - 1.5rem),82rem);margin:clamp(1.2rem,3vw,3rem) auto;padding:clamp(.6rem,2vw,1.5rem);background:#131817;color:#f4efdf;border-radius:0;overflow:hidden}.original-chapter-index *{box-sizing:border-box;min-width:0}.original-chapter-index h2,.original-chapter-index h3,.original-chapter-index a,.original-chapter-index figcaption strong{color:#f4efdf!important}.original-chapter-index header{padding:clamp(.8rem,3vw,2rem) 0}.original-chapter-index h2{font-size:clamp(2rem,5vw,4rem);line-height:1.06;margin:0 0 .55rem;letter-spacing:-.035em}.original-chapter-index header p,.original-chapter-index figcaption,.original-chapter-index .chapter-gap{color:#c5cec8!important;line-height:1.5}.original-chapter-index .chapter-row{border-top:1px solid #53615a;padding:1.4rem 0;scroll-margin-top:5rem}.original-chapter-index .chapter-row h3{font-size:clamp(1.5rem,3vw,2.5rem);margin:0 0 1rem}.original-chapter-index .chapter-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(.65rem,2vw,1.5rem);align-items:start}.original-chapter-index figure{margin:0;background:transparent;border:0;border-radius:0;overflow:hidden}.original-chapter-index figure:first-child:last-child{grid-column:1/-1;max-width:100%}.original-chapter-index img{display:block;width:100%;height:auto;max-height:36rem;aspect-ratio:4/3;object-fit:contain;background:#202825;filter:none!important;opacity:1!important}.original-chapter-index figcaption{padding:.8rem 0 1.2rem;font-size:1rem}.original-chapter-index figcaption strong{display:block;font-size:clamp(1.05rem,2vw,1.6rem);line-height:1.25}.original-chapter-index a{min-height:44px;display:inline-flex;align-items:center;text-underline-offset:4px}.original-chapter-index figure>a{display:block;min-height:0;position:relative}.original-chapter-index figure[data-media-kind=video]>a:after{content:\"\\25B6\";position:absolute;inset-inline-end:1rem;bottom:1rem;background:#131817;color:#fff;padding:.5rem .8rem;border:1px solid #fff;border-radius:99px;pointer-events:none}.original-chapter-index a:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:repeat(12,minmax(0,1fr))}.original-chapter-index[data-home-chapters] figure{grid-column:span 6}.original-chapter-index[data-home-chapters] figure:nth-child(3n+1){grid-column:span 7}.original-chapter-index[data-home-chapters] figure:nth-child(3n+2){grid-column:span 5}.original-chapter-index[data-home-chapters] figure:nth-child(3n){grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center;gap:1.5rem}.original-chapter-index[data-home-chapters] figure[data-media-kind=photo] img{aspect-ratio:auto;max-height:35rem}.original-chapter-index .chapter-gap{font-size:1rem;margin:.4rem 0}.original-chapter-index .chapter-credit{display:block;font-size:.85rem;margin-top:.4rem;overflow-wrap:anywhere}@media(max-width:700px){.original-chapter-index .chapter-grid,.original-chapter-index[data-home-chapters] .chapter-grid{grid-template-columns:minmax(0,1fr)}.original-chapter-index[data-home-chapters] figure:nth-child(n){grid-column:1/-1;display:block}.original-chapter-index img{max-height:28rem}.original-chapter-index figcaption{padding:.65rem 0 1rem}} </style>";
export async function installOriginalChapterIndex(out){
 const [manifest,home,journey]=await Promise.all(['public-media.json','home-editorial.json','journey-chapters.json'].map(read));
 const map=new Map(manifest.records.map(r=>[r.id,r]));
 assert.equal(map.size,manifest.records.length);
 const hashes=new Set();
 for(const r of map.values()){
   assert.ok(['owned','cc0','external-citation'].includes(r.rights));
   assert.ok(r.src.startsWith('/assets/')&&!r.src.includes('..'));
   assert.ok(r.caption_he&&r.caption_en);
   const bytes=await fs.readFile(path.join(out,r.src.slice(1)));
   assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),r.sha256,r.id);
   assert.ok(!hashes.has(r.sha256),'Duplicate media bytes: '+r.id); hashes.add(r.sha256);
 }
 assert.equal(home.chapters.length,6);assert.equal(journey.chapters.length,7);
 for(const l of locales){
 const prefix=l==='he'?'/':'/'+l+'/', t=labels[l];
 const figure=(id,chapter,isHome,featured=false)=>{const r=map.get(id);assert.ok(r,id);const cap=r['caption_'+l],target=isHome?prefix+'journey/#chapter-'+chapter.id:r.source,ext=!isHome&&target.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'';
  return '<figure data-media-kind="'+escape(r.kind)+'" data-original-media-id="'+escape(id)+'"><a href="'+escape(target)+'"'+ext+'><img src="'+escape(r.src)+'" alt="'+escape(cap)+'" width="'+r.width+'" height="'+r.height+'" loading="'+(featured?'eager':'lazy')+'" decoding="async"></a><figcaption><strong>'+escape(isHome?chapter['label_'+l]:cap)+'</strong><span class="chapter-credit" dir="auto">'+escape(isHome?cap:r.credit+(r.date?' · '+r.date:''))+'</span><a href="'+escape(target)+'"'+ext+'>'+escape(isHome?t[3]:t[2])+' ↗</a></figcaption></figure>';
 };
 for(const isHome of [true,false]){
  const file=path.join(out,l==='he'?'':l,isHome?'':'journey','index.html');let h=await fs.readFile(file,'utf8');
  const rows=isHome?'<div class="chapter-grid">'+home.chapters.flatMap((c,i)=>c.items.map((id,j)=>figure(id,c,true,i===0&&j===0))).join('')+'</div>':journey.chapters.map(c=>'<div class="chapter-row" id="chapter-'+c.id+'"><h3>'+escape(c['label_'+l])+'</h3>'+(c.items.length?'<div class="chapter-grid">'+c.items.map(id=>figure(id,c,false)).join('')+'</div>':'<p class="chapter-gap">'+escape(t[4])+'</p>')+'</div>').join('');
  const block='<section class="original-chapter-index" id="original-chapters" '+(isHome?'data-home-chapters':'data-journey-chapters')+' aria-labelledby="original-chapters-title"><header><h2 id="original-chapters-title">'+escape(t[0])+'</h2><p>'+escape(t[1])+'</p></header>'+rows+'</section>';
  assert.ok(h.includes('</main>')&&h.includes('</head>'));
  assert.ok(!h.includes('id="original-chapters"'));
  // Place the originals directly after the existing hero, without cutting nested sections.
  const start=h.search(isHome?/<section\b[^>]*\bid="home"[^>]*>/i:/<section\b[^>]*\bclass="shell hero"[^>]*>/i);
  let boundary=-1;
  if(start>=0){let depth=0;const tags=/<\/?section\b[^>]*>/gi;tags.lastIndex=start;let m;while((m=tags.exec(h))){depth+=m[0].startsWith('</')?-1:1;if(depth===0){boundary=tags.lastIndex;break;}}}
  if(boundary<0){const main=h.match(/<main\b[^>]*>/i);assert.ok(main,'main opening');boundary=main.index+main[0].length;}
  const frontIds=['studio-portrait','police-photo','return-interview','starton-video'];
  const front='<div class="seven-album-opening" data-seven-album-opening aria-label="'+escape(t[0])+'">'+frontIds.map(id=>{const r=map.get(id);assert.ok(r,id);return '<a href="#original-chapters"><img src="'+escape(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+escape(r['caption_'+l])+'" loading="eager" decoding="async"><span>'+escape(r['caption_'+l])+'</span></a>';}).join('')+'</div>';
  const frontCss='<style data-seven-album-opening-css>.seven-album-opening{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;width:min(100%,82rem);margin:0 auto;background:#131817;box-sizing:border-box;padding:4px}.seven-album-opening>a{position:relative;min-width:0;display:block!important;overflow:hidden;color:#fff!important;isolation:isolate}.seven-album-opening img{display:block!important;width:100%!important;height:clamp(112px,20vw,290px)!important;object-fit:cover!important;object-position:center;opacity:1!important;filter:none!important}.seven-album-opening span{display:block;position:absolute;inset-inline:0;bottom:0;padding:.45rem;background:linear-gradient(transparent,rgba(0,0,0,.94));color:#fff;font-size:clamp(.72rem,1.4vw,1rem);line-height:1.25;text-shadow:0 1px 3px #000}.seven-album-opening a:focus-visible{outline:3px solid #f1cb81;outline-offset:-3px}@media(max-width:700px){.seven-album-opening{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-album-opening img{height:clamp(100px,30vw,190px)!important}}</style>';
  const recognitionLead={
   he:['איגור ופרצקי','הפנים מוכרות לכם?','סרטונים ויראליים · טלוויזיה · מוזיקה · סיפורים אישיים','5,132,419 צפיות בפרסום חיצוני','לגלות מאיפה מכירים אותי','צילום מצב 7.12.2026 · vidIQ · לא אנשים ייחודיים'],
   en:['Igor Vepretski','Do I look familiar?','Viral videos · television · music · personal stories','5,132,419 views on an external post','Discover where you may know me from','Snapshot 7 Dec 2026 · vidIQ · not unique people'],
   ru:['Игорь Вепрецкий','Лицо кажется знакомым?','Вирусные видео · телевидение · музыка · личные истории','5 132 419 просмотров внешнего видео','Откуда вы можете меня знать','Снимок 7.12.2026 · vidIQ · не уникальные зрители'],
   ar:['إيغور فيبريتسكي','هل يبدو وجهي مألوفًا؟','فيديوهات واسعة الانتشار · التلفزيون · الموسيقى · قصص شخصية','5,132,419 مشاهدة لمنشور خارجي','اكتشف أين ربما رأيتني','لقطة 7 ديسمبر 2026 · vidIQ · ليست لأشخاص فريدين']
  }[l];
  const recognitionChoices={
   he:[['ויראלי','Joy stick · NAWAN1'],['טלוויזיה','ערוץ 13 · הונאת קשישים'],['מוזיקה','מת על אקסל · 129,731 צפיות'],['סיפור אישי','אבהות · הידברות']],
   en:[['Viral video','Joy stick · NAWAN1'],['Television','Channel 13 · fraud against older people'],['Music','Met Al Excel · 129,731 views'],['Personal story','Fatherhood · Hidabroot']],
   ru:[['Вирусное видео','Joy stick · NAWAN1'],['Телевидение','13-й канал · мошенничество'],['Музыка','Met Al Excel · 129 731 просмотр'],['Личная история','Отцовство · Hidabroot']],
   ar:[['فيديو واسع الانتشار','Joy stick · NAWAN1'],['التلفزيون','القناة 13 · الاحتيال على كبار السن'],['الموسيقى','Met Al Excel · 129,731 مشاهدة'],['قصة شخصية','الأبوّة · Hidabroot']]
  }[l];
  const choiceSources=[
   ['https://www.youtube.com/shorts/k9haTADKG3M','/assets/recordings/k9haTADKG3M.jpg'],
   [map.get('channel13-interview').source,map.get('channel13-interview').src],
   [map.get('music-excel').source,map.get('music-excel').src],
   ['https://www.hidabroot.org/article/1179015','']
  ];
  const choices='<nav class="seven-recognition-choices" aria-label="'+escape(recognitionLead[4])+'">'+choiceSources.map(([url,img],i)=>'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+(img?'<img src="'+escape(img)+'" alt="" width="480" height="360" loading="eager" decoding="async">':'')+'<span><small>'+escape(recognitionChoices[i][0])+'</small><strong>'+escape(recognitionChoices[i][1])+' ↗</strong></span></a>').join('')+'</nav>';
  const lead='<div class="seven-recognition-lead" data-seven-recognition-lead><img src="'+map.get('studio-portrait').src+'" width="1600" height="1600" alt="" decoding="async" loading="eager"><div><p>'+escape(recognitionLead[0])+'</p><a class="seven-recognition-question" href="#human-recognition-title">'+escape(recognitionLead[1])+' ↗</a><p>'+escape(recognitionLead[2])+'</p><a class="seven-recognition-stat" href="https://www.youtube.com/shorts/k9haTADKG3M" target="_blank" rel="noopener noreferrer">'+escape(recognitionLead[3])+' ↗</a><small>'+escape(recognitionLead[5])+'</small><a class="seven-recognition-jump" href="#human-recognition-title">'+escape(recognitionLead[4])+' ↓</a></div>'+choices+'</div>';
  const leadCss='<style data-seven-recognition-lead-css>.seven-recognition-lead{display:grid!important;grid-template-columns:clamp(96px,23vw,230px) minmax(0,1fr);gap:clamp(.7rem,2.2vw,2rem);align-items:center;width:min(calc(100% - 1.2rem),82rem);box-sizing:border-box;margin:0 auto .6rem;padding:clamp(.6rem,2vw,1.2rem);background:#131817;color:#f4efdf;text-align:start}.seven-recognition-lead img{display:block!important;width:100%!important;height:auto!important;aspect-ratio:1;object-fit:contain;opacity:1!important;filter:none!important}.seven-recognition-lead div{min-width:0}.seven-recognition-lead p{font-size:clamp(.74rem,1.4vw,1.08rem);line-height:1.3;margin:0 0 .3rem;color:#c5cec8!important}.seven-recognition-lead a{display:block;color:#f4efdf!important;line-height:1.22;overflow-wrap:anywhere;text-decoration:none}.seven-recognition-lead .seven-recognition-question{font-size:clamp(1.25rem,3.7vw,3.35rem);font-weight:800;margin-bottom:.4rem}.seven-recognition-lead .seven-recognition-stat{font-size:clamp(.96rem,2.1vw,1.75rem);font-weight:750;color:#f1cb81!important;margin:.4rem 0}.seven-recognition-lead small{display:block;color:#c5cec8!important;font-size:.72rem;line-height:1.35}.seven-recognition-lead .seven-recognition-jump{font-size:.82rem;display:inline-flex;align-items:center;min-height:44px;text-decoration:underline}.seven-recognition-lead a:focus-visible{outline:3px solid #f1cb81;outline-offset:2px}.seven-recognition-choices{grid-column:1/-1;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin:0!important}.seven-recognition-choices a{display:flex;align-items:center;gap:.45rem;padding:.45rem;min-height:64px;box-sizing:border-box;background:#202825;border:1px solid #53615a;min-width:0}.seven-recognition-choices img{flex:0 0 48px;width:48px!important;height:48px!important;object-fit:contain!important;aspect-ratio:1}.seven-recognition-choices span{min-width:0}.seven-recognition-choices strong{display:block;font-size:clamp(.75rem,1.1vw,.95rem);line-height:1.3;color:#f4efdf!important}.seven-recognition-choices small{font-size:.7rem;color:#f1cb81!important}@media(max-width:700px){.seven-recognition-choices{grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem}.seven-recognition-choices a{min-height:66px;padding:.35rem}.seven-recognition-choices img{flex-basis:40px;width:40px!important;height:40px!important}}#human-recognition-title{scroll-margin-top:6rem}@media(max-width:380px){.seven-recognition-lead{grid-template-columns:76px minmax(0,1fr)}}</style>';
  if(isHome&&h.includes('data-human-recognition')){
   h=(h.slice(0,boundary)+front+block+h.slice(boundary)).replace(/<main\b[^>]*>/i,m=>m+lead).replace('</head>',css+frontCss+leadCss+'</head>');
  }else{
   h=(h.slice(0,boundary)+block+h.slice(boundary)).replace(/<main\b[^>]*>/i,m=>m+front).replace('</head>',css+frontCss+'</head>');
  }
  await fs.writeFile(file,h,'utf8');
 }
 const routeMap={"museum":["gallery","roots","police-photo","starton-video","music-bizzi","studio-portrait","channel13-interview","yt-hkz2hKD3RnE","yt-cRdXv2txHwA","yt-s8aZjA0Kc2o","yt-hMe1S0F_9EA","yt-3u9j0U6ugf0","yt-hisArYLNszw","yt-iTIibRHEEDo","yt-qj6HcVSw8_Q","yt-sJhjAUaNF20","yt-nEowNMk5IDc","yt-3_op69h6fbE"],"igor-vepretski":["feature","studio-portrait","first-person-recording","police-photo","return-interview"],"starton":["feature","return-interview","starton-video","starton","neighborhood","yt-hkz2hKD3RnE","yt-cRdXv2txHwA","yt-s8aZjA0Kc2o","yt-hMe1S0F_9EA","yt-3u9j0U6ugf0"],"speaker":["feature","channel13-interview","podcast","radio","interview-nx"],"media":["gallery","channel13-interview","podcast","radio","music-bizzi","music-excel","vibe","yt-iTIibRHEEDo","yt-qj6HcVSw8_Q","yt-sJhjAUaNF20","yt-nEowNMk5IDc","yt-3_op69h6fbE"],"library":["gallery","roots","interview-nx","research-conversation","first-person-recording","channel13-interview","radio","yt-hkz2hKD3RnE","yt-cRdXv2txHwA","yt-s8aZjA0Kc2o","yt-hMe1S0F_9EA","yt-3u9j0U6ugf0","yt-hisArYLNszw","yt-iTIibRHEEDo","yt-qj6HcVSw8_Q","yt-sJhjAUaNF20","yt-nEowNMk5IDc","yt-3_op69h6fbE"],"history":["feature","roots","first-person-recording","police-photo","neighborhood","yt-hisArYLNszw"],"influence":["gallery","channel13-interview","radio","return-interview","music-bizzi","vibe"],"evidence":["evidence","police-cert","police-photo"],"ledger":["evidence","police-cert","police-photo"],"research":["feature","research-conversation","podcast"],"articles":["gallery","channel13-interview","radio","interview-nx"],"go":["gallery","studio-portrait","starton-video","music-bizzi"],"entity":["feature","studio-portrait","first-person-recording"],"7ya":["feature","first-person-recording","studio-portrait","music-bizzi"],"talk":["feature","podcast","radio","channel13-interview"],"create":["feature","music-excel","music-bizzi","vibe"],"ai":["feature","research-conversation","yt-hkz2hKD3RnE"],"response-ai":["gallery","channel13-interview","radio","return-interview"],"contact":["gallery","studio-portrait","first-person-recording"],"radar":["gallery","return-interview","starton-video"],"verify":["evidence","police-cert","police-photo"]};
 // Curated relationships, not new media records or inferred facts. Each route
 // uses the existing checked manifest and gives visitors a context-specific next step.
 const routeContext={
  museum:['רגעים ששמרתי','Moments I kept','Моменты, которые я сохранил','لحظات احتفظت بها','journey/'],
  'igor-vepretski':['האדם שמאחורי השם','The person behind the name','Человек за именем','الإنسان وراء الاسم','journey/'],
  starton:['מהשכונה אל StartOn','From the neighborhood to StartOn','Из района к StartOn','من الحي إلى StartOn','journey/#chapter-starton'],
  speaker:['הקול שלי בשיחות ובבמות','My voice in conversations and on stage','Мой голос в беседах и на сцене','صوتي في الحوارات وعلى المسرح','contact/'],
  media:['לראות ולשמוע את הסיפור','Watch and hear the story','Увидеть и услышать историю','شاهد القصة واستمع إليها','library/'],
  library:['המקורות שמחברים את הסיפור','Sources that connect the story','Источники, связывающие историю','المصادر التي تربط القصة','journey/'],
  history:['זיכרונות, תקופות ומקומות','Memories, periods and places','Воспоминания, эпохи и места','ذكريات وفترات وأماكن','journey/'],
  influence:['איפה הסיפור שלי פגש את הציבור','Where my story met the public','Где моя история встретила публику','أين التقت قصتي بالجمهور','influence/#impact-browser'],
  evidence:['תיעוד שאפשר לבדוק','Records you can examine','Документы, которые можно проверить','سجلات يمكن التحقق منها','verify/'],
  ledger:['המקור מאחורי הרשומה','The source behind the record','Источник за каждой записью','المصدر وراء السجل','evidence/'],
  research:['מהשאלות בחיים לשאלות במחקר','From life questions to research questions','От жизненных вопросов к исследовательским','من أسئلة الحياة إلى أسئلة البحث','library/'],
  articles:['השיחות שמאחורי הכותרות','Conversations behind the headlines','Разговоры за заголовками','الحوارات وراء العناوين','influence/'],
  go:['לאן ממשיכים מכאן','Where to go from here','Куда идти дальше','إلى أين نذهب من هنا','library/'],
  entity:['זהות דרך מקורות','Identity through sources','Личность через источники','الهوية عبر المصادر','igor-vepretski/'],
  '7ya':['החיים שמהם נולדה 7YA','The life behind 7YA','Жизнь, из которой выросла 7YA','الحياة التي نشأت منها 7YA','create/'],
  talk:['לפני השיחה, הנה הקול שלי','Before we talk, hear my voice','Перед разговором — мой голос','قبل أن نتحدث، استمع إلى صوتي','chat/'],
  create:['מיצירה שלי ליצירה שלכם','From my creations to yours','От моего творчества к вашему','من إبداعي إلى إبداعكم','create/#creator-workshop'],
  ai:['חוויה אנושית לפני טכנולוגיה','Human experience before technology','Человеческий опыт прежде технологий','التجربة الإنسانية قبل التقنية','chat/'],
  'response-ai':['קולות הציבור והמקורות שלהם','Public voices and their sources','Голоса публики и их источники','أصوات الجمهور ومصادرها','influence/#external-echoes'],
  contact:['לפני שנפגשים, הכירו את הדרך','Before we meet, discover the journey','Перед встречей познакомьтесь с моим путём','قبل اللقاء، تعرّف على الرحلة','journey/'],
  radar:['מעשייה לשאלת האחריות','From action to accountability','От действий к ответственности','من العمل إلى المساءلة','evidence/'],
  verify:['מפריט הארכיון אל הראיה','From archive item to evidence','От архивного материала к доказательству','من مادة الأرشيف إلى الدليل','evidence/']
 };
 const nextCopy={he:'הצעד הבא',en:'Next step',ru:'Следующий шаг',ar:'الخطوة التالية'};
 const destinationCopy={
 'journey/':['למסע החיים','Explore the journey','Открыть путь жизни','استكشف الرحلة'],
 'journey/#chapter-starton':['לפרק StartOn במסע','Explore the StartOn chapter','Глава StartOn','استكشف فصل StartOn'],
 'contact/':['לתיאום שיחה','Get in touch','Связаться','تواصل معي'],
 'library/':['לחיפוש במקורות','Search the sources','Поиск источников','ابحث في المصادر'],
 'influence/#impact-browser':['לחיפוש בפרסומים ובמדדים','Explore posts and metrics','Публикации и показатели','استكشف المنشورات والمؤشرات'],
 'verify/':['בדקו טענה מול מקורות','Check a claim against sources','Проверить утверждение','تحقق من ادعاء'],
 'evidence/':['למסמכים ולראיות','Explore records and evidence','Документы и доказательства','استكشف السجلات والأدلة'],
 'influence/':['לארכיון ההשפעה','Explore the public archive','Архив общественного отклика','استكشف الأرشيف العام'],
 'igor-vepretski/':['להכיר את איגור','Meet Igor','Познакомиться с Игорем','تعرّف على إيغور'],
 'create/':['להתחיל ליצור','Start creating','Начать создавать','ابدأ الإبداع'],
 'chat/':['לשיחה עם המלווה של 7YA','Talk to the 7YA companion','Диалог с помощником 7YA','تحدث مع مساعد 7YA'],
 'create/#creator-workshop':['בחרו תרגיל יצירה','Choose a creative exercise','Выбрать творческое упражнение','اختر تمرينًا إبداعيًا'],
 'influence/#external-echoes':['לפרסומים של צדדים שלישיים','Explore third-party coverage','Публикации других авторов','استكشف تغطية الجهات الأخرى']
 };
 const routeLabels={"he":["מהארכיון המקורי","למקור","צילום או תצוגה מקדימה של ההקלטה","תיעוד ומקורות"],"en":["From the original archive","Original source","Photograph or recording preview","Records and sources"],"ru":["Из оригинального архива","Первоисточник","Фотография или кадр записи","Документы и источники"],"ar":["من الأرشيف الأصلي","المصدر الأصلي","صورة أو معاينة التسجيل","الوثائق والمصادر"]};
 const routeCss="<style data-seven-route-editorial-css>.seven-route-editorial{width:min(calc(100% - 1.5rem),78rem);margin:1.25rem auto 2rem;padding:clamp(.6rem,2vw,1.5rem);box-sizing:border-box;background:#131817;color:#f4efdf;overflow:hidden}.seven-route-editorial h2{color:#f4efdf!important;font-size:clamp(1.45rem,3vw,2.5rem);line-height:1.12;margin:.2rem 0 1rem}.seven-route-editorial .route-scenes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.5rem,1.5vw,1.25rem);align-items:start}.seven-route-editorial[data-layout=feature] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-route-editorial[data-layout=feature] figure:first-child{grid-column:1/-1}.seven-route-editorial[data-layout=feature] figure:first-child img{max-height:clamp(220px,40vw,460px);object-fit:contain}.seven-route-editorial figure{margin:0;min-width:0}.seven-route-editorial figure>a{display:block;position:relative;color:#f4efdf!important;text-decoration:none}.seven-route-editorial img{width:100%!important;display:block;aspect-ratio:4/3;height:auto;object-fit:contain;max-height:330px;background:#202825;opacity:1!important;filter:none!important}.seven-route-editorial figcaption{padding:.55rem 0 1rem;color:#f4efdf!important;font-size:clamp(.85rem,1.4vw,1.15rem);line-height:1.35}.seven-route-editorial figcaption small{display:block;color:#c5cec8!important;font-size:.75rem;margin:.3rem 0}.seven-route-editorial[data-layout=evidence] .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-route-editorial[data-layout=evidence] img{object-fit:contain;aspect-ratio:auto;max-height:420px}.seven-route-editorial a:focus-visible{outline:3px solid #f1cb81;outline-offset:3px}@media(max-width:600px){.seven-route-editorial .route-scenes{grid-template-columns:repeat(2,minmax(0,1fr))}.seven-route-editorial[data-layout=feature] .route-scenes,.seven-route-editorial[data-layout=evidence] .route-scenes{grid-template-columns:minmax(0,1fr)}.seven-route-editorial[data-layout=gallery] figure:first-child{grid-column:1/-1}}</style>";
 const [archiveLabel,sourceLabel,mediaLabel,evidenceLabel]=routeLabels[l];
 for(const [route,[layout,...ids]] of Object.entries(routeMap)){
  const file=path.join(out,l==='he'?'':l,route,'index.html');let h=await fs.readFile(file,'utf8');
  assert.ok(!h.includes('data-seven-route-editorial'));
  const scenes=ids.map(id=>{const r=map.get(id);assert.ok(r,id);const cap=r['caption_'+l];return '<figure data-route-media-id="'+escape(id)+'"><a href="'+escape(r.source)+'" rel="noopener noreferrer"><img src="'+escape(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+escape(cap)+'" loading="lazy" decoding="async"><figcaption>'+escape(cap)+'<small dir="auto">'+escape(r.credit)+'</small><small>'+escape(sourceLabel)+'</small></figcaption></a></figure>';}).join('');
  const context=routeContext[route];assert.ok(context,route);
  const localeIndex=locales.indexOf(l),title=context[localeIndex],next=prefix+context[4],nextLabel=destinationCopy[context[4]]?.[localeIndex];assert.ok(nextLabel,route);
  const section='<section class="seven-route-editorial" data-seven-route-editorial data-layout="'+layout+'" data-life-context="'+escape(route)+'" aria-labelledby="route-editorial-title"><header><p>'+escape(layout==='evidence'?evidenceLabel:archiveLabel)+'</p><h2 id="route-editorial-title">'+escape(title)+'</h2></header><div class="route-scenes">'+scenes+'</div><nav aria-label="'+escape(nextCopy[l])+'"><a class="route-next" href="'+escape(next)+'">'+escape(nextLabel)+' ↗</a>'+(context[4]!=='journey/'?'<a class="route-next" href="'+prefix+'journey/">'+escape(t[5])+' ↗</a>':'')+'</nav></section>';
  const main=h.match(/<main\b[^>]*>/i);assert.ok(main,route);
  // Keep operational/creative pages usable: their primary controls precede
  // the documentary context. Other existing galleries retain their placement.
  const utility=['create','ai','response-ai','contact','radar','verify'].includes(route);
  const boundary=utility?h.lastIndexOf('</main>'):main.index+main[0].length;
  assert.ok(boundary>main.index,route);
  h=(h.slice(0,boundary)+section+h.slice(boundary)).replace('</head>',routeCss+'<style>.seven-route-editorial>header p{color:#c5cec8!important;margin:0 0 .3rem}.seven-route-editorial nav{display:flex;flex-wrap:wrap;gap:.7rem 1.2rem;border-top:1px solid #53615a;padding-top:.8rem}.seven-route-editorial .route-next{display:inline-flex;align-items:center;min-height:44px;color:#f1cb81!important;text-underline-offset:4px}</style></head>');
  await fs.writeFile(file,h,'utf8');
 }
 }
}
