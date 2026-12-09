import fs from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { publicUrl, isPubliclyExposable } from './public-projection-policy.mjs';
import path from 'node:path';
import { topLevelChildren } from './compact-personal-experience.mjs';

const locales=['he','en','ru','ar'];
// All sources are already public in the canonical archive. Never load private archives here.
const packaged={hkz2hKD3RnE:'hkz2hKD3RnE-reviewed.jpg',NX5NHRfDNUQ:'NX5NHRfDNUQ.webp',D8E876SaWpI:'D8E876SaWpI.webp',sJhjAUaNF20:'sJhjAUaNF20-reviewed.jpg',qj6HcVSw8_Q:'qj6HcVSw8_Q-reviewed.jpg',aFGLZHqwAXw:'aFGLZHqwAXw.jpg',vGLT5uKnll0:'vGLT5uKnll0.jpg',cRdXv2txHwA:'cRdXv2txHwA-reviewed.jpg'};
const yt=(id,title,local=false)=>({title,url:'https://www.youtube.com/watch?v='+id,image:local?'/assets/personal-moments-20261204/'+id+'.webp':packaged[id]?'/assets/recordings/'+packaged[id]:undefined,credit:'YouTube'});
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
const local=(title,url,image,credit)=>({title,url,image,credit});
const radio=local('שיחה עם ברק סרי, 103FM','https://www.youtube.com/watch?v=KFbjQv243x8','/assets/recordings/KFbjQv243x8.webp','103FM · YouTube');
const dream=local('קטע מפודקאסט על חלום','https://www.youtube.com/watch?v=iTIibRHEEDo','/assets/recordings/iTIibRHEEDo-reviewed.jpg','Igor Vepretski · YouTube');
const henry=local('קטע ריאיון עם Henry','https://www.youtube.com/watch?v=nEowNMk5IDc','/assets/recordings/nEowNMk5IDc-reviewed.jpg','Igor Vepretski · YouTube');
const youth=local('מטרות והעצמת נוער','https://www.youtube.com/watch?v=hMe1S0F_9EA','/assets/recordings/hMe1S0F_9EA-reviewed.jpg','Igor Vepretski · YouTube');
const nawan=local('Joy stick · NAWAN1','https://www.youtube.com/shorts/k9haTADKG3M','/assets/recordings/k9haTADKG3M.jpg','NAWAN1 · External publication / YouTube');
const lod=source('איך כוכב TikTok משנה את העולם?','https://www.youtube.com/watch?v=ByBQX5K9z6U','Igor Vepretski · Nitzotzot / Lod');
const mindset=source('Mindset #102 · From at-risk youth to social entrepreneur','https://www.podbean.com/player-v2/?i=yhr5m-12c1569&square=1','Mindset · Shlomi Haster / Podbean · 2022');
const optimist=source('The Door Is Digital. The Change Is Human.','https://theoptimist.news/the-door-is-digital-the-change-is-human/','The Optimist · Q&A · 2026');
const profiles={
 'igor-vepretski':['portrait',['החיים שמאחורי השם','The life behind the name','Жизнь за именем','الحياة وراء الاسم'],[story,police,interview],'journey'],
 journey:['timeline',['שלושה רגעים ששינו כיוון','Three turning points','Три поворотных момента','ثلاث لحظات مفصلية'],[service,certificate,press],'starton'],
 starton:['field',['מהשכונה אל המעשה','From the neighborhood to action','От района к делу','من الحي إلى العمل'],[starton,film,youth,press],'contact'],
 media:['screen',['קול, קצב ואופי','Voice, rhythm and personality','Голос, ритм и характер','صوت وإيقاع وشخصية'],[bizzi,radio,henry],'influence'],
 influence:['reels',['יצירה, שיחה והומור','Creation, conversation and humor','Творчество, разговор и юмор','إبداع وحوار وفكاهة'],[creative,nawan,humor],'media'],
 museum:['exhibit',['מוצגים מתוך החיים','Exhibits from a life','Экспонаты из жизни','معروضات من الحياة'],[police,certificate,bizzi],'history'],
 history:['timeline',['הרגעים והמקורות','Moments and their sources','Моменты и источники','اللحظات ومصادرها'],[press,service,radio],'journey'],
 library:['reading',['שלוש דלתות לספרייה','Three ways into the library','Три входа в библиотеку','ثلاثة مداخل للمكتبة'],[essay,mindset,radio,music],'museum'],
 research:['reading',['לקרוא, לחשוב ולשאול','Read, think and question','Читать, думать и спрашивать','اقرأ وفكّر واسأل'],[children,optimist,essay,vision],'articles'],
 articles:['reading',['מתוך הכתיבה המקורית','From the original writing','Из авторских текстов','من الكتابات الأصلية'],[essay,essay2,press],'research'],
 speaker:['screen',['לפגוש את הקול מאחורי ההרצאה','Meet the voice behind the talk','Голос за выступлением','تعرّف إلى الصوت وراء المحاضرة'],[lod,interview,podcast,children],'contact'],
 talk:['screen',['שיחה שמתחילה בסיפור','A conversation that begins with a story','Разговор, который начинается с истории','حوار يبدأ بقصة'],[mindset,radio,henry],'contact'],
 create:['workshop',['ללמוד מתוך היצירה עצמה','Learn from the work itself','Учиться на самом творчестве','تعلّم من الإبداع نفسه'],[creative,nawan,vision,bizzi],'chat'],
 '7ya':['workshop',['היצירה שמאחורי המערכת','The creative work behind the system','Творчество за системой','الإبداع وراء المنظومة'],[creative,film],'create'],
 evidence:['reading',['מקור לפני מסקנה','Source before conclusion','Источник прежде вывода','المصدر قبل الاستنتاج'],[certificate,press,essay],'verify'],
 entity:['portrait',['זהות דרך מקורות פתוחים','Identity through open sources','Личность через открытые источники','الهوية عبر المصادر المفتوحة'],[source('Igor Vepretski · YouTube','https://www.youtube.com/channel/UCyxk2AupRjm7KQ5EeWrV1Fw','Official channel'),source('Igor Vepretski · Facebook','https://www.facebook.com/vepretski7','Official profile'),source('Igor Vepretski · Instagram','https://www.instagram.com/igor.vepretski/','Official profile')],'evidence']
};
// Additional context-specific exhibits reuse the reviewed canonical registries.
// These are existing public objects newly surfaced here, not newly discovered posts.
const reviewedRecords=[
 ...JSON.parse(readFileSync(new URL('../knowledge/reviewed-media-chapters-20261208.json',import.meta.url),'utf8')).records,
 ...JSON.parse(readFileSync(new URL('../knowledge/reviewed-public-media-expansion-20261208.json',import.meta.url),'utf8')).records
];
const relatedByRoute={
 "igor-vepretski": [
  "hisArYLNszw",
  "eIH_vuc1cO0"
 ],
 "journey": [
  "3u9j0U6ugf0"
 ],
 "starton": [
  "s8aZjA0Kc2o"
 ],
 "media": [
  "DZL8R4mIsNx",
  "1747103464"
 ],
 "influence": [
  "2104798440468728",
  "2540787639682821",
  "DUtryxIDLQ2",
  "DZxDp1UAO0k"
 ],
 "museum": [
  "1723819112"
 ],
 "history": [
  "2880007062346246",
  "1570058141427278"
 ],
 "library": [
  "1606899778",
  "4LjSps93LnMe1c1uYIfb2L"
 ],
 "research": [
  "DTCDBnmjCwg"
 ],
 "speaker": [
  "oytW85dTp0g"
 ],
 "talk": [
  "lAYAUIhniw8",
  "3_op69h6fbE"
 ],
 "create": [
  "tL8ofb9d2dY",
  "DbsmmH6MJD9"
 ],
 "7ya": [
  "DXp34xCjA6D",
  "DJP8IEvC4GT"
 ]
};
function reviewedExhibit(id){
 const r=reviewedRecords.find(x=>x.id===id);
 if(!r||!r.title||!r.evidence||!publicUrl(r.url))throw Error('Unreviewed living exhibit: '+id);
 return {id,title:r.title,url:r.url,image:r.image,credit:[r.platform,r.account,r.date].filter(Boolean).join(' · '),player:r.player};
}
// Curated additional recordings from the already public source registries.
const archiveByRoute={
 "igor-vepretski": [
  "DMG-292",
  "DMG-341"
 ],
 "journey": [
  "youtube-first-upload-20111027",
  "DMG-293"
 ],
 "starton": [
  "DMG-086",
  "DMG-088"
 ],
 "media": [
  "DMG-120",
  "DMG-081"
 ],
 "influence": [
  "DMG-087",
  "DMG-089",
  "DMG-016"
 ],
 "museum": [
  "DMG-082",
  "DMG-176"
 ],
 "history": [
  "DMG-093",
  "youtube-collab-20260606"
 ],
 "library": [
  "DMG-021"
 ],
 "research": [
  "DMG-294"
 ],
 "speaker": [
  "DMG-026",
  "DMG-027"
 ],
 "talk": [
  "DMG-020"
 ],
 "create": [
  "DMG-018",
  "DMG-322"
 ],
 "7ya": [
  "DMG-326",
  "DMG-327"
 ]
};
const archiveLedger=JSON.parse(readFileSync(new URL('../knowledge/master-public-record-20260918.json',import.meta.url),'utf8')).records;
const archiveSocial=JSON.parse(readFileSync(new URL('../knowledge/social-corpus-20260918.json',import.meta.url),'utf8')).moments;
function archiveExhibit(id){
 const ledger=id.startsWith('DMG-'),r=(ledger?archiveLedger:archiveSocial).find(x=>x.id===id);
 if(!r||!r.title||r.political===true||!isPubliclyExposable(r,ledger?'ledger':'social'))throw Error('Ineligible archive exhibit '+id);
 const v=r.url.match(/(?:watch\?v=|shorts\/)([\w-]{11})(?:[?&#/]|$)/)?.[1];
 if(!v||v==='hDcKJ46PBJ4')throw Error('Invalid archive video '+id);
 return {id,title:r.title,url:r.url,image:'https://i.ytimg.com/vi/'+v+'/hqdefault.jpg',credit:['YouTube',r.publisher||(r.owned===true?'Igor Vepretski':''),r.date].filter(Boolean).join(' · '),player:'https://www.youtube-nocookie.com/embed/'+v};
}
function sceneItems(route){
 const base=profiles[route][2],extra=[...(relatedByRoute[route]||[]).map(reviewedExhibit),...(archiveByRoute[route]||[]).map(archiveExhibit)];
 const urls=new Set(base.map(item=>item.url));return [...base,...extra.filter(item=>{if(urls.has(item.url))return false;urls.add(item.url);return true;})];
}
const playText={he:['לצפייה / האזנה כאן','סגירת נגן'],en:['Watch / listen here','Close player'],ru:['Смотреть / слушать здесь','Закрыть плеер'],ar:['شاهد / استمع هنا','أغلق المشغّل']};
function playerFor(item){
 if(item.player)return item.player;
 const match=item.url.match(/^https:\/\/www\.youtube\.com\/(?:watch\?v=|shorts\/)([\w-]{11})$/);
 return match&&match[1]!=='hDcKJ46PBJ4'?'https://www.youtube-nocookie.com/embed/'+match[1]:'';
}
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
const roomText={
 he:{museum:['סרט ארכיון קצר · ללא קול','תצלומים אמיתיים מן הארכיון, לא שחזור.'],research:['לקרוא את הטענה, ואז לשמוע את הקול שמאחוריה. המקורות מתעדים רעיונות, לא תוצאות של ניסוי.'],create:['ראו איך רעיון נהיה פורמט: מערכון, שיתוף פעולה, קליפ. אחר כך נסו לבנות גרסה משלכם בכלי היצירה.'],starton:['מההצעה ועד השיחה עם השכונה: תיעוד של הרעיון והדרך, לא מדד לתוצאות.'],library:['אפשר להתחיל במאמר, בהאזנה או בשיר, ואז להמשיך לאוסף המלא.'],talk:['שיחה ארוכה או קטע אחד: בחרו איך להיכנס לסיפור.']},
 en:{museum:['Short silent archive film','Real photographs from the archive, not a reconstruction.'],research:['Read the argument, then hear the person behind it. These sources document ideas, not trial outcomes.'],create:['See how an idea becomes a sketch, a collaboration or a music video. Then try a version of your own in the workshop.'],starton:['From the proposal to a conversation with the neighborhood: a record of the idea and its development, not an outcomes report.'],library:['Start with an article, a conversation or a song, then explore the collection.'],talk:['Choose a long conversation or a short excerpt as your way into the story.']},
 ru:{museum:['Короткий немой архивный фильм','Подлинные фотографии из архива, не реконструкция.'],research:['Прочитайте аргумент и услышьте автора. Источники описывают идеи, а не результаты исследования.'],create:['Посмотрите, как идея превращается в скетч, совместную работу или клип. Затем попробуйте свой вариант.'],starton:['От замысла до диалога с районом: это история идеи, а не отчёт о результатах.'],library:['Начните со статьи, разговора или песни, а затем изучите коллекцию.'],talk:['Длинный разговор или короткий отрывок: выберите, как войти в историю.']},
 ar:{museum:['فيلم أرشيفي قصير بلا صوت','صور حقيقية من الأرشيف وليست إعادة تمثيل.'],research:['اقرأ الفكرة ثم استمع إلى صاحبها. توثق المصادر الأفكار لا نتائج التجارب.'],create:['شاهد كيف تتحول الفكرة إلى مشهد أو تعاون أو كليب، ثم جرّب نسختك في الورشة.'],starton:['من الفكرة إلى الحوار مع أهل الحي: توثيق للفكرة وتطورها، وليس تقرير نتائج.'],library:['ابدأ بمقال أو حوار أو أغنية ثم استكشف المجموعة.'],talk:['حوار طويل أو مقتطف قصير: اختر مدخلك إلى القصة.']}
};
const css=String.raw`<style data-living-page-style="20261209">
.life-scene{--scene-paper:#f2ede2;--scene-ink:#252820;--scene-soft:#4b5046;--scene-line:#c8c1b4;box-sizing:border-box;display:block;width:min(100% - 2rem,76rem);margin:clamp(1.1rem,3vw,3rem) auto;padding:clamp(1rem,3vw,2.5rem);background:var(--scene-paper);color:var(--scene-ink);border:1px solid var(--scene-line);border-radius:3px;isolation:isolate;overflow-wrap:anywhere}
.life-scene *{box-sizing:border-box}.life-scene header{max-width:60rem;margin:0 0 1.4rem;padding:0;background:transparent}.life-scene .life-kicker{font:700 .76rem/1.5 Arial,sans-serif;letter-spacing:.06em;color:var(--scene-soft);margin:0 0 .6rem}.life-scene h2{font-size:clamp(1.7rem,4.1vw,3.4rem)!important;font-weight:700;line-height:1.15!important;letter-spacing:-.035em!important;color:var(--scene-ink)!important;margin:0!important}.life-scene .life-items{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.7rem,2vw,1.4rem)}.life-scene .life-item{min-width:0;margin:0;display:flex;flex-direction:column;border-block-end:1px solid var(--scene-line);padding-block-end:.8rem;background:transparent}.life-scene .life-image{display:block;background:#22231f;overflow:hidden}.life-scene img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:contain;opacity:1!important;filter:none!important}.life-scene .life-copy{padding:.85rem 0 .1rem;display:grid;gap:.45rem}.life-scene .life-credit{font-size:.74rem;color:var(--scene-soft);line-height:1.45}.life-scene h3{font-size:clamp(1rem,2vw,1.35rem)!important;line-height:1.4!important;letter-spacing:normal!important;color:var(--scene-ink)!important;margin:0!important}.life-scene a{color:var(--scene-ink)!important;text-decoration:underline;text-underline-offset:4px}.life-scene .life-source,.life-scene .life-next{display:inline-flex;align-items:center;min-height:44px;width:fit-content;max-width:100%;font-size:.94rem}.life-scene .life-next{margin-block-start:1.1rem;border:1px solid var(--scene-ink);padding:.55rem 1rem;text-decoration:none}.life-scene :focus-visible{outline:3px solid currentColor;outline-offset:4px}
.life-scene[data-mode="screen"]{--scene-paper:#232522;--scene-ink:#f7f1e5;--scene-soft:#d1c7b5;--scene-line:#69665b}.life-scene[data-mode="screen"] .life-items{grid-template-columns:1.5fr 1fr 1fr}.life-scene[data-mode="screen"] .life-item:first-child img{aspect-ratio:16/9}
.life-scene[data-mode="field"]{--scene-paper:#e3eadc;--scene-ink:#203426;--scene-soft:#465b49;--scene-line:#adbca8}.life-scene[data-mode="field"] .life-items{grid-template-columns:1.6fr 1fr}.life-scene[data-mode="field"] .life-item:first-child{grid-row:span 2}
.life-scene[data-mode="timeline"] .life-items{grid-template-columns:1fr;gap:0}.life-scene[data-mode="timeline"] .life-item{display:grid;grid-template-columns:minmax(8rem,1fr) 1.6fr;gap:1.2rem;padding:1rem 0;border-block-start:1px solid var(--scene-line);border-block-end:0}.life-scene[data-mode="timeline"] .life-item:not(:has(img)){grid-template-columns:1fr}
.life-scene[data-mode="exhibit"]{--scene-paper:#eae0cf}.life-scene[data-mode="exhibit"] .life-item img{aspect-ratio:4/5}.life-scene[data-mode="portrait"] .life-items{grid-template-columns:1.4fr 1fr 1fr}.life-scene[data-mode="portrait"] .life-item:nth-child(2) img{aspect-ratio:4/5}
.life-scene[data-mode="reading"]{--scene-paper:#fffdf6;--scene-ink:#252821;--scene-line:#beb9a9}.life-scene[data-mode="reading"] .life-items{grid-template-columns:1fr}.life-scene[data-mode="reading"] .life-item{display:grid;grid-template-columns:minmax(8rem,.65fr) 1fr;gap:1rem;padding:.65rem 0}.life-scene[data-mode="reading"] .life-item:not(:has(img)){grid-template-columns:1fr}.life-scene[data-mode="reading"] h3{font-family:Georgia,Arial,serif}
.life-scene[data-mode="reels"]{--scene-paper:#242521;--scene-ink:#f7efdc;--scene-soft:#d0c6b0;--scene-line:#716a58}.life-scene[data-mode="reels"] img{aspect-ratio:4/5}.life-scene[data-mode="workshop"]{--scene-paper:#e5e9dc;--scene-ink:#233628;--scene-line:#a8b3a0}.life-scene[data-mode="workshop"] .life-items{grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))}
.life-scene .life-note{max-width:56ch;font-size:1rem;line-height:1.55;margin:.7rem 0;color:var(--scene-soft)}.life-scene .life-reel{padding:0;margin:0 0 1.25rem}.life-scene .life-reel video{width:100%;height:auto;max-height:65vh;background:#23231f;display:block}.life-scene .life-reel figcaption{padding:.65rem 0;color:var(--scene-soft);line-height:1.5}.life-scene .life-reel a{display:inline-flex;min-height:44px;align-items:center}
@media(max-width:700px){.life-scene{width:calc(100% - 1.2rem);padding:1rem}.life-scene .life-items,.life-scene[data-mode] .life-items{grid-template-columns:1fr}.life-scene[data-mode="field"] .life-item:first-child{grid-row:auto}.life-scene[data-mode="reading"] .life-item,.life-scene[data-mode="timeline"] .life-item{grid-template-columns:1fr}.life-scene[data-mode="reels"] img{aspect-ratio:16/10}.life-scene[data-mode="exhibit"] img,.life-scene[data-mode="portrait"] .life-item:nth-child(2) img{aspect-ratio:4/3}}
.life-scene .life-play{min-height:44px;width:fit-content;max-width:100%;padding:.5rem .8rem;font:inherit;color:var(--scene-ink);background:transparent;border:1px solid currentColor;border-radius:4px;cursor:pointer;text-align:start}
.life-scene [hidden]{display:none!important}.life-scene .seven-media-slot{grid-column:1/-1;width:100%;min-width:0}
.life-scene .seven-media-slot iframe{display:block;width:100%;min-height:180px;aspect-ratio:16/9;border:0}
.life-scene .life-item:has(.seven-media-slot:not([hidden])){grid-column:1/-1;grid-template-columns:minmax(0,1fr)}
.life-scene .life-item[data-seven-embed*="instagram.com"] iframe{height:min(650px,80vh);aspect-ratio:auto}
.life-scene .life-item[data-seven-embed*="open.spotify.com"] iframe{height:352px;aspect-ratio:auto}
</style>`;
function scene(route,locale){
 const [mode,titles,,next]=profiles[route],items=sceneItems(route),l=labels[locale],id='life-scene-'+route;
 const note=roomText[locale]?.[route],filmUrl='/assets/recordings/life-album-2022-2025.mp4';
 const moving=route==='museum'?'<figure class="life-reel"><video controls playsinline muted preload="none" poster="/assets/recordings/life-album-2022-2025-poster.webp" width="640" height="360" aria-label="'+esc(note[0])+'"><source src="'+filmUrl+'" type="video/mp4"></video><figcaption>'+esc(note.join(' · '))+' · <a href="'+filmUrl+'">'+esc(l[1])+' ↗</a></figcaption></figure>':'';

 return '<section class="life-scene" data-human-reel data-living-page="'+route+'" data-mode="'+mode+'" aria-labelledby="'+id+'"><header><p class="life-kicker">'+esc(l[0])+'</p><h2 id="'+id+'">'+esc(titles[locales.indexOf(locale)])+'</h2>'+(note&&route!=='museum'?'<p class="life-note">'+esc(note[0])+'</p>':'')+'</header>'+moving+'<div class="life-items">'+items.map((item,index)=>{
 const url=esc(href(item.url,locale)),ext=item.url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'';
 const player=playerFor(item),slot=id+'-player-'+index,[play,close]=playText[locale];
 const playerAttrs=player?' data-seven-embed="'+esc(player)+'" data-seven-player-title="'+esc(item.title)+'"':'';
 const playerControl=player?'<button class="life-play" type="button" data-seven-play data-seven-close="'+esc(close)+'" aria-expanded="false" aria-controls="'+slot+'" hidden>'+esc(play)+' ▶</button>':'';
 return '<article class="life-item"'+playerAttrs+(item.id?' data-life-exhibit="'+esc(item.id)+'"':'')+'>'+(item.image?'<a class="life-image" href="'+url+'"'+ext+' aria-labelledby="'+id+'-source-'+index+'"><img src="'+esc(item.image)+'" alt="" width="480" height="360" loading="lazy" decoding="async" referrerpolicy="no-referrer"></a>':'')+'<div class="life-copy"><span class="life-credit" dir="auto">'+esc(item.credit)+'</span><h3 id="'+id+'-source-'+index+'"><span data-ya-original lang="'+(/[\u0590-\u05ff]/u.test(item.title)?'he':/[\u0400-\u04ff]/u.test(item.title)?'ru':'en')+'" dir="auto">'+esc(item.title)+'</span></h3><a class="life-source" href="'+url+'"'+ext+'>'+esc(l[1])+' ↗</a>'+playerControl+'</div>'+(player?'<div class="seven-media-slot" id="'+slot+'" hidden></div>':'')+'</article>';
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
  const runtime=html.includes('/scripts/media-facades-20261204.js')?'':'<script src="/scripts/media-facades-20261204.js" defer></script>';
  html=html.replace('</head>',css+runtime+'</head>');
  await fs.writeFile(file,html,'utf8');
 }
}
