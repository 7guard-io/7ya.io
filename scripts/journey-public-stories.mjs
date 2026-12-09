import fs from 'node:fs/promises';
import path from 'node:path';
import { journeyTranslations } from './journey-translations.mjs';
import { serviceArchive, serviceStyle } from './service-archive-20261208.mjs';

const langs=['he','en','ru','ar'];
const intro=[
 ['המסע דרך המקורות','כאן אפשר לראות ולשמוע אותי, ולקרוא גם איך אחרים תיעדו את הדרך. התמונות הן מהסרטונים שאליהם הן מקשרות.','לסיפורים ולווידאו','לסרטון','לכתבה','לפוסט','לפרק המקורי','לטור המקורי'],
 ['The story in its own words','Watch and hear me tell the story, then see how others covered it. Video images are from the original releases.','Stories and video','Watch video','Read coverage','Open post','Go to the original episode','Read the original column'],
 ['История в первоисточниках','Посмотрите и послушайте мой рассказ, а затем узнайте, как эту историю рассказывали другие. Изображения взяты из оригинальных видео.','Истории и видео','Смотреть видео','Читать статью','Открыть публикацию','К оригинальному выпуску','Читать оригинальную колонку'],
 ['المسار في مصادره الأصلية','شاهدني وأنت تستمع إلى روايتي، ثم اقرأ كيف وثّقها آخرون. صور الفيديو مأخوذة من المقاطع الأصلية.','القصص والفيديو','شاهد الفيديو','اقرأ التغطية','افتح المنشور','انتقل إلى الحلقة الأصلية','اقرأ مقال الرأي الأصلي']
];
const stories=[
 ['interview','https://www.youtube.com/watch?v=hDcKJ46PBJ4','/assets/recordings/hDcKJ46PBJ4.jpg',320,180,'YouTube','2022-09-09',0,
  ['איך סיפור החיים שלי הפך ל־StartOn','How my story became StartOn','Как мой путь привёл к StartOn','كيف قادني مساري إلى StartOn'],
  ['ראיון אישי מהערוץ שלי על הדרך שהובילה אותי לעבוד עם נוער בסיכון.','An interview from my channel on what led me to work with young people at risk.','Интервью на моём канале о том, почему я начал работать с подростками в трудной ситуации.','مقابلة على قناتي عن الطريق الذي دفعني للعمل مع الشباب في ظروف صعبة.']],
 ['service','https://www.youtube.com/watch?v=kS2CRiqRaXo','/assets/personal-moments-20261204/kS2CRiqRaXo.webp',480,360,'YouTube','',0,
  ['למה עזבתי את המשטרה','Why I left the police','Почему я ушёл из полиции','لماذا غادرت الشرطة'],
  ['אני מספר על ההחלטה במילים שלי.','I explain the decision in my own words.','Рассказываю об этом решении своими словами.','أروي أسباب قراري بكلماتي.']],
 ['life','https://www.youtube.com/watch?v=fxFAUrb1h0M','/assets/recordings/fxFAUrb1h0M.webp',480,360,'YouTube','',0,
  ['הדרך בקול שלי','My journey in my own voice','Мой путь: личный рассказ','رحلتي بصوتي'],
  ['עדות אישית בווידאו.','A personal account on video.','Личный рассказ на видео.','شهادة شخصية مصوّرة.']],
 ['press','https://holon.mynet.co.il/local_news/article/hjxqegkiq',null,0,0,'mynet','',1,
  ['חזרה לשכונה עם כלים אחרים','Back to the neighborhood with new tools','Возвращение в район с новыми возможностями','العودة إلى الحي بأدوات جديدة'],
  ['סיקור חיצוני על החזרה לג׳סי כהן והרעיון שמאחורי StartOn.','Independent coverage of the return to Jesse Cohen and the idea behind StartOn.','Независимый материал о возвращении в Джесси Коэн и идее StartOn.','تغطية مستقلة عن العودة إلى جيسي كوهين وفكرة StartOn.']],
 ['identity','https://www.instagram.com/p/CsnfS5WoSw8/',null,0,0,'Instagram','',2,
  ['זהות ושייכות','Identity and belonging','Идентичность и принадлежность','الهوية والانتماء'],
  ['פרסום בעמוד חיצוני של הסיפור שלי על מה קורה כשמוצא הופך לתווית.','An external publication of my story about what happens when your origins become a label.','Внешняя публикация моей истории о том, что происходит, когда происхождение превращают в ярлык.','نشرٌ خارجي لقصتي عمّا يحدث حين يتحوّل الأصل إلى وصمة.']],
 ['fraud','https://www.instagram.com/p/CoXykBwq3Zr/',null,0,0,'Instagram','',2,
  ['ההונאה שסבתא שלי נתקלה בה','The scam that targeted my grandmother','Как моя бабушка столкнулась с мошенничеством','الاحتيال الذي استهدف جدّتي'],
  ['פוסט על מקרה משפחתי ועל הגנה על קשישים.','A post about what happened to my family and protecting older people.','Публикация о случае в моей семье и защите пожилых людей.','منشور عن تجربة عائلية وحماية كبار السن.']],
 ['fatherhood','https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl',null,0,0,'Facebook','',2,
  ['אבהות היא להיות שם','Fatherhood means showing up','Быть отцом — значит быть рядом','الأبوّة تعني أن تكون حاضرًا'],
  ['הפרסום החיצוני שבו הסיפור על אבהות פגש קהל חדש.','The external post that brought the fatherhood story to a new audience.','Внешняя публикация, благодаря которой история об отцовстве нашла новую аудиторию.','المنشور الخارجي الذي نقل قصة الأبوّة إلى جمهور جديد.']]
];
const sourceLabels=[
 ['הערוץ שלי','סיקור חיצוני','פרסום בעמוד חיצוני','יצירה משותפת','להמשך במסלול','ראיונות והקלטות','מוזיקה מקורית','כתבות וסיקור','פורסם'],
 ['My channel','Independent coverage','Post on another page','Collaboration','Continue exploring','Interviews and recordings','Original music','Articles and coverage','Published'],
 ['Мой канал','Независимое освещение','Публикация на другой странице','Совместная работа','Продолжить знакомство','Интервью и записи','Авторская музыка','Статьи и освещение','Опубликовано'],
 ['قناتي','تغطية مستقلة','منشور في صفحة أخرى','عمل مشترك','تابع الاستكشاف','مقابلات وتسجيلات','موسيقى أصلية','مقالات وتغطية','تاريخ النشر']
];
const addedStories=[
 ['roots','https://www.youtube.com/watch?v=xyNS6o07uEo','/assets/recordings/xyNS6o07uEo.webp',480,360,'NDI podcast · YouTube','2024-09-07',0,
  ['איך זה לגדול כילד עולה','Growing up as an immigrant','Каково расти ребёнком-репатриантом','كيف يعيش الطفل تجربة الهجرة'],
  ['שיחה ברוסית על ילדות, הגירה ושייכות, מתוך פודקאסט שהעליתי לערוץ שלי.','A conversation in Russian about childhood, migration and belonging, from a podcast I uploaded to my channel.','Разговор на русском о детстве, переезде и принадлежности из подкаста, который я выложил на своём канале.','حوار بالروسية عن الطفولة والهجرة والانتماء، من بودكاست نشرته على قناتي.']],
 ['radio','https://www.youtube.com/watch?v=KFbjQv243x8','/assets/recordings/KFbjQv243x8.webp',480,360,'103FM · YouTube','2025-08-14',0,
  ['בקול שלי ברדיו: שיחה עם ברק סרי','My voice on the radio: with Barak Seri','Мой голос в эфире: разговор с Бараком Сери','صوتي على الإذاعة: حوار مع باراك سيري'],
  ['הקלטה משידור 103FM, כפי שהעליתי לערוץ שלי.','A recording from 103FM, as published on my channel.','Запись эфира 103FM в публикации на моём канале.','تسجيل من إذاعة 103FM كما نشرته على قناتي.']],
 ['music','https://www.youtube.com/watch?v=jRjZjpqAgEw','/assets/recordings/jRjZjpqAgEw.webp',480,360,'NAWAN feat. VEPRETSKI · YouTube','2025-08-15',0,
  ['BIZZI עם NAWAN','BIZZI with NAWAN','BIZZI с NAWAN','BIZZI مع NAWAN'],
  ['קליפ מקורי שיצרנו יחד; המקור כאן הוא הפרסום בערוץ של NAWAN.','An original collaboration; this is the release on NAWAN’s channel.','Совместный оригинальный клип в публикации на канале NAWAN.','مقطع أصلي مشترك، والرابط يقود إلى الإصدار على قناة NAWAN.']]
];
const extraStories=[
 ['supaporp','https://www.youtube.com/watch?v=aFGLZHqwAXw','/assets/recordings/aFGLZHqwAXw.jpg',320,180,'YouTube','',0,
 ['СупаПорп · NAWAN & Papipablo','СупаПорп · NAWAN & Papipablo','СупаПорп · NAWAN & Papipablo','СупаПорп · NAWAN & Papipablo'],
 ['יצירה מוזיקלית משותפת מתוך הערוץ המקורי.','Music collaboration from the original channel.','Совместная музыкальная работа с оригинального канала.','عمل موسيقي مشترك من القناة الأصلية.']],
 ['pmv1','https://www.youtube.com/watch?v=tL8ofb9d2dY','/assets/recordings/tL8ofb9d2dY.webp',480,360,'YouTube','',0,
 ['Pimp My Vibe · EP.1','Pimp My Vibe · EP.1','Pimp My Vibe · EP.1','Pimp My Vibe · EP.1'],
 ['פרק ראשון בסדרת Pimp My Vibe.','First episode of Pimp My Vibe.','Первый выпуск Pimp My Vibe.','الحلقة الأولى من Pimp My Vibe.']],
 ['pmv2','https://www.youtube.com/watch?v=qj6HcVSw8_Q','/assets/recordings/qj6HcVSw8_Q.webp',480,360,'YouTube','',0,
 ['Pimp My Vibe · EP.2 — Ape Shit','Pimp My Vibe · EP.2 — Ape Shit','Pimp My Vibe · EP.2 — Ape Shit','Pimp My Vibe · EP.2 — Ape Shit'],
 ['פרק תגובה לאלבום מתוך הערוץ המקורי.','An album-reaction episode from the original channel.','Реакция на альбом с оригинального канала.','حلقة تفاعل مع ألبوم من القناة الأصلية.']],
 ['starton','https://www.youtube.com/watch?v=SOx8DUXFIEw','/assets/recordings/SOx8DUXFIEw.webp',480,360,'StartOn · YouTube','',0,
 ['StartOn בשטח','StartOn in action','StartOn в действии','StartOn على أرض الواقع'],
 ['סרטון מהערוץ שלי על מרחבים אינטראקטיביים לנוער.','A video from my channel about interactive spaces for young people.','Видео моего канала об интерактивных пространствах для подростков.','فيديو من قناتي عن المساحات التفاعلية للشباب.']],
 ['tv','https://www.youtube.com/watch?v=AE5hDzLM5XU','/assets/recordings/AE5hDzLM5XU.webp',480,360,'Channel 13 · YouTube','',0,
 ['ראיון על הגנה על קשישים','An interview about protecting older people','Интервью о защите пожилых людей','مقابلة حول حماية كبار السن'],
 ['קטע ששודר בחדשות 13, כפי שפורסם בערוץ שלי.','A Channel 13 segment, as published on my channel.','Сюжет 13-го канала, опубликованный на моём канале.','مقطع من القناة 13 منشور على قناتي.']]
];
const journalSources=[
 ['mindset102','https://mindsetisreal.podbean.com/e/igor-vepretzki-102/',null,0,0,'Mindset · Podbean','2022-09-20',3,
  ['הילדות בג׳סי כהן, בקול שלי','Childhood in Jesse Cohen, in my own voice','Детство в Джесси Коэн — мой рассказ','طفولتي في جيسي كوهين، بصوتي'],
  ['בתיאור המקורי של פרק 102, המארח מחבר בין העלייה והילדות בג׳סי כהן, הקושי להשתייך למערכות והדרך לעשייה עם בני נוער.','The host’s notes for episode 102 connect immigration and childhood in Jesse Cohen, difficulty finding a place in institutions, and the path to working with young people.','В описании выпуска № 102 ведущий связывает репатриацию и детство в Джесси Коэн, трудности адаптации к учреждениям и путь к работе с подростками.','يربط وصف المضيف للحلقة 102 بين الهجرة والطفولة في جيسي كوهين وصعوبة الانتماء إلى المؤسسات والطريق إلى العمل مع الشباب.']],
 ['optimist','https://theoptimist.news/the-door-is-digital-the-change-is-human/',null,0,0,'The Optimist News · Tanusha Narula','2026-09-22',1,
  ['הטכנולוגיה פותחת את הדלת. מה קורה אחר כך?','Technology opens the door. What comes next?','Технологии открывают дверь. Что дальше?','التقنية تفتح الباب. ماذا بعدها؟'],
  ['בראיון הכתוב עם טנושה נרולה, אני מסביר מה השתנה בתפיסה שלי: הקשבה, ליווי עקבי והזדמנות ליצור, לא רק לצרוך. אלה עקרונות לעבודה, לא תוצאות שנמדדו.','In a written Q&A with Tanusha Narula, I explain what changed in my thinking: listening, consistent mentoring and the chance to create rather than only consume. These are working principles, not measured outcomes.','В письменном интервью Тануше Наруле я объясняю, как изменился мой подход: слушать, обеспечить постоянное наставничество и дать возможность создавать, а не только потреблять. Это принципы работы, а не измеренные результаты.','في مقابلة مكتوبة مع تانوشا نارولا، أشرح ما تغيّر في تفكيري: الإصغاء والإرشاد المستمر وإتاحة فرصة للإبداع بدل الاكتفاء بالاستهلاك. هذه مبادئ للعمل وليست نتائج مقاسة.']],
 ['zman','https://www.zman.co.il/350569/',null,0,0,'Zman Israel','2022-11-10',4,
  ['מי נשאר מחוץ לשיחה?','Who gets left out of the conversation?','Кто остаётся за пределами разговора?','مَن يبقى خارج الحوار؟'],
  ['בטור דעה שפרסמתי ב־2022, העליתי שאלה על המחיר החברתי של הרחקה מהמרחב הדיגיטלי וטענתי שלמבוגרים יש אחריות ללמוד את הכלים ולהדריך. זו עמדה ושאלה למחקר, לא ממצא מחקרי.','In a 2022 opinion column, I asked what social costs digital exclusion might carry and argued that adults should learn the tools and help guide their use. This is an opinion and a research question, not a finding.','В авторской колонке 2022 года я задал вопрос о социальных последствиях исключения из цифровой среды и высказался за то, чтобы взрослые сами осваивали инструменты и помогали ими пользоваться. Это мнение и вопрос для исследования, а не научный результат.','في مقال رأي عام 2022 طرحت سؤالًا عن الكلفة الاجتماعية للإقصاء الرقمي، ودافعت عن مسؤولية البالغين في تعلّم الأدوات وتوجيه استخدامها. هذا رأي وسؤال بحثي، لا نتيجة علمية.']]
];
const chapters=[
 ['roots',['שורשים','Roots','Корни','الجذور'],['life','roots']],
 ['growing',['התבגרות ושייכות','Growing up and belonging','Взросление и принадлежность','النشأة والانتماء'],['identity','mindset102']],
 ['service',['שירות','Service','Служба','الخدمة'],['service']],
 ['change',['שינוי ו־StartOn','Change and StartOn','Перемены и StartOn','التغيير وStartOn'],['interview','press','starton','optimist']],
 ['creation',['יצירה','Creation','Творчество','الإبداع'],['music','supaporp','pmv1','pmv2']],
 ['influence',['השפעה וקול ציבורי','Influence and public voice','Влияние и общественный голос','التأثير والصوت العام'],['fraud','tv','fatherhood','radio']],
 ['future',['העתיד','The future','Будущее','المستقبل'],['zman']]
];
const chapterIntroductions=[
 ['עדות מאוחרת על ראשית הדרך; התמונות כאן לקוחות מהראיונות, לא מאלבום הילדות.','Later testimony about the beginning; these images are from interviews, not a childhood album.','Поздние рассказы о начале пути; изображения из интервью, а не детского альбома.','شهادات لاحقة عن بداية المسيرة؛ الصور من المقابلات لا من ألبوم الطفولة.'],
 ['איך שייכות וזהות קיבלו ביטוי בסיפור שפורסם לציבור.','How belonging and identity found expression in a publicly shared story.','Как принадлежность и идентичность отразились в публичной истории.','كيف ظهرت الهوية والانتماء في قصة نُشرت للجمهور.'],
 ['תצלום במדים, תעודה מקורית מצומצמת ועדות אישית על המעבר לפרק הבא.','An archival uniform photograph, an original certificate excerpt and personal testimony about the next chapter.','Архивное фото в форме, фрагмент подлинного свидетельства и личный рассказ о следующем этапе.','صورة أرشيفية بالزي الرسمي ومقتطف من شهادة أصلية ورواية شخصية عن المرحلة التالية.'],
 ['הדרך אל StartOn דרך הראיון, הסיקור החיצוני והסרטון על המרחבים לנוער.','The path to StartOn through an interview, independent coverage and a film about youth spaces.','Путь к StartOn через интервью, независимую публикацию и видео о пространствах для молодёжи.','الطريق إلى StartOn من خلال مقابلة وتغطية مستقلة وفيديو عن مساحات الشباب.'],
 ['מוזיקה, שיתופי פעולה ותרבות — לא רק התפקידים הרשמיים.','Music, collaborations and culture — beyond formal roles.','Музыка, сотрудничество и культура — не только официальные роли.','الموسيقى والتعاون والثقافة، لا الأدوار الرسمية فقط.'],
 ['איך סיפור אישי פוגש שיחה ציבורית. הופעה בתקשורת אינה כשלעצמה מדד להשפעה.','How a personal story meets public conversation. Media coverage alone is not a measure of impact.','Как личная история становится частью публичного разговора. Публикация сама по себе не измеряет влияние.','كيف تلتقي القصة الشخصية بالنقاش العام. التغطية الإعلامية وحدها ليست مقياساً للتأثير.'],
 ['הפרק הפתוח: לקרוא מחקרים, ליצור ולשאול שאלות בעזרת כלי האתר.','The open chapter: explore research, create and ask questions with the site’s tools.','Открытая глава: читать исследования, создавать и задавать вопросы с помощью инструментов сайта.','الفصل المفتوح: استكشف الأبحاث وأبدع واطرح الأسئلة بأدوات الموقع.']
];
const sequence=chapters.flatMap(c=>c[2]);
const edition=sequence.map(id=>[...stories,...addedStories,...extraStories,...journalSources].find(r=>r[0]===id));
const playerLabels=[
 ['נגן באתר','סגור נגן'],['Play here','Close player'],
 ['Смотреть здесь','Закрыть плеер'],['شغّل هنا','أغلق المشغّل'],
];
const sourceKind={roots:0,life:0,service:0,interview:0,press:1,identity:2,fraud:2,fatherhood:2,radio:0,music:3,starton:0,tv:0,supaporp:0,pmv1:0,pmv2:0,mindset102:1,optimist:1,zman:4};
// The owner disables external embedding for hDcKJ46PBJ4; keep its publisher link only.
const linkOnlyVideoIds=new Set(['hDcKJ46PBJ4']);
const css=`
/* Documentary reading and cinema; reuse the V3 primitives, not a new palette. */
main>.hero{min-block-size:0;align-items:center;padding-block-end:clamp(2rem,5vw,5rem);gap:clamp(1.25rem,5vw,4rem)}
main>.hero .hero-copy{min-inline-size:0}
main>.hero h1{max-inline-size:14ch;line-height:1.02;font-size:clamp(2.6rem,6vw,6rem);letter-spacing:-.035em}
main>.hero h1 em{color:var(--7ya-gold)}
main>.hero .hero-lead{color:var(--7ya-human);border-inline-start-color:var(--7ya-gold);line-height:1.65;font-weight:500}
main>.hero .eyebrow{color:var(--7ya-gold)}
main>.hero .btn.primary{color:var(--7ya-obsidian);background:var(--7ya-gold);border-color:var(--7ya-gold);box-shadow:none}
main>.hero .hero-portrait{margin:0;min-block-size:0;border-radius:.35rem;background:var(--7ya-obsidian);box-shadow:none}
main>.hero .hero-portrait::before{display:none}
main>.hero .hero-portrait picture{display:block}
main>.hero .hero-portrait img{width:100%;height:auto;min-height:0;aspect-ratio:1;object-fit:contain;filter:none}
main>.hero .portrait-caption{position:static;padding:1rem;border:0;border-radius:0;background:var(--7ya-obsidian);color:var(--7ya-human);backdrop-filter:none}
main>.hero .portrait-caption small{color:var(--7ya-gold)}
main>.hero .portrait-caption strong{font-size:clamp(1.6rem,3vw,2.5rem)}
.journey-sources{box-sizing:border-box;width:min(100% - 2rem,76rem);margin:0 auto clamp(2rem,6vw,5rem);padding:clamp(1rem,4vw,3rem);color:var(--7ya-obsidian);background:var(--7ya-human);border:1px solid var(--7ya-editorial-rule);border-radius:.35rem}
.journey-sources header{max-inline-size:65ch}
.journey-sources h2{font-size:clamp(2rem,4.8vw,4rem);line-height:1.08;margin:.3rem 0;overflow-wrap:anywhere;color:var(--7ya-obsidian)}
.journey-sources header p{font-size:clamp(1rem,1.4vw,1.125rem);line-height:1.65}
.journey-sources h3{color:inherit;line-height:1.25;font-size:clamp(1.2rem,2vw,1.55rem);margin:.5rem 0;overflow-wrap:anywhere}
.journey-sources p{color:inherit;margin:.35rem 0;line-height:1.6}
.journey-sources small{font-size:.82rem;color:var(--7ya-editorial-rust);overflow-wrap:anywhere}
.journey-sources-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.75rem,2vw,1.5rem);margin-block-start:1.5rem}
.journey-sources article[data-journey-story]{min-inline-size:0;display:flex;flex-direction:column;padding:clamp(.75rem,2vw,1.25rem);border:1px solid var(--7ya-editorial-rule);border-radius:.25rem;overflow-wrap:anywhere}
.journey-sources article[data-journey-story][data-seven-embed]{background:var(--7ya-elevated);color:var(--7ya-human);border-color:var(--7ya-olive)}
.journey-sources article[data-journey-story][data-seven-embed] small,.journey-sources article[data-journey-story][data-seven-embed] a{color:var(--7ya-gold)}
.journey-sources article[data-journey-story][data-journey-story="life"]{grid-column:span 2}
.journey-sources article[data-journey-story][data-journey-story="life"] h3{font-size:clamp(1.45rem,3vw,2.4rem)}
.journey-sources .journey-video-frame img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;background:var(--7ya-obsidian);border-radius:.2rem}
.journey-sources article[data-journey-story][data-journey-story="life"] img{aspect-ratio:16/9}
.journey-sources a,.journey-sources-jump{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:.2em;max-width:100%;overflow-wrap:anywhere}
.journey-sources a{margin-top:auto;color:var(--7ya-editorial-rust)}
.journey-sources a:focus-visible{outline:3px solid var(--7ya-editorial-rust);outline-offset:3px}
.journey-sources article[data-journey-story][data-seven-embed] a:focus-visible,main>.hero a:focus-visible{outline:3px solid var(--7ya-signal);outline-offset:3px}
.journey-source-path{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .85rem;border-block-start:1px solid var(--7ya-editorial-rule);margin-block-start:1.5rem;padding-block-start:.75rem}
.journey-source-path strong{width:100%;color:var(--7ya-obsidian)}
.journey-video-frame{position:relative;margin-block-end:.75rem}
.journey-video-frame img{margin:0}
.journey-video-frame [hidden]{display:none!important}
.journey-video-frame .seven-media-slot:not([hidden]){aspect-ratio:16/9;background:var(--7ya-obsidian)}
.journey-video-frame iframe{display:block;aspect-ratio:16/9;width:100%;height:100%;border:0}
.journey-video-frame button{font:inherit;font-weight:750;min-height:44px;color:var(--7ya-human);border:1px solid var(--7ya-gold);border-radius:.2rem;cursor:pointer}
.journey-video-frame button:focus-visible{outline:3px solid var(--7ya-signal);outline-offset:-4px}
.journey-video-frame:has(.seven-media-slot[hidden]) button{position:absolute;inset:auto .5rem .5rem;width:calc(100% - 1rem);text-align:start;display:flex;align-items:center;padding:.65rem;background:var(--7ya-obsidian);border-color:var(--7ya-gold)}
.journey-video-frame:has(.seven-media-slot[hidden]) button::before{content:"▶";margin-inline-end:.45rem}
.journey-video-frame:has(.seven-media-slot:not([hidden])) img{display:none}
.journey-video-frame:has(.seven-media-slot:not([hidden])) button{position:static;background:var(--7ya-obsidian);padding:.3rem .65rem;margin-block-end:.35rem}
/* Chapter sequence: full-width documentary scenes, not a tiled catalogue. */
.journey-sources{width:min(100% - 2rem,86rem);padding:clamp(1rem,4vw,3.5rem)}
.journey-sources-grid{display:block;margin-block-start:0}
.journey-chapter-nav{display:flex;flex-wrap:wrap;gap:.2rem 1rem;margin-block:1.5rem 2rem;border-block:1px solid var(--7ya-editorial-rule);padding-block:.5rem}
.journey-chapter-nav a{margin:0;font-weight:650}
.journey-chapter-nav bdi{font-size:.75em;color:var(--7ya-editorial-rust)}
.journey-chapter{scroll-margin-block-start:5rem;padding-block:clamp(2rem,6vw,5rem);border-block-start:1px solid var(--7ya-editorial-rule)}
.journey-chapter-heading{display:flex;gap:1rem;align-items:baseline;margin-block-end:1.5rem}
/* Vary the visual rhythm without animation or a change in reading contrast. */
.journey-chapter[data-documentary-chapter]{--chapter-ink:#593628}
.journey-chapter[data-documentary-chapter="growing"]{--chapter-ink:#613647}
.journey-chapter[data-documentary-chapter="service"]{--chapter-ink:#34445c}
.journey-chapter[data-documentary-chapter="change"]{--chapter-ink:#385243}
.journey-chapter[data-documentary-chapter="creation"]{--chapter-ink:#553a64}
.journey-chapter[data-documentary-chapter="influence"]{--chapter-ink:#6d402c}
.journey-chapter[data-documentary-chapter="future"]{--chapter-ink:#19534f}
.journey-chapter .journey-chapter-heading>small{color:var(--chapter-ink);background:#fffdf7;border-block-end:2px solid currentColor;padding:.2em .4em;white-space:nowrap}
.journey-chapter[data-documentary-chapter="growing"] .journey-chapter-intro,.journey-chapter[data-documentary-chapter="future"] .journey-chapter-intro{max-inline-size:52ch}
.journey-chapter[data-documentary-chapter="growing"] [data-journey-story="mindset102"],.journey-chapter[data-documentary-chapter="change"] [data-journey-story="optimist"]{padding-block:.75rem;border-inline-start-color:var(--chapter-ink)}
@media(prefers-reduced-motion:reduce){.journey-sources,.journey-sources *{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
.journey-chapter-heading h3{font-size:clamp(2rem,5vw,4.5rem);line-height:1.12;margin:0}
.journey-sources article[data-journey-story],.journey-sources article[data-journey-story][data-seven-embed]{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);align-items:center;gap:clamp(1rem,4vw,3rem);border:0;border-radius:0;background:transparent;color:inherit;padding:0;margin-block:1.5rem 3rem;box-shadow:none}
.journey-sources article[data-journey-story][data-seven-embed] small,.journey-sources article[data-journey-story][data-seven-embed] a{color:var(--7ya-editorial-rust)}
.journey-sources article[data-journey-story]:not([data-seven-embed]){display:block;max-inline-size:65ch;border-inline-start:2px solid var(--7ya-editorial-rule);padding-inline-start:1.25rem}
.journey-sources article[data-journey-story][data-seven-embed]:nth-of-type(even){grid-template-columns:minmax(0,1fr) minmax(0,1.65fr)}
.journey-sources article[data-journey-story][data-seven-embed]:nth-of-type(even) .journey-video-frame{grid-column:2;grid-row:1}
.journey-sources article[data-journey-story][data-seven-embed]:nth-of-type(even) .journey-scene-copy{grid-column:1;grid-row:1}
.journey-sources article[data-journey-story][data-journey-story="life"]{display:block;max-inline-size:70rem}
.journey-sources article[data-journey-story][data-journey-story="life"] .journey-scene-copy{max-inline-size:68ch}
.journey-sources .journey-video-frame img{aspect-ratio:16/9;object-fit:contain}
.journey-scene-copy h3{font-size:clamp(1.45rem,3vw,2.6rem)}
.journey-video-frame{margin:0;min-inline-size:0}
#journey-source-optimist{scroll-margin-block-start:5rem}
.journey-future-exhibit{max-inline-size:70ch;border-block-start:1px solid var(--7ya-editorial-rule);padding-block-start:1.25rem}
.journey-future-practice{border-inline-start:3px solid var(--chapter-ink);padding-inline-start:1rem;font-weight:650}
.journey-future{display:flex;flex-wrap:wrap;gap:.5rem 1.5rem}
.journey-sources article[data-journey-story][data-seven-embed] a:focus-visible{outline-color:var(--7ya-editorial-rust)}
.journey-chapter-intro{max-inline-size:65ch;margin-block:-.5rem 2rem!important;font-size:clamp(1rem,1.6vw,1.2rem)}
.journey-chapter .service-archive{width:100%;margin-block:1rem 2.5rem;border:0;padding:0;background:transparent}
.journey-chapter .service-archive .service-exhibit{background:#fffdf7}
.journey-chapter .service-archive .service-exhibit-image{display:block;margin:0}
.journey-chapter .service-archive .service-exhibit-image img{aspect-ratio:auto}
#journey-public-echo{scroll-margin-block-start:4rem}
@media(max-width:700px){.journey-sources article[data-journey-story][data-seven-embed],.journey-sources article[data-journey-story][data-seven-embed]:nth-of-type(even){display:flex;flex-direction:column;align-items:stretch;gap:1rem}.journey-chapter-heading{gap:.6rem}.journey-sources article[data-journey-story]:not([data-seven-embed]){padding-inline-start:.8rem}}
@media(max-width:800px){.journey-sources-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.journey-sources-grid{grid-template-columns:minmax(0,1fr)}.journey-sources article[data-journey-story][data-journey-story="life"]{grid-column:auto}.journey-sources{width:calc(100% - 1.5rem)}main>.hero .actions{display:grid;grid-template-columns:minmax(0,1fr)}main>.hero .btn{white-space:normal;text-align:center}}
`;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

export async function installJourneyPublicStories(output){
 for(const row of edition)if(row[2])await fs.access(path.join(output,row[2].slice(1)));
 for(const [i,lang] of langs.entries()){
  const [title,desc,jump,...actions]=intro[i];
  const [own,press,external,shared,continueLabel,recordingLabel,musicLabel,pressLabel,pubLabel]=sourceLabels[i];
  const types=[own,press,external,shared,['טור דעה שלי','My opinion column','Моя авторская колонка','مقال رأي بقلمي'][i]];
  const prefix=lang==='he'?'':'/'+lang;
  const links=[[prefix+'/media/#recordings',recordingLabel],[prefix+'/influence/#music-archive',musicLabel],[prefix+'/articles/#press-archive',pressLabel]].map(([url,title])=>`<a href="${url}">${esc(title)} <span aria-hidden="true">↗</span></a>`).join('');
  const [play,close]=playerLabels[i];
  const renderScene=([id,url,img,w,h,source,date,action,t,d])=>{
    const title=esc(t[i]);
    const videoId=img&&url.match(/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/)?.[1];
    const playable=videoId&&!linkOnlyVideoIds.has(videoId)?videoId:null;
    const photo=img?`<img src="${img}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`:'';
    const box=playable?`<div class="journey-video-frame">${photo}<button type="button" data-seven-play data-seven-close="${esc(close)}" aria-expanded="false" aria-controls="journey-video-${id}" hidden>${esc(play)}</button><div id="journey-video-${id}" class="seven-media-slot" hidden></div></div>`:photo;
    const hook=playable?` data-seven-embed="https://www.youtube-nocookie.com/embed/${playable}" data-seven-player-title="${title}"`:'';
    const listenLabel=['להאזנה לפרק','Listen to the episode','Слушать выпуск','استمع إلى الحلقة'][i];
    const listen=id==='mindset102'?` <a href="${esc('https://www.podbean.com/player-v2/?i=yhr5m-12c1569&square=1')}">${listenLabel} <span aria-hidden="true">↗</span></a>`:'';
    return `<article data-journey-story="${id}"${id==='optimist'?' id="journey-source-optimist"':''}${hook}>${box}<div class="journey-scene-copy"><small><bdi dir="ltr">${source}</bdi> · ${esc(types[sourceKind[id]])}${date?` · ${esc(pubLabel)} <time datetime="${date}"><bdi>${date}</bdi></time>`:''}</small><h3>${title}</h3><p>${esc(d[i])}</p><a href="${esc(url)}" aria-label="${esc(actions[action]+': '+t[i])}">${actions[action]} <span aria-hidden="true">↗</span></a>${listen}</div></article>`;
  };
  const chapterNav=chapters.map(([key,labels],n)=>`<a href="#film-${key}"><bdi>${String(n+1).padStart(2,'0')}</bdi> ${esc(labels[i])}</a>`).join('');
  const futureCopy=[
    ['מהשאלה לניסוי קטן','בראיון מ־2026 השאלה קיבלה כיוון מעשי: ליווי עקבי והזדמנות ליצור. זה כיוון לעבודה, לא תוצאה מוכחת.','נסו עכשיו: בחרו פעילות דיגיטלית אחת לצעירים. כתבו מי ילווה אותה, מה המשתתפים ייצרו, ואיזו שאלה תשאלו בסוף.','הראיון מ־2026 על ליווי ויצירה','האקדמיה','מחקר בתהליך','לנסח את הרעיון בסדנה','Ask Igor · בינה מלאכותית'],
    ['From a question to a small experiment','In the 2026 Q&A, the question took a practical turn: consistent mentoring and a chance to create. This is a direction for the work, not a demonstrated result.','Try it now: pick one digital activity for young people. Write down who will guide it, what participants will make, and one question you’ll ask at the end.','The 2026 Q&A on mentoring and making','The academy','Research in progress','Sketch the idea in the workshop','Ask Igor · AI'],
    ['От вопроса к небольшому эксперименту','В интервью 2026 года вопрос получил практическое продолжение: постоянное наставничество и возможность создавать. Это направление работы, а не доказанный результат.','Попробуйте: выберите одно цифровое занятие для подростков. Запишите, кто его проведёт, что участники создадут и какой вопрос вы зададите в конце.','Интервью 2026 года о наставничестве и творчестве','Академия','Исследования в работе','Описать идею в мастерской','Ask Igor · ИИ'],
    ['من سؤال إلى تجربة صغيرة','في مقابلة عام 2026 اتخذ السؤال منحى عمليًا: إرشاد مستمر وفرصة للإبداع. هذا اتجاه للعمل لا نتيجة مثبتة.','جرّب الآن: اختر نشاطًا رقميًا واحدًا للشباب. اكتب من سيرشد المشاركين، وما الذي سيبتكرونه، وسؤالًا واحدًا ستطرحه في النهاية.','مقابلة 2026 عن الإرشاد والإبداع','الأكاديمية','أبحاث قيد العمل','صُغ الفكرة في الورشة','Ask Igor · الذكاء الاصطناعي']
  ][i];
  const [futureTitle,futureBridge,practice,qaLabel,academyLabel,researchLabel,workshopLabel,askLabel]=futureCopy;
  const futureLinks=[
    ['#journey-source-optimist',qaLabel],
    [prefix+'/research/#academy',academyLabel],
    [prefix+'/research/#research-library',researchLabel],
    [prefix+'/create/#creator-workshop',workshopLabel],
    [prefix+'/chat/',askLabel]
  ].map(([url,label])=>`<a href="${url}">${esc(label)} ↗</a>`).join('');
  const futureExhibit=`<aside class="journey-future-exhibit" aria-labelledby="journey-future-exhibit-title"><h4 id="journey-future-exhibit-title">${esc(futureTitle)}</h4><p>${esc(futureBridge)}</p><p class="journey-future-practice">${esc(practice)}</p><nav class="journey-future" aria-label="${esc(futureTitle)}">${futureLinks}</nav></aside>`;
  const cards=chapters.map(([key,labels,ids],n)=>`<div class="journey-chapter" id="film-${key}" data-documentary-chapter="${key}"><header class="journey-chapter-heading"><small><bdi>${String(n+1).padStart(2,'0')} / 07</bdi></small><h3>${esc(labels[i])}</h3></header><p class="journey-chapter-intro">${esc(chapterIntroductions[n][i])}</p>${key==='service'?serviceArchive(lang,{documentary:true}):''}${ids.map(id=>renderScene(edition.find(row=>row[0]===id))).join('')}${key==='future'?futureExhibit:''}</div>`).join('');
  const block=`<section class="journey-sources" id="journey-public-echo" data-human-reel tabindex="-1" aria-labelledby="journey-sources-title"><header><h2 id="journey-sources-title">${title}</h2><p>${desc}</p></header><nav class="journey-chapter-nav" aria-label="${esc(jump)}">${chapterNav}</nav><div class="journey-sources-grid">${cards}</div><nav class="journey-source-path" aria-label="${esc(continueLabel)}"><strong>${esc(continueLabel)}</strong>${links}</nav></section>`;
  const file=path.join(output,lang==='he'?'':lang,'journey','index.html');
  const s=await fs.readFile(file,'utf8');
  const old=/<section\b[^>]+id="journey-public-echo"[^>]*>[\s\S]*?<\/section>/i;
  const hero=/<section\b[^>]+aria-labelledby="hero-title"[^>]*>[\s\S]*?<\/section>/i;
  if(!old.test(s)||!hero.test(s))throw Error('Missing journey placement: '+lang);
  const actionGroup=/<div class="actions">[\s\S]*?<\/div>/i;
  if(!actionGroup.test(s.match(hero)[0]))throw Error('Missing journey navigation: '+lang);
  const words=journeyTranslations[lang];
  const translate=fragment=>fragment.replace(/>([^<]+)</g,(whole,value)=>words.has(value.trim())?'> '+esc(words.get(value.trim()))+' <':whole)
     .replace(/aria-label="שבעת פרקי המסע"/g,()=>`aria-label="${esc(words.get('שבעת פרקי המסע'))}"`);
  const local=words?s.replace(/<section\b[^>]*id="(?:seven|work)"[^>]*>[\s\S]*?<\/section>/gi,translate):s;
  const next=local.replace(old,'').replace(hero,m=>m.replace(actionGroup,group=>group.replace(/<a class="btn primary" href="#seven">[^<]*<\/a>/,`<a class="btn primary journey-sources-jump" href="#journey-public-echo">${jump} ↓</a>`))+block).replace('</head>',`<link rel="stylesheet" href="/styles/7ya-tokens.css?v=1">${serviceStyle}<style data-journey-public-stories>${css}</style></head>`).replace('</body>','<script defer src="/scripts/media-facades-20261204.js"></script></body>');
  await fs.writeFile(file,next);
 }
}
