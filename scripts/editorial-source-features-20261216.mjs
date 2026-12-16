// Editorial source features: real publication excerpts and canonical media only.
import {readFile,writeFile,access} from 'node:fs/promises';
import path from 'node:path';
import {topLevelChildren} from './compact-personal-experience.mjs';
const locales=['he','en','ru','ar'];
const labels=[
 ['מן המקורות','כתבה','ראיון מצולם','ציטוט במקור','למקור המלא','לכל הכתבות והראיונות','יצירה מקורית','טור דעה אישי','קטע וידאו מקורי'],
 ['From the sources','Press','Recorded interview','Original-language excerpt','Full source','All press and interviews','Original work','Personal opinion column','Original video excerpt'],
 ['Из первоисточников','Публикация','Видеоинтервью','Цитата на языке оригинала','Первоисточник','Все публикации и интервью','Оригинальная работа','Авторская колонка','Оригинальное видео'],
 ['من المصادر','مقال','مقابلة مصورة','اقتباس باللغة الأصلية','المصدر الكامل','جميع المقالات والمقابلات','عمل أصلي','مقال رأي شخصي','مقطع فيديو أصلي']
];
const sources={
 screens:{publisher:'Zman Israel · Igor Vepretski',date:'2022-11-10',url:'https://www.zman.co.il/350569/',type:7,titles:['״לבן שלי אין טיקטוק!״','My son does not have TikTok!','У моего сына нет TikTok!','ابني لا يستخدم تيك توك!'],quote:'עלינו להבין שיש לנו אחריות לדעת להשתמש בהן ולשלוט על המושגים',lang:'he'},
 education:{publisher:'Zman Israel · Igor Vepretski',date:'2022-11-27',url:'https://www.zman.co.il/352289/',type:7,titles:['כללי המשחק השתנו — חינוך בעידן המודרני','The rules have changed — modern education','Правила игры изменились — современное образование','تغيرت قواعد اللعبة — التعليم الحديث'],quote:'הרשתות החברתיות הן בעצם זירות קרב על תשומת ליבם של המשתמשים',lang:'he'},
 neighborhood:{media:'neighborhood',publisher:'Igor Vepretski · YouTube',type:2},
 personal:{media:'first-person-recording',publisher:'Igor Vepretski · YouTube',type:8},
 podcast:{media:'podcast',publisher:'Minds in Motion · YouTube',type:2},
 children:{media:'yt-hkz2hKD3RnE',publisher:'Igor Vepretski · YouTube',type:8},
 youth:{media:'portfolio-s6aTBikwhKk',publisher:'Channel 14 · YouTube',type:2},
 fraud2:{media:'portfolio-3XxoBtSL2pg',publisher:'YouTube',type:2},
 community:{media:'portfolio-5SFPoRsI7U8',publisher:'YouTube',type:8},
 dream:{media:'yt-iTIibRHEEDo',publisher:'Igor Vepretski · YouTube',type:8},
 vibe:{media:'vibe',publisher:'Igor Vepretski · YouTube',type:6},

 holon:{publisher:'mynet Holon',date:'2022-05-13',url:'https://holon.mynet.co.il/local_news/article/hjxqegkiq',media:'legacy-holon-newspaper-cover',type:1,titles:['בחזרה לג׳סי כהן','Returning to Jesse Cohen','Возвращение в Джесси Коэн','العودة إلى جيسي كوهين'],quote:'אני לא האמנתי בעצמי אבל מישהו האמין בי',lang:'he'},
 holonVision:{publisher:'mynet Holon',date:'2022-05-13',url:'https://holon.mynet.co.il/local_news/article/hjxqegkiq',media:'legacy-holon-newspaper-cover',type:1,titles:['ההחלטה לשנות כיוון','The decision to change direction','Решение изменить путь','قرار تغيير المسار'],quote:'אני ניזון מההשפעה שלי על אחרים וחולם להותיר חותם',lang:'he'},
 optimist:{publisher:'The Optimist News · Tanusha Narula',date:'2026-09-22',url:'https://theoptimist.news/the-door-is-digital-the-change-is-human/',type:1,titles:['הדלת דיגיטלית, השינוי אנושי','The Door Is Digital, The Change Is Human','Цифровая дверь, человеческие перемены','الباب رقمي والتغيير إنساني'],quote:'technology opens the door; belonging and continuity do the deeper work.',lang:'en'},
 father:{publisher:'Hidabroot · Shira Dabush (Cohen)',date:'2023-02-20',url:'https://www.hidabroot.org/article/1179015',type:1,titles:['אבהות ונוכחות','Fatherhood and presence','Отцовство и присутствие','الأبوة والحضور'],quote:'אבא מושלם - זה אבא ששם',lang:'he'},
 tv:{publisher:'Channel 13 · HaOlam HaBoker',date:'2022-05-22',url:'https://13tv.co.il/item/news/haolam-haboker/season-01/clips/u0uoy-903061791/',media:'portfolio-R_zfXdJ5URU',type:2,titles:['מהמשטרה ליוזמת נוער','From policing to a youth initiative','От полиции к молодёжному проекту','من الشرطة إلى مبادرة للشباب']},
 roots:{media:'roots',publisher:'YouTube · NDI',type:2},
 return:{media:'return-interview',publisher:'Channel 14 · YouTube',type:2},
 fraud:{media:'channel13-interview',publisher:'Channel 13 / YouTube',type:2},
 research:{media:'research-conversation',publisher:'Minds in Motion · YouTube',type:2},
 radio:{media:'radio',publisher:'103FM · YouTube',type:2},
 mindset:{media:'interview-nx',publisher:'YouTube',type:2},
 music:{media:'music-bizzi',publisher:'YouTube',type:6,titles:['BIZZI · עם NAWAN','BIZZI · with NAWAN','BIZZI · с NAWAN','BIZZI · مع NAWAN']},
 joy:{media:'yt-sJhjAUaNF20',publisher:'YouTube',type:6,titles:['Joy-Stick · יצירה מקורית','Joy-Stick · original work','Joy-Stick · оригинальная работа','Joy-Stick · عمل أصلي']}
};
// A different editorial pairing for each visitor-facing route, not a random quote wall.
export const placements={
  "": [
    "holonVision",
    "tv",
    "personal"
  ],
  "journey": [
    "holon",
    "tv",
    "roots"
  ],
  "history": [
    "roots",
    "personal",
    "holon"
  ],
  "igor-vepretski": [
    "father",
    "mindset",
    "dream"
  ],
  "media": [
    "tv",
    "fraud",
    "radio"
  ],
  "articles": [
    "education",
    "screens",
    "optimist"
  ],
  "starton": [
    "tv",
    "optimist",
    "youth"
  ],
  "research": [
    "education",
    "research",
    "podcast"
  ],
  "influence": [
    "father",
    "fraud2",
    "community"
  ],
  "response-ai": [
    "education",
    "radio",
    "screens"
  ],
  "speaker": [
    "holonVision",
    "fraud",
    "podcast"
  ],
  "talk": [
    "mindset",
    "radio",
    "dream"
  ],
  "create": [
    "vibe",
    "music",
    "joy"
  ],
  "7ya": [
    "personal",
    "music",
    "vibe"
  ],
  "evidence": [
    "holon",
    "tv",
    "optimist"
  ],
  "library": [
    "screens",
    "education",
    "research"
  ],
  "museum": [
    "roots",
    "holon",
    "music"
  ],
  "entity": [
    "holon",
    "tv",
    "personal"
  ],
  "contact": [
    "mindset",
    "research",
    "return"
  ],
  "radar": [
    "education",
    "youth",
    "children"
  ]
};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const css='<style id="editorial-source-feature-css">#editorial-source-feature{box-sizing:border-box;max-width:1120px;margin:clamp(18px,4vw,46px) auto;padding:clamp(14px,3vw,28px);background:#191c21;color:#f5f2eb;border:1px solid #51535b;border-radius:12px;clear:both}#editorial-source-feature h2{margin:0 0 16px;color:#f5f2eb;font-size:clamp(1.35rem,2.6vw,2rem)}#editorial-source-feature .source-spread{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}#editorial-source-feature article{min-width:0;border-top:2px solid #e9a66e;padding-top:12px}#editorial-source-feature img{display:block;width:100%;height:clamp(110px,22vw,220px);object-fit:contain;background:#101216;border-radius:6px;margin-block:8px}#editorial-source-feature h3{font-size:1.12rem;line-height:1.35;color:#fff;margin:8px 0}#editorial-source-feature small{display:block;color:#e9a66e;line-height:1.5}#editorial-source-feature blockquote{font-size:clamp(1.05rem,2.2vw,1.55rem);line-height:1.5;margin:12px 0;padding-inline-start:12px;border-inline-start:2px solid #e9a66e;color:#fff}#editorial-source-feature a{color:#ffce99;text-decoration:underline;display:inline-block;padding:8px 0;overflow-wrap:anywhere}#editorial-source-feature .source-index{margin-top:12px;border-top:1px solid #51535b;padding-top:10px}#editorial-source-feature[data-layout=lead] .source-spread{grid-template-columns:1.3fr 1fr 1fr}#editorial-source-feature[data-layout=lead] article:first-child blockquote{font-size:clamp(1.3rem,2.8vw,2rem)}@media(max-width:900px){#editorial-source-feature .source-spread,#editorial-source-feature[data-layout=lead] .source-spread{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){#editorial-source-feature .source-spread,#editorial-source-feature[data-layout=lead] .source-spread{grid-template-columns:1fr}#editorial-source-feature img{height:160px}}</style>';

// Source-linked editorial enrichment. Only the owner's archived public-post excerpt
// is quoted here; it is NOT a transcript of the broadcaster's recording.
const tvContext=[
 ['הקשר היסטורי · 24.05.2022','יומיים לאחר השידור, פורסם עדכון על גיוס ההמונים: 4% מהיעד באותו מועד.','עדכון גיוס המונים · ארכיון הפרסומים של איגור','סרטון ההסברה המקורי','כתבת mynet על החזרה לשכונה','לצפייה בעותק בערוץ שלי'],
 ['Historical context · 24 May 2022','Two days after the broadcast, a crowdfunding update reported 4% of the target at that time.','Crowdfunding update · Igor’s post archive','Original explainer video','mynet coverage of the return to the neighborhood','Watch the copy on my channel'],
 ['Исторический контекст · 24.05.2022','Через два дня после эфира в публикации о сборе средств сообщалось о достижении 4% цели.','Обновление сбора средств · архив публикаций Игоря','Оригинальное видео о проекте','Статья mynet о возвращении в район','Смотреть на моём канале'],
 ['السياق التاريخي · 24.05.2022','بعد يومين من البث أفاد تحديث للتمويل الجماعي بتحقيق 4% من الهدف في ذلك الوقت.','تحديث التمويل الجماعي · أرشيف منشورات إيغور','الفيديو التعريفي الأصلي','تغطية mynet للعودة إلى الحي','شاهد النسخة على قناتي']
];
const playLabels=['נגן באתר (YouTube)','Play here (YouTube)','Смотреть здесь (YouTube)','شاهد هنا (YouTube)'];
const closeLabels=['סגור נגן','Close player','Закрыть плеер','أغلق المشغل'];
function contextualVideo(m,locale,title){
 const match=m?.source?.match(/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/);
 if(!match)return '';
 const i=locales.indexOf(locale);
 return '<div class="editorial-player" data-editorial-video="'+match[1]+'"><button type="button" data-editorial-play hidden aria-expanded="false">'+esc(playLabels[i])+'</button><button type="button" data-editorial-close hidden>'+esc(closeLabels[i])+'</button><div class="editorial-video-slot" data-editorial-slot hidden data-title="'+esc(title)+'"></div></div>';
}
function tvCompanions(locale,m){
 const t=tvContext[locales.indexOf(locale)];
 return '<div class="editorial-context"><small>'+esc(t[0])+'</small><p>'+esc(t[1])+'</p><blockquote lang="he" dir="rtl">גוייסו עד כה 4% מסך יעד הגיוס</blockquote><small>'+esc(t[2])+'</small><a href="'+esc(m.source)+'" target="_blank" rel="noopener noreferrer">'+esc(t[5])+'</a><a href="https://youtu.be/2EW_Rh7okEM" target="_blank" rel="noopener noreferrer">'+esc(t[3])+'</a><a href="https://holon.mynet.co.il/local_news/article/hjxqegkiq" target="_blank" rel="noopener noreferrer">'+esc(t[4])+'</a></div>';
}
const playerRuntime = `(()=>{for(const root of document.querySelectorAll('[data-editorial-video]')){const id=root.dataset.editorialVideo;if(!/^[\\w-]{11}$/.test(id))continue;const play=root.querySelector('[data-editorial-play]'),close=root.querySelector('[data-editorial-close]'),slot=root.querySelector('[data-editorial-slot]');if(!play||!close||!slot)continue;play.hidden=false;play.addEventListener('click',()=>{if(slot.firstChild)return;const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0';f.title=slot.dataset.title;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';slot.replaceChildren(f);slot.hidden=false;close.hidden=false;play.hidden=true;play.setAttribute('aria-expanded','true');close.focus()});close.addEventListener('click',()=>{slot.replaceChildren();slot.hidden=true;close.hidden=true;play.hidden=false;play.setAttribute('aria-expanded','false');play.focus()})}})();`;
const playerCss='<style id="editorial-player-css">#editorial-source-feature .editorial-player button{min-height:44px;padding:8px 12px;background:#f3d4ac;color:#181818;border:0;border-radius:4px;cursor:pointer;font-weight:700}#editorial-source-feature [hidden]{display:none!important}.editorial-video-slot iframe{width:100%;aspect-ratio:16/9;border:0;margin-block:8px}.editorial-context{border-top:1px solid #51535b;padding-top:12px;margin-top:12px}.editorial-context a{display:block!important}.editorial-context p{line-height:1.55}</style>';

export function sourceMarkup(route,locale,records){
 const i=locales.indexOf(locale),l=labels[i],prefix=i===0?'':'/'+locale;
 const cards=placements[route].map(key=>{
  const s=sources[key],m=s.media?records.find(r=>r.id===s.media):null;
  if(s.media&&(!m||!m.src.startsWith('/assets/')||!m.source.startsWith('https://')))throw Error('Missing canonical source media '+key);
  const url=s.url||m.source,title=s.titles?.[i]||m['caption_'+locale];
  if(!title||!url.startsWith('https://'))throw Error('Invalid editorial source '+key);
  const image=m?'<img src="'+esc(m.src)+'" alt="'+esc(m['caption_'+locale]||title)+'" loading="lazy" decoding="async" width="'+m.width+'" height="'+m.height+'">':'';
  const quote=s.quote?'<small>'+esc(l[3])+'</small><blockquote lang="'+s.lang+'" dir="auto" cite="'+esc(url)+'">'+esc(s.quote)+'</blockquote>':'';
  return '<article data-editorial-source="'+key+'"><small>'+esc(l[s.type]+' · '+s.publisher+(s.date?' · '+s.date:''))+'</small>'+image+'<h3>'+esc(title)+'</h3>'+quote+contextualVideo(m,locale,title)+(key==='tv'?tvCompanions(locale,m):'')+'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(l[4])+' &#8599;</a></article>';
 }).join('');
 return '<aside id="editorial-source-feature" data-layout="'+(['','journey','igor-vepretski','starton','research'].includes(route)?'lead':'grid')+'" aria-labelledby="editorial-source-title"><h2 id="editorial-source-title">'+esc(l[0])+'</h2><div class="source-spread">'+cards+'</div><div class="source-index"><a href="'+prefix+'/articles/">'+esc(l[5])+' &#8599;</a></div></aside>';
}
export async function installEditorialSourceFeatures(out){
 const {records}=JSON.parse(await readFile('data/public-media.json','utf8'));
 await writeFile(path.join(out,'scripts','editorial-context-player.js'),playerRuntime,'utf8');
 let installed=0;
 for(const route of Object.keys(placements))for(const locale of locales){
  const file=path.join(out,locale==='he'?'':locale,route,'index.html');
  let html=await readFile(file,'utf8');
  const main=html.match(/(<main\b[^>]*>)([\s\S]*?)<\/main>/i);
  if(!main)throw Error('Editorial source placement: no main '+file);
  const children=topLevelChildren(main[2]);
  const hero=children.find(c=>/<h1\b/i.test(main[2].slice(c.start,c.end)))||children[0];
  if(!hero)throw Error('Editorial source placement: no opening '+file);
  for(const key of placements[route]){
   const id=sources[key].media;
   if(id){const m=records.find(r=>r.id===id);if(!m)throw Error('Missing '+id);await access(path.join(out,m.src.slice(1)));}
  }
  const insert=sourceMarkup(route,locale,records);
  html=html.replace(main[0],()=>main[1]+main[2].slice(0,hero.end)+insert+main[2].slice(hero.end)+'</main>').replace('</head>',css+playerCss+'</head>').replace('</body>','<script src="/scripts/editorial-context-player.js" defer></script></body>');
  await writeFile(file,html,'utf8');installed++;
 }
 console.log('EDITORIAL_SOURCE_FEATURES: '+installed+' localized route features');
}
