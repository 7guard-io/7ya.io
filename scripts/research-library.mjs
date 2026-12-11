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
      "https://www.youtube.com/watch?v=hDcKJ46PBJ4",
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
publicContext['supernoah-founder'].push(['mynet Holon · 2022','https://holon.mynet.co.il/local_news/article/hjxqegkiq',['השורשים של StartOn בג׳סי כהן','StartOn’s roots in Jesse Cohen','Истоки StartOn в Джесси Коэн','جذور StartOn في جيسي كوهين']]);
publicContext['resonant-self'].push(['YouTube · Minds in Motion','https://www.youtube.com/watch?v=qOt4MSs7aOg',['מנער בסיכון לקרימינולוג ויזם חברתי','From youth at risk to criminologist and social entrepreneur','От подростка группы риска к криминологу и социальному предпринимателю','من شاب في ظروف صعبة إلى متخصص في علم الجريمة ورائد اجتماعي']]);
const exhibitLabels=[["הקשר ציבורי","תיעוד קשור, לא ראיה לאימות התיאוריה","ארכיון אישי · לא עטיפת המחקר","החיים הם המעבדה","המחקר הוא הדרך להבין אותם.","מקור התיעוד"],["Public context","Related public material, not empirical validation","Personal archive · not the research cover","Life is the laboratory","Research is how we understand it.","Media source"],["Публичный контекст","Связанные публикации, не эмпирическая проверка","Личный архив · не обложка исследования","Жизнь — лаборатория","Исследование — способ понять её.","Источник материала"],["السياق العام","مواد عامة ذات صلة وليست تحققاً تجريبياً","أرشيف شخصي · ليس غلاف البحث","الحياة هي المختبر","البحث طريق لفهمها.","مصدر الوسائط"]];
const archiveMedia={"supernoah-founder":["/assets/recordings/hDcKJ46PBJ4.jpg","https://www.youtube.com/watch?v=hDcKJ46PBJ4","StartOn · YouTube"],"strategic-sedation":["/assets/service-archive-20261208/police-archive.webp","/journey/","7YA · Service archive"],"power-media-identity":["/assets/recordings/qOt4MSs7aOg.jpg","https://www.youtube.com/watch?v=qOt4MSs7aOg","Minds in Motion · YouTube"]};
const originalDesigns={"supernoah-research":[["supernoah-core-v1.1.webp","Research Core Protocol v1.1 · 02.06.2026"],["supernoah-seven-layer.webp","Seven-layer protocol · conceptual illustration"]],"supernoah-founder":[["supernoah-global-v0.1.webp","Global Edition v0.1 · June 2026 (related edition)"],["supernoah-data-flood.webp","After the Data Flood · conceptual illustration"],["supernoah-ark.webp","Ark · conceptual illustration"]]};
originalDesigns['strategic-sedation']=[['strategic-sedation-release.jpg','Original release graphic · 03.01.2026'],['strategic-sedation-manuscript.jpg','Original manuscript announcement · 03.01.2026']];
originalDesigns['resonant-self']=[['resonant-self-cover.jpg','Original publication graphic · 26.03.2025']];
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
        "https://www.youtube.com/watch?v=hDcKJ46PBJ4"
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
    "photo": "/assets/recordings/hDcKJ46PBJ4.jpg"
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
const storyCopy=[["מהחיים אל השאלות.","מחקר, כתיבה ויצירה חזותית — איגור ופרצקי","מג׳סי כהן, דרך השירות הציבורי והמפגש עם עולם הרשתות, אל שאלות על שייכות, כוח, זהות ויכולת הבחירה האנושית.","להתחיל במסע","כל העבודות","פרק","סיפור המקורות","ארכיון המחקר","עבודות עצמאיות, הצעות מחקר ומסמכים בתהליך. לא כל עבודה עברה ביקורת עמיתים.","הפרסומים והמקורות הנוספים","מסגרת VNA המקורית · 31.05.2026","12 צירים מתוך תיק היסוד; הגדרה מוצעת, לא דיסציפלינה מוכרת."],["From life to questions.","Research, writing and visual work — Igor Vepretski","From Jesse Cohen through public service and networked culture to questions of belonging, power, identity and human agency.","Begin the journey","All works","Chapter","The source story","Research archive","Independent work, research proposals and manuscripts in progress. Peer review is not established for all works.","Further publications and sources","Original VNA framework · 31 May 2026","12 axes from the foundational dossier; a proposed definition, not an established discipline."],["От жизни к вопросам.","Исследования, тексты и визуальные работы — Игорь Вепрецкий","От Джесси Коэн через общественную службу и сетевую культуру к вопросам принадлежности, власти, идентичности и субъектности.","Начать путешествие","Все работы","Глава","История источников","Архив исследований","Независимые работы, исследовательские предложения и рукописи. Рецензирование не установлено для всех работ.","Другие публикации и источники","Исходная рамка VNA · 31.05.2026","12 осей исходного досье; предложенная концепция, не признанная дисциплина."],["من الحياة إلى الأسئلة.","البحث والكتابة والعمل البصري — إيغور فيبريتسكي","من جيسي كوهين مروراً بالخدمة العامة وثقافة الشبكات إلى أسئلة الانتماء والسلطة والهوية والقدرة على الاختيار.","ابدأ الرحلة","جميع الأعمال","فصل","قصة المصادر","أرشيف البحث","أعمال مستقلة ومقترحات بحث ومخطوطات قيد التطوير. لم تثبت مراجعة الأقران لكل الأعمال.","منشورات ومصادر إضافية","إطار VNA الأصلي · 31.05.2026","12 محوراً من ملف التأسيس؛ تعريف مقترح وليس تخصصاً معترفاً به."]];
const storyChapters=[{"key":"resonant-self","year":"2022 → 2025","name":["ילדות בעידן הפיד","Childhood in the feed","Детство в эпоху ленты","الطفولة في عصر الخلاصة"],"lead":["מהטור ״לבן שלי אין טיקטוק!״ משנת 2022 אל כתב היד The Resonant Self והכרזת המחקר מ־26.3.2025.","From the 2022 opinion column to The Resonant Self manuscript and the archived research announcement of 26 March 2025.","От колонки 2022 года к рукописи The Resonant Self и архивному объявлению от 26 марта 2025 года.","من مقال الرأي لعام 2022 إلى مخطوطة The Resonant Self وإعلان البحث المؤرشف في 26 مارس 2025."]},{"key":"strategic-sedation","year":"2026 · 03.01","name":["כשהשקט הופך לשאלה","When quiet becomes a question","Когда тишина становится вопросом","حين يصبح الهدوء سؤالاً"],"lead":["מהשירות הציבורי אל ניתוח תמריצים, תיווך ותפיסת איום. הכרזת המחקר באינסטגרם נשמרה לצד גרסאות כתב היד.","From public service to analyzing incentives, mediation and threat perception. The Instagram research announcement sits alongside the manuscript versions.","От общественной службы к анализу стимулов, посредничества и восприятия угроз. Анонс в Instagram связан с версиями рукописи.","من الخدمة العامة إلى تحليل الحوافز والوساطة وتصور التهديد. إعلان إنستغرام إلى جانب نسخ المخطوطة."]},{"key":"gastrocratia","year":"2026","name":["מי שולט בצרכים הבסיסיים?","Who controls basic needs?","Кто контролирует базовые потребности?","من يتحكم في الاحتياجات الأساسية؟"],"lead":["מזון, תלות ומשילות. המסגרת המושגית מציעה שאלה של כוח פוליטי, לא קביעה אמפירית גורפת.","Food, dependency and governance. The conceptual framework poses a question about power, not a universal empirical conclusion.","Продовольствие, зависимость и управление. Концепция ставит вопрос о власти, а не формулирует универсальный эмпирический вывод.","الغذاء والاعتماد والحوكمة. إطار يطرح سؤالاً عن السلطة لا نتيجة تجريبية شاملة."]},{"key":"supernoah-research","year":"2026 · 02.06","name":["אחרי מבול המידע","After the data flood","После информационного потопа","بعد طوفان البيانات"],"lead":["הפוסט המקורי מציע לבנות תיבה בתוך הטכנולוגיה, לא לברוח ממנה. הקרוסלה וכתבי היד מפרידים בין הדימוי, המסגרת והראיות.","The archived post proposes building an ark within technology rather than escaping it. The carousel and manuscripts distinguish metaphor, framework and evidence.","Архивная запись предлагает построить ковчег внутри технологий. Карусель и рукописи различают метафору, рамку и доказательства.","يقترح المنشور المؤرشف بناء سفينة داخل التقنية بدل الهروب منها. تميز الرسوم والمخطوطات بين الاستعارة والإطار والأدلة."]},{"key":"supernoah-founder","year":"2026","name":["מהתיאוריה לחיים","From theory to life","От теории к жизни","من النظرية إلى الحياة"],"lead":["מהדורת המייסד מחברת בין בחירה אנושית, קהילה ו־StartOn; התיעוד הציבורי משמש הקשר, לא הוכחת יעילות.","The founder edition connects human agency, community and StartOn; public records provide context, not effectiveness evidence.","Авторское издание связывает субъектность, сообщество и StartOn; публичные материалы дают контекст, а не доказательство эффективности.","تربط طبعة المؤسس الاختيار الإنساني والمجتمع وStartOn؛ السجل العام سياق وليس إثباتاً للفعالية."]},{"key":"power-media-identity","year":"2025","name":["האדם בתוך הנרטיב","The person inside the narrative","Человек внутри нарратива","الإنسان داخل السرد"],"lead":["מקרה בוחן של זהות ציבורית ותקשורת, לצד ההבחנה בין האדם לבין המערכות. הקרדיט במונוגרפיה נותר בבדיקה.","A case study of public identity and media, alongside the distinction between the person and the systems. The monograph byline remains under review.","Кейс публичной идентичности и медиа, с различением человека и систем. Авторство монографии проверяется.","حالة دراسية عن الهوية العامة والإعلام وتمييز الإنسان عن الأنظمة. نسبة تأليف الدراسة قيد المراجعة."]}];
const vnaAxes=[["A","Archive","What visual traces exist, who preserved them and under which conditions?"],["N","Narrative","Which story emerges from selection, order, repetition and juxtaposition?"],["T","Territory","Which social, institutional and spatial worlds are represented?"],["H","Hierarchy","Who occupies the visual center, who authorizes whom and how is power staged?"],["R","Ritual","Which gestures, routines and recurring scenes stabilize identity?"],["O","Omission","Which people, periods, emotions or contradictions are absent?"],["G","Gaze","Who looks at whom, and from which position is the viewer asked to look?"],["R","Reception","How may different audiences decode the same visual arrangement?"],["A","Algorithm","How do platforms rank, suppress, circulate and reward particular images?"],["P","Provenance","What is the source, date, chain of custody and authenticity status of each item?"],["H","Historical Layer","How do images change meaning when read across time?"],["Y","Yield","Which effects are produced: trust, belonging, legitimacy, action or contestation?"]];
const vnaTranslations=[[["ארכיון","אילו עקבות חזותיים קיימים, מי שימר אותם ובאילו תנאים?"],["Архив","Какие визуальные следы существуют, кто их сохранил и при каких условиях?"],["الأرشيف","ما الآثار البصرية الموجودة، ومن حفظها، وتحت أي ظروف؟"]],[["נרטיב","איזה סיפור עולה מן הבחירה, הסדר, החזרה וההצבה זה לצד זה?"],["Нарратив","Какой рассказ возникает из отбора, порядка, повторения и сопоставления?"],["السرد","ما القصة التي تنشأ من الانتقاء والترتيب والتكرار والمجاورة؟"]],[["מרחב","אילו עולמות חברתיים, מוסדיים ומרחביים מיוצגים?"],["Территория","Какие социальные, институциональные и пространственные миры представлены?"],["المجال","ما العوالم الاجتماعية والمؤسسية والمكانية الممثلة؟"]],[["היררכיה","מי במרכז התמונה, מי מעניק סמכות למי, וכיצד הכוח מוצג?"],["Иерархия","Кто занимает визуальный центр, кто наделяет кого полномочиями и как представлена власть?"],["التسلسل الهرمي","من يحتل المركز البصري، ومن يمنح السلطة لمن، وكيف تُعرض القوة؟"]],[["טקס","אילו מחוות, שגרות וסצנות חוזרות מייצבות את הזהות?"],["Ритуал","Какие жесты, привычки и повторяющиеся сцены закрепляют идентичность?"],["الطقوس","ما الإيماءات والعادات والمشاهد المتكررة التي تثبت الهوية؟"]],[["השמטה","אילו אנשים, תקופות, רגשות או סתירות נעדרים?"],["Умолчание","Какие люди, периоды, эмоции или противоречия отсутствуют?"],["الإغفال","ما الأشخاص أو الفترات أو المشاعر أو التناقضات الغائبة؟"]],[["מבט","מי מביט במי, ומאיזו עמדה מתבקש הצופה להתבונן?"],["Взгляд","Кто смотрит на кого и с какой позиции предлагается смотреть зрителю?"],["النظرة","من ينظر إلى من، ومن أي موقع يُطلب من المشاهد أن ينظر؟"]],[["התקבלות","כיצד קהלים שונים עשויים לפרש את אותו סידור חזותי?"],["Восприятие","Как разные аудитории могут интерпретировать одну и ту же визуальную композицию?"],["التلقي","كيف يمكن لجماهير مختلفة تفسير التكوين البصري نفسه؟"]],[["אלגוריתם","כיצד פלטפורמות מדרגות, מצמצמות תפוצה, מפיצות ומתגמלות דימויים מסוימים?"],["Алгоритм","Как платформы ранжируют, ограничивают, распространяют и поощряют определённые изображения?"],["الخوارزمية","كيف ترتب المنصات صوراً بعينها وتحدّ من انتشارها وتداولها وتكافئها؟"]],[["מקור ואותנטיות","מהו המקור, התאריך, רצף ההחזקה ומצב האותנטיות של כל פריט?"],["Происхождение","Каковы источник, дата, цепочка хранения и статус подлинности каждого объекта?"],["المصدر والأصالة","ما مصدر كل عنصر وتاريخه وسلسلة حيازته وحالة أصالته؟"]],[["שכבה היסטורית","כיצד משתנה משמעות התמונות כשקוראים אותן לאורך זמן?"],["Исторический слой","Как меняется значение изображений при рассмотрении во времени?"],["الطبقة التاريخية","كيف يتغير معنى الصور عند قراءتها عبر الزمن؟"]],[["תוצר","אילו השפעות נוצרות: אמון, שייכות, לגיטימציה, פעולה או התנגדות?"],["Результат","Какие эффекты возникают: доверие, принадлежность, легитимность, действие или оспаривание?"],["المحصلة","ما الآثار الناتجة: الثقة، الانتماء، الشرعية، الفعل أم الاعتراض؟"]]];
function renderVna(col){const t=storyCopy[col];return '<details class="research-vna"><summary>'+esc(t[11])+'</summary><p>'+esc(t[12])+'</p><div class="research-vna-axes" lang="'+locales[col]+'" dir="'+([0,3].includes(col)?'rtl':'ltr')+'">'+vnaAxes.map(([letter,title,description],i)=>{const local=col===1?[title,description]:vnaTranslations[i][col===0?0:col-1];return '<div><b>'+esc(letter)+'</b><h4>'+esc(local[0])+'</h4>'+(col===1?'':'<small lang="en" dir="ltr">'+esc(title)+'</small>')+'<p>'+esc(local[1])+'</p></div>';}).join('')+'</div></details>';}
function renderStoryHero(col,locale){const t=storyCopy[col];return '<section class="research-story-hero" id="research-story" data-research-cinema="20261210" data-matte-plate="research"><figure><img src="/assets/igor-home-portrait-20260712.webp" alt="Igor Vepretski · original studio archive" width="1600" height="1600" fetchpriority="high"><figcaption>IGOR VEPRETSKI · STUDIO ARCHIVE</figcaption></figure><div class="research-story-title"><small>IGOR VEPRETSKI / THE MIND BEHIND THE LIFE</small><h1>'+esc(t[0])+'</h1><strong>'+esc(t[1])+'</strong><p>'+esc(t[2])+'</p><div><a href="#work-resonant-self">'+esc(t[3])+' ↓</a><a href="#research-library-title">'+esc(t[4])+' ↘</a></div></div></section>';}
function renderStoryIndex(col){const t=storyCopy[col];return '<nav class="research-story-index" aria-label="'+esc(t[7])+'">'+storyChapters.map((v,i)=>'<a href="#work-'+v.key+'"><small>'+String(i+1).padStart(2,'0')+' / '+esc(v.year)+'</small><strong>'+esc(v.name[col])+'</strong></a>').join('')+'</nav>';}
const storyCSS=".research-story-hero{max-width:100%;margin:0;min-height:min(82svh,800px);display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);background:#080e13;color:#f7f1e5;isolation:isolate;overflow:hidden}.research-story-hero figure{position:relative;margin:0;min-width:0;min-height:0;overflow:hidden}.research-story-hero figure img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 36%;animation:research-reveal 1.2s ease both}.research-story-hero figcaption{position:absolute;bottom:1rem;inset-inline:1.4rem;color:white;font:700 .65rem Arial,sans-serif;letter-spacing:.12em;text-shadow:0 1px 8px black}.research-story-title{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:clamp(2rem,6vw,6rem);gap:1.2rem;min-width:0;background:radial-gradient(ellipse at 90% 0,#19303c,transparent 65%),#0b131b;animation:research-text 1s ease both}.research-story-title small{color:#e3c28a;letter-spacing:.12em;font:700 .68rem Arial,sans-serif}.research-story-title h1{font:500 clamp(3rem,6.6vw,7rem)/1.04 Georgia,Arial,sans-serif;letter-spacing:-.045em;color:#f7f1e5;margin:0;overflow-wrap:break-word}.research-story-title strong{font-size:clamp(1rem,1.5vw,1.4rem);color:#e4c38e}.research-story-title p{max-width:35rem;line-height:1.75;color:#c8d3d9;font-size:1.03rem;margin:0}.research-story-title>div{display:flex;flex-wrap:wrap;gap:.7rem}.research-story-title a{padding:.9rem 1.2rem;min-height:44px;border:1px solid #d9b77c;text-decoration:none;color:#f4dca9;font-weight:700}.research-story-title a:first-child{background:#e5c58e;color:#11202a}.research-story-hero + .disclosure{background:#15252d;color:#e3e4df;padding-block:1rem;line-height:1.4}.research-library{max-width:none;margin:0;background:#0e1920;border:0;padding:clamp(1.3rem,5vw,5.5rem);color:#f7f1e5}.research-library .research-archive-head{max-width:55rem;margin-bottom:2rem}.research-library .research-archive-head h2{font-size:clamp(2rem,4vw,3.5rem)}.research-library .research-story-index{display:flex;gap:.7rem;overflow:auto;scroll-snap-type:x proximity;padding-block:1rem 1.5rem;border-block:1px solid #465962;margin-bottom:3rem}.research-library .research-story-index a{flex:0 0 clamp(10rem,18vw,15rem);display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;padding:.9rem;border-inline-start:1px solid #536774;scroll-snap-align:start;text-decoration:none}.research-library .research-story-index a small{font-size:.65rem;color:#d8b781;direction:ltr}.research-library .research-story-index a strong{font-size:1rem;color:#e9efed;line-height:1.45}.research-library .research-grid{display:block}.research-library .research-grid article[data-story-chapter]{border:0;border-bottom:1px solid #40525d;background:transparent;padding:clamp(2rem,5vw,4.5rem) 0;scroll-margin-top:5rem;overflow-wrap:break-word}.research-chapter-head{max-width:55rem;padding-bottom:1.7rem}.research-library .research-chapter-head h2{font:500 clamp(2.5rem,5vw,5.2rem)/1.1 Georgia,Arial,sans-serif;letter-spacing:-.035em;margin:.7rem 0}.research-chapter-head p{font-size:1.12rem;max-width:42rem}.research-chapter-body{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:clamp(1.4rem,5vw,5rem);align-items:start}.research-library .research-chapter-media:empty{display:none}.research-chapter-body:has(.research-chapter-media:empty){grid-template-columns:minmax(0,1fr)}.research-chapter-body:has(.research-chapter-media:empty) .research-chapter-copy{max-width:62rem}.research-chapter-copy{min-width:0}.research-library .research-chapter-copy h3{font-size:clamp(1.6rem,3.2vw,2.7rem);line-height:1.18}.research-library .research-chapter-media .research-artwork{grid-template-columns:minmax(0,1fr);gap:1.2rem}.research-library .research-chapter-media .research-artwork img{max-height:none;background:none}.research-library .research-chapter-media .research-archive img{aspect-ratio:auto;object-fit:contain;max-height:38rem}.research-library #work-supernoah-research .research-chapter-body{display:flex;flex-direction:column}.research-library #work-supernoah-research .research-chapter-media{width:100%;min-width:0;max-width:100%}.research-library #work-supernoah-research .research-carousel{width:100%;min-width:0;max-width:100%;box-sizing:border-box}.research-library #work-supernoah-research .research-carousel-track{width:100%;max-width:100%;min-width:0;box-sizing:border-box;display:grid!important;grid-template-columns:none!important;grid-auto-flow:column!important}.research-library .research-carousel{margin:0;padding:0;background:transparent;border:0}.research-library .research-carousel header{max-width:45rem}.research-library .research-carousel-track{grid-auto-columns:minmax(0,31%);gap:1.2rem}.research-library .research-carousel-track figure{border:0}.research-library .research-programs .research-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.2rem}.research-library .research-vna{border-block:1px solid #435864;padding-block:1.5rem;margin-block:2.5rem}.research-library .research-vna summary{font-size:1.4rem}.research-vna-axes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin-top:1rem}.research-vna-axes>div{border-top:1px solid #70848c;padding:1rem 0}.research-vna-axes b{color:#e3c28a;font:500 2.5rem Georgia,serif}.research-vna-axes h4{margin:.4rem 0}.research-legacy-sources{background:#f1efe9;color:#222;padding:1.2rem clamp(1rem,4vw,4rem)}.research-legacy-sources>summary{cursor:pointer;font-weight:700;min-height:44px;display:list-item}.research-library a:focus-visible,.research-story-hero a:focus-visible{outline:2px solid #e3c28a;outline-offset:4px}@keyframes research-reveal{from{opacity:.65;transform:scale(1.035)}to{opacity:1;transform:scale(1)}}@keyframes research-text{from{opacity:.65;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}@supports(animation-timeline:view()){.research-library .research-chapter-head{animation:research-text linear both;animation-timeline:view();animation-range:entry 0% cover 18%}}@media(max-width:760px){.research-story-hero{grid-template-columns:1fr;min-height:auto}.research-story-hero figure{aspect-ratio:5/4}.research-story-title{padding:1.6rem 1.2rem 2.4rem}.research-story-title h1{font-size:clamp(3rem,13vw,4.8rem)}.research-story-title p{font-size:.98rem}.research-chapter-body{grid-template-columns:minmax(0,1fr);gap:1.1rem}.research-library .research-carousel-track{grid-auto-columns:84%;gap:.8rem}.research-library .research-programs .research-grid,.research-vna-axes{grid-template-columns:minmax(0,1fr)}.research-library{padding:1.2rem}.research-library .research-chapter-head h2{font-size:2.6rem}.research-library .research-story-index a{flex-basis:12rem}}@media(prefers-reduced-motion:reduce){.research-story-hero *,.research-library .research-chapter-head{animation:none!important;transform:none!important;opacity:1!important;scroll-behavior:auto!important}}";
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
 const publicationArt=JSON.parse(await fs.readFile(path.join(output,designRoot.slice(1),'publication-art-provenance.json'),'utf8'));
 for(const row of publicationArt.assets){const bytes=await fs.readFile(path.join(output,designRoot.slice(1),row.file));if(bytes[0]!==255||bytes[1]!==216||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('Publication art integrity failed: '+row.file);}
 await fs.access(path.join(output,'assets/igor-home-portrait-20260712.webp'));
 const availableDesigns=new Set();
 for(const [name] of Object.values(originalDesigns).flat()){try{await fs.access(path.join(output,designRoot.slice(1),name));availableDesigns.add(name);}catch(e){if(e.code!=='ENOENT')throw e;}}
 for(const [url] of Object.values(archiveMedia)) await fs.access(path.join(output,url.slice(1)));
 const seen=new Set();
 for(const item of publications) for(const slug of item.urls){const id=slug.split('/')[0];if(!/^\d{6,}$/.test(id)||seen.has(id))throw Error('Invalid or repeated publisher record');seen.add(id);}
 for(const path of readingPaths) for(const key of path.keys) if(!publications.some(p=>p.key===key))throw Error('Unknown reading path work: '+key);
 const sourcePath=path.join(output,'knowledge','research-library-20261204.json');
 for(const item of publications) if(item.local_text) await fs.access(path.join(output,item.local_text.slice(1)));
 await fs.writeFile(sourcePath,JSON.stringify({schema:1,source_profile:profile,description_kind:'7YA editorial catalog descriptions, not full manuscripts',full_texts_hosted:publications.filter(x=>x.local_text_completeness==='complete').length,partial_texts_hosted:publications.filter(x=>x.local_text_completeness==='partial').length,works:publications.map(({urls,summary,...v})=>({...v,source_urls:urls.map(x=>publisher+x),descriptions:Object.fromEntries(locales.map((lang,i)=>[lang,summary[i]])),editorial_research_details:Object.fromEntries(locales.map((lang,i)=>[lang,{question:researchDetails[v.key][i][0],basis_and_limits:researchDetails[v.key][i][1]}])),public_context:(publicContext[v.key]||[]).map(([source,url,labels])=>({source,url,labels:Object.fromEntries(locales.map((lang,i)=>[lang,labels[i]])),relationship:'context-not-validation'})),original_artwork:v.key==='supernoah-research'?carouselSlides.map(([id,labels])=>({url:designRoot+carouselFile(id),labels:Object.fromEntries(locales.map((lang,i)=>[lang,labels[i]])),kind:'conceptual-illustration'})):(originalDesigns[v.key]||[]).filter(([name])=>availableDesigns.has(name)).map(([name,caption])=>({url:designRoot+name,caption,kind:'publication-artwork'})),related_archive_media:archiveMedia[v.key]?{image:archiveMedia[v.key][0],source_url:archiveMedia[v.key][1],caption:archiveMedia[v.key][2],relationship:'context-not-validation'}:null})),programs:additionalPrograms.map(v=>({key:v.key,title:v.title,status:Object.fromEntries(locales.map((lang,i)=>[lang,v.status[i]])),descriptions:Object.fromEntries(locales.map((lang,i)=>[lang,v.desc[i]])),public_context:v.links.map(([source,url])=>({source,url})),related_archive_media:v.photo||null})),vna_codebook:vnaAxes.map(([letter,title,description],i)=>({letter,title,description,translations:Object.fromEntries(locales.map((l,col)=>{const v=col===1?[title,description]:vnaTranslations[i][col===0?0:col-1];return [l,{title:v[0],description:v[1]}]}))})),provenance_urls:[designRoot+'carousel-provenance.json',designRoot+'publication-art-provenance.json']},null,2)+'\n');
 for(const [col,l] of locales.entries()){
  const [title,desc,source,versions,save,...status]=ui[col];
  const card=storyChapters.map((chapter,i)=>{const v=publications.find(p=>p.key===chapter.key);return `<article id="work-${v.key}" data-research-work data-story-chapter tabindex="-1"><div class="research-chapter-head"><small>${esc(storyCopy[col][5])} ${String(i+1).padStart(2,'0')} · ${esc(chapter.year)}</small><h2>${esc(chapter.name[col])}</h2><p>${esc(chapter.lead[col])}</p></div><div class="research-chapter-body"><div class="research-chapter-media">${v.key==='supernoah-research'?renderCarousel(col):renderMedia(v.key,col,availableDesigns)}</div><div class="research-chapter-copy"><small>${v.year} · ${status[kinds.indexOf(v.type)]}</small><h3 lang="en" dir="ltr">${esc(v.title)}</h3>${v.edition?`<small lang="en" dir="ltr">${esc(v.edition)}</small>`:''}<p>${esc(v.summary[col])}</p>${renderResearchDetails(v.key,col)}${renderContext(v.key,col)}${v.local_text?`<p><a href="${esc(v.local_text)}" data-research-local>${copyLabel[col][0]} ↗</a></p><p data-research-copy-note>${copyLabel[col][1]}</p>`:''}<a href="${publisher+esc(v.urls[0])}" rel="noopener noreferrer" target="_blank">${source} ↗</a>${v.urls.length>1?`<details><summary>${versions} (${v.urls.length-1})</summary><ol>${v.urls.slice(1).map(x=>`<li><a href="${publisher+esc(x)}" target="_blank" rel="noopener noreferrer">Academia · ${x.split('/')[0]} ↗</a></li>`).join('')}</ol></details>`:''}</div></div></article>`;}).join('');
  const [guideTitle,guideIntro,guideLink]=guides[col];
  const paths=readingPaths.map(({keys,copy})=>{const [name,lead,...labels]=copy[col];return `<div><h4>${esc(name)}</h4><p>${esc(lead)}</p><ul>${keys.map((key,i)=>`<li><a href="#work-${key}">${esc(labels[i])} ↓</a></li>`).join('')}</ul></div>`;}).join('');
  const guide=`<nav id="academy" tabindex="-1" class="academy-paths" aria-labelledby="academy-title"><h3 id="academy-title">${esc(guideTitle)}</h3><p>${esc(guideIntro)}</p><div class="academy-track">${paths}</div></nav>`;
  const exhibit=exhibitLabels[col];
  const section=`<section class="research-library" id="research-library" aria-labelledby="research-library-title"><header class="research-archive-head"><h2 id="research-library-title">${title}</h2><p>${desc}</p><a href="/knowledge/research-library-20261204.json" download>${save} (JSON) ↓</a></header>${renderStoryIndex(col)}<div class="research-grid">${card}</div>${renderPrograms(col)}${renderVna(col)}${guide}</section>`;
  const file=path.join(output,...(l==='he'?[]:[l]),'research','index.html');
  const html=await fs.readFile(file,'utf8');
  const anchor=/<section class="section[^"]*"[^>]*>/i;
  if(!anchor.test(html))throw Error('Missing research library placement: '+l);
  const hero=/<section\b[^>]*class="[^"]*hero[^"]*"[^>]*>[\s\S]*?<\/section>/i;
  if(!hero.test(html))throw Error('Missing Academy entry point: '+l);
  const linked=html.replace(hero,renderStoryHero(col,l));
  if((section.match(/data-research-carousel-slide/g)||[]).length!==carouselSlides.length) throw Error('Missing visual carousel in '+l);
  const mainEnd=linked.indexOf('</main>',linked.search(anchor));if(mainEnd<0)throw Error('Missing research main end: '+l);const anchorStart=linked.search(anchor);const legacy=linked.slice(anchorStart,mainEnd);const narrativePage=linked.slice(0,anchorStart)+section+'<details class="research-legacy-sources"><summary>'+esc(storyCopy[col][10])+'</summary>'+legacy+'</details>'+linked.slice(mainEnd);await fs.writeFile(file,narrativePage.replaceAll(old,profile).replace('</head>',`<style>${css}${exhibitCSS}${programCSS}${carouselCSS}${storyCSS}</style></head>`));
 }
}
