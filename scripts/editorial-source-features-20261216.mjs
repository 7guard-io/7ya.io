// Editorial source features: real publication excerpts and canonical media only.
import {readFile,writeFile,access} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {topLevelChildren} from './compact-personal-experience.mjs';
const locales=['he','en','ru','ar'];
const labels=[
 ['מן המקורות','כתבה','ראיון מצולם','ציטוט במקור','למקור המלא','לכל הכתבות והראיונות','יצירה מקורית','טור דעה אישי','קטע וידאו מקורי'],
 ['From the sources','Press','Recorded interview','Original-language excerpt','Full source','All press and interviews','Original work','Personal opinion column','Original video excerpt'],
 ['Из первоисточников','Публикация','Видеоинтервью','Цитата на языке оригинала','Первоисточник','Все публикации и интервью','Оригинальная работа','Авторская колонка','Оригинальное видео'],
 ['من المصادر','مقال','مقابلة مصورة','اقتباس باللغة الأصلية','المصدر الكامل','جميع المقالات والمقابلات','عمل أصلي','مقال رأي شخصي','مقطع فيديو أصلي']
];
const localizedPublishers={"nrg":["NRG / מקור ראשון · רגב גולדמן","NRG / Makor Rishon · Regev Goldman","NRG / Макор Ришон · Регев Гольдман","NRG / مكور ريشون · ريغيف غولدمان"],"maakav":["מעקב · דים אמור","Maakav · Dim Amor","Мааков · Дим Амор","معكاف · ديم أمور"]};
const sources={
 nrg:{"publisher":"NRG / מקור ראשון · רגב גולדמן","date":"2011-04-26","url":"https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html","type":1,"titles":["כנגד כל הסיכויים: סיפורו של הילד המוכה שהפך לחייל מצטיין","Against all odds: the story of an abused child who became an outstanding soldier","Вопреки всему: история ребёнка, пережившего насилие и ставшего отличившимся солдатом","رغم كل الصعاب: قصة طفل تعرّض للعنف وأصبح جندياً متميزاً"]},
 maakav:{"publisher":"מעקב · דים אמור","date":"2023-07-25","url":"https://maakav.org.il/2023/07/25/איגור-ופרצקי-אבא-מושלם-כיצד-לגדל-גיבור/","type":1,"titles":["איגור ופרצקי, אבא מושלם! כיצד לגדל גיבור ואדם אשר יעזור לחלש?","Igor Vepretski: raising a child who helps the vulnerable","Игорь Вепрецкий: как воспитать человека, который помогает слабым","إيغور فيبريتسكي: كيف نربي إنساناً يساعد الضعفاء"]},
 president:{"media":"starton-president-meeting","publisher":"StartOn · original project archive","url":"https://www.izi.co.il/site/starton","type":8,"titles":["מרעיון להצגת המיזם בבית הנשיא","From an idea to a presentation at the President’s Residence","От идеи до презентации в резиденции президента","من فكرة إلى عرض المبادرة في مقر الرئيس"]},
 facebookStarton:{"media":"yt-cRdXv2txHwA","publisher":"Igor Vepretski · Facebook","date":"2026-12-14","url":"https://facebook.com/1154042590758814/posts/1154023744094032","type":8,"titles":["יזמות חברתית: מהסיפור לכלי מעשי","Social entrepreneurship: from story to practical tools","Социальное предпринимательство: от истории к практике","الريادة الاجتماعية: من القصة إلى الأدوات العملية"]},
 excel:{"media":"music-excel","publisher":"Ron Nesher × Ido Vepretski · YouTube","type":6,"titles":["מת על אקסל — שיתוף פעולה מוזיקלי","Met Al Excel — a musical collaboration","Met Al Excel — музыкальное сотрудничество","Met Al Excel — تعاون موسيقي"]},
 blog:{"publisher":"Igor Vepretski · personal blog","date":"2023-01-16","url":"https://vepretski.blogspot.com/","type":7,"titles":["ההחלטה ששינתה את חיי","The decision that changed my life","Решение, изменившее мою жизнь","القرار الذي غيّر حياتي"]},
 tempo:{"media":"meta-vis-00319","publisher":"Igor Vepretski · Facebook","type":8,"titles":["Tempo × NAWAN — מהארכיון המקורי","Tempo × NAWAN — from the original archive","Tempo × NAWAN — из оригинального архива","Tempo × NAWAN — من الأرشيف الأصلي"]},
 screens:{publisher:'Zman Israel · Igor Vepretski',date:'2022-11-10',url:'https://www.zman.co.il/350569/',type:7,titles:['״לבן שלי אין טיקטוק!״','My son does not have TikTok!','У моего сына нет TikTok!','ابني لا يستخدم تيك توك!'],quote:'עלינו להבין שיש לנו אחריות לדעת להשתמש בהן ולשלוט על המושגים',lang:'he'},
 education:{publisher:'Zman Israel · Igor Vepretski',date:'2022-11-27',url:'https://www.zman.co.il/352289/',type:7,titles:['כללי המשחק השתנו — חינוך בעידן המודרני','The rules have changed — modern education','Правила игры изменились — современное образование','تغيرت قواعد اللعبة — التعليم الحديث'],quote:'הרשתות החברתיות הן בעצם זירות קרב על תשומת ליבם של המשתמשים',lang:'he'},
 neighborhood:{media:'neighborhood',publisher:'Igor Vepretski · YouTube',type:2},
 personal:{media:'first-person-recording',publisher:'Igor Vepretski · YouTube',type:8},
 podcast:{media:'podcast',publisher:'Minds in Motion · YouTube',type:2},
 children:{media:'yt-hkz2hKD3RnE',publisher:'Igor Vepretski · YouTube',type:8},
 youth:{media:'portfolio-s6aTBikwhKk',publisher:'Channel 14 · YouTube',type:2},
 fraud2:{media:'portfolio-3XxoBtSL2pg',publisher:'N12 · YouTube',type:2},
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
 mindset:{media:'interview-nx',publisher:'Mindset · Shlomi Haster',date:'2022-09-20',url:'https://podcasts.apple.com/us/podcast/%D7%9E%D7%A0%D7%A2%D7%A8-%D7%91%D7%A1%D7%99%D7%9B%D7%95%D7%9F-%D7%9C%D7%99%D7%96%D7%9D-%D7%97%D7%91%D7%A8%D7%AA%D7%99-%D7%90%D7%99%D7%92%D7%95%D7%A8-%D7%95%D7%A4%D7%A8%D7%A6%D7%A7%D7%99-%D7%A4%D7%A8%D7%A7-102/id1435535145?i=1000580009381',type:2},
 music:{media:'music-bizzi',publisher:'YouTube',type:6,titles:['BIZZI · עם NAWAN','BIZZI · with NAWAN','BIZZI · с NAWAN','BIZZI · مع NAWAN']},
 joy:{media:'yt-sJhjAUaNF20',publisher:'YouTube',type:6,titles:['Joy-Stick · יצירה מקורית','Joy-Stick · original work','Joy-Stick · оригинальная работа','Joy-Stick · عمل أصلي']}
};
// A different editorial pairing for each visitor-facing route, not a random quote wall.
export const placements={
  "": ["holonVision","tv","nrg","personal"],
  "journey": ["nrg","holon","tv","roots"],
  "history": ["nrg","holon","father","optimist","roots"],
  "igor-vepretski": ["nrg","father","maakav","mindset","dream"],
  "media": ["tv","nrg","holon","father","maakav","optimist","fraud","radio"],
  "articles": ["nrg","holon","tv","father","maakav","optimist","education","screens","blog"],
  "starton": ["tv","holon","nrg","president","facebookStarton"],
  "research": [
    "education",
    "research",
    "podcast"
  ],
  "influence": ["father","maakav","fraud2","community"],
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
    "facebookStarton",
    "excel",
    "joy"
  ],
  "7ya": [
    "personal",
    "tempo",
    "music"
  ],
  "evidence": ["nrg","holon","tv","father","maakav","optimist"],
  "library": [
    "screens",
    "education",
    "research"
  ],
  "museum": ["nrg","roots","president","excel"],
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
const css='<style id="editorial-source-feature-css">#editorial-source-feature{box-sizing:border-box;max-width:1120px;margin:clamp(18px,4vw,46px) auto;padding:clamp(14px,3vw,28px);background:#191c21;color:#f5f2eb;border:1px solid #51535b;border-radius:12px;clear:both}#editorial-source-feature h2{margin:0 0 16px;color:#f5f2eb;font-size:clamp(1.35rem,2.6vw,2rem)}#editorial-source-feature .source-spread{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}#editorial-source-feature article{min-width:0;border-top:2px solid #e9a66e;padding-top:12px}#editorial-source-feature img{display:block;width:100%;height:clamp(110px,22vw,220px);object-fit:contain;background:#101216;border-radius:6px;margin-block:8px}#editorial-source-feature h3{font-size:1.12rem;line-height:1.35;color:#fff;margin:8px 0}#editorial-source-feature small{display:block;color:#e9a66e;line-height:1.5}#editorial-source-feature blockquote{font-size:clamp(1.05rem,2.2vw,1.55rem);line-height:1.5;margin:12px 0;padding-inline-start:12px;border-inline-start:2px solid #e9a66e;color:#fff}#editorial-source-feature a{color:#ffce99;text-decoration:underline;display:inline-block;padding:8px 0;overflow-wrap:anywhere}#editorial-source-feature .editorial-narrative{font-size:.98rem;line-height:1.65;color:#ece8df;margin:10px 0 16px}#editorial-source-feature .source-index{margin-top:12px;border-top:1px solid #51535b;padding-top:10px}#editorial-source-feature[data-layout=lead] .source-spread{grid-template-columns:1.3fr 1fr 1fr}#editorial-source-feature[data-layout=lead] article:first-child blockquote{font-size:clamp(1.3rem,2.8vw,2rem)}@media(max-width:900px){#editorial-source-feature .source-spread,#editorial-source-feature[data-layout=lead] .source-spread{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){#editorial-source-feature .source-spread,#editorial-source-feature[data-layout=lead] .source-spread{grid-template-columns:1fr}#editorial-source-feature img{height:160px}}</style>';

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
const pressCss='<style id="editorial-press-css">#editorial-source-feature article[data-editorial-source=nrg]{background:#f4ecdc;color:#251e18;padding:clamp(16px,3vw,30px);border:1px solid #b9a58a;border-top:6px solid #9c452b;border-radius:4px;display:flex;flex-direction:column;justify-content:center}#editorial-source-feature article[data-editorial-source=nrg] h3{color:#251e18;font-size:clamp(1.35rem,3vw,2.25rem);line-height:1.15;margin-block:12px}#editorial-source-feature article[data-editorial-source=nrg] small,#editorial-source-feature article[data-editorial-source=nrg] a{color:#853c24}#editorial-source-feature article[data-editorial-source=nrg] .editorial-narrative{color:#42372e}#editorial-source-feature article[data-editorial-source=nrg] .press-year{font-size:clamp(2.5rem,6vw,4.5rem);font-weight:800;line-height:1;color:#853c24;letter-spacing:-.04em}#editorial-source-feature article[data-editorial-source=nrg] a:focus-visible{outline:3px solid #853c24;outline-offset:3px}@media(min-width:901px){#editorial-source-feature[data-layout=lead] article[data-editorial-source=nrg]{grid-column:span 2}}</style>';
const playerCss='<style id="editorial-player-css">#editorial-source-feature .editorial-player button{min-height:44px;padding:8px 12px;background:#f3d4ac;color:#181818;border:0;border-radius:4px;cursor:pointer;font-weight:700}#editorial-source-feature [hidden]{display:none!important}.editorial-video-slot iframe{width:100%;aspect-ratio:16/9;border:0;margin-block:8px}.editorial-context{border-top:1px solid #51535b;padding-top:12px;margin-top:12px}.editorial-context a{display:block!important}.editorial-context p{line-height:1.55}</style>';

const narrativeContext={
 "nrg":["כתבת הפרופיל מ־2011 מתעדת בזמן אמת את המעבר מילדות קשה להצטיינות בשירות הצבאי. זהו עוגן עיתונאי מוקדם למסע החיים, שקדם בשנים לסיקור של StartOn. הכותרת והתקציר אותרו באינדקס; העמוד המקורי המלא אינו נגיש בבדיקה הנוכחית. התצלום המקורי טרם שוחזר.","The 2011 profile documented the transition from a difficult childhood to distinguished military service, years before coverage of StartOn. The headline and summary are indexed; the full original page was inaccessible during verification. The original photograph has not been recovered.","Публикация 2011 года описывает путь от трудного детства к отличиям на военной службе, задолго до освещения StartOn. Заголовок и аннотация доступны в поисковом индексе; полный оригинал при проверке недоступен. Исходное фото пока не восстановлено.","يوثق تقرير عام 2011 الانتقال من طفولة صعبة إلى التميز في الخدمة العسكرية، قبل تغطية StartOn بسنوات. العنوان والملخص متاحان في فهرس البحث؛ تعذر فتح الصفحة الأصلية كاملة أثناء التحقق. لم تُستعد الصورة الأصلية بعد."],
 "maakav":["כתבה עצמאית בעקבות פרסום אישי על חינוך, אחריות הורית ועזרה לאחר. זו זווית נוספת לסיפור האבהות, ללא פרסום מחדש של פרטים מזהים של ילדים.","Independent coverage of a personal post about education, parental responsibility and helping others. A further perspective on fatherhood, without republishing identifying details of children.","Независимая публикация о воспитании, родительской ответственности и помощи другим. Ещё один взгляд на отцовство без повторной публикации личных данных детей.","تغطية مستقلة لمنشور شخصي عن التربية والمسؤولية الأبوية ومساعدة الآخرين. زاوية أخرى للأبوة دون إعادة نشر بيانات الأطفال الشخصية."],
  "tv": [
    "במאי 2022, הראיון הציג את המעבר מקריירה במשטרה להקמת מיזם נוער. הוא מתעד את ההחלטה ואת הכוונה, לא את השלמת הקמת המרכז.",
    "In May 2022, the interview documented the decision to leave policing and pursue a youth initiative, not a completed center.",
    "В мае 2022 года интервью зафиксировало решение уйти из полиции и создать молодёжный проект, а не открытие центра.",
    "في مايو 2022 وثقت المقابلة قرار مغادرة الشرطة والعمل على مبادرة للشباب، وليس اكتمال إنشاء المركز."
  ],
  "president": [
    "בארכיון StartOn מתועדת הצגת המיזם בבית הנשיא. זהו שלב של חשיפה וקידום הרעיון, ולא אישור למימון או לפתיחת המרכז.",
    "StartOn’s project archive records a presentation at the President’s Residence: a milestone in introducing the idea, not evidence of funding or an opened center.",
    "Архив StartOn фиксирует презентацию проекта в резиденции президента: этап знакомства с идеей, а не подтверждение финансирования или открытия центра.",
    "يوثق أرشيف StartOn عرض المبادرة في مقر الرئيس: محطة لتعريف الآخرين بالفكرة، وليست دليلاً على تمويل المركز أو افتتاحه."
  ],
  "facebookStarton": [
    "בפוסט המקורי מ־14 בדצמבר 2026, סרטון מהארכיון חובר לתרגיל מעשי להגדרת בעיה חברתית, בחירת פעולה ובדיקת התוצאה. כך רעיון היסטורי הופך לכלי שימושי בהווה.",
    "The original Facebook post of 14 December 2026 connects an archival video to an exercise in defining a social problem, choosing an action and evaluating the result.",
    "В публикации Facebook от 14 декабря 2026 года архивное видео связано с упражнением: определить социальную проблему, выбрать действие и оценить результат.",
    "يربط منشور فيسبوك الأصلي في 14 ديسمبر 2026 فيديو أرشيفياً بتمرين لتحديد مشكلة اجتماعية واختيار إجراء وتقييم نتيجته."
  ],
  "blog": [
    "בטור האישי מינואר 2023, איגור מתאר כיצד פער בגישה לכלי גיימינג וטכנולוגיה הוביל אותו לחשוב על שייכות חברתית — ומה הביא אותו לבחור במסלול חדש.",
    "In a January 2023 personal essay, Igor describes how unequal access to gaming and technology led him to think about social belonging and choose a new path.",
    "В личном тексте января 2023 года Игорь рассказывает, как неравный доступ к игровым технологиям привёл его к размышлениям о принадлежности и новому пути.",
    "في مقال شخصي في يناير 2023 يصف إيغور كيف دفعه تفاوت الوصول إلى الألعاب والتكنولوجيا للتفكير في الانتماء الاجتماعي واختيار مسار جديد."
  ],
  "mindset": [
    "בתיאור הפרק המקורי מ־2022, שלומי חסטר מחבר בין ילדות, תחושת שייכות, השירות הצבאי והמיזם המשלב טכנולוגיה ומנטורינג. שיחת עומק במקום כותרת קצרה.",
    "The original 2022 episode description links childhood, belonging, military service and a venture combining technology with mentoring: a long-form companion to the short news coverage.",
    "В описании выпуска 2022 года детство, принадлежность, военная служба и проект с технологиями и наставничеством связаны в единую историю.",
    "يربط وصف الحلقة الأصلية من عام 2022 بين الطفولة والانتماء والخدمة العسكرية ومبادرة تجمع التكنولوجيا والإرشاد."
  ],
  "excel": [
    "שיתוף הפעולה עם רון נשר מתעד צד יצירתי עצמאי של הסיפור: מעבר בין זהות מקצועית לעשייה מוזיקלית.",
    "The collaboration with Ron Nesher documents a distinct creative side of the story, alongside professional work.",
    "Сотрудничество с Роном Нешером отражает самостоятельную творческую сторону истории наряду с профессиональной деятельностью.",
    "يوثق التعاون مع رون نيشر جانباً إبداعياً مستقلاً من القصة إلى جانب العمل المهني."
  ],
  "tempo": [
    "הפרסום המקורי בפייסבוק משמר חיבור בין יצירת מוזיקה לבין תרבות רשת. הקישור מוביל לפרסום עצמו, לא לשחזור של האירוע.",
    "The original Facebook publication preserves a link between music creation and online culture. The link leads to the original post, not a reconstruction.",
    "Оригинальная публикация Facebook сохраняет связь музыкального творчества с сетевой культурой; ссылка ведёт к исходной публикации.",
    "يحفظ منشور فيسبوك الأصلي الصلة بين صناعة الموسيقى وثقافة الإنترنت، ويقود الرابط إلى المنشور الأصلي."
  ],
  "fraud2": [
    "בתיאור הסרטון המקורי מוצג מקרה הונאה שפגע באישה מבוגרת, לצד ביקורת על הטיפול שקיבלה. זהו חיבור בין הגנה על אזרחים לבין שיח תקשורתי.",
    "The original video description discusses fraud affecting an older woman and criticizes how the case was handled, linking citizen protection to public discussion.",
    "Описание оригинального видео рассказывает о мошенничестве против пожилой женщины и критике обращения с её случаем.",
    "يناقش وصف الفيديو الأصلي احتيالاً تعرضت له امرأة مسنة وينتقد طريقة معالجة القضية."
  ],
  "father": [
    "הכתבה בהידברות מתעדת סיפור אישי שהפך לשיח ציבורי על נוכחות הורית. הפרסום החיצוני הוא מקור בפני עצמו, ולא מדד לחשיפה בחשבון המקורי.",
    "The Hidabroot article documents a personal story that became a public discussion of parental presence; external coverage is distinct from original-account reach.",
    "Статья Hidabroot отражает переход личной истории в публичное обсуждение родительского присутствия; внешняя публикация не равна охвату исходного аккаунта.",
    "يوثق مقال Hidabroot انتقال قصة شخصية إلى نقاش عام عن الحضور الأبوي؛ والتغطية الخارجية تختلف عن وصول الحساب الأصلي."
  ]
};

/* Documentary lead: the inspected original broadcast poster is kept intact, including
   the station’s lower third. No invented video stills, transcript or timestamps. */
const broadcastLeadRoutes=new Set(['','journey','media','starton']);
const broadcastLeadCopy=[
 ['22.05.2022 · העולם הבוקר','ההחלטה ששינתה מסלול','ראיון מלא · 05:57','תמונת הפרסום המקורית · חדשות 13','13.05.2022 · לפני השידור','בחזרה לשכונה — הכתבה המקומית','22.05.2022 · השידור','לראיון המלא באתר חדשות 13','לצפייה בעותק הווידאו'],
 ['22 May 2022 · HaOlam HaBoker','The decision that changed course','Full interview · 05:57','Original publication thumbnail · Channel 13','13 May 2022 · Before the broadcast','Return to the neighborhood — local coverage','22 May 2022 · On air','Full interview on Channel 13','Watch the video copy'],
 ['22.05.2022 · HaOlam HaBoker','Решение, изменившее путь','Полное интервью · 05:57','Оригинальная обложка публикации · Channel 13','13.05.2022 · До эфира','Возвращение в район — местная пресса','22.05.2022 · В эфире','Полное интервью на Channel 13','Смотреть копию видео'],
 ['22.05.2022 · العالم هذا الصباح','القرار الذي غيّر المسار','المقابلة الكاملة · 05:57','صورة النشر الأصلية · القناة 13','13.05.2022 · قبل البث','العودة إلى الحي — التغطية المحلية','22.05.2022 · البث','المقابلة الكاملة على القناة 13','شاهد نسخة الفيديو']
];
const broadcastLeadCss='<style id="editorial-broadcast-lead-css">#editorial-source-feature .broadcast-lead{grid-column:1/-1;border:0;border-radius:12px;overflow:hidden;background:#f4eee4;color:#242018;padding:0;margin-block:4px 10px}#editorial-source-feature .broadcast-composition{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:stretch}#editorial-source-feature .broadcast-visual{min-width:0;background:#101216;margin:0;display:flex;flex-direction:column;justify-content:center}#editorial-source-feature .broadcast-visual img{width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;margin:0;border-radius:0}#editorial-source-feature .broadcast-visual figcaption{font-size:.75rem;padding:9px 14px;color:#e6e1da}#editorial-source-feature .broadcast-story{min-width:0;padding:clamp(18px,3vw,38px);display:flex;flex-direction:column;justify-content:center;align-items:flex-start}#editorial-source-feature .broadcast-story small{color:#8a3516;letter-spacing:.03em;font-weight:700}#editorial-source-feature .broadcast-story h3{font-size:clamp(1.5rem,3.5vw,2.6rem);line-height:1.15;color:#242018;margin:12px 0}#editorial-source-feature .broadcast-story p{color:#3e3931;margin:0 0 14px;line-height:1.6}#editorial-source-feature .broadcast-story a,#editorial-source-feature .broadcast-chronology a{color:#71310d}#editorial-source-feature .broadcast-story .editorial-player{width:100%;margin:6px 0}#editorial-source-feature .broadcast-story .editorial-player button{background:#25211c;color:#fff}#editorial-source-feature .broadcast-chronology{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;background:#e8dccb;padding:18px clamp(16px,3vw,30px);border-top:1px solid #c6b6a0}#editorial-source-feature .broadcast-chronology div{min-width:0;border-inline-start:3px solid #a64c23;padding-inline-start:12px}#editorial-source-feature .broadcast-chronology small{color:#67371f;font-weight:700}#editorial-source-feature .broadcast-chronology a{display:block;line-height:1.4}#editorial-source-feature .broadcast-story .editorial-player iframe{max-width:100%}@media(max-width:720px){#editorial-source-feature .broadcast-composition{grid-template-columns:1fr}#editorial-source-feature .broadcast-story{padding:20px}#editorial-source-feature .broadcast-chronology{grid-template-columns:1fr}}</style>';
function broadcastLeadMarkup(m,locale){
 const i=locales.indexOf(locale),b=broadcastLeadCopy[i],s=sources.tv;
 return '<article class="broadcast-lead" data-editorial-source="tv"><div class="broadcast-composition"><figure class="broadcast-visual"><img src="'+esc(m.src)+'" alt="'+esc(m['caption_'+locale])+'" width="'+m.width+'" height="'+m.height+'" loading="lazy" decoding="async"><figcaption>'+esc(b[3])+'</figcaption></figure><div class="broadcast-story"><small>'+esc(b[0])+'</small><h3>'+esc(b[1])+'</h3><p>'+esc(narrativeContext.tv[i])+'</p><small>'+esc(b[2])+'</small>'+contextualVideo(m,locale,s.titles[i])+'<a href="'+esc(m.source)+'" target="_blank" rel="noopener noreferrer">'+esc(b[8])+'</a><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(b[7])+'</a></div></div><div class="broadcast-chronology"><div><small>'+esc(b[4])+'</small><a href="'+esc(sources.holon.url)+'" target="_blank" rel="noopener noreferrer">'+esc(b[5])+'</a></div><div><small>'+esc(b[6])+'</small><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(b[7])+'</a></div></div></article>';
}


const recoveredFrameRoutes=new Set(['','journey','media','starton']);
const recoveredFrames=[{"time":"00:25","slug":"0025","titles":["באולפן","In the studio","В студии","في الاستوديو"],"desc":["הופעה בשידור חי ב־7 ביוני 2022.","Live broadcast on 7 June 2022.","Прямой эфир 7 июня 2022 года.","بث مباشر في 7 يونيو 2022."]},{"time":"03:30","slug":"0330","titles":["טכנולוגיה כמקום מפגש","Technology as a meeting place","Технологии как место встречи","التكنولوجيا مساحة للقاء"],"desc":["במהלך השידור מוצג חלל מחשבים וגיימינג. אין בכך ראיה לפתיחת מרכז StartOn.","The broadcast shows a computer and gaming space. This does not establish that a StartOn center opened.","В эфире показано компьютерное игровое пространство; это не подтверждает открытие центра StartOn.","يعرض البث مساحة للحواسيب والألعاب؛ ولا يثبت افتتاح مركز StartOn."]},{"time":"04:35","slug":"0435","titles":["עשייה אנושית","Human action","Человеческое действие","العمل الإنساني"],"desc":["מוצג תצלום לצד משלחת הסיוע לאוקראינה.","The broadcast shows a photograph alongside an aid delegation to Ukraine.","В эфире показана фотография рядом с делегацией помощи Украине.","يعرض البث صورة بجانب وفد إغاثي متوجه إلى أوكرانيا."]}];
const recoveredCopy=[
 ['07.06.2022 · ישראל הבוקר · ערוץ 14','לחזור לשכונה. לבנות אפשרות אחרת.','שלושה רגעים מתוך הקלטת השידור ששוחזרה מהארכיון.','פריים מקורי מהשידור','לראיון הציבורי המלא','הזמנים מתייחסים לעותק הארכיוני. הכיתובים מתארים את התמונה, ואינם תמלול.'],
 ['7 June 2022 · Israel HaBoker · Channel 14','Return to the neighborhood. Build another possibility.','Three moments from the recovered broadcast recording.','Original broadcast frame','Full public interview','Offsets refer to the archival copy. Captions describe the image, not spoken words.'],
 ['07.06.2022 · Israel HaBoker · Channel 14','Вернуться в район. Создать другую возможность.','Три момента из восстановленной записи эфира.','Оригинальный кадр эфира','Полное публичное интервью','Время относится к архивной копии. Подписи описывают изображение, а не речь.'],
 ['07.06.2022 · إسرائيل هذا الصباح · القناة 14','العودة إلى الحي. بناء فرصة أخرى.','ثلاث لحظات من تسجيل البث المستعاد من الأرشيف.','لقطة أصلية من البث','المقابلة العامة الكاملة','تشير الأوقات إلى النسخة الأرشيفية. تصف العناوين الصورة ولا تمثل تفريغاً للكلام.']
];
const recoveredCss='<style id="recovered-documentary-frames-css">#editorial-source-feature .recovered-documentary{grid-column:1/-1;padding:0;overflow:hidden;background:#f4eee3;color:#241e19;border:0;border-radius:12px;margin:14px 0}#editorial-source-feature .recovered-heading{padding:clamp(20px,4vw,38px)}#editorial-source-feature .recovered-heading small{color:#914522;font-weight:700;letter-spacing:.04em}#editorial-source-feature .recovered-heading h3{font-size:clamp(1.65rem,4vw,2.8rem);line-height:1.15;color:#241e19;margin:8px 0 12px}#editorial-source-feature .recovered-heading p{color:#514a40;max-width:68ch;margin:0;line-height:1.55}#editorial-source-feature .recovered-frames{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:1px;background:#c9bca8}#editorial-source-feature .recovered-frames figure{margin:0;background:#fffaf2;min-width:0}#editorial-source-feature .recovered-frames img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#161616;border-radius:0;margin:0}#editorial-source-feature .recovered-frames figcaption{padding:16px}#editorial-source-feature .recovered-frames small{color:#914522;font-weight:700}#editorial-source-feature .recovered-frames h4{font-size:1.08rem;line-height:1.35;color:#241e19;margin:6px 0}#editorial-source-feature .recovered-frames p{font-size:.92rem;color:#514a40;line-height:1.55;margin:0}#editorial-source-feature .recovered-footer{display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:20px}#editorial-source-feature .recovered-footer a{background:#26201b;color:#fff;padding:12px 18px;text-decoration:none;border-radius:4px}#editorial-source-feature .recovered-footer small{color:#514a40;max-width:55ch}@media(max-width:700px){#editorial-source-feature .recovered-frames{grid-template-columns:1fr 1fr}#editorial-source-feature .recovered-frames figure:first-child{grid-column:1/-1}#editorial-source-feature .recovered-frames figcaption{padding:12px}}</style>';
function recoveredDocumentaryMarkup(route,locale,records){
 if(!recoveredFrameRoutes.has(route))return '';
 const i=locales.indexOf(locale),c=recoveredCopy[i],m=records.find(r=>r.id==='return-interview');
 if(!m)throw Error('Missing canonical Channel 14 interview');
 const panels=recoveredFrames.map(f=>{const a=records.find(r=>r.id==='c14-20220607-'+f.slug);if(!a||!a.src.startsWith('/assets/recordings/'))throw Error('Missing recovered broadcast frame '+f.slug);
 return '<figure><img src="'+esc(a.src)+'" alt="'+esc(a['caption_'+locale])+'" width="'+a.width+'" height="'+a.height+'" loading="lazy" decoding="async"><figcaption><small><bdi>'+esc(f.time)+'</bdi> · '+esc(c[3])+'</small><h4>'+esc(f.titles[i])+'</h4><p>'+esc(f.desc[i])+'</p></figcaption></figure>';}).join('');
 return '<article class="recovered-documentary" data-editorial-source="c14-recovered"><header class="recovered-heading"><small>'+esc(c[0])+'</small><h3>'+esc(c[1])+'</h3><p>'+esc(c[2])+'</p></header><div class="recovered-frames">'+panels+'</div><footer class="recovered-footer"><a href="'+esc(m.source)+'" target="_blank" rel="noopener noreferrer">'+esc(c[4])+'</a><small>'+esc(c[5])+'</small></footer></article>';
}


const fraudFrameRoutes=new Set(['media','influence','evidence']);
const fraudFrames=[{"slug":"0012","time":"00:12","titles":["הסיפור מגיע לחדשות","The story reaches the news","История в новостях","القصة تصل إلى الأخبار"],"desc":["פתיחת הכתבה מציגה את תלונת הלקוחה על הונאה בחשבונה.","The introduction presents a customer's complaint about account fraud.","В начале сюжета представлена жалоба клиентки на мошенничество со счётом.","تعرض مقدمة التقرير شكوى عميلة بشأن احتيال في حسابها."]},{"slug":"0125","time":"01:25","titles":["לעמוד לצד המשפחה","Standing with family","Поддержка семьи","الوقوف إلى جانب العائلة"],"desc":["הראיון המשותף מביא את המקרה האישי לשיח הציבורי.","The joint interview brings a personal case into public discussion.","Совместное интервью выносит личную историю в публичное обсуждение.","تنقل المقابلة المشتركة قضية شخصية إلى النقاش العام."]},{"slug":"0425","time":"04:25","titles":["גם תגובת הבנק","The bank's response","Ответ банка","رد البنك"],"desc":["לפי תגובת הבנק המוצגת בשידור, הכסף הוחזר. זוהי תגובת הבנק כפי שדווחה, לא אימות עצמאי.","The bank's response displayed on air states that the money was returned. This is the reported response, not independent verification.","В показанном в эфире ответе банк сообщил о возврате денег; это позиция банка, а не независимая проверка.","يفيد رد البنك المعروض في البث بإعادة الأموال؛ وهو رد منقول وليس تحققاً مستقلاً."]}];
const fraudCopy=[
 ['חדשות 12 · מהדורה ראשונה','כשסיפור משפחתי הופך לעניין ציבורי','שלושה פריימים מהקלטת הכתבה: התלונה, הראיון ותגובת הבנק.','פריים מהשידור','לכתבה המלאה','הזמנים לפי עותק הארכיון; הכיתובים אינם תמלול. מועד השידור המדויק טרם אומת.'],
 ['N12 · First Edition','When a family story becomes a public concern','Three frames from the archived report: the complaint, the interview and the bank’s response.','Broadcast frame','Full report','Offsets refer to the archive copy; captions are not a transcript. Exact broadcast date not yet verified.'],
 ['N12 · Первый выпуск','Когда семейная история становится общественным вопросом','Три кадра архивного репортажа: жалоба, интервью и ответ банка.','Кадр эфира','Полный репортаж','Время по архивной копии; подписи не являются стенограммой. Точная дата эфира не подтверждена.'],
 ['أخبار 12 · النشرة الأولى','حين تصبح قصة عائلية قضية عامة','ثلاث لقطات من التقرير الأرشيفي: الشكوى والمقابلة ورد البنك.','لقطة من البث','التقرير الكامل','الأوقات حسب النسخة الأرشيفية؛ العناوين ليست تفريغاً. لم يتحقق تاريخ البث الدقيق بعد.']
];

const c13FraudFrames=[{"slug":"0056","time":"00:56","titles":["הסיפור בשידור חי","The story on air","История в прямом эфире","القصة على الهواء"],"desc":["כותרת השידור מדווחת על הונאה בסך 4,000 ש״ח ועל הטיפול בתלונה.","The on-air headline reports a NIS 4,000 fraud and the handling of the complaint.","Заголовок эфира сообщает о мошенничестве на 4 000 шекелей и рассмотрении жалобы.","يفيد عنوان البث باحتيال بقيمة 4000 شيكل وبطريقة معالجة الشكوى."]},{"slug":"0249","time":"02:49","titles":["מקום לקולה של הנפגעת","Space for the affected person's voice","Голос пострадавшей","مساحة لصوت المتضررة"],"desc":["הראיון מציג את הנפגעת ואת בן משפחתה זה לצד זה.","The interview shows the affected woman alongside her relative.","В интервью пострадавшая и её родственник находятся рядом.","تظهر المتضررة في المقابلة إلى جانب قريبها."]},{"slug":"0510","time":"05:10","titles":["מהבית אל השיח הציבורי","From home to public discussion","Из дома в общественный диалог","من المنزل إلى النقاش العام"],"desc":["הסיקור התקשורתי מציג את המקרה האישי לציבור. הפריים אינו תמלול או ראיה עצמאית לתוצאת הטיפול.","The coverage brings the personal case into public discussion. This frame is neither a transcript nor independent evidence of its resolution.","Освещение выводит личную историю в общественный диалог. Кадр не является стенограммой или независимым подтверждением результата.","تنقل التغطية القضية الشخصية إلى النقاش العام. اللقطة ليست تفريغاً أو دليلاً مستقلاً على النتيجة."]}];
const c13FraudCopy=[
 ['09.02.2023 · חדשות 13 · העולם הבוקר','אותו מקרה, זווית תקשורתית נוספת','עוד שני רגעים מהראיון','לראיון המלא בערוץ 13','התאריך מופיע בשידור. הזמנים לפי ההקלטה הארכיונית; הכיתובים אינם תמלול.'],
 ['9 Feb 2023 · Channel 13 · HaOlam HaBoker','The same case, another broadcast perspective','Two more moments from the interview','Full Channel 13 interview','The date appears on air. Offsets refer to the archived recording; captions are not a transcript.'],
 ['09.02.2023 · Channel 13 · HaOlam HaBoker','Тот же случай, другой взгляд СМИ','Ещё два момента интервью','Полное интервью Channel 13','Дата видна в эфире. Время по архивной записи; подписи не являются стенограммой.'],
 ['09.02.2023 · القناة 13 · العالم هذا الصباح','القضية نفسها من زاوية إعلامية أخرى','لحظتان إضافيتان من المقابلة','المقابلة الكاملة على القناة 13','يظهر التاريخ في البث. الأوقات حسب التسجيل الأرشيفي؛ العناوين ليست تفريغاً.']
];
function c13FraudCompanion(locale,records){
 const i=locales.indexOf(locale),c=c13FraudCopy[i],m=records.find(r=>r.id==='channel13-interview');if(!m)throw Error('Missing canonical Channel 13 interview');
 const entries=c13FraudFrames.map(f=>{const a=records.find(r=>r.id==='c13-20230209-'+f.slug);if(!a)throw Error('Missing Channel 13 frame '+f.slug);return {f,a};});
 function picture({a,f}){return '<img src="'+esc(a.src)+'" alt="'+esc(a['caption_'+locale])+'" width="'+a.width+'" height="'+a.height+'" loading="lazy" decoding="async">';}
 function caption({f}){return '<small><bdi>'+esc(f.time)+'</bdi></small><h4>'+esc(f.titles[i])+'</h4><p>'+esc(f.desc[i])+'</p>';}
 return '<section class="c13-fraud-companion" aria-label="'+esc(c[0])+'"><div class="c13-feature"><figure>'+picture(entries[0])+'</figure><div class="c13-story"><small>'+esc(c[0])+'</small><h3>'+esc(c[1])+'</h3>'+caption(entries[0])+'<a href="'+esc(m.source)+'" target="_blank" rel="noopener noreferrer">'+esc(c[3])+'</a></div></div><details><summary>'+esc(c[2])+'</summary><div class="c13-extra-frames">'+entries.slice(1).map(e=>'<figure>'+picture(e)+'<figcaption>'+caption(e)+'</figcaption></figure>').join('')+'</div><p class="c13-note">'+esc(c[4])+'</p></details></section>';
}
const c13FraudCss='<style id="c13-fraud-companion-css">#editorial-source-feature .c13-fraud-companion{margin:0 18px 18px;border:1px solid #c3d2e2;background:#f7fbff;border-radius:8px;overflow:hidden}#editorial-source-feature .c13-feature{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center}#editorial-source-feature .c13-fraud-companion figure{margin:0;min-width:0}#editorial-source-feature .c13-fraud-companion img{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;border-radius:0;margin:0}#editorial-source-feature .c13-story{padding:clamp(16px,3vw,30px);min-width:0}#editorial-source-feature .c13-story h3,#editorial-source-feature .c13-story h4,#editorial-source-feature .c13-extra-frames h4{color:#142d45;line-height:1.3;margin:8px 0}#editorial-source-feature .c13-story p,#editorial-source-feature .c13-extra-frames p,#editorial-source-feature .c13-note{color:#344c61;line-height:1.55;font-size:.95rem}#editorial-source-feature .c13-story small,#editorial-source-feature .c13-extra-frames small{color:#174b75}#editorial-source-feature .c13-note{margin:0}#editorial-source-feature .c13-extra-frames p{margin:0}#editorial-source-feature .c13-story a{color:#174b75;font-weight:700;min-height:44px}#editorial-source-feature .c13-fraud-companion summary{padding:14px 18px;background:#dce9f5;color:#143b5c;cursor:pointer;font-weight:700;min-height:44px;box-sizing:border-box}#editorial-source-feature .c13-extra-frames{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:12px}#editorial-source-feature .c13-extra-frames figcaption,#editorial-source-feature .c13-note{padding:10px 14px}#editorial-source-feature .c13-fraud-companion summary:focus-visible{outline:3px solid #174b75;outline-offset:-3px}@media(max-width:700px){#editorial-source-feature .c13-feature,#editorial-source-feature .c13-extra-frames{grid-template-columns:1fr}#editorial-source-feature .c13-fraud-companion{margin:0 10px 10px}}</style>';

function fraudDocumentaryMarkup(route,locale,records){
 if(!fraudFrameRoutes.has(route))return '';
 const i=locales.indexOf(locale),c=fraudCopy[i],m=records.find(r=>r.id==='portfolio-3XxoBtSL2pg');if(!m)throw Error('Missing canonical N12 source');
 const panels=fraudFrames.map(f=>{const a=records.find(r=>r.id==='n12-fraud-'+f.slug);if(!a||!a.src.startsWith('/assets/recordings/'))throw Error('Missing N12 frame '+f.slug);return '<figure><img src="'+esc(a.src)+'" alt="'+esc(a['caption_'+locale])+'" width="'+a.width+'" height="'+a.height+'" loading="lazy" decoding="async"><figcaption><small><bdi>'+esc(f.time)+'</bdi> · '+esc(c[3])+'</small><h4>'+esc(f.titles[i])+'</h4><p>'+esc(f.desc[i])+'</p></figcaption></figure>';}).join('');
 return '<article class="recovered-documentary n12-documentary" data-editorial-source="n12-recovered"><header class="recovered-heading"><small>'+esc(c[0])+'</small><h3>'+esc(c[1])+'</h3><p>'+esc(c[2])+'</p></header><div class="recovered-frames">'+panels+'</div><footer class="recovered-footer"><a href="'+esc(m.source)+'" target="_blank" rel="noopener noreferrer">'+esc(c[4])+'</a><small>'+esc(c[5])+'</small></footer>'+c13FraudCompanion(locale,records)+'</article>';
}
const fraudCss='<style id="n12-documentary-css">#editorial-source-feature .n12-documentary{background:#e9f1fa;border-radius:12px}#editorial-source-feature .n12-documentary .recovered-heading small,#editorial-source-feature .n12-documentary .recovered-frames small{color:#174b75}#editorial-source-feature .n12-documentary .recovered-frames{background:#bfd0df;grid-template-columns:repeat(3,minmax(0,1fr))}#editorial-source-feature .n12-documentary .recovered-frames figure{background:#f7fbff}#editorial-source-feature .n12-documentary .recovered-footer a{background:#143b5c;color:#fff}@media(max-width:700px){#editorial-source-feature .n12-documentary .recovered-frames{grid-template-columns:1fr 1fr}#editorial-source-feature .n12-documentary .recovered-frames figure:first-child{grid-column:1/-1}}</style>';

export function sourceMarkup(route,locale,records){
 const i=locales.indexOf(locale),l=labels[i],prefix=i===0?'':'/'+locale;
 const ordered=broadcastLeadRoutes.has(route)&&placements[route].includes("tv")?["tv",...placements[route].filter(key=>key!=="tv")]:placements[route];
 const cards=ordered.map(key=>{
  const s=sources[key],m=s.media?records.find(r=>r.id===s.media):null;
  if(s.media&&(!m||!m.src.startsWith('/assets/')||!m.source.startsWith('https://')))throw Error('Missing canonical source media '+key);
  if(key==='tv'&&broadcastLeadRoutes.has(route))return broadcastLeadMarkup(m,locale);
  const url=s.url||m.source,title=s.titles?.[i]||m['caption_'+locale];
  if(!title||!url.startsWith('https://'))throw Error('Invalid editorial source '+key);
  const image=key==='nrg'?'<div class="press-year" aria-hidden="true">2011</div>':m?'<img src="'+esc(m.src)+'" alt="'+esc(m['caption_'+locale]||title)+'" loading="lazy" decoding="async" width="'+m.width+'" height="'+m.height+'">':'';
  const quote=s.quote&&(key!=='father'||locale==='he')?'<small>'+esc(l[3])+'</small><blockquote lang="'+s.lang+'" dir="auto" cite="'+esc(url)+'">'+esc(s.quote)+'</blockquote>':'';
  return '<article data-editorial-source="'+key+'"><small>'+esc(l[s.type]+' · '+(localizedPublishers[key]?.[i]||s.publisher)+(s.date?' · '+s.date:''))+'</small>'+image+'<h3>'+esc(title)+'</h3>'+quote+(narrativeContext[key]?'<p class="editorial-narrative">'+esc(narrativeContext[key][i])+'</p>':'')+contextualVideo(m,locale,title)+(key==='tv'?tvCompanions(locale,m):'')+'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(l[4])+' &#8599;</a></article>';
 }).join('');
 return '<aside id="editorial-source-feature" data-layout="'+(['','journey','igor-vepretski','starton','research'].includes(route)?'lead':'grid')+'" aria-labelledby="editorial-source-title"><h2 id="editorial-source-title">'+esc(l[0])+'</h2><div class="source-spread">'+cards+recoveredDocumentaryMarkup(route,locale,records)+fraudDocumentaryMarkup(route,locale,records)+'</div><div class="source-index"><a href="'+prefix+'/articles/">'+esc(l[5])+' &#8599;</a></div></aside>';
}
export async function installEditorialSourceFeatures(out){
 const {records}=JSON.parse(await readFile('data/public-media.json','utf8'));
 for(const [prefix,frames] of [['c14-20220607-',recoveredFrames],['n12-fraud-',fraudFrames],['c13-20230209-',c13FraudFrames]])for(const f of frames){const m=records.find(r=>r.id===prefix+f.slug);if(!m)throw Error('Missing recovered frame');const bytes=await readFile(m.src.slice(1));if(createHash('sha256').update(bytes).digest('hex')!==m.sha256)throw Error('Recovered media hash mismatch: '+m.id);await writeFile(path.join(out,m.src.slice(1)),bytes);}
 await writeFile(path.join(out,'scripts','editorial-context-player.js'),playerRuntime,'utf8');
 let installed=0;
 for(const route of Object.keys(placements))for(const locale of locales){
  const file=path.join(out,locale==='he'?'':locale,route,'index.html');
  let html=await readFile(file,'utf8');
  if(route==='starton'&&locale!=='he')html=html.replaceAll('לתמיכה ב־StartOn',{en:'Support StartOn',ru:'Поддержать StartOn',ar:'ادعم StartOn'}[locale]);
  const main=html.match(/(<main\b[^>]*>)([\s\S]*?)<\/main>/i);
  if(!main)throw Error('Editorial source placement: no main '+file);
  const children=topLevelChildren(main[2]);
  const hero=children.find(c=>/<h1\b/i.test(main[2].slice(c.start,c.end)))||children[0];
  if(!hero)throw Error('Editorial source placement: no opening '+file);
  const portal=route===''?children.find(c=>c.opening.includes('class="life-visitor-routes"')):null;
  if(route===''&&!portal)throw Error('Editorial source placement: missing visitor portal '+file);
  const worlds=route===''?children.find(c=>c.opening.includes('class="seven-worlds"')):null;
  if(route===''&&!worlds)throw Error('Editorial source placement: missing cinematic navigation '+file);
  const anchor=worlds||portal||hero;
  for(const key of placements[route]){
   const id=sources[key].media;
   if(id){const m=records.find(r=>r.id===id);if(!m)throw Error('Missing '+id);await access(path.join(out,m.src.slice(1)));}
  }
  const insert=sourceMarkup(route,locale,records);
  html=html.replace(main[0],()=>main[1]+main[2].slice(0,anchor.end)+insert+main[2].slice(anchor.end)+'</main>').replace('</head>',css+pressCss+playerCss+broadcastLeadCss+recoveredCss+fraudCss+c13FraudCss+'</head>').replace('</body>','<script src="/scripts/editorial-context-player.js" defer></script></body>');
  await writeFile(file,html,'utf8');installed++;
 }
 console.log('EDITORIAL_SOURCE_FEATURES: '+installed+' localized route features');
}
