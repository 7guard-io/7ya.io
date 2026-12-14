import {readFileSync} from 'node:fs';
const {records}=JSON.parse(readFileSync(new URL('../data/public-media.json',import.meta.url),'utf8'));
const threads=[
  {
    "key": "roots",
    "photo": "roots",
    "lanes": [
      "origin",
      "service",
      "starton"
    ],
    "title": [
      "מהחיים אל השליחות",
      "From life to purpose",
      "От жизни к призванию",
      "من الحياة إلى الرسالة"
    ],
    "note": [
      "הילדות, שנות השירות והחזרה לשכונה.",
      "Childhood, years of service and the return to the neighborhood.",
      "Детство, годы службы и возвращение в район.",
      "الطفولة وسنوات الخدمة والعودة إلى الحي."
    ]
  },
  {
    "key": "voice",
    "photo": "legacy-radio-studio-conversation",
    "lanes": [
      "voice",
      "impact",
      "music"
    ],
    "title": [
      "קול שיוצא לעולם",
      "A voice in the world",
      "Голос в большом мире",
      "صوت يصل إلى العالم"
    ],
    "note": [
      "מהאולפן ומהבמה אל הפרסומים והתגובות ברשת.",
      "From the studio and stage to publications and responses online.",
      "От студии и сцены к публикациям и откликам в сети.",
      "من الاستوديو والمسرح إلى المنشورات والتفاعلات على الإنترنت."
    ]
  },
  {
    "key": "ideas",
    "photo": "research-conversation",
    "lanes": [
      "research",
      "now"
    ],
    "title": [
      "מהשאלה אל היצירה",
      "From questions to creation",
      "От вопросов к творчеству",
      "من السؤال إلى الإبداع"
    ],
    "note": [
      "מחקר, רעיונות וכלים לעשייה.",
      "Research, ideas and tools for action.",
      "Исследования, идеи и инструменты для действий.",
      "البحث والأفكار وأدوات العمل."
    ]
  }
];
export const lifeThreadImages = new Set(threads.map(t=>records.find(r=>r.id===t.photo)?.src).filter(Boolean));
const langs=['he','en','ru','ar'];
const words={"he":["שלושה מסלולים, חיים שלמים","בחרו חוט בסיפור. כל תחנה מובילה לרגעים ולמקורות המקוריים.","למקור","המשך המסלול","הארכיון והפרסומים"],"en":["Three paths through one life","Follow a thread. Each stop leads to moments and their original sources.","Original source","Continue the thread","Archive and publications"],"ru":["Три пути одной жизни","Выберите линию истории. Каждая остановка ведёт к моментам и первоисточникам.","Первоисточник","Продолжение истории","Архив и публикации"],"ar":["ثلاثة مسارات في حياة واحدة","اختر خيطاً من القصة. كل محطة تقود إلى لحظات ومصادرها الأصلية.","المصدر الأصلي","تابع المسار","الأرشيف والمنشورات"]};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderLifeThreads(locale,chapters,streamLabel,archiveLabel){
 const i=langs.indexOf(locale),t=words[locale];if(i<0)throw Error('Unknown thread locale');
 const rows=threads.map((thread,n)=>{
  const r=records.find(x=>x.id===thread.photo);
  if(!r||!r.src.startsWith('/assets/')||!r['caption_'+locale]||!/^https:\/\//.test(r.source))throw Error('Missing reviewed thread image '+thread.photo);
  return '<article class="life-thread" data-life-thread="'+thread.key+'"><figure><a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(r.src)+'" alt="'+esc(r['caption_'+locale])+'" width="'+r.width+'" height="'+r.height+'" loading="lazy" decoding="async"><span class="life-thread-source">'+esc(t[2])+' &#8599;</span></a></figure><div class="life-thread-story"><small>0'+(n+1)+'</small><h3>'+esc(thread.title[i])+'</h3><p>'+esc(thread.note[i])+'</p><div class="life-thread-stops">'+thread.lanes.map(key=>'<a href="#life-media-'+key+'"><span aria-hidden="true"></span><strong>'+esc(chapters[key][0])+'</strong></a>').join('')+'</div></div></article>';
 }).join('');
 return '<nav class="life-media-chapters life-thread-map" aria-labelledby="life-thread-title"><header><h3 id="life-thread-title">'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p></header>'+rows+'<div class="life-thread-archive"><strong>'+esc(t[4])+'</strong><a href="#life-media-stream">'+esc(streamLabel)+' &#8595;</a><a href="#life-media-archive">'+esc(archiveLabel)+' &#8595;</a></div></nav>';
}
export function relatedLifeThreads(locale,key,chapters){
 const t=words[locale],thread=threads.find(x=>x.lanes.includes(key));if(!thread)return '';
 return '<nav class="life-related" aria-label="'+esc(t[3])+'"><span>'+esc(t[3])+'</span>'+thread.lanes.filter(x=>x!==key).map(x=>'<a href="#life-media-'+x+'">'+esc(chapters[x][0])+' &#8595;</a>').join('')+'</nav>';
}
