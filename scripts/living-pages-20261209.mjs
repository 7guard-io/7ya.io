import fs from 'node:fs/promises';
import path from 'node:path';
import { topLevelChildren } from './compact-personal-experience.mjs';

const locales=['he','en','ru','ar'];
// All sources are already public in the canonical archive. Never load private archives here.
const yt=(id,title,local=false)=>({title,url:'https://www.youtube.com/watch?v='+id,image:local?'/assets/personal-moments-20261204/'+id+'.webp':'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',credit:'YouTube'});
const story=yt('fxFAUrb1h0M','הסיפור שלי בקול שלי',true);
const service=yt('kS2CRiqRaXo','למה עזבתי את משטרת ישראל?',true);
const starton=yt('SOx8DUXFIEw','מהשכונה שבה גדלתי אל StartOn',true);
const bizzi=yt('jRjZjpqAgEw','BIZZI · NAWAN',true);
const police={title:'מתוך שנות השירות במשטרה',url:'/journey/#service-archive',image:'/assets/service-archive-20261208/police-archive.webp',credit:'7YA · Personal archive'};
const certificate={title:'הכשרת קצינים · קטע מהתעודה',url:'/journey/#service-archive',image:'/assets/service-archive-20261208/officer-course-excerpt.webp',credit:'7YA · Redacted original'};
const press={title:'החזרה לג׳סי כהן · mynet',url:'https://holon.mynet.co.il/local_news/article/hjxqegkiq',credit:'mynet · 2022'};
const essay={title:'״לבן שלי אין טיקטוק!״',url:'https://www.zman.co.il/350569/',credit:'זמן ישראל · 10.11.2022'};
const essay2={title:'כללי המשחק השתנו',url:'https://www.zman.co.il/352289/',credit:'זמן ישראל · 27.11.2022'};
const children=yt('hkz2hKD3RnE','ילדים ברחוב והמסכים: האם הטכנולוגיה עוזרת או פוגעת?');
const interview=yt('NX5NHRfDNUQ','מנער בסיכון ליזם חברתי · שלומי חסטר');
const podcast=yt('D8E876SaWpI','פודקאסט ״מוחות בתנועה״');
const humor=yt('sJhjAUaNF20','Joy-Stick 😂🕹️');
const creative=yt('qj6HcVSw8_Q','Pimp My Vibe · EP.2');
const music=yt('aFGLZHqwAXw','СупаПорп · NAWAN & Papipablo');
const source=(title,url,credit)=>({title,url,credit});
const film=yt('vGLT5uKnll0','StartOn · חללים אינטראקטיביים לנוער בסיכון');
const vision=yt('cRdXv2txHwA','יזמות חברתית אבל אמיתית');
const profiles={
 'igor-vepretski':['portrait',['החיים שמאחורי השם','The life behind the name','Жизнь за именем','الحياة وراء الاسم'],[story,police,interview],'journey'],
 journey:['timeline',['שלושה רגעים ששינו כיוון','Three turning points','Три поворотных момента','ثلاث لحظات مفصلية'],[service,certificate,press],'starton'],
 starton:['field',['מהשכונה אל המעשה','From the neighborhood to action','От района к делу','من الحي إلى العمل'],[starton,film,press],'contact'],
 media:['screen',['קול, קצב ואופי','Voice, rhythm and personality','Голос, ритм и характер','صوت وإيقاع وشخصية'],[bizzi,podcast,humor],'influence'],
 influence:['reels',['יצירה, שיחה והומור','Creation, conversation and humor','Творчество, разговор и юмор','إبداع وحوار وفكاهة'],[creative,music,humor],'media'],
 museum:['exhibit',['מוצגים מתוך החיים','Exhibits from a life','Экспонаты из жизни','معروضات من الحياة'],[police,certificate,bizzi],'history'],
 history:['timeline',['הרגעים והמקורות','Moments and their sources','Моменты и источники','اللحظات ومصادرها'],[press,service,starton],'journey'],
 library:['reading',['שלוש דלתות לספרייה','Three ways into the library','Три входа в библиотеку','ثلاثة مداخل للمكتبة'],[essay,interview,music],'museum'],
 research:['reading',['לקרוא, לחשוב ולשאול','Read, think and question','Читать, думать и спрашивать','اقرأ وفكّر واسأل'],[essay,essay2,children],'articles'],
 articles:['reading',['מתוך הכתיבה המקורית','From the original writing','Из авторских текстов','من الكتابات الأصلية'],[essay,essay2,press],'research'],
 speaker:['screen',['לפגוש את הקול מאחורי ההרצאה','Meet the voice behind the talk','Голос за выступлением','تعرّف إلى الصوت وراء المحاضرة'],[interview,podcast,children],'contact'],
 talk:['screen',['שיחה שמתחילה בסיפור','A conversation that begins with a story','Разговор, который начинается с истории','حوار يبدأ بقصة'],[podcast,interview],'contact'],
 create:['workshop',['ללמוד מתוך היצירה עצמה','Learn from the work itself','Учиться на самом творчестве','تعلّم من الإبداع نفسه'],[creative,vision,bizzi],'chat'],
 '7ya':['workshop',['היצירה שמאחורי המערכת','The creative work behind the system','Творчество за системой','الإبداع وراء المنظومة'],[creative,film],'create'],
 evidence:['reading',['מקור לפני מסקנה','Source before conclusion','Источник прежде вывода','المصدر قبل الاستنتاج'],[certificate,press,essay],'verify'],
 entity:['portrait',['זהות דרך מקורות פתוחים','Identity through open sources','Личность через открытые источники','الهوية عبر المصادر المفتوحة'],[source('Igor Vepretski · YouTube','https://www.youtube.com/@IgorVepretski','Official channel'),source('Igor Vepretski · Facebook','https://www.facebook.com/vepretski7','Official profile'),source('Igor Vepretski · Instagram','https://www.instagram.com/igor.vepretski/','Official profile')],'evidence']
};
const labels={
 he:['מקורות מהחיים','פתיחת המקור','המשך המסע','הסיפור','המדיה','היצירה','יצירת קשר','המחקר','המקורות','המוזיאון','שיחה עם AI','הארכיון','StartOn','אימות','ההשפעה','ההיסטוריה','הכתיבה'],
 en:['Original public material','Open source','Continue exploring','Life story','Media','Create','Contact','Research','Evidence','Museum','AI guide','Archive','StartOn','Verification','Public impact','History','Articles'],
 ru:['Оригинальные публичные материалы','Открыть источник','Продолжить','История жизни','Медиа','Творчество','Контакты','Исследования','Источники','Музей','ИИ-гид','Архив','StartOn','Проверка','Публичный отклик','История','Статьи'],
 ar:['مواد عامة أصلية','افتح المصدر','واصل الاستكشاف','قصة الحياة','الوسائط','الإبداع','التواصل','البحث','المصادر','المتحف','دليل الذكاء الاصطناعي','الأرشيف','StartOn','التحقق','الأثر العام','التاريخ','المقالات']
};
const routeLabel={journey:3,media:4,create:5,contact:6,research:7,evidence:8,museum:9,chat:10,library:11,starton:12,verify:13,influence:14,history:15,articles:16};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prefix=l=>l==='he'?'/':'/'+l+'/';
const href=(url,l)=>url.startsWith('/')?prefix(l)+url.slice(1):url;
const css=String.raw`<style data-living-page-style="20261209">
.life-scene{--scene-paper:#f2ede2;--scene-ink:#252820;--scene-soft:#4b5046;--scene-line:#c8c1b4;box-sizing:border-box;display:block;width:min(100% - 2rem,76rem);margin:clamp(1.1rem,3vw,3rem) auto;padding:clamp(1rem,3vw,2.5rem);background:var(--scene-paper);color:var(--scene-ink);border:1px solid var(--scene-line);border-radius:3px;isolation:isolate;overflow-wrap:anywhere}
.life-scene *{box-sizing:border-box}.life-scene header{max-width:60rem;margin:0 0 1.4rem;padding:0;background:transparent}.life-scene .life-kicker{font:700 .76rem/1.5 Arial,sans-serif;letter-spacing:.06em;color:var(--scene-soft);margin:0 0 .6rem}.life-scene h2{font-size:clamp(1.7rem,4.1vw,3.4rem)!important;font-weight:700;line-height:1.15!important;letter-spacing:-.035em!important;color:var(--scene-ink)!important;margin:0!important}.life-scene .life-items{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.7rem,2vw,1.4rem)}.life-scene .life-item{min-width:0;margin:0;display:flex;flex-direction:column;border-block-end:1px solid var(--scene-line);padding-block-end:.8rem;background:transparent}.life-scene .life-image{display:block;background:#22231f;overflow:hidden}.life-scene img{display:block;width:100%;aspect-ratio:16/10;object-fit:contain;opacity:1!important;filter:none!important}.life-scene .life-copy{padding:.85rem 0 .1rem;display:grid;gap:.45rem}.life-scene .life-credit{font-size:.74rem;color:var(--scene-soft);line-height:1.45}.life-scene h3{font-size:clamp(1rem,2vw,1.35rem)!important;line-height:1.4!important;letter-spacing:normal!important;color:var(--scene-ink)!important;margin:0!important}.life-scene a{color:var(--scene-ink)!important;text-decoration:underline;text-underline-offset:4px}.life-scene .life-source,.life-scene .life-next{display:inline-flex;align-items:center;min-height:44px;width:fit-content;max-width:100%;font-size:.94rem}.life-scene .life-next{margin-block-start:1.1rem;border:1px solid var(--scene-ink);padding:.55rem 1rem;text-decoration:none}.life-scene :focus-visible{outline:3px solid currentColor;outline-offset:4px}
.life-scene[data-mode="screen"]{--scene-paper:#232522;--scene-ink:#f7f1e5;--scene-soft:#d1c7b5;--scene-line:#69665b}.life-scene[data-mode="screen"] .life-items{grid-template-columns:1.5fr 1fr 1fr}.life-scene[data-mode="screen"] .life-item:first-child img{aspect-ratio:16/9}
.life-scene[data-mode="field"]{--scene-paper:#e3eadc;--scene-ink:#203426;--scene-soft:#465b49;--scene-line:#adbca8}.life-scene[data-mode="field"] .life-items{grid-template-columns:1.6fr 1fr}.life-scene[data-mode="field"] .life-item:first-child{grid-row:span 2}
.life-scene[data-mode="timeline"] .life-items{grid-template-columns:1fr;gap:0}.life-scene[data-mode="timeline"] .life-item{display:grid;grid-template-columns:minmax(8rem,1fr) 1.6fr;gap:1.2rem;padding:1rem 0;border-block-start:1px solid var(--scene-line);border-block-end:0}.life-scene[data-mode="timeline"] .life-item:not(:has(img)){grid-template-columns:1fr}
.life-scene[data-mode="exhibit"]{--scene-paper:#eae0cf}.life-scene[data-mode="exhibit"] .life-item img{aspect-ratio:4/5}.life-scene[data-mode="portrait"] .life-items{grid-template-columns:1.4fr 1fr 1fr}.life-scene[data-mode="portrait"] .life-item:nth-child(2) img{aspect-ratio:4/5}
.life-scene[data-mode="reading"]{--scene-paper:#fffdf6;--scene-ink:#252821;--scene-line:#beb9a9}.life-scene[data-mode="reading"] .life-items{grid-template-columns:1fr}.life-scene[data-mode="reading"] .life-item{display:grid;grid-template-columns:minmax(8rem,.65fr) 1fr;gap:1rem;padding:.65rem 0}.life-scene[data-mode="reading"] .life-item:not(:has(img)){grid-template-columns:1fr}.life-scene[data-mode="reading"] h3{font-family:Georgia,Arial,serif}
.life-scene[data-mode="reels"]{--scene-paper:#242521;--scene-ink:#f7efdc;--scene-soft:#d0c6b0;--scene-line:#716a58}.life-scene[data-mode="reels"] img{aspect-ratio:4/5}.life-scene[data-mode="workshop"]{--scene-paper:#e5e9dc;--scene-ink:#233628;--scene-line:#a8b3a0}.life-scene[data-mode="workshop"] .life-items{grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))}
@media(max-width:700px){.life-scene{width:calc(100% - 1.2rem);padding:1rem}.life-scene .life-items,.life-scene[data-mode] .life-items{grid-template-columns:1fr}.life-scene[data-mode="field"] .life-item:first-child{grid-row:auto}.life-scene[data-mode="reading"] .life-item,.life-scene[data-mode="timeline"] .life-item{grid-template-columns:1fr}.life-scene[data-mode="reels"] img{aspect-ratio:16/10}.life-scene[data-mode="exhibit"] img,.life-scene[data-mode="portrait"] .life-item:nth-child(2) img{aspect-ratio:4/3}}
</style>`;
function scene(route,locale){
 const [mode,titles,items,next]=profiles[route],l=labels[locale],id='life-scene-'+route;
 return '<section class="life-scene" data-living-page="'+route+'" data-mode="'+mode+'" aria-labelledby="'+id+'"><header><p class="life-kicker">'+esc(l[0])+'</p><h2 id="'+id+'">'+esc(titles[locales.indexOf(locale)])+'</h2></header><div class="life-items">'+items.map((item,index)=>{
 const url=esc(href(item.url,locale)),ext=item.url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'';
 return '<article class="life-item">'+(item.image?'<a class="life-image" href="'+url+'"'+ext+' aria-labelledby="'+id+'-source-'+index+'"><img src="'+esc(item.image)+'" alt="" width="480" height="360" loading="lazy" decoding="async"></a>':'')+'<div class="life-copy"><span class="life-credit" dir="auto">'+esc(item.credit)+'</span><h3 id="'+id+'-source-'+index+'"><span data-ya-original lang="'+(/[\u0590-\u05ff]/u.test(item.title)?'he':/[\u0400-\u04ff]/u.test(item.title)?'ru':'en')+'" dir="auto">'+esc(item.title)+'</span></h3><a class="life-source" href="'+url+'"'+ext+'>'+esc(l[1])+' ↗</a></div></article>';
 }).join('')+'</div><a class="life-next" href="'+prefix(locale)+next+'/">'+esc(l[2]+' · '+l[routeLabel[next]])+' →</a></section>';
}
export async function installLivingPages(out){
 for(const locale of locales)for(const route of Object.keys(profiles)){
  const file=path.join(out,locale==='he'?'':locale,route,'index.html');
  let html;try{html=await fs.readFile(file,'utf8')}catch(e){if(e.code==='ENOENT')continue;throw e;}
  if(html.includes('data-living-page="'))throw Error('Duplicate living page '+file);
  const main=/<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  if(!main)throw Error('Missing main: '+file);
  const children=topLevelChildren(main[1]);
  if(!children.length)throw Error('Empty main: '+file);
  // Preserve the original hero and all functionality. Open the editorial scene
  // after the first complete top-level section, never inside a player or form.
  const at=main.index+main[0].indexOf('>')+1+children[0].end;
  html=html.slice(0,at)+scene(route,locale)+html.slice(at);
  html=html.replace('</head>',css+'</head>');
  await fs.writeFile(file,html,'utf8');
 }
}
