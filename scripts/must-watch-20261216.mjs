import fs from 'node:fs/promises';
import path from 'node:path';
export const watchRecords = [
  [
    "guZa7mQV1l0",
    "Never Split the Difference",
    "Chris Voss",
    "Talks at Google",
    [
      "משא ומתן",
      "Negotiation",
      "Переговоры",
      "التفاوض"
    ],
    [
      "נסחו שלוש שאלות פתוחות לשיחה מקצועית.",
      "Draft three open questions for a professional conversation.",
      "Подготовьте три открытых вопроса для делового разговора.",
      "صغ ثلاثة أسئلة مفتوحة لمحادثة مهنية."
    ]
  ],
  [
    "LCEmiRjPEtQ",
    "Software Is Changing (Again)",
    "Andrej Karpathy",
    "Y Combinator",
    [
      "בינה מלאכותית",
      "Artificial intelligence",
      "Искусственный интеллект",
      "الذكاء الاصطناعي"
    ],
    [
      "בחרו תהליך אחד ובדקו אם AI משפר אותו בפועל.",
      "Choose one workflow and test whether AI actually improves it.",
      "Выберите один процесс и проверьте, улучшает ли его ИИ.",
      "اختر عملية واحدة واختبر ما إذا كان الذكاء الاصطناعي يحسنها."
    ]
  ],
  [
    "MT4Ig2uqjTc",
    "How to Talk to Users",
    "Eric Migicovsky",
    "Y Combinator",
    [
      "הקשבה למשתמשים",
      "User research",
      "Исследование пользователей",
      "بحث المستخدمين"
    ],
    [
      "ראיינו שלושה משתמשים על בעיה שחוו בפועל.",
      "Interview three users about a problem they actually experienced.",
      "Опросите трёх пользователей о реальной проблеме.",
      "قابل ثلاثة مستخدمين حول مشكلة واجهوها فعليًا."
    ]
  ],
  [
    "c2tOp7OxyQ8",
    "We Need to Talk About an Injustice",
    "Bryan Stevenson",
    "TED",
    [
      "מנהיגות ציבורית",
      "Public leadership",
      "Общественное лидерство",
      "القيادة العامة"
    ],
    [
      "נסחו בעיה ציבורית, ראיה אחת ופתרון אפשרי.",
      "Define a public problem, one piece of evidence and a possible remedy.",
      "Опишите общественную проблему, одно доказательство и возможное решение.",
      "حدد مشكلة عامة ودليلًا واحدًا وحلًا ممكنًا."
    ]
  ],
  [
    "Th8JoIan4dg",
    "How to Get and Evaluate Startup Ideas",
    "Jared Friedman",
    "Y Combinator",
    [
      "יזמות",
      "Entrepreneurship",
      "Предпринимательство",
      "ريادة الأعمال"
    ],
    [
      "בדקו רעיון אחד מול צורך אמיתי וחלופות קיימות.",
      "Test one idea against a real need and existing alternatives.",
      "Проверьте одну идею на реальную потребность и существующие альтернативы.",
      "اختبر فكرة واحدة مقابل حاجة حقيقية والبدائل القائمة."
    ]
  ],
  [
    "V74AxCqOTvg",
    "How to Start a Movement",
    "Derek Sivers",
    "TED",
    [
      "קהילה",
      "Community",
      "Сообщество",
      "المجتمع"
    ],
    [
      "הציעו לקהילה פעולה קטנה שאפשר לבצע יחד.",
      "Propose a small action the community can take together.",
      "Предложите сообществу небольшое совместное действие.",
      "اقترح عملًا صغيرًا يمكن للمجتمع تنفيذه معًا."
    ]
  ],
  [
    "UF8uR6Z6KLc",
    "Stanford Commencement Address",
    "Steve Jobs",
    "Stanford",
    [
      "סיפור חיים",
      "Life storytelling",
      "История жизни",
      "سرد قصة الحياة"
    ],
    [
      "חברו שלוש תחנות בחייכם לסיפור אחד עם מסר ברור.",
      "Connect three life milestones into one story with a clear message.",
      "Свяжите три события своей жизни в историю с ясной мыслью.",
      "اربط ثلاث محطات من حياتك في قصة ذات رسالة واضحة."
    ]
  ]
];
const locales=['he','en','ru','ar'];
const copy=[
['ספריית צפייה נבחרת','שבע הרצאות ממקורות חיצוניים — ידע שאפשר להפוך למעשה.','תרגיל מעשי','לצפייה במקור','צפו · למדו · יישמו · בדקו'],
['Selected watchlist','Seven talks from external publishers — knowledge to put into practice.','Try this','Watch original','Watch · Learn · Implement · Verify'],
['Избранные лекции','Семь лекций внешних авторов — знания для практики.','Практическое задание','Смотреть оригинал','Смотрите · Учитесь · Применяйте · Проверяйте'],
['قائمة مشاهدة مختارة','سبع محاضرات من ناشرين خارجيين — معرفة قابلة للتطبيق.','تمرين عملي','شاهد المصدر','شاهد · تعلم · طبق · تحقق']
];
export const watchCss = `
#must-watch{box-sizing:border-box;margin:1.5rem auto;padding:clamp(16px,3vw,40px);max-width:1180px;background:#111a20;color:#f9f7f2;border-radius:18px;border:1px solid #45525b;font-family:system-ui,sans-serif}
#must-watch *{box-sizing:border-box}
#must-watch header{max-width:760px;margin-bottom:24px}
#must-watch .mw-kicker{font-size:.8rem;font-weight:800;letter-spacing:.14em;color:#ff975e}
#must-watch h2{color:#fff;font-size:clamp(2rem,5vw,3.8rem);line-height:1.12;margin:8px 0;letter-spacing:normal}
#must-watch p{color:#e2e7e8;line-height:1.5;margin:8px 0}
#must-watch .mw-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
#must-watch article{min-width:0;border:1px solid #53616b;background:#202b32;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
#must-watch article:first-child{grid-column:span 2}
#must-watch article img{width:100%;display:block;aspect-ratio:16/9!important;height:auto!important;max-height:none!important;object-fit:contain!important;background:#2d3a43}
#must-watch .mw-body{padding:16px;display:flex;flex-direction:column;flex:1}
#must-watch .mw-topic{font-size:.75rem;font-weight:700;color:#ffb18a}
#must-watch h3{font-size:clamp(1.15rem,2vw,1.5rem);line-height:1.25;color:white;margin:7px 0}
#must-watch .mw-source{font-size:.82rem;color:#cbd4d9}
#must-watch a.mw-link{margin-top:auto;display:flex;align-items:center;justify-content:center;min-height:44px;padding:8px;background:#ff7849;color:#151719;border-radius:6px;font-weight:800;text-decoration:none}
#must-watch a:focus-visible{outline:3px solid white;outline-offset:3px}
#must-watch .mw-action{font-size:.88rem;margin:12px 0 16px}
#must-watch .mw-end{color:#ffb18a;font-weight:800;margin-top:24px}
@media(max-width:680px){#must-watch .mw-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#must-watch .mw-body{padding:11px}#must-watch article:first-child{grid-column:1/-1}#must-watch h3{font-size:1.05rem}#must-watch .mw-source{overflow-wrap:anywhere}}
@media(max-width:340px){#must-watch .mw-grid{grid-template-columns:1fr}}
`;
export function watchMarkup(locale){
 const i=locales.indexOf(locale);if(i<0)throw Error('Unknown locale');
 const [title,intro,action,link,end]=copy[i];
 return '<section id="must-watch" aria-labelledby="must-watch-title"><header><div class="mw-kicker" dir="ltr">7YA · MUST WATCH</div><h2 id="must-watch-title">'+title+'</h2><p>'+intro+'</p></header><div class="mw-grid">'+watchRecords.map(([id,name,speaker,publisher,topics,actions],n)=>'<article><a href="https://www.youtube.com/watch?v='+id+'" aria-label="'+name+'" target="_blank" rel="noopener noreferrer"><img src="https://i.ytimg.com/vi/'+id+'/mqdefault.jpg" width="320" height="180" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></a><div class="mw-body"><div class="mw-topic">'+String(n+1).padStart(2,'0')+' / '+topics[i]+'</div><h3 dir="auto">'+name+'</h3><div class="mw-source" dir="auto">'+speaker+' · '+publisher+'</div><p class="mw-action"><strong>'+action+':</strong> '+actions[i]+'</p><a class="mw-link" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">'+link+' ↗</a></div></article>').join('')+'</div><p class="mw-end">'+end+'</p></section>';
}
export async function installMustWatch(output){
 await fs.writeFile(path.join(output,'styles','must-watch-20261216.css'),watchCss,'utf8');
 for(const locale of locales){
  const file=path.join(output,locale==='he'?'':locale,'research','index.html');
  const original=await fs.readFile(file,'utf8');
  if(!original.includes('</main>')||!original.includes('</head>')||original.includes('id="must-watch"'))throw Error('Invalid research shell: '+locale);
  const hero=original.match(/<section\b[^>]*\bid=["']achievement-exhibit["'][^>]*>/i);
  if(!hero)throw Error('Research hero missing: '+locale);
  const html=original.replace(hero[0],()=>watchMarkup(locale)+hero[0]).replace('</head>','<link rel="stylesheet" href="/styles/must-watch-20261216.css">\n</head>');
  await fs.writeFile(file,html,'utf8');
 }
}
