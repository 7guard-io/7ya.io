import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {topLevelChildren} from './compact-personal-experience.mjs';
export const editorialRoutes={
  "journey": {
    "links": [
      [
        "seven",
        "שבעת פרקי החיים",
        "Seven life chapters",
        "Семь глав жизни",
        "فصول الحياة السبعة"
      ],
      [
        "service-archive",
        "שנות השירות",
        "Service years",
        "Годы службы",
        "سنوات الخدمة"
      ],
      [
        "us-archive",
        "מיאמי",
        "Miami",
        "Майами",
        "ميامي"
      ],
      [
        "achievement-exhibit",
        "לימודים והישגים",
        "Education & achievements",
        "Учёба и достижения",
        "التعليم والإنجازات"
      ]
    ]
  },
  "starton": {
    "first": "original-starton-gallery",
    "links": [
      [
        "original-starton-gallery",
        "רגעים מהדרך",
        "Project in pictures",
        "Проект в фотографиях",
        "المشروع بالصور"
      ],
      [
        "model",
        "המודל",
        "The model",
        "Модель",
        "النموذج"
      ],
      [
        "sources",
        "כתבות ומקורות",
        "Coverage & sources",
        "Публикации и источники",
        "التغطية والمصادر"
      ],
      [
        "fund",
        "תמיכה בפיילוט",
        "Support the pilot",
        "Поддержать пилот",
        "دعم المشروع التجريبي"
      ]
    ]
  },
  "influence": {
    "first": "original-standouts-gallery",
    "photo": "legacy-radio-studio-conversation",
    "links": [
      [
        "original-standouts-gallery",
        "רגעים בולטים",
        "Highlights",
        "Яркие моменты",
        "أبرز اللحظات"
      ],
      [
        "facebook-name-discovery",
        "פייסבוק",
        "Facebook",
        "Facebook",
        "فيسبوك"
      ],
      [
        "impact-browser",
        "חיפוש וסינון",
        "Search & filter",
        "Поиск и фильтры",
        "البحث والتصفية"
      ],
      [
        "external-echoes",
        "הדים חיצוניים",
        "External coverage",
        "Внешние публикации",
        "التغطية الخارجية"
      ],
      [
        "publication-atlas",
        "פרסומים",
        "Publications",
        "Публикации",
        "المنشورات"
      ],
      [
        "archive",
        "ארכיון",
        "Archive",
        "Архив",
        "الأرشيف"
      ]
    ]
  },
  "speaker": {
    "first": "talks",
    "photo": "legacy-lecture-presentation",
    "links": [
      [
        "talks",
        "נושאי הרצאה",
        "Talk topics",
        "Темы выступлений",
        "موضوعات المحاضرات"
      ],
      [
        "leadership-recording",
        "הקלטה",
        "Recording",
        "Запись",
        "التسجيل"
      ],
      [
        "speaker-public-proof",
        "הופעות ומקורות",
        "Appearances & sources",
        "Выступления и источники",
        "المشاركات والمصادر"
      ],
      [
        "/talk/",
        "לתיאום מפגש",
        "Arrange a talk",
        "Организовать встречу",
        "تنسيق لقاء"
      ]
    ]
  },
  "talk": {
    "photo": "legacy-dfine-studio-conversation",
    "links": [
      [
        "/contact/",
        "לתיאום שיחה",
        "Arrange a conversation",
        "Связаться",
        "تنسيق محادثة"
      ],
      [
        "story-films",
        "ראיונות",
        "Interviews",
        "Интервью",
        "المقابلات"
      ],
      [
        "/speaker/",
        "נושאי הרצאה",
        "Talk topics",
        "Темы выступлений",
        "موضوعات المحاضرات"
      ]
    ]
  },
  "create": {
    "first": "creator",
    "photo": "legacy-creative-collaboration",
    "links": [
      [
        "creator",
        "להתחיל ליצור",
        "Start creating",
        "Начать создавать",
        "ابدأ الإبداع"
      ],
      [
        "creator-workshop",
        "סדנת יצירה",
        "Creative workshop",
        "Творческая мастерская",
        "ورشة الإبداع"
      ],
      [
        "tools-for-good",
        "כלים שימושיים",
        "Practical tools",
        "Практические инструменты",
        "أدوات عملية"
      ]
    ]
  },
  "igor-vepretski": {
    "first": "achievement-exhibit",
    "links": [
      [
        "achievement-exhibit",
        "הישגים מתועדים",
        "Documented achievements",
        "Документированные достижения",
        "الإنجازات الموثقة"
      ],
      [
        "/journey/",
        "מסע החיים",
        "Life journey",
        "Жизненный путь",
        "مسيرة الحياة"
      ],
      [
        "story-films",
        "הקול והסיפור",
        "Voice & story",
        "Голос и история",
        "الصوت والقصة"
      ]
    ]
  },
  "research": {
    "links": [
      [
        "research-library",
        "העבודות",
        "Research works",
        "Исследовательские работы",
        "الأعمال البحثية"
      ],
      [
        "achievement-exhibit",
        "רקע אקדמי",
        "Academic background",
        "Академический путь",
        "الخلفية الأكاديمية"
      ],
      [
        "research-publication-map",
        "מפת פרסומים",
        "Publication map",
        "Карта публикаций",
        "خريطة المنشورات"
      ]
    ]
  },
  "contact": {
    "links": [
      [
        "lanes",
        "אפשרויות לפנייה",
        "Ways to connect",
        "Как связаться",
        "طرق التواصل"
      ],
      [
        "/speaker/",
        "הרצאות",
        "Talks",
        "Выступления",
        "المحاضرات"
      ],
      [
        "/starton/",
        "StartOn",
        "StartOn",
        "StartOn",
        "StartOn"
      ]
    ]
  },
  "media": {
    "links": [
      [
        "original-screening-room",
        "חדר הקרנה",
        "Screening room",
        "Кинозал",
        "قاعة العرض"
      ],
      [
        "facebook-name-discovery",
        "פייסבוק",
        "Facebook",
        "Facebook",
        "فيسبوك"
      ],
      [
        "impact-browser",
        "חיפוש וסינון",
        "Search & filter",
        "Поиск и фильтры",
        "البحث والتصفية"
      ],
      [
        "original-standouts-gallery",
        "רגעים בולטים",
        "Highlights",
        "Яркие моменты",
        "أبرز اللحظات"
      ],
      [
        "story-films",
        "וידאו",
        "Films",
        "Видео",
        "الفيديو"
      ],
      [
        "music",
        "מוזיקה",
        "Music",
        "Музыقى",
        "الموسيقى"
      ]
    ]
  },
  "library": {
    "first": "library-explorer",
    "links": [
      [
        "library-explorer",
        "חיפוש בספרייה",
        "Explore the library",
        "Поиск в библиотеке",
        "استكشف المكتبة"
      ],
      [
        "publication-atlas",
        "מפת הפרסומים",
        "Publication atlas",
        "Атлас публикаций",
        "أطلس المنشورات"
      ],
      [
        "library-data-shelves",
        "מדפים ואוספים",
        "Shelves & collections",
        "Полки и коллекции",
        "الرفوف والمجموعات"
      ],
      [
        "story-films",
        "הקלטות",
        "Recordings",
        "Записи",
        "التسجيلات"
      ]
    ]
  }
};
const locales=['he','en','ru','ar'];
const labels={"he":["בעמוד הזה","לתמונה המקורית"],"en":["On this page","Original photograph"],"ru":["На этой странице","Оригинальная фотография"],"ar":["في هذه الصفحة","الصورة الأصلية"]};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function contextualPhoto(hero,route,locale,record){
  if(!record || record.rights!=='owned' || record.representation!=='original-photo' || !record.src.startsWith('/assets/') || !record.source.startsWith('https://7ya.io/assets/') || !record['caption_'+locale])throw Error('Invalid contextual photo '+route);
  const caption=esc(record['caption_'+locale]);
  const photo='<img src="'+esc(record.src)+'" alt="'+caption+'" width="'+record.width+'" height="'+record.height+'" decoding="async" fetchpriority="high">';
  const label=caption+' <a href="'+esc(record.source)+'" target="_blank" rel="noopener noreferrer">'+esc(labels[locale][1])+' &#8599;</a>';
  if(route==='influence'){
    const re=/(<div class="influence-portrait reveal")>([\s\S]*?)<\/div>\s*<\/div>/;
    if(!re.test(hero))throw Error('Missing influence portrait '+locale);
    return hero.replace(re,(_,open)=>open+' data-iv-context-image="'+esc(record.id)+'"><picture>'+photo+'</picture><div class="portrait-caption">'+label+'</div></div>');
  }
  const re=/<figure\b([^>]*)>[\s\S]*?<\/figure>/;
  if(!re.test(hero))throw Error('Missing contextual figure '+route);
  return hero.replace(re,(_,attrs)=>'<figure'+attrs+' data-iv-context-image="'+esc(record.id)+'">'+photo+'<figcaption>'+label+'</figcaption></figure>');
}
export async function installEditorialRouteCoherence(out){
  const {records}=JSON.parse(await readFile('data/public-media.json','utf8'));
  for(const [route,config] of Object.entries(editorialRoutes))for(const [i,locale] of locales.entries()){
    const file=path.join(out,locale==='he'?'':locale,route,'index.html');
    let page=await readFile(file,'utf8');
    const main=page.match(/(<main\b[^>]*>)([\s\S]*?)<\/main>/i);
    if(!main)throw Error('Missing main '+file);
    const body=main[2],children=topLevelChildren(body);
    const intro=children.find(x=>x.opening.includes('data-iv-intro')||x.opening.includes('id="research-story"'));
    if(!intro)throw Error('Missing opening '+file);
    let hero=body.slice(intro.start,intro.end);
    if(config.photo)hero=contextualPhoto(hero,route,locale,records.find(r=>r.id===config.photo));
    const nav='<nav class="iv-route-guide" aria-label="'+esc(labels[locale][0])+'" data-iv-route-guide><strong>'+esc(labels[locale][0])+'</strong><div>'+config.links.map(([target,...names],n)=>{
      if(!target.startsWith('/')&&!body.includes('id="'+target+'"'))throw Error('Missing anchor '+target+' '+file);
      const href=target.startsWith('/')?(locale==='he'?'':'/'+locale)+target:'#'+target;
      return '<a href="'+esc(href)+'"'+(n===0?' class="iv-guide-primary"':'')+'>'+esc(names[i])+' <span aria-hidden="true">'+(target.startsWith('/')?'&#8599;':'&#8595;')+'</span></a>';
    }).join('')+'</div></nav>';
    const first=config.first?children.find(x=>x.opening.includes('id="'+config.first+'"')):null;
    if(config.first&&!first)throw Error('Primary section not top-level '+file);
    const rest=body.slice(intro.end);
    const after=first?rest.slice(0,first.start-intro.end)+rest.slice(first.end-intro.end):rest;
    const tools=body.includes('data-iv-reader-tools')?'':'<div class="iv-reader-tools" data-iv-reader-tools></div>';
    const next=body.slice(0,intro.start)+hero+nav+tools+(first?body.slice(first.start,first.end):'')+after;
    page=page.replace(main[0],()=>main[1]+next+'</main>');
    if(!page.includes('/styles/story-films.css?v=5'))page=page.replace('</head>','<link rel="stylesheet" href="/styles/story-films.css?v=5"></head>');
    await writeFile(file,page,'utf8');
  }
}
