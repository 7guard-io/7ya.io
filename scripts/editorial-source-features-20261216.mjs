// Editorial source features: real publication excerpts and canonical media only.
import {readFile,writeFile,access} from 'node:fs/promises';
import path from 'node:path';
import {topLevelChildren} from './compact-personal-experience.mjs';
const locales=['he','en','ru','ar'];
const labels=[
 ['מן המקורות','כתבה','ראיון מצולם','ציטוט במקור','למקור המלא','לכל הכתבות והראיונות','יצירה מקורית'],
 ['From the sources','Press','Recorded interview','Original-language excerpt','Full source','All press and interviews','Original work'],
 ['Из первоисточников','Публикация','Видеоинтервью','Цитата на языке оригинала','Первоисточник','Все публикации и интервью','Оригинальная работа'],
 ['من المصادر','مقال','مقابلة مصورة','اقتباس باللغة الأصلية','المصدر الكامل','جميع المقالات والمقابلات','عمل أصلي']
];
const sources={
 holon:{publisher:'mynet Holon',date:'2022-05-13',url:'https://holon.mynet.co.il/local_news/article/hjxqegkiq',media:'legacy-holon-newspaper-cover',type:1,titles:['בחזרה לג׳סי כהן','Returning to Jesse Cohen','Возвращение в Джесси Коэн','العودة إلى جيسي كوهين'],quote:'אני לא האמנתי בעצמי אבל מישהו האמין בי',lang:'he'},
 holonVision:{publisher:'mynet Holon',date:'2022-05-13',url:'https://holon.mynet.co.il/local_news/article/hjxqegkiq',media:'legacy-holon-newspaper-cover',type:1,titles:['ההחלטה לשנות כיוון','The decision to change direction','Решение изменить путь','قرار تغيير المسار'],quote:'אני ניזון מההשפעה שלי על אחרים וחולם להותיר חותם',lang:'he'},
 optimist:{publisher:'The Optimist News · Tanusha Narula',date:'2026-09-22',url:'https://theoptimist.news/the-door-is-digital-the-change-is-human/',type:1,titles:['הדלת דיגיטלית, השינוי אנושי','The Door Is Digital, The Change Is Human','Цифровая дверь, человеческие перемены','الباب رقمي والتغيير إنساني'],quote:'technology opens the door; belonging and continuity do the deeper work.',lang:'en'},
 father:{publisher:'Hidabroot',url:'https://www.hidabroot.org/article/1179015',type:1,titles:['אבהות ונוכחות','Fatherhood and presence','Отцовство и присутствие','الأبوة والحضور'],quote:'אבא מושלם - זה אבא ששם',lang:'he'},
 tv:{publisher:'Channel 13 · HaOlam HaBoker',date:'2022-05-22',url:'https://13tv.co.il/item/news/haolam-haboker/season-01/clips/u0uoy-903061791/',type:2,titles:['מהמשטרה ליוזמת נוער','From policing to a youth initiative','От полиции к молодёжному проекту','من الشرطة إلى مبادرة للشباب']},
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
 '':['holonVision','return'],
 journey:['holon','roots'],
 history:['holon','roots'],
 'igor-vepretski':['father','mindset'],
 media:['holonVision','fraud'],
 articles:['optimist','tv'],
 starton:['optimist','return'],
 research:['optimist','research'],
 influence:['father','joy'],
 'response-ai':['father','radio'],
 speaker:['holonVision','fraud'],
 talk:['tv','mindset'],
 create:['optimist','music'],
 '7ya':['holonVision','music'],
 evidence:['holon','tv'],
 library:['optimist','radio'],
 museum:['holon','music'],
 entity:['holon','tv'],
 contact:['holonVision','research'],
 radar:['optimist','return']
};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const css='<style id="editorial-source-feature-css">#editorial-source-feature{box-sizing:border-box;max-width:1120px;margin:clamp(18px,4vw,46px) auto;padding:clamp(14px,3vw,28px);background:#191c21;color:#f5f2eb;border:1px solid #51535b;border-radius:12px;clear:both}#editorial-source-feature h2{margin:0 0 16px;color:#f5f2eb;font-size:clamp(1.35rem,2.6vw,2rem)}#editorial-source-feature .source-spread{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}#editorial-source-feature article{min-width:0;border-top:2px solid #e9a66e;padding-top:12px}#editorial-source-feature img{display:block;width:100%;height:clamp(110px,22vw,220px);object-fit:contain;background:#101216;border-radius:6px;margin-block:8px}#editorial-source-feature h3{font-size:1.12rem;line-height:1.35;color:#fff;margin:8px 0}#editorial-source-feature small{display:block;color:#e9a66e;line-height:1.5}#editorial-source-feature blockquote{font-size:clamp(1.05rem,2.2vw,1.55rem);line-height:1.5;margin:12px 0;padding-inline-start:12px;border-inline-start:2px solid #e9a66e;color:#fff}#editorial-source-feature a{color:#ffce99;text-decoration:underline;display:inline-block;padding:8px 0;overflow-wrap:anywhere}#editorial-source-feature .source-index{margin-top:12px;border-top:1px solid #51535b;padding-top:10px}@media(max-width:600px){#editorial-source-feature .source-spread{grid-template-columns:1fr}#editorial-source-feature img{height:160px}}</style>';
export function sourceMarkup(route,locale,records){
 const i=locales.indexOf(locale),l=labels[i],prefix=i===0?'':'/'+locale;
 const cards=placements[route].map(key=>{
  const s=sources[key],m=s.media?records.find(r=>r.id===s.media):null;
  if(s.media&&(!m||!m.src.startsWith('/assets/')||!m.source.startsWith('https://')))throw Error('Missing canonical source media '+key);
  const url=s.url||m.source,title=s.titles?.[i]||m['caption_'+locale];
  if(!title||!url.startsWith('https://'))throw Error('Invalid editorial source '+key);
  const image=m?'<img src="'+esc(m.src)+'" alt="'+esc(m['caption_'+locale]||title)+'" loading="lazy" decoding="async" width="'+m.width+'" height="'+m.height+'">':'';
  const quote=s.quote?'<small>'+esc(l[3])+'</small><blockquote lang="'+s.lang+'" dir="auto" cite="'+esc(url)+'">'+esc(s.quote)+'</blockquote>':'';
  return '<article data-editorial-source="'+key+'"><small>'+esc(l[s.type]+' · '+s.publisher+(s.date?' · '+s.date:''))+'</small>'+image+'<h3>'+esc(title)+'</h3>'+quote+'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(l[4])+' &#8599;</a></article>';
 }).join('');
 return '<aside id="editorial-source-feature" aria-labelledby="editorial-source-title"><h2 id="editorial-source-title">'+esc(l[0])+'</h2><div class="source-spread">'+cards+'</div><div class="source-index"><a href="'+prefix+'/articles/">'+esc(l[5])+' &#8599;</a></div></aside>';
}
export async function installEditorialSourceFeatures(out){
 const {records}=JSON.parse(await readFile('data/public-media.json','utf8'));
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
  html=html.replace(main[0],()=>main[1]+main[2].slice(0,hero.end)+insert+main[2].slice(hero.end)+'</main>').replace('</head>',css+'</head>');
  await writeFile(file,html,'utf8');installed++;
 }
 console.log('EDITORIAL_SOURCE_FEATURES: '+installed+' localized route features');
}
