import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

const publications = [
 {key:'supernoah-research',year:2026,type:'preprint',title:'SUPERNOAH: An Ark Theory of Digital Resilience for the Algorithmic Age', edition:'Foundational Research Edition · v2.3',urls:['168077235/SUPERNOAH_An_Ark_Theory_of_Digital_Resilience_for_the_Algorithmic_Age'],
  summary:['מסגרת תאורטית לשמירה על שיקול דעת וזיכרון תחת עומס מידע. בנויה להצעת שאלות מחקר, לא כהוכחה אמפירית.','A conceptual framework for preserving judgment and memory under information overload; it proposes questions for empirical testing.','Концептуальная рамка для сохранения суждения и памяти при информационной перегрузке.','إطار مفاهيمي لصون القدرة على الحكم والذاكرة في ظل الحمل المعلوماتي.']},
 {key:'supernoah-founder',year:2026,type:'book',title:'7YA | Leadership for the Algorithmic Age: SUPERNOAH Founder Edition',edition:'After the Data Flood · Founder Edition',urls:['168076525/7YA_LEADERSHIP_FOR_THE_ALGORITHMIC_AGE_SUPERNOAH_Founder_Edition_After_the_Data_Flood'],
  summary:['מהדורת הספר שמחברת את שאלות העמידות הדיגיטלית לסיפור האישי ולפעולה בקהילה. נפרדת ממאמר המסגרת.','A book edition connecting digital resilience with personal history and community work, distinct from the conceptual preprint.','Книжное издание о цифровой устойчивости, личном пути и работе с сообществом.','طبعة كتاب تربط الصمود الرقمي بالسيرة الشخصية والعمل المجتمعي.']},
 {key:'strategic-sedation',year:2026,type:'paper',title:'Strategic Sedation: Incentive Architectures and Threat Misperception',edition:'Israel–Hamas–Qatar case, 2012–2023',urls:['152393420/Incentive_Architectures_Mediator_Dependency_and_the_Stabilization_of_Threat_Misperception_in_the_Israel_Hamas_Qatar_Triangle_2012_2023','152306368/Incentive_Architectures_Mediator_Dependency_and_the_Stabilization_of_Threat_Misperception_in_the_Israel_Hamas_Qatar_Triangle_2012_2023','145734787/Strategic_Sedation_Rebuilt_APAStrategic_Sedation_Incentive_Architectures_and_the_Stabilization_of_Threat_Misperception_in_the_Israel_Hamas_Qatar_Triangle_2012_2023_','145734720/Full_academic_paper_Strategic_Sedation_Rebuilt_APA','145734576/Incentive_Architectures_Mediator_Dependency_and_the_Stabilization_of_Threat_Misperception_in_the_Israel_Hamas_Qatar_Triangle_2012_2023','145734564/Full_academic_paper_Strategic_Sedation_Rebuilt_APA'],
  summary:['עבודה ניתוחית על הקשר האפשרי בין תמריצים, תיווך ותפיסת איום. מוצגת כטיעון המחבר, לא כמסקנה סיבתית מאומתת.','An analytical account of how incentives, mediation, and threat perception may interact; the proposed causal interpretation is not established.','Аналитическая работа о связи стимулов, посредничества и восприятия угроз; причинность не установлена.','دراسة تحليلية عن الصلة المحتملة بين الحوافز والوساطة وتصور التهديد، لا إثباتًا سببيًا.']},
 {key:'gastrocratia',year:2026,type:'preprint',title:'Gastrocratia: Food Systems as Instruments of Governance and Political Power',edition:'',urls:['152266492/Gastrocratia_Food_Systems_as_Instruments_of_Governance_and_Political_Power'],
  summary:['מאמר מושגי על מערכות מזון כמנגנונים של משילות וכוח פוליטי.','A conceptual paper that treats food systems as a lens on governance and political power.','Концептуальная работа о продовольственных системах, управлении и политической власти.','ورقة مفاهيمية عن نظم الغذاء بوصفها مدخلًا لفهم الحوكمة والسلطة السياسية.']},
 {key:'resonant-self',year:2025,type:'manuscript',title:'My Son Will Never Use TikTok! — Digital Prohibition, Social Isolation, and the Psychological Costs of Excluding Adolescents from Networked Culture',edition:'Resonant Self · v7 manuscript',local_text:'/knowledge/research-text/resonant-self-v7.txt',local_text_completeness:'partial',urls:['128428344/Tik_Tok_Resonant_Self_FULLMANUSCRIPT_Vepretski_FINALIZED_v7_CLEAN','128423809/Tik_Tok_Resonant_Self_FULLMANUSCRIPT_Vepretski_FINALIZED_v7_CLEAN'],
  summary:['כתב יד על האופן שבו פיד קצר, תגובות קהל ואלגוריתמים נכנסים לבניית הזהות הציבורית.','A manuscript on short-form platforms, audience feedback, and the formation of public identity.','Рукопись о коротких видео, откликах аудитории и формировании публичной идентичности.','مخطوطة عن الفيديو القصير وردود الجمهور وتشكل الهوية العامة.']},
 {key:'power-media-identity',year:2025,type:'attribution-review',title:'Power, Media, and Modern Identity',edition:'Public monograph listing',urls:['128365283/Power_Media_and_Modern_Identity','128365029/Power_Media_and_Modern_Identity','128357295/Power_Media_and_Modern_Identity'],
  summary:['מונוגרפיה על תקשורת וזהות דרך מקרה הבוחן של איגור ופרצקי. הקרדיט בעותק שאותר עדיין בבדיקה לפני אירוח מלא.','A monograph on media and identity using Igor Vepretski as its case. The byline in the located copy is under review before any full-text hosting.','Монография о медиа и идентичности на примере Игоря Вепрецкого; авторская подпись в найденной копии проверяется.','دراسة عن الإعلام والهوية تتخذ إيغور فيبريتسكي حالةً للدراسة؛ تُراجع نسبة التأليف في النسخة المعثور عليها.']}
];
const researchDetails={
  "supernoah-research": [
    [
      "איך נשמר שיקול הדעת תחת הצפת מידע?",
      "מיפוי ספרות, סקירות ממוקדות, רישום טענות ומחקר עתידי; לא סקירה שיטתית שהושלמה."
    ],
    [
      "How can judgment survive information overload?",
      "Literature mapping, targeted reviews, claim registry and future empirical research; not a completed systematic review."
    ],
    [
      "Как сохранить суждение при информационной перегрузке?",
      "Карта литературы, целевые обзоры, реестр утверждений и будущие исследования; не завершённый систематический обзор."
    ],
    [
      "كيف نحافظ على الحكم البشري عند فرط المعلومات؟",
      "خريطة الأدبيات ومراجعات مركزة وسجل للادعاءات وبحوث مستقبلية؛ ليست مراجعة منهجية مكتملة."
    ]
  ],
  "supernoah-founder": [
    [
      "כיצד מחברים עמידות דיגיטלית לעשייה אנושית?",
      "כתב יד סיפורי־ציבורי המחבר ניסיון חיים ומנהיגות ל־StartOn; לא הוכחת תוצאות."
    ],
    [
      "How can digital resilience become human practice?",
      "A public-facing manuscript connecting lived experience and leadership to StartOn; not proof of outcomes."
    ],
    [
      "Как связать цифровую устойчивость с практикой?",
      "Публичная рукопись о жизненном опыте, лидерстве и StartOn; не доказательство результатов."
    ],
    [
      "كيف يتحول الصمود الرقمي إلى ممارسة إنسانية؟",
      "مخطوطة عامة تربط الخبرة والقيادة بمبادرة StartOn؛ لا تثبت النتائج."
    ]
  ],
  "strategic-sedation": [
    [
      "כיצד תלות במתווכים ותמריצים עשויים לעוות תפיסת איום?",
      "מקרה ישראל–חמאס–קטר, 2012–2023; הפרשנות הסיבתית אינה ממצא מאומת."
    ],
    [
      "How might incentives and mediator dependency distort threat perception?",
      "Israel–Hamas–Qatar case, 2012–2023; the causal interpretation is not established."
    ],
    [
      "Как стимулы и зависимость от посредников искажают восприятие угроз?",
      "Случай Израиля, ХАМАС и Катара, 2012–2023; причинность не установлена."
    ],
    [
      "كيف قد تشوه الحوافز والاعتماد على الوسطاء تصور التهديد؟",
      "حالة إسرائيل وحماس وقطر 2012–2023؛ السببية غير مثبتة."
    ]
  ],
  "gastrocratia": [
    [
      "איך שליטה בצרכים בסיסיים הופכת לכוח פוליטי?",
      "מסגרת מושגית על מזון, תלות ומשילות; אינה כשלעצמה הוכחה אמפירית."
    ],
    [
      "How can control over basic needs become political power?",
      "Conceptual framework on food, dependency and governance; not itself empirical proof."
    ],
    [
      "Как контроль базовых потребностей становится политической властью?",
      "Концептуальная рамка о продовольствии, зависимости и управлении; не эмпирическое доказательство."
    ],
    [
      "كيف يتحول التحكم في الاحتياجات الأساسية إلى قوة سياسية؟",
      "إطار مفاهيمي حول الغذاء والاعتماد والحوكمة؛ ليس إثباتاً تجريبياً."
    ]
  ],
  "resonant-self": [
    [
      "מהם המחירים האפשריים של הדרת מתבגרים מתרבות הרשת?",
      "כתב יד v7; הטור מ־2022 מספק הקשר ציבורי, לא הוכחה שכל שימוש ברשת מועיל."
    ],
    [
      "What are the potential costs of excluding adolescents from networked culture?",
      "v7 manuscript; the 2022 column provides public context, not proof that platform use is universally beneficial."
    ],
    [
      "Каковы возможные издержки исключения подростков из сетевой культуры?",
      "Рукопись v7; колонка 2022 года даёт контекст, но не доказывает всеобщую пользу платформ."
    ],
    [
      "ما التكاليف المحتملة لاستبعاد المراهقين من ثقافة الشبكات؟",
      "مخطوطة v7؛ مقال 2022 يوفر سياقاً عاماً ولا يثبت فائدة المنصات للجميع."
    ]
  ],
  "power-media-identity": [
    [
      "איך תקשורת ונרטיב ציבורי מעצבים זהות?",
      "מקרה בוחן של איגור ופרצקי; הקרדיט עדיין בבדיקה."
    ],
    [
      "How do media and public narrative shape identity?",
      "A case study of Igor Vepretski; byline remains under review."
    ],
    [
      "Как медиа и публичный нарратив формируют идентичность?",
      "Кейс Игоря Вепрецкого; авторство проверяется."
    ],
    [
      "كيف يشكل الإعلام والسرد العام الهوية؟",
      "دراسة حالة لإيغور فيبريتسكي؛ نسبة التأليف قيد المراجعة."
    ]
  ]
};
const researchLabels=[["שאלת המחקר","בסיס העבודה ומגבלות"],["Research question","Evidence basis and limits"],["Исследовательский вопрос","Основание и ограничения"],["سؤال البحث","أساس العمل وحدوده"]];
function renderResearchDetails(key,col){return '<dl class="research-detail">'+researchDetails[key][col].map((v,i)=>'<div><dt>'+esc(researchLabels[col][i])+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';}

// Related public posts are context, not validation of research claims. No expiring social CDN thumbnails.
const publicContext={
  "supernoah-research": [
    [
      "LinkedIn · 09.09.2026",
      "https://www.linkedin.com/feed/update/urn:li:share:7503449606756925440",
      [
        "מנהיגות בעידן האלגוריתמי",
        "Leadership for the algorithmic age",
        "Лидерство в эпоху алгоритмов",
        "القيادة في عصر الخوارزميات"
      ]
    ]
  ],
  "supernoah-founder": [
    [
      "YouTube · StartOn",
      "https://www.youtube.com/watch?v=SOx8DUXFIEw",
      [
        "StartOn — מהרעיון לעשייה",
        "StartOn — from idea to action",
        "StartOn — от идеи к действию",
        "StartOn — من الفكرة إلى العمل"
      ]
    ],
    [
      "LinkedIn · 13.09.2026",
      "https://www.linkedin.com/feed/update/urn:li:share:7504811986866794496",
      [
        "טכנולוגיה לבדה אינה ההתערבות",
        "Technology alone is not the intervention",
        "Технология сама по себе не является вмешательством",
        "التقنية وحدها ليست التدخل"
      ]
    ]
  ],
  "resonant-self": [
    [
      "Zman Israel · 10.11.2022",
      "https://www.zman.co.il/350569/",
      [
        "לבן שלי אין טיקטוק!",
        "My son doesn't have TikTok!",
        "У моего сына нет TikTok!",
        "ابني لا يستخدم تيك توك!"
      ]
    ],
    [
      "Zman Israel · 27.11.2022",
      "https://www.zman.co.il/352289/",
      [
        "כללי המשחק השתנו",
        "The rules of the game have changed",
        "Правила игры изменились",
        "تغيرت قواعد اللعبة"
      ]
    ]
  ],
  "power-media-identity": [
    [
      "LinkedIn · 11.09.2026",
      "https://www.linkedin.com/feed/update/urn:li:share:7504087285517336576",
      [
        "אני האדם. המערכות הן הכלים.",
        "I am the person. Systems are tools.",
        "Я — человек. Системы — инструменты.",
        "أنا الإنسان. الأنظمة أدوات."
      ]
    ]
  ]
};
publicContext['strategic-sedation']=[['Instagram · @vepretski.igor · 03.01.2026','https://www.instagram.com/p/DTCDBnmjCwg/',['הפצת המחקר באינסטגרם','Research distribution on Instagram','Публикация исследования в Instagram','نشر البحث على إنستغرام']]];
const exhibitLabels=[["הקשר ציבורי","תיעוד קשור, לא ראיה לאימות התיאוריה","ארכיון אישי · לא עטיפת המחקר","החיים הם המעבדה","המחקר הוא הדרך להבין אותם.","מקור התיעוד"],["Public context","Related public material, not empirical validation","Personal archive · not the research cover","Life is the laboratory","Research is how we understand it.","Media source"],["Публичный контекст","Связанные публикации, не эмпирическая проверка","Личный архив · не обложка исследования","Жизнь — лаборатория","Исследование — способ понять её.","Источник материала"],["السياق العام","مواد عامة ذات صلة وليست تحققاً تجريبياً","أرشيف شخصي · ليس غلاف البحث","الحياة هي المختبر","البحث طريق لفهمها.","مصدر الوسائط"]];
const archiveMedia={"supernoah-founder":["/assets/personal-moments-20261204/SOx8DUXFIEw.webp","https://www.youtube.com/watch?v=SOx8DUXFIEw","StartOn · YouTube"],"strategic-sedation":["/assets/service-archive-20261208/police-archive.webp","/journey/","7YA · Service archive"],"power-media-identity":["/assets/recordings/qOt4MSs7aOg.jpg","https://www.youtube.com/watch?v=qOt4MSs7aOg","Minds in Motion · YouTube"]};
const originalDesigns={"supernoah-research":[["supernoah-core-v1.1.webp","Research Core Protocol v1.1 · 02.06.2026"],["supernoah-seven-layer.webp","Seven-layer protocol · conceptual illustration"]],"supernoah-founder":[["supernoah-global-v0.1.webp","Global Edition v0.1 · June 2026 (related edition)"],["supernoah-data-flood.webp","After the Data Flood · conceptual illustration"],["supernoah-ark.webp","Ark · conceptual illustration"]]};
const designRoot='/assets/research-original-20261210/';
const carouselSlides=[["01-ark",["התיבה — לשמר את האנושי","The Ark — preserve what is human","Ковчег — сохранить человеческое","السفينة — صون الإنسان"]],["03-preservation",["תשתית לשייכות ולמידה","Infrastructure for belonging and learning","Инфраструктура принадлежности и обучения","بنية للانتماء والتعلم"]],["04-verification",["היונה ועלה הזית — אימות","Dove and olive leaf — verification","Голубь и оливковая ветвь — проверка","الحمامة وغصن الزيتون — التحقق"]],["05-flood",["מבול הנתונים","The data flood","Потоп данных","طوفان البيانات"]],["06-layers",["שכבות ההגנה","Layers of protection","Уровни защиты","طبقات الحماية"]],["07-return",["לחזור מהמסך אל החיים","From the screen back to life","От экрана обратно к жизни","من الشاشة إلى الحياة"]]];
const carouselCopy=[["המחקר דרך הדימויים","לא לברוח מהטכנולוגיה. לבנות בתוכה תיבה.","מתוך פוסט המחבר שנשמר בארכיון ב־2.6.2026. שישה איורים מקוריים מן הקרוסלה; אלו דימויים רעיוניים, לא צילומי תיעוד. כתובת הפוסט מיוני טרם אומתה.","לפרסום הקשור בלינקדאין · 9.9.2026","למסגרת המחקר"],["Research through images","Not to escape technology. To build an ark within it.","From the author's archived post of 2 June 2026. Six original carousel illustrations; conceptual artwork, not documentary photography. The June post permalink is not verified.","Related LinkedIn publication · 9 September 2026","Read the research framework"],["Исследование через образы","Не бежать от технологий. Построить ковчег внутри них.","Из архивной записи автора от 2 июня 2026 г. Шесть оригинальных иллюстраций карусели; концептуальные образы, не документальные фотографии. Ссылка на июньскую публикацию не подтверждена.","Связанная публикация LinkedIn · 9.09.2026","Читать исследовательскую рамку"],["البحث عبر الصور","لا نهرب من التقنية، بل نبني سفينة في داخلها.","من منشور المؤلف المؤرشف في 2 يونيو 2026. ستة رسوم أصلية مفاهيمية وليست صوراً وثائقية. لم يُتحقق من رابط منشور يونيو.","منشور مرتبط على لينكدإن · 9.9.2026","اقرأ إطار البحث"]];
const carouselFile=id=>'supernoah-carousel-'+id+'.jpg';
function renderCarousel(col){const [title,quote,note,post,read]=carouselCopy[col];return '<section class="research-carousel" aria-labelledby="supernoah-visual-title"><header><small>SUPERNOAH · 02.06.2026 · #7YA</small><h3 id="supernoah-visual-title">'+esc(title)+'</h3><blockquote>'+esc(quote)+'</blockquote><p>'+esc(note)+'</p></header><div class="research-carousel-track" tabindex="0" role="region" aria-label="'+esc(title)+'">'+carouselSlides.map(([id,caption],i)=>'<figure data-research-carousel-slide><a href="'+designRoot+carouselFile(id)+'"><img src="'+designRoot+carouselFile(id)+'" alt="'+esc(caption[col])+'" width="1122" height="1402" loading="'+(i===0?'eager':'lazy')+'" decoding="async"></a><figcaption><b>'+String(i+1).padStart(2,'0')+' / 06</b> '+esc(caption[col])+'</figcaption></figure>').join('')+'</div><div class="research-carousel-links"><a href="#work-supernoah-research">'+esc(read)+' ↓</a><a href="https://www.linkedin.com/feed/update/urn:li:share:7503449606756925440" target="_blank" rel="noopener noreferrer">'+esc(post)+' ↗</a></div></section>';}
function renderContext(key,col){const items=publicContext[key]||[];const t=exhibitLabels[col];return items.length?'<aside class="research-context"><h4>'+esc(t[0])+'</h4><p>'+esc(t[1])+'</p>'+items.map(([source,url,copy])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><span><small>'+esc(source)+'</small><strong>'+esc(copy[col])+'</strong></span><span aria-hidden="true">↗</span></a>').join('')+'</aside>':'';}
function renderMedia(key,col,available){const t=exhibitLabels[col];const originals=(originalDesigns[key]||[]).filter(([name])=>available.has(name));if(originals.length)return '<div class="research-artwork">'+originals.map(([name,caption])=>'<figure><a href="'+designRoot+esc(name)+'"><img src="'+designRoot+esc(name)+'" alt="'+esc(caption)+'" loading="lazy" decoding="async"></a><figcaption>'+esc(caption)+'</figcaption></figure>').join('')+'</div>';const m=archiveMedia[key];return m?'<figure class="research-archive"><a href="'+esc(m[1])+'"><img src="'+esc(m[0])+'" alt="'+esc(m[2])+'" loading="lazy" decoding="async"></a><figcaption>'+esc(m[2])+' · '+esc(t[2])+'</figcaption></figure>':'';}
const additionalPrograms=[
  {
    "key": "opportunity-adversity",
    "title": "Opportunity / Adversity",
    "status": [
      "תוכנית מחקר בהתהוות",
      "Research program in development",
      "Исследовательская программа в разработке",
      "برنامج بحثي قيد التطوير"
    ],
    "desc": [
      "האם צפיפות הזדמנויות, מבוגרים תומכים, כלים וקהילה משנה את מסלול ההתפתחות? StartOn היא זירת יישום אפשרית, לא הוכחה לתוצאה.",
      "Can opportunity density, supportive adults, tools and community change developmental trajectories? StartOn is a possible field application, not proof of outcomes.",
      "Может ли плотность возможностей, поддержка взрослых, инструменты и сообщество менять траектории развития? StartOn — возможная полевая среда, не доказательство результата.",
      "هل تغير كثافة الفرص ودعم البالغين والأدوات والمجتمع مسارات النمو؟ StartOn مجال تطبيق محتمل وليس دليلاً على النتائج."
    ],
    "links": [
      [
        "YouTube · StartOn",
        "https://www.youtube.com/watch?v=SOx8DUXFIEw"
      ],
      [
        "LinkedIn · 13.09.2026",
        "https://www.linkedin.com/feed/update/urn:li:share:7504811986866794496"
      ],
      [
        "TikTok · 12.06.2026",
        "https://www.tiktok.com/@igor.vepretski/video/7650534474920332565"
      ]
    ],
    "photo": "/assets/personal-moments-20261204/SOx8DUXFIEw.webp"
  },
  {
    "key": "evidence-governance",
    "title": "7YA / Evidence Governance",
    "status": [
      "מערכת עיצוב וממשל",
      "Design and governance system",
      "Система дизайна и управления",
      "نظام تصميم وحوكمة"
    ],
    "desc": [
      "איך משמרים זיכרון ציבורי שניתן לבדיקה ולתיקון? מערכת 7YA משמשת יישום של מקור, הקשר והבחנה בין ראיה לפרשנות.",
      "How can public memory remain verifiable and correctable? 7YA is an application of provenance, context and the distinction between evidence and interpretation.",
      "Как сохранить проверяемую и исправляемую публичную память? 7YA — применение принципов происхождения, контекста и различения доказательств и интерпретации.",
      "كيف تبقى الذاكرة العامة قابلة للتحقق والتصحيح؟ 7YA تطبيق لمبادئ المصدر والسياق والتمييز بين الأدلة والتفسير."
    ],
    "links": [
      [
        "LinkedIn · 12.09.2026",
        "https://www.linkedin.com/feed/update/urn:li:share:7504448995096977408"
      ],
      [
        "7YA · Evidence",
        "/evidence/"
      ]
    ]
  },
  {
    "key": "vna",
    "title": "Visual Narrative Anthropography (VNA)",
    "status": [
      "הצעה מתודולוגית · תיק הגשה",
      "Methodological proposal · submission dossier",
      "Методологическое предложение · досье",
      "مقترح منهجي · ملف تقديم"
    ],
    "desc": [
      "מסגרת מוצעת לניתוח זהות, זיכרון ולגיטימציה דרך עקבות חזותיים, כולל מודל ANTHRO-GRAPH בן 12 צירים. לא אומתה כתובת פרסום פומבית או ביקורת עמיתים.",
      "A proposed framework for visual traces of identity, memory and legitimacy, including a 12-axis ANTHRO-GRAPH model. A public publication URL and peer review have not been verified.",
      "Предлагаемая рамка анализа визуальных следов идентичности, памяти и легитимности, включая 12-осевую модель ANTHRO-GRAPH. Публичная ссылка и рецензирование не подтверждены.",
      "إطار مقترح لتحليل الآثار البصرية للهوية والذاكرة والشرعية، بما في ذلك نموذج ANTHRO-GRAPH ذي 12 محوراً. لم يُتحقق من رابط نشر عام أو مراجعة الأقران."
    ],
    "links": []
  }
];
const programTitles=["תוכניות מחקר ומערכות יישומיות","Research programs and applied systems","Исследовательские программы и прикладные системы","برامج البحث والأنظمة التطبيقية"];
function renderPrograms(col){return '<section class="research-programs" aria-labelledby="research-programs-title"><h3 id="research-programs-title">'+esc(programTitles[col])+'</h3><div class="research-grid">'+additionalPrograms.map(v=>'<article id="program-'+esc(v.key)+'">'+(v.photo?'<figure class="research-archive"><a href="'+esc(v.links[0][1])+'"><img src="'+esc(v.photo)+'" alt="StartOn · YouTube" loading="lazy" decoding="async"></a><figcaption>StartOn · YouTube · '+esc(exhibitLabels[col][2])+'</figcaption></figure>':'')+'<small>'+esc(v.status[col])+'</small><h3 lang="en" dir="ltr">'+esc(v.title)+'</h3><p>'+esc(v.desc[col])+'</p>'+v.links.map(([name,url])=>'<p><a href="'+esc(url)+'" rel="noopener noreferrer">'+esc(name)+' ↗</a></p>').join('')+'</article>').join('')+'</div></section>';}
const profile='https://independentresearcher.academia.edu/vepretski';
const publisher='https://www.academia.edu/';
const locales=['he','en','ru','ar'];
const ui=[
 ['ספריית המחקר של 7YA','שש עבודות, עם תיאורים שאפשר לקרוא כאן בלי חשבון חיצוני. קישורי המקור שומרים על ההקשר והגרסאות; עותק טקסט מקומי מסומן כשיש כזה.','לפרסום המקורי','פרסומים נוספים של אותה עבודה','להורדת קטלוג המחקר','קדם־פרסום עצמאי','מהדורת ספר עצמאית','עבודה ניתוחית עצמאית','כתב יד','קרדיט בעותק בבדיקה'],
 ['7YA Research Library','Six works with descriptions that can be read here without an external account. Source links preserve the context and versions; a local text copy is marked where available.','Original publication','Other listings of the same work','Download the research catalog','Independent preprint','Independent book edition','Independent analytical paper','Manuscript','Byline under review'],
 ['Исследовательская библиотека 7YA','Шесть работ с описаниями, доступными без внешней учётной записи. Ссылки сохраняют контекст и версии; локальная текстовая копия отмечена при наличии.','Оригинальная публикация','Другие публикации той же работы','Скачать каталог','Независимый препринт','Независимое книжное издание','Независимая аналитическая работа','Рукопись','Авторская подпись проверяется'],
 ['مكتبة أبحاث 7YA','ستة أعمال مع أوصاف يمكن قراءتها هنا دون حساب خارجي. تحفظ روابط المصادر السياق والإصدارات، وتُميّز النسخ النصية المحلية حيث تتوفر.','المنشور الأصلي','إصدارات أخرى للعمل نفسه','تنزيل فهرس الأبحاث','مسودة بحثية مستقلة','طبعة كتاب مستقلة','ورقة تحليلية مستقلة','مخطوطة','مراجعة نسبة التأليف']
];
const copyLabel=[['לקריאת טקסט v7 (עותק חלקי)','קטעים שנקטעו בקובץ המקור לא שוחזרו.'],['Read v7 text (partial copy)','Passages cut short in the source file have not been reconstructed.'],['Читать текст v7 (неполная копия)','Фрагменты, обрывающиеся в исходном файле, не восстановлены.'],['اقرأ نص v7 (نسخة جزئية)','لم تُستكمل المقاطع المبتورة في الملف المصدر.']];
const readingPaths=[
 {keys:['supernoah-research','supernoah-founder'],copy:[
  ['AI ושיקול דעת','מתחילים במסגרת המחקר וממשיכים למהדורת הספר. שתי עבודות שונות באותו נושא.','מסגרת המחקר','מהדורת הספר'],
  ['AI and judgment','Start with the research framework, then read the book edition. They are distinct works on the same theme.','Research framework','Book edition'],
  ['ИИ и способность суждения','Начните с исследовательской рамки, затем перейдите к книжному изданию. Это разные работы на одну тему.','Исследовательская рамка','Книжное издание'],
  ['الذكاء الاصطناعي والقدرة على الحكم','ابدأ بالإطار البحثي ثم انتقل إلى طبعة الكتاب. هذان عملان مختلفان حول موضوع واحد.','الإطار البحثي','طبعة الكتاب']]},
 {keys:['resonant-self','power-media-identity'],copy:[
  ['נוער, מדיה וזהות','כתב היד על TikTok ודיון רחב יותר על כוחן של פלטפורמות לעצב זהות.','כתב היד על TikTok','מונוגרפיה על מדיה וזהות'],
  ['Youth, media and identity','A TikTok manuscript alongside a broader work on how platforms shape identity.','TikTok manuscript','Media and identity monograph'],
  ['Молодёжь, медиа и идентичность','Рукопись о TikTok и более широкий взгляд на влияние платформ на идентичность.','Рукопись о TikTok','Монография о медиа и идентичности'],
  ['الشباب والإعلام والهوية','مخطوطة عن تيك توك وعمل أوسع حول تأثير المنصات في تشكيل الهوية.','مخطوطة تيك توك','دراسة الإعلام والهوية']]},
 {keys:['gastrocratia','strategic-sedation'],copy:[
  ['כוח, תמריצים ומוסדות','שתי עבודות עצמאיות לקריאה ביקורתית: אחת על מזון ומשילות, השנייה על תמריצים ותפיסת איום.','מערכות מזון ומשילות','תמריצים ותפיסת איום'],
  ['Power, incentives and institutions','Two independent works for critical reading: one on food and governance, the other on incentives and threat perception.','Food systems and governance','Incentives and threat perception'],
  ['Власть, стимулы и институты','Две независимые работы для критического чтения: о продовольствии и управлении и о стимулах и восприятии угроз.','Продовольствие и управление','Стимулы и восприятие угроз'],
  ['السلطة والحوافز والمؤسسات','عملان مستقلان للقراءة النقدية: أحدهما عن الغذاء والحوكمة، والآخر عن الحوافز وتصور التهديد.','النظم الغذائية والحوكمة','الحوافز وتصور التهديد']]}
];
const guides=[
 ['Academy · מסלולי קריאה','בחרו שאלה, לא פלטפורמה. מסלולי הקריאה מובילים לתיאורים באתר; ליד כל עבודה מצוין אם יש טקסט מקומי ומה מעמדו.','למסלולי הקריאה'],
 ['Academy · Reading paths','Start with a question, not a platform. Read the descriptions here and see whether a local text is available and what its status is.','Explore reading paths'],
 ['Академия · Маршруты чтения','Начните с вопроса, а не с платформы. Читайте описания на сайте и проверяйте, есть ли локальный текст и каков его статус.','Выбрать маршрут чтения'],
 ['الأكاديمية · مسارات القراءة','ابدأ بسؤال لا بمنصّة. اقرأ الأوصاف هنا، واعرف ما إذا كان النص المحلي متاحاً وما حالته.','استكشف مسارات القراءة']
];
const kinds=['preprint','book','paper','manuscript','attribution-review'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const old='https://igorvepretski.academia.edu/';
const css='.research-library{margin:clamp(1.2rem,4vw,4rem) auto;max-width:66rem;padding:clamp(.9rem,4vw,2.1rem);background:#121617;color:#f5f0e4;border-radius:1rem}.research-library header{margin-block-end:1rem}.research-library h2,.research-library h3{color:inherit;margin:.35rem 0}.research-library p{line-height:1.55;color:#ded9ca}.research-library .research-detail{margin:1rem 0;display:grid;gap:.7rem}.research-library .research-detail div{border-inline-start:2px solid #c7a76e;padding-inline-start:.7rem}.research-library .research-detail dt{font-size:.78rem;font-weight:700;color:#e3c990}.research-library .research-detail dd{margin:.25rem 0 0;line-height:1.55}.research-library .research-grid{display:grid;gap:.8rem;grid-template-columns:repeat(2,minmax(0,1fr))}.research-library article{border:1px solid #77786f;border-radius:.7rem;padding:.85rem;min-width:0;overflow-wrap:anywhere}.research-library small{color:#e3c990}.research-library a,.research-library summary{display:inline-flex;min-height:44px;align-items:center;color:#f3d883;text-underline-offset:.24em}.research-library :is(a,summary):focus-visible{outline:2px solid #f3d883;outline-offset:2px}.research-library summary{cursor:pointer}.research-library details ol{margin-block:0;padding-inline-start:1.2rem}@media(max-width:650px){.research-library .research-grid{grid-template-columns:minmax(0,1fr)}}';
const carouselCSS=".research-library .research-carousel{margin:2rem 0 3rem;padding:clamp(1rem,3vw,2rem);background:#08151e;border:1px solid #53616a}.research-library .research-carousel h3{font:500 clamp(2rem,4vw,3.6rem)/1.1 Georgia,serif}.research-library .research-carousel blockquote{font-size:clamp(1.2rem,2.5vw,2rem);line-height:1.45;margin:1rem 0;color:#f0d58e}.research-library .research-carousel-track{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,31%);overflow-x:auto;scroll-snap-type:x mandatory;gap:1rem;padding:0 0 1rem;scrollbar-color:#d5ae66 #122735}.research-library .research-carousel-track figure{scroll-snap-align:start;min-width:0}.research-library .research-carousel-track figure a{display:block}.research-library .research-carousel-track img{width:100%;height:auto;aspect-ratio:1122/1402;object-fit:contain}.research-library .research-carousel-track figcaption{font-size:.9rem}.research-library .research-carousel-track b{display:block;color:#e6bf71;margin-bottom:.3rem}.research-library .research-carousel-links{display:flex;flex-wrap:wrap;gap:1.1rem}.research-library .research-carousel-track:focus-visible{outline:2px solid #e3c990;outline-offset:4px}@media(max-width:650px){.research-library .research-carousel-track{grid-auto-columns:82%;gap:.8rem}}";
const programCSS='.research-library .research-programs{margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid #46585b}.research-library .research-programs>h3{font-size:clamp(1.5rem,3vw,2.2rem);margin-bottom:1.2rem}';
const exhibitCSS=".research-library{max-width:78rem;background:#10191e;border:1px solid #36464e;border-radius:0;padding:clamp(1rem,4vw,3rem)}.research-library .research-exhibit-hero{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:clamp(1rem,4vw,3rem);align-items:center;margin-bottom:2rem;border-bottom:1px solid #4b5555;padding-bottom:2rem}.research-library .research-exhibit-hero h2{font-size:clamp(2.2rem,5vw,4.3rem);line-height:1.04;font-weight:600}.research-library figure{margin:0}.research-library figure img{display:block;width:100%;height:auto}.research-library figcaption{font-size:.72rem;color:#b9c0bc;line-height:1.5;margin-top:.5rem}.research-exhibit-hero figure img{aspect-ratio:4/3;object-fit:cover;object-position:50% 35%}.research-library .research-grid{gap:1.4rem}.research-library .research-grid article{background:#162329;border:1px solid #46585b;border-radius:0;padding:clamp(1rem,2.5vw,1.6rem);scroll-margin-top:6rem}.research-library .research-grid article h3{font-family:Georgia,serif;font-size:clamp(1.45rem,2.4vw,2.1rem);line-height:1.12;margin:.65rem 0}.research-library .research-archive{margin-bottom:1rem}.research-library .research-archive img{aspect-ratio:16/9;object-fit:cover}.research-library .research-artwork{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem;margin-bottom:1rem;align-items:start}.research-library .research-artwork img{max-height:26rem;object-fit:contain;background:#0a141b}.research-library .research-context{margin:1.1rem 0;padding:.9rem;background:#0b151b;border-inline-start:2px solid #d3ac66}.research-library .research-context h4{margin:0 0 .35rem;font-size:1rem}.research-library .research-context p{font-size:.8rem}.research-library .research-context a{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.65rem 0;border-top:1px solid #3d494e;text-decoration:none}.research-library .research-context a strong{display:block;font-size:.95rem}.research-library .research-context a:hover strong{text-decoration:underline}.research-library .academy-track{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem}.research-library .academy-track>div{border-top:1px solid #7c7155;padding:.6rem;min-width:0}.research-library .academy-track ul{padding-inline-start:1rem}.research-library a:focus-visible{outline:2px solid #f3d883;outline-offset:4px}@media(max-width:650px){.research-library .research-exhibit-hero,.research-library .academy-track{grid-template-columns:minmax(0,1fr)}.research-library .research-exhibit-hero figure img{aspect-ratio:16/10}.research-library .research-artwork{gap:.5rem}}";
export async function installResearchLibrary(output) {
 const provenance=JSON.parse(await fs.readFile(path.join(output,designRoot.slice(1),'carousel-provenance.json'),'utf8'));
 if(provenance.schema!==1||provenance.assets.length!==carouselSlides.length) throw Error('Research carousel provenance incomplete');
 for(const [id] of carouselSlides){
  const rel=designRoot.slice(1)+carouselFile(id);
  const row=provenance.assets.find(x=>x.path===rel);
  if(!row||!/^([a-f0-9]{64})$/.test(row.sha256)) throw Error('Research artwork missing integrity record: '+rel);
  const bytes=await fs.readFile(path.join(output,rel));
  if(bytes[0]!==255||bytes[1]!==216||createHash('sha256').update(bytes).digest('hex')!==row.sha256) throw Error('Research artwork failed integrity check: '+rel);
 }
 const availableDesigns=new Set();
 for(const [name] of Object.values(originalDesigns).flat()){try{await fs.access(path.join(output,designRoot.slice(1),name));availableDesigns.add(name);}catch(e){if(e.code!=='ENOENT')throw e;}}
 for(const [url] of Object.values(archiveMedia)) await fs.access(path.join(output,url.slice(1)));
 await fs.access(path.join(output,'assets/personal-hero-20260716/igor-executive.webp'));
 const seen=new Set();
 for(const item of publications) for(const slug of item.urls){const id=slug.split('/')[0];if(!/^\d{6,}$/.test(id)||seen.has(id))throw Error('Invalid or repeated publisher record');seen.add(id);}
 for(const path of readingPaths) for(const key of path.keys) if(!publications.some(p=>p.key===key))throw Error('Unknown reading path work: '+key);
 const sourcePath=path.join(output,'knowledge','research-library-20261204.json');
 for(const item of publications) if(item.local_text) await fs.access(path.join(output,item.local_text.slice(1)));
 await fs.writeFile(sourcePath,JSON.stringify({schema:1,source_profile:profile,description_kind:'7YA editorial catalog descriptions, not full manuscripts',full_texts_hosted:publications.filter(x=>x.local_text_completeness==='complete').length,partial_texts_hosted:publications.filter(x=>x.local_text_completeness==='partial').length,works:publications.map(({urls,summary,...v})=>({...v,source_urls:urls.map(x=>publisher+x),descriptions:Object.fromEntries(locales.map((lang,i)=>[lang,summary[i]])),editorial_research_details:Object.fromEntries(locales.map((lang,i)=>[lang,{question:researchDetails[v.key][i][0],basis_and_limits:researchDetails[v.key][i][1]}]))}))},null,2)+'\n');
 for(const [col,l] of locales.entries()){
  const [title,desc,source,versions,save,...status]=ui[col];
  const card=publications.map(v=>`<article id="work-${v.key}" data-research-work tabindex="-1">${renderMedia(v.key,col,availableDesigns)}<small>${v.year} · ${status[kinds.indexOf(v.type)]}</small><h3 lang="en" dir="ltr">${esc(v.title)}</h3>${v.edition?`<small lang="en" dir="ltr">${esc(v.edition)}</small>`:''}<p>${esc(v.summary[col])}</p>${renderResearchDetails(v.key,col)}${renderContext(v.key,col)}${v.local_text?`<p><a href="${esc(v.local_text)}" data-research-local>${copyLabel[col][0]} ↗</a></p><p data-research-copy-note>${copyLabel[col][1]}</p>`:''}<a href="${publisher+esc(v.urls[0])}" rel="noopener noreferrer" target="_blank">${source} ↗</a>${v.urls.length>1?`<details><summary>${versions} (${v.urls.length-1})</summary><ol>${v.urls.slice(1).map(x=>`<li><a href="${publisher+esc(x)}" target="_blank" rel="noopener noreferrer">Academia · ${x.split('/')[0]} ↗</a></li>`).join('')}</ol></details>`:''}</article>`).join('');
  const [guideTitle,guideIntro,guideLink]=guides[col];
  const paths=readingPaths.map(({keys,copy})=>{const [name,lead,...labels]=copy[col];return `<div><h4>${esc(name)}</h4><p>${esc(lead)}</p><ul>${keys.map((key,i)=>`<li><a href="#work-${key}">${esc(labels[i])} ↓</a></li>`).join('')}</ul></div>`;}).join('');
  const guide=`<nav id="academy" tabindex="-1" class="academy-paths" aria-labelledby="academy-title"><h3 id="academy-title">${esc(guideTitle)}</h3><p>${esc(guideIntro)}</p><div class="academy-track">${paths}</div></nav>`;
  const exhibit=exhibitLabels[col];
  const intro=`<div class="research-exhibit-hero"><figure><img src="/assets/personal-hero-20260716/igor-executive.webp" alt="Igor Vepretski" decoding="async" loading="lazy"><figcaption>IGOR VEPRETSKI · 7YA ARCHIVE</figcaption></figure><div><small>7YA / INTELLECTUAL ARCHIVE</small><h2>${esc(exhibit[3])}</h2><p>${esc(exhibit[4])}</p></div></div>`;
  const section=`<section class="research-library" id="research-library" aria-labelledby="research-library-title">${intro}<header><h2 id="research-library-title">${title}</h2><p>${desc}</p><a href="/knowledge/research-library-20261204.json" download>${save} (JSON) ↓</a></header>${renderCarousel(col)}${guide}<div class="research-grid">${card}</div>${renderPrograms(col)}</section>`;
  const file=path.join(output,...(l==='he'?[]:[l]),'research','index.html');
  const html=await fs.readFile(file,'utf8');
  const anchor=/<section class="section[^"]*"[^>]*>/i;
  if(!anchor.test(html))throw Error('Missing research library placement: '+l);
  const hero=/<section\b[^>]*class="[^"]*hero[^"]*"[^>]*>[\s\S]*?<\/section>/i;
  if(!hero.test(html))throw Error('Missing Academy entry point: '+l);
  const linked=html.replace(hero,m=>m.replace('</section>',`<p class="academy-jump"><a href="#academy">${esc(guideLink)} ↓</a></p></section>`));
  if((section.match(/data-research-carousel-slide/g)||[]).length!==carouselSlides.length) throw Error('Missing visual carousel in '+l);
  await fs.writeFile(file,linked.replace(anchor,m=>section+'\n'+m).replaceAll(old,profile).replace('</head>',`<style>${css}${exhibitCSS}${programCSS}${carouselCSS}</style></head>`));
 }
}
