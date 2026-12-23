import fs from 'node:fs/promises';
import path from 'node:path';

const locales = ['he', 'en', 'ru', 'ar'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ui = {
  he: {
    kicker: 'הנעה לפעולה ברשתות · מקורות פתוחים',
    influenceTitle: 'איך הנעתי אנשים לפעולה ברשתות החברתיות',
    influenceLead: 'לא רק פרסומים לצפייה — דפוסים מתועדים שבהם סיפור אישי, שידור, קריאה לשיתוף, שאלה ישירה לקהל והרצאות לנוער הפכו לפעולה ולשיח ציבורי. כל כרטיס פותח את המקור הציבורי עצמו.',
    manifestoQuote: '״זה לא עוד ערוץ. זה מיקרופון פתוח למי שבא לשנות מציאות... פחות פוזה. יותר אמת. פחות דיבורים. יותר תנועה.״',
    manifestoCredit: 'תיאור הערוץ הרשמי · YouTube @Igor.vepretski',
    mediaKicker: 'זרימת מדיה מורחבת · YOUTUBE + TIKTOK + FACEBOOK',
    mediaTitle: 'עוד מהערוץ, מהרשתות ומהקריאות לפעולה',
    mediaLead: 'קטעי וידאו, Shorts, שידורים חיים, קטעי TikTok מאומתים ופוסטים ויראליים מהפרופילים הציבוריים של איגור ופרצקי. כל פריט נטען לנגינה בלחיצה בלבד ומקשר ישירות למקור המקורי.',
    filterLabel: 'סינון לפי אופן ההנעה לפעולה',
    all: 'הכול',
    pillars: {
      story: '01 · סיפור שמצית שיח',
      youth: '02 · נוער ו־StartOn',
      activate: '03 · קריאה ישירה לקהל',
      civic: '04 · הסברה ואחריות ציבורית',
    },
    pillarDesc: {
      story: 'פוסטים ויראליים וקטעים בגוף ראשון שפתחו דיון ציבורי על אבהות, שיטור, זהות ודרך עצמאית.',
      youth: 'הפיכת הבמה הדיגיטלית להרצאות בבתי ספר, חללים אינטראקטיביים לנוער בסיכון וגיוס תמיכה ל־StartOn.',
      activate: 'קריאות ישירות לשיתוף וחיזוק, סקרים לקהל, טיפים למעבר לעשייה וקהילה ישירה בטלגרם.',
      civic: 'שיח ציבורי, שידורים חיים והסברה בעברית וברוסית — מתועדים בנייטרליות עם קישור למקור.',
    },
    play: 'צפייה כאן',
    close: 'סגירת נגן',
    openSource: 'למקור המקורי',
    watchChannel: 'לערוץ YouTube @Igor.vepretski',
    openLinktree: 'למרכז הקישורים והפעולה (Linktree)',
    joinTelegram: 'לקהילת הטלגרם',
    startonAction: 'לאתר StartOn',
    viralHeading: 'פוסטים ויראליים ומרכזי הנעה לפעולה',
    viralLead: 'הפצות חיצוניות מאומתות בפייסבוק לצד נקודות הכניסה הישירות לעשייה ולקהילה.',
    tiktokHeading: 'קטעי TikTok מאומתים (צילום מצב Metricool · 2026-12-04)',
    tiktokLead: 'סרטונים מאומתים מהחשבון @igor.vepretski עם נתונים מתוארכים מה־2026-12-04. כל שורה מתייחסת לסרטון אחד בלבד ואינה נסכמת כקהל ייחודי.',
    views: 'צפיות',
    likes: 'לייקים',
    comments: 'תגובות',
    shares: 'שיתופים',
    disclaimer: 'חוזה ראיות: קישור ציבורי מוכיח שהפרסום קיים ומראה את אופן הפנייה לקהל; הוא אינו מהווה לבדו הוכחה להיקף חשיפה מצטבר או לתוצאה חברתית.',
    jumpInfluence: 'לאיך הנעתי אנשים לפעולה ברשתות',
    jumpMedia: 'לזרימת המדיה המורחבת מהערוץ',
    itemsShown: 'פריטים מוצגים',
  },
  en: {
    kicker: 'SOCIAL MOBILIZATION · OPEN SOURCES',
    influenceTitle: 'How I mobilized people to action on social media',
    influenceLead: 'Beyond passive posts — documented patterns where first-person stories, broadcasts, urgent share calls, direct audience polls and school talks moved people into dialogue and action. Every card opens its real public source.',
    manifestoQuote: '“This is not just another channel. It is an open microphone for people who came to change reality... Less pose, more truth. Less talk, more movement.”',
    manifestoCredit: 'Official channel bio · YouTube @Igor.vepretski',
    mediaKicker: 'EXPANDED MEDIA STREAM · YOUTUBE + TIKTOK + FACEBOOK',
    mediaTitle: 'More from the channel, social feeds and calls to action',
    mediaLead: 'Public videos, Shorts, live talks, verified TikTok clips and viral Facebook syndications from Igor Vepretski’s public profiles. Players load only on click and link directly to the original source.',
    filterLabel: 'Filter by mobilization mode',
    all: 'All',
    pillars: {
      story: '01 · Story → Public Debate',
      youth: '02 · Youth & StartOn Action',
      activate: '03 · Direct Audience Activation',
      civic: '04 · Civic Advocacy & Dialogue',
    },
    pillarDesc: {
      story: 'Viral posts and first-person clips that sparked public conversation on fatherhood, policing, identity and self-built paths.',
      youth: 'Turning digital visibility into school talks, interactive spaces for at-risk youth and community backing for StartOn.',
      activate: 'Direct calls to share and support, live audience polls, anti-passivity prompts and direct Telegram community channels.',
      civic: 'Public dialogue, live conversations and advocacy in Hebrew and Russian — archived neutrally with original links.',
    },
    play: 'Watch here',
    close: 'Close player',
    openSource: 'Open original',
    watchChannel: 'YouTube @Igor.vepretski',
    openLinktree: 'Action & Links Hub (Linktree)',
    joinTelegram: 'Telegram community',
    startonAction: 'StartOn website',
    viralHeading: 'Viral Facebook posts & direct action hubs',
    viralLead: 'Verified external Facebook syndications alongside direct entry points to StartOn and community channels.',
    tiktokHeading: 'Verified TikTok clips (Metricool snapshot · 2026-12-04)',
    tiktokLead: 'Verified videos from @igor.vepretski with dated observations as of 2026-12-04. Figures describe each single video and are never summed as unique people.',
    views: 'views',
    likes: 'likes',
    comments: 'comments',
    shares: 'shares',
    disclaimer: 'Evidence note: a public link proves the publication exists and documents the call to action; it does not by itself prove cumulative unique reach or social causation.',
    jumpInfluence: 'How I mobilized people on social media',
    jumpMedia: 'Expanded channel media stream',
    itemsShown: 'items shown',
  },
  ru: {
    kicker: 'ВОВЛЕЧЕНИЕ В СОЦСЕТЯХ · ОТКРЫТЫЕ ИСТОЧНИКИ',
    influenceTitle: 'Как я побуждал людей к действию в соцсетях',
    influenceLead: 'Не просто публикации ради просмотров — документированные форматы, в которых личная история, эфир, призыв поделиться, прямой вопрос аудитории и лекции для подростков превращались в диалог и действие. Каждая карточка ведёт к оригиналу.',
    manifestoQuote: '«Это не просто ещё один канал. Это открытый микрофон для тех, кто пришёл менять реальность... Меньше позы, больше правды. Меньше слов, больше движения.»',
    manifestoCredit: 'Описание официального канала · YouTube @Igor.vepretski',
    mediaKicker: 'РАСШИРЕННАЯ ЛЕНТА МЕДИА · YOUTUBE + TIKTOK + FACEBOOK',
    mediaTitle: 'Ещё с канала, из соцсетей и призывов к действию',
    mediaLead: 'Публичные видео, Shorts, прямые эфиры, проверенные ролики TikTok и вирусные публикации Facebook с публичных профилей Игоря Вепрецкого. Плеер загружается только по нажатию.',
    filterLabel: 'Фильтр по способу вовлечения',
    all: 'Все',
    pillars: {
      story: '01 · История → Общественный диалог',
      youth: '02 · Молодёжь и StartOn',
      activate: '03 · Прямой призыв к аудитории',
      civic: '04 · Гражданская позиция и диалог',
    },
    pillarDesc: {
      story: 'Вирусные публикации и личные фрагменты об отцовстве, службе, идентичности и самостоятельном пути.',
      youth: 'Перевод цифрового внимания в лекции в школах, интерактивные пространства для подростков и поддержку StartOn.',
      activate: 'Прямые призывы к репосту и поддержке, опросы аудитории, мотивация к действию и сообщество в Telegram.',
      civic: 'Открытые эфиры, общественные дискуссии и выступления на иврите и русском — архивируются нейтрально с источниками.',
    },
    play: 'Смотреть здесь',
    close: 'Закрыть плеер',
    openSource: 'Открыть оригинал',
    watchChannel: 'YouTube @Igor.vepretski',
    openLinktree: 'Центр ссылок и действий (Linktree)',
    joinTelegram: 'Сообщество в Telegram',
    startonAction: 'Сайт StartOn',
    viralHeading: 'Вирусные посты в Facebook и точки действия',
    viralLead: 'Внешние публикации в Facebook и прямые ссылки на StartOn и каналы сообщества.',
    tiktokHeading: 'Проверенные ролики TikTok (снимок Metricool · 2026-12-04)',
    tiktokLead: 'Проверенные видео аккаунта @igor.vepretski с датированными показателями на 2026-12-04. Показатели относятся к отдельным роликам и не суммируются как уникальная аудитория.',
    views: 'просмотров',
    likes: 'лайков',
    comments: 'комментариев',
    shares: 'репостов',
    disclaimer: 'Правило доказательности: публичная ссылка подтверждает факт публикации и форму призыва, но сама по себе не доказывает совокупный охват или причинный эффект.',
    jumpInfluence: 'Как я побуждал людей к действию',
    jumpMedia: 'Расширенная лента канала',
    itemsShown: 'материалов показано',
  },
  ar: {
    kicker: 'التحريك نحو الفعل في الشبكات · مصادر مفتوحة',
    influenceTitle: 'كيف حرّكت الناس إلى الفعل عبر الشبكات الاجتماعية',
    influenceLead: 'ليس مجرد منشورات للمشاهدة — بل أنماط موثّقة تحوّلت فيها القصة الشخصية والبث المباشر ونداء المشاركة والسؤال المباشر للجمهور ومحاضرات الشباب إلى حوار وفعل. كل بطاقة تفتح مصدرها العام.',
    manifestoQuote: '«هذه ليست مجرد قناة أخرى. إنها ميكروفون مفتوح لمن جاء ليغيّر الواقع... أقل استعراضاً، أكثر صدقاً. أقل كلاماً، أكثر حركة.»',
    manifestoCredit: 'وصف القناة الرسمية · YouTube @Igor.vepretski',
    mediaKicker: 'بث وسائط موسّع · YOUTUBE + TIKTOK + FACEBOOK',
    mediaTitle: 'المزيد من القناة والشبكات ودعوات التحرّك',
    mediaLead: 'فيديوهات عامة ومقاطع Shorts وبثوث مباشرة ومقاطع TikTok موثّقة ومنشورات فيسبوك واسعة الانتشار من الحسابات العامة لإيغور فيبريتسكي. يعمل المشغّل عند النقر فقط.',
    filterLabel: 'تصفية حسب أسلوب التحريك',
    all: 'الكل',
    pillars: {
      story: '01 · قصة تشعل حواراً عاماً',
      youth: '02 · الشباب ومبادرة StartOn',
      activate: '03 · نداء مباشر للجمهور',
      civic: '04 · الحوار والمسؤولية العامة',
    },
    pillarDesc: {
      story: 'منشورات واسعة الانتشار ومقاطع شخصية فتحت نقاشاً عاماً حول الأبوّة والخدمة والهوية وبناء الطريق.',
      youth: 'تحويل الحضور الرقمي إلى محاضرات مدرسية ومساحات تفاعلية للشباب ودعم مبادرة StartOn.',
      activate: 'دعوات مباشرة للمشاركة والدعم، استطلاعات للجمهور، تحفيز على المبادرة وقناة مجتمع على تيليغرام.',
      civic: 'حوارات مفتوحة وبثوث مباشرة ومرافعة مدنية بالعبرية والروسية — موثّقة بحياد مع روابط المصادر.',
    },
    play: 'شاهد هنا',
    close: 'إغلاق المشغّل',
    openSource: 'فتح المصدر الأصلي',
    watchChannel: 'قناة YouTube @Igor.vepretski',
    openLinktree: 'مركز الروابط والتحرّك (Linktree)',
    joinTelegram: 'مجتمع تيليغرام',
    startonAction: 'موقع StartOn',
    viralHeading: 'منشورات فيسبوك واسعة الانتشار ونقاط التحرّك',
    viralLead: 'إعادات نشر موثّقة على فيسبوك إلى جانب الروابط المباشرة لـ StartOn والمجتمع.',
    tiktokHeading: 'مقاطع TikTok موثّقة (لقطة Metricool · 2026-12-04)',
    tiktokLead: 'فيديوهات موثّقة من حساب @igor.vepretski مع أرقام مؤرخة بتاريخ 2026-12-04. تصف الأرقام كل فيديو على حدة ولا تُجمع كجمهور فريد.',
    views: 'مشاهدة',
    likes: 'إعجاب',
    comments: 'تعليق',
    shares: 'مشاركة',
    disclaimer: 'قاعدة الأدلة: يثبت الرابط العام وجود المنشور وصيغة النداء للجمهور، ولا يثبت وحده إجمالي الجمهور الفريد أو النتيجة الاجتماعية.',
    jumpInfluence: 'كيف حرّكت الناس إلى الفعل',
    jumpMedia: 'الوسائط الموسّعة من القناة',
    itemsShown: 'عنصراً معروضاً',
  },
};

// All 18 YouTube videos/Shorts below were directly observed on https://www.youtube.com/@Igor.vepretski
// and https://linktr.ee/igor.vepretski on 2026-12-23. Zero overlap with original-screening-room.mjs.
export const channelStreamVideos = [
  {
    id: 'SOpAglwkJ8I',
    kind: 'watch',
    pillar: 'youth',
    cta: ['קריאה לשותפות והקמת מרחב לנוער', 'Call for youth interactive space', 'Призыв к созданию пространства для подростков', 'دعوة لبناء مساحة تفاعلية للشباب'],
    title: [
      'פרוייקט חלל אינטראקטיבי לנוער בסיכון',
      'Interactive Space Project for At-Risk Youth',
      'Проект интерактивного пространства для подростков группы риска',
      'مشروع المساحة التفاعلية للشباب المعرضين للخطر',
    ],
    summary: [
      'הצגה פומבית של חזון StartOn להקמת חלל טכנולוגי ויצירתי לבני נוער.',
      'Public presentation of the StartOn vision for a tech and creative youth space.',
      'Публичная презентация идеи StartOn — технологического пространства для подростков.',
      'عرض عام لرؤية StartOn لبناء مساحة تقنية وإبداعية للشباب.',
    ],
  },
  {
    id: 's6aTBikwhKk',
    kind: 'watch',
    pillar: 'youth',
    cta: ['חשיפת המיזם בשידור ציבורי', 'Broadcast showcase of StartOn', 'Телевизионная презентация StartOn', 'عرض المبادرة في بث تلفزيوني'],
    title: [
      'חלל אינטראקטיבי לנוער בסיכון — ערוץ 14',
      'Interactive Space for At-Risk Youth — Broadcast Feature',
      'Интерактивное пространство для подростков — телеэфир',
      'مساحة تفاعلية للشباب المعرضين للخطر — لقاء تلفزيوني',
    ],
    summary: [
      'מעבר מסיפור אישי לגיוס מודעות ציבורית ותמיכה בפרויקט לנוער.',
      'Turning personal experience into public awareness and support for youth work.',
      'Перевод личного опыта в общественную поддержку молодёжного проекта.',
      'تحويل التجربة الشخصية إلى وعي عام ودعم لمشروع الشباب.',
    ],
  },
  {
    id: '2Z0dnj9eWa4',
    kind: 'shorts',
    pillar: 'youth',
    cta: ['Short · מיקוד בפוטנציאל של נוער בסיכון', 'Short · Spotlight on youth potential', 'Short · Потенциал подростков группы риска', 'Short · تسليط الضوء على قدرات الشباب'],
    title: [
      'הצלת נערים בסיכון: פוטנציאל עצום',
      'Supporting At-Risk Youth: Huge Potential',
      'Поддержка подростков группы риска: огромный потенциал',
      'إنقاذ الشباب المعرضين للخطر: إمكانات هائلة',
    ],
    summary: [
      'מסר קצר וישיר על למה השקעה בנוער בשוליים משנה מסלולי חיים.',
      'A short direct pitch on why investing in marginalized youth changes trajectories.',
      'Короткое обращение о том, почему инвестиция в подростков меняет судьбы.',
      'رسالة قصيرة ومباشرة حول كيف يغيّر الاستثمار في الشباب مسار حياتهم.',
    ],
  },
  {
    id: 'h78a85kBRY0',
    kind: 'shorts',
    pillar: 'youth',
    cta: ['Short · המשך קריאה לעשייה עם נוער', 'Short · Follow-up youth action clip', 'Short · Продолжение темы работы с подростками', 'Short · متابعة حول العمل مع الشباب'],
    title: [
      'הצלת נערים בסיכון: פוטנציאל עצום · חלק נוסף',
      'Supporting At-Risk Youth: Huge Potential · Part 2',
      'Поддержка подростков группы риска · продолжение',
      'إنقاذ الشباب المعرضين للخطر · جزء إضافي',
    ],
    summary: [
      'קטע המשך מהערוץ המחזק את השיח על הזדמנות וטכנולוגיה לבני נוער.',
      'Follow-up channel Short reinforcing opportunity and technology for youth.',
      'Продолжение серии роликов о возможностях и технологиях для подростков.',
      'مقطع متابعة يعزز الحديث عن الفرص والتكنولوجيا للشباب.',
    ],
  },
  {
    id: 'UfvyxFbILHc',
    kind: 'watch',
    pillar: 'youth',
    cta: ['הרצאה מלאה בבית ספר · 38:37', 'Full school lecture · 38:37', 'Полная лекция в школе · 38:37', 'محاضرة مدرسية كاملة · 38:37'],
    title: [
      'איך כוכב TikTok משנה את העולם? מפגש שני · הראל לוד',
      'How a TikTok Creator Changes the World? Session 2 · Harel Lod',
      'Как автор TikTok меняет мир? Вторая встреча · школа Харэль, Лод',
      'كيف يغيّر صانع محتوى تيك توك العالم؟ اللقاء الثاني · مدرسة هارئيل اللد',
    ],
    summary: [
      'מפגש ישיר עם תלמידים במסגרת ניצוצות — איך להפוך רשת חברתית לכלי להשפעה חיובית.',
      'Direct Nitzotzot workshop with students on turning social media into positive civic action.',
      'Встреча со школьниками в рамках «Ницоцот»: как превратить соцсети в инструмент пользы.',
      'لقاء مباشر مع الطلاب ضمن برنامج نيتسوتسوت حول تحويل الشبكات إلى أداة للتأثير الإيجابي.',
    ],
  },
  {
    id: '1xKnaonFb-4',
    kind: 'watch',
    pillar: 'activate',
    cta: ['מדריך פומבי לבניית השפעה · 8:51', 'Public creator-growth breakdown · 8:51', 'Открытый разбор роста в соцсетях · 8:51', 'شرح علني لبناء التأثير الرقمي · 8:51'],
    title: [
      'איך להפוך לאושיית רשת? הדרך שלי מ־900 עוקבים למשפיען',
      'How to Build Reach? My Path from 900 Followers to Public Creator',
      'Как выстроить публичный голос? Мой путь от 900 подписчиков',
      'كيف تبني حضوراً رقمياً؟ طريقي من 900 متابع إلى صانع محتوى',
    ],
    summary: [
      'פירוק שקוף של אופן בניית קהל, עקביות והנעת קהילה ברשתות החברתיות.',
      'Transparent breakdown of audience building, consistency and community activation.',
      'Прозрачный разбор того, как выстраивать аудиторию и вовлекать сообщество.',
      'شرح شفاف لكيفية بناء الجمهور والاستمرارية وتحريك المجتمع عبر الشبكات.',
    ],
  },
  {
    id: 'n9Xyx-96bNw',
    kind: 'shorts',
    pillar: 'activate',
    cta: ['קריאה ישירה לפעולה · מעצלות לעשייה', 'Direct action prompt · Move from inertia', 'Прямой призыв · От бездействия к делу', 'نداء مباشر · من الخمول إلى الفعل'],
    title: [
      'עצות למעבר מעצלות לפעילות',
      'Practical Steps to Move from Laziness to Action',
      'Советы по переходу от бездействия к действию',
      'نصائح للانتقال من الخمول إلى المبادرة والفعل',
    ],
    summary: [
      'קטע קצר שמניע צופים להפסיק לדחות ולעבור מצריכה פסיבית לצעד מעשי.',
      'Short activation clip pushing viewers from passive scrolling into concrete action.',
      'Короткий ролик, побуждающий зрителей перейти от пассивности к конкретным шагам.',
      'مقطع قصير يحفّز المشاهدين على الانتقال من المشاهدة السلبية إلى خطوة عملية.',
    ],
  },
  {
    id: 'RNWrGvipAqY',
    kind: 'shorts',
    pillar: 'activate',
    cta: ['שאלה ישירה לקהל · סקר בתגובות', 'Direct audience poll in comments', 'Прямой опрос аудитории в комментариях', 'سؤال مباشر واستطلاع للجمهور'],
    title: [
      'להקליט בעברית? מה אומרים?',
      'Should I Record in Hebrew? What Do You Say?',
      'Записывать на иврите? Что скажете?',
      'هل أسجّل بالعبرية؟ ما رأيكم؟',
    ],
    summary: [
      'דוגמה ישירה לשיתוף הקהל בהחלטות יצירה ובניית דיאלוג דו־כיווני בתגובות.',
      'Direct example of inviting the audience to co-decide creative direction in comments.',
      'Пример вовлечения зрителей в принятие творческих решений через комментарии.',
      'مثال مباشر لإشراك الجمهور في قرارات الإبداع وفتح حوار ثنائي في التعليقات.',
    ],
  },
  {
    id: 'KFbjQv243x8',
    kind: 'watch',
    pillar: 'activate',
    cta: ['פוסט קהילה: ״דחוףףף תנו חיזוק״ · 103FM', 'Community CTA: “Urgent — share support” · 103FM', 'Пост в сообществе: призыв к репосту · 103FM', 'منشور مجتمعي: نداء عاجل للمشاركة والدعم · 103FM'],
    title: [
      '103FM אצל ברק סרי: פנייה לאלקנה בוחבוט ומה קורה בחולון',
      '103FM with Barak Seri: Appeal for Elkana Bohbot & Holon Civic Issues',
      '103FM у Барака Сери: обращение к Элькане Бухбуту и ситуация в Холоне',
      '103FM مع باراك سيري: نداء لإلكانا بوحبوط والوضع في حولون',
    ],
    summary: [
      'ראיון רדיו שלווה בקריאה ישירה בקהילת יוטיוב: ״תנו חיזוק שיגיע לאוזניים של מי שזקוק לחיזוק״.',
      'Radio interview paired with a YouTube Community mobilization call asking followers to amplify support.',
      'Радиоинтервью, сопровождавшееся призывом к сообществу распространить слова поддержки.',
      'مقابلة إذاعية رافقها نداء مباشر لمجتمع يوتيوب لمشاركة الرسالة وإيصال الدعم.',
    ],
  },
  {
    id: 'ZRrVRuSF4cA',
    kind: 'shorts',
    pillar: 'story',
    cta: ['Short · סיפור בנייה עצמית', 'Short · Self-built path story', 'Short · История самостоятельного пути', 'Short · قصة بناء الطريق الذاتي'],
    title: [
      'לא נולדתי לתוך מסלול מסודר. בניתי אחד.',
      'I Wasn’t Born Into a Clear Path. I Built One.',
      'Я не родился на готовой дороге — я построил её сам.',
      'لم أولد في مسار جاهز، بل بنيتُ طريقي بنفسي.',
    ],
    summary: [
      'מסר זהות מרוכז מהערוץ על לקיחת אחריות והפיכת קושי לבנייה.',
      'Distilled identity message from the channel about agency and building forward.',
      'Концентрированный фрагмент с канала о личной ответственности и созидании.',
      'رسالة مركّزة من القناة عن تحمّل المسؤولية وتحويل التحدي إلى بناء.',
    ],
  },
  {
    id: 'weuWv0tBt1U',
    kind: 'shorts',
    pillar: 'story',
    cta: ['ארכיון אישי 2022 · תחילת הדרך ברשת', 'Personal Archive 2022 · Early social voice', 'Личный архив 2022 · Ранний формат', 'أرشيف شخصي 2022 · بدايات الحضور الرقمي'],
    title: [
      'נעים מאוד, הגעתי — ארכיון אישי 2022',
      'Nice to Meet You, I’m Here — Personal Archive 2022',
      'Приятно познакомиться — личный архив 2022',
      'تشرفت بكم، لقد وصلت — أرشيف شخصي 2022',
    ],
    summary: [
      'הצצה לנקודת ההתחלה של הפנייה הישירה למצלמה והבנייה הפומבית של הקול.',
      'A look back at the early direct-to-camera voice that laid the foundation for the channel.',
      'Взгляд на ранние прямые обращения к камере, с которых начинался канал.',
      'لمحة عن البدايات المباشرة أمام الكاميرا التي أسست لصوت القناة.',
    ],
  },
  {
    id: 'CePpWZoxpw4',
    kind: 'watch',
    pillar: 'story',
    cta: ['תיעוד ביוגרפי מהערוץ · 4:47', 'Biographical channel film · 4:47', 'Биографический ролик канала · 4:47', 'فيلم سيرة من القناة · 4:47'],
    title: [
      '#7YA · איגור ופרצקי · Born 07.07.1990',
      '#7YA · Igor Vepretski · Born 07.07.1990',
      '#7YA · Игорь Вепрецкий · Born 07.07.1990',
      '#7YA · إيغور فيبريتسكي · Born 07.07.1990',
    ],
    summary: [
      'וידאו מקורי מהערוץ המחבר את תחנות הביוגרפיה לזהות הציבורית של 7YA.',
      'Original channel video connecting biographical milestones to the public 7YA identity.',
      'Оригинальное видео с канала, связывающее этапы биографии с публичным архивом 7YA.',
      'فيديو أصلي من القناة يربط محطات السيرة الذاتية بالهوية العامة لـ 7YA.',
    ],
  },
  {
    id: '5F8-g_ACPlk',
    kind: 'watch',
    pillar: 'story',
    cta: ['וידאו ערוץ · 6:47', 'Channel feature · 6:47', 'Выпуск канала · 6:47', 'مقطع من القناة · 6:47'],
    title: [
      'איגור ופרצקי · #7YA — שיחה ודרך',
      'Igor Vepretski · #7YA — Voice & Direction',
      'Игорь Вепрецкий · #7YA — голос и направление',
      'إيغور فيبريتسكي · #7YA — الصوت والمسار',
    ],
    summary: [
      'קטע ערוץ באורך מלא המציג את החיבור בין הסיפור האישי לעשייה הציבורית.',
      'Full-length channel release connecting personal background with public action.',
      'Полный выпуск канала о связи личной истории и общественной работы.',
      'إصدار كامل من القناة يربط الخلفية الشخصية بالعمل العام.',
    ],
  },
  {
    id: 'zKe8u4HdGXE',
    kind: 'live',
    pillar: 'civic',
    cta: ['שידור חי פתוח · ״בקו האש״', 'Open live stream · “In the Line of Fire”', 'Прямой эфир · «На линии огня»', 'بث مباشر مفتوح · «في خط النار»'],
    title: [
      '״בקו האש״ — מדברים על הכל עם עידן מאראש',
      '“In the Line of Fire” — Open Live Talk with Idan Marash',
      '«На линии огня» — открытый эфир с Иданом Марашем',
      '«في خط النار» — حوار مباشر مفتوح مع عيدان ماراش',
    ],
    summary: [
      'שידור חי ללא פילטרים על חברה, ביטחון, נוער ושיח ישראלי פתוח.',
      'Unfiltered live conversation on Israeli society, resilience, youth and open public discourse.',
      'Прямой разговор без купюр об обществе, устойчивости, молодёжи и открытой дискуссии.',
      'حوار مباشر مفتوح حول المجتمع والشباب والنقاش العام.',
    ],
  },
  {
    id: '3h-oEuW8GJI',
    kind: 'watch',
    pillar: 'civic',
    cta: ['פודקאסט ושיח עדות', 'Podcast & testimony conversation', 'Подкаст и разговор-свидетельство', 'بودكاست وحوار شهادة'],
    title: [
      'מהבריחה מפסטיבל הנובה, להתפכחות',
      'From Escaping the Nova Festival to Awakening',
      'От спасения с фестиваля «Нова» к переосмыслению',
      'من النجاة من مهرجان نوفا إلى الوعي والتحوّل',
    ],
    summary: [
      'שיחת עומק שפורסמה במרכז הקישורים הרשמי על התמודדות, משבר ושינוי תודעתי.',
      'Deep conversation featured on the official Linktree about crisis, survival and reflection.',
      'Глубокое интервью из официального каталога ссылок о пережитом кризисе и осмыслении.',
      'حوار عميق مدرج في مركز الروابط الرسمي حول التجربة والتحوّل.',
    ],
  },
  {
    id: '3mG7qVapcII',
    kind: 'watch',
    pillar: 'civic',
    cta: ['שיח ציבורי · פודקאסט', 'Public civic podcast', 'Общественный подкаст', 'بودكاست وحوار عام'],
    title: [
      'אירועי ה־7/10 שינו את ה־DNA של עם ישראל',
      'How October 7 Changed Israeli Society’s DNA',
      'Как события 7 октября изменили общество Израиля',
      'كيف غيّرت أحداث 7 أكتوبر نسيج المجتمع الإسرائيلي',
    ],
    summary: [
      'שיחה על ערבות הדדית, חוסן אזרחי והאחריות של הדור הצעיר.',
      'Discussion on mutual solidarity, civic resilience and generational responsibility.',
      'Разговор о взаимопомощи, гражданской стойкости и ответственности нового поколения.',
      'نقاش حول التكافل الاجتماعي والصمود المدني ومسؤولية الجيل الشاب.',
    ],
  },
  {
    id: 'iHYp72flXmE',
    kind: 'watch',
    pillar: 'civic',
    cta: ['הסברה ברוסית · אנושיות לפני פוליטיקה', 'Russian-language outreach · Humanity first', 'Обращение на русском · Про человечность', 'خطاب بالروسية · الإنسانية قبل السياسة'],
    title: [
      'זה לא על פוליטיקה — זה על אנושיות (RU)',
      'Not About Politics — About Humanity (Russian)',
      'Это видео — не про политику, это про человечность',
      'هذا الفيديو ليس عن السياسة بل عن الإنسانية (بالروسية)',
    ],
    summary: [
      'פנייה ישירה לקהל דובר רוסית בישראל ובעולם המדגישה אחריות אנושית.',
      'Direct outreach to Russian-speaking audiences emphasizing shared humanity.',
      'Прямое обращение к русскоязычной аудитории с акцентом на человечность.',
      'خطاب مباشر للجمهور الناطق بالروسية يركّز على القيم الإنسانية المشتركة.',
    ],
  },
  {
    id: 'NX6Uu7Rt09c',
    kind: 'watch',
    pillar: 'civic',
    cta: ['הסברה ברוסית · 4:24', 'Russian-language advocacy · 4:24', 'Публичная позиция на русском · 4:24', 'مرافعة عامة بالروسية · 4:24'],
    title: [
      'בלולאה שבה מאשימים אותנו על הזכות לחיות (RU)',
      'Living in a Loop Where Our Right to Live Is Put on Trial (Russian)',
      'Мы живём в петле, где за наше право на жизнь — нас обвиняют',
      'نعيش في حلقة يُحاكَم فيها حقنا في الحياة (بالروسية)',
    ],
    summary: [
      'מונולוג הסברה מתועד בשפה הרוסית מתוך ערוץ היוטיוב הציבורי.',
      'Documented Russian-language advocacy monologue from the public YouTube channel.',
      'Документированный монолог на русском языке с публичного YouTube-канала.',
      'مونولوج موثّق باللغة الروسية من قناة يوتيوب العامة.',
    ],
  },
];

// Additional verified viral Facebook posts & direct action hubs from Linktree (2026-12-23)
export const mobilizationLinks = [
  {
    pillar: 'story',
    platform: 'Facebook · HaTzinor',
    url: 'https://www.facebook.com/share/dqGdZ7qSWmim9wjA/?mibextid=WC7FNe',
    title: [
      'הצינור — אבהות בגיל צעיר',
      'HaTzinor — Young Fatherhood Viral Post',
      '«Ха-Цинор» — публикация о молодом отцовстве',
      'هاتسينور — منشور واسع الانتشار عن الأبوّة المبكرة',
    ],
    note: [
      'הפצה ציבורית בעמוד הצינור שפתחה דיון רחב על אחריות הורית וגיל צעיר.',
      'External feature on HaTzinor sparking public discussion on young fatherhood.',
      'Внешняя публикация на странице «Ха-Цинор», вызвавшая широкое обсуждение отцовства.',
      'نشر خارجي على صفحة هاتسينور أثار نقاشاً واسعاً حول الأبوّة المبكرة.',
    ],
  },
  {
    pillar: 'story',
    platform: 'Facebook · Statusim',
    url: 'https://www.facebook.com/share/p/8re8YuCrThhjPEse/',
    title: [
      'סטטוסים מצייצים — להיות שוטר ב״שומר חומות״',
      'Statousim — Being a Police Officer During “Guardian of the Walls”',
      '«Статусим» — о службе полицейского во время «Стража стен»',
      'ستاتوسيم — تجربة العمل الشرطي خلال «حارس الأسوار»',
    ],
    note: [
      'עדות אישית שהופצה בעמוד חיצוני וחשפה את הזווית האנושית מהשטח.',
      'First-person account syndicated externally showing the human side of policing.',
      'Личное свидетельство, перепечатанное внешней страницей, о человеческой стороне службы.',
      'شهادة شخصية أُعيد نشرها خارجياً لتسليط الضوء على الجانب الإنساني في الميدان.',
    ],
  },
  {
    pillar: 'youth',
    platform: 'StartOn · Mission',
    url: 'https://starton.org.il/',
    title: [
      'StartOn — מרחבי טכנולוגיה ויצירה לנוער',
      'StartOn — Youth Tech & Creation Spaces',
      'StartOn — пространства технологий и творчества для молодёжи',
      'StartOn — مساحات تكنولوجيا وإبداع للشباب',
    ],
    note: [
      'העמוד הרשמי של היוזמה החברתית שאליה מנותבות הקריאות לפעולה מהרשתות.',
      'Official home of the social initiative where online calls to action connect to real work.',
      'Официальная страница социальной инициативы, к которой ведут призывы из соцсетей.',
      'الموقع الرسمي للمبادرة الاجتماعية التي تتجه إليها دعوات التحرّك من الشبكات.',
    ],
  },
  {
    pillar: 'activate',
    platform: 'Telegram · Squad',
    url: 'https://t.me/+RFNzCZzbCa42MjQ0',
    title: [
      'נבחרת הטלגרם של איגור ופרצקי',
      'Igor Vepretski Telegram Community Squad',
      'Телеграм-сообщество Игоря Вепрецкого',
      'مجتمع إيغور فيبريتسكي على تيليغرام',
    ],
    note: [
      'קישור הצטרפות ישיר ממרכז הקישורים לעדכונים ולשיח ישיר ללא תלות באלגוריתם.',
      'Direct community invite from Linktree for updates independent of feed algorithms.',
      'Прямое приглашение в сообщество из Linktree для связи без зависимости от алгоритмов.',
      'دعوة مباشرة للانضمام من Linktree للتواصل بعيداً عن تقلّبات الخوارزميات.',
    ],
  },
  {
    pillar: 'activate',
    platform: 'Linktree · Hub',
    url: 'https://linktr.ee/igor.vepretski',
    title: [
      'Linktree — מרכז הקישורים, התרומה ל־StartOn ויצירת הקשר',
      'Linktree — Official Links, StartOn Support & Contact Hub',
      'Linktree — официальный центр ссылок, поддержки StartOn и связи',
      'Linktree — مركز الروابط الرسمي ودعم StartOn والتواصل',
    ],
    note: [
      'מרכז הפעולה הציבורי שמרכז פודקאסטים, ראיונות, תרומה ל־StartOn ופנייה ישירה.',
      'Public action hub aggregating interviews, podcasts, StartOn support and direct contact.',
      'Публичный хаб с интервью, подкастами, поддержкой StartOn и формой связи.',
      'المركز العام الذي يجمع المقابلات والبودكاست ودعم StartOn والتواصل المباشر.',
    ],
  },
  {
    pillar: 'civic',
    platform: 'YouTube · Short',
    url: 'https://www.youtube.com/shorts/gZjYuaO-Knc',
    title: [
      'ביקורת עצמית קשה: האם ישראל צריכה מנהיגות חדשה?',
      'Hard Self-Critique: Does Israel Need New Leadership?',
      'Жёсткая самокритика: нужно ли Израилю новое лидерство?',
      'نقد ذاتي صريح: هل تحتاج إسرائيل إلى قيادة جديدة؟',
    ],
    note: [
      'קטע קצר שמעלה שאלה אזרחית פתוחה לדיון ציבורי (מתועד בנייטרליות).',
      'Short clip posing an open civic question for public discussion (archived neutrally).',
      'Короткий ролик с открытым общественным вопросом (архивирован нейтрально).',
      'مقطع قصير يطرح سؤالاً مدنياً مفتوحاً للنقاش العام (موثّق بحياد).',
    ],
  },
];

// Top verified TikTok public posts from knowledge/verified-public-media-20261204.json (dated 2026-12-04 Metricool snapshot)
const featuredTikTokPicks = [
  ['tiktok-public-7630592258869349653', ['#7YA · TikTok · 2026-04-19', '#7YA · TikTok · 2026-04-19', '#7YA · TikTok · 2026-04-19', '#7YA · TikTok · 2026-04-19']],
  ['tiktok-public-7633393184558664980', ['#7YA · TikTok · 2026-04-27', '#7YA · TikTok · 2026-04-27', '#7YA · TikTok · 2026-04-27', '#7YA · TikTok · 2026-04-27']],
  ['tiktok-public-7695486363172441364', ['#7YA · TikTok · 2026-10-11', '#7YA · TikTok · 2026-10-11', '#7YA · TikTok · 2026-10-11', '#7YA · TikTok · 2026-10-11']],
  ['tiktok-public-7704679704673996053', ['#7YA · עברית וקווקזית', '#7YA · Hebrew and Caucasian', '#7YA · Иврит и кавказский язык', '#7YA · العبرية والقوقازية']],
  ['tiktok-public-7700106827287022869', ['#7YA · TikTok · 2026-10-24', '#7YA · TikTok · 2026-10-24', '#7YA · TikTok · 2026-10-24', '#7YA · TikTok · 2026-10-24']],
  ['tiktok-public-7633376290632125717', ['#7YA · TikTok · 2026-04-27 · ב׳', '#7YA · TikTok · 2026-04-27 (2)', '#7YA · TikTok · 2026-04-27 (2)', '#7YA · TikTok · 2026-04-27 (2)']],
];

const css = `
.sm-hub{box-sizing:border-box;max-width:74rem;margin:clamp(1.25rem,3.5vw,2.75rem) auto;padding:clamp(1.1rem,3vw,2.2rem);background:linear-gradient(160deg,#131921 0%,#181d25 55%,#14181e 100%);color:#f4f1eb;border:1px solid #354150;border-radius:18px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;scroll-margin-top:5.5rem}
.sm-hub *{box-sizing:border-box}
.sm-kicker{font-size:.78rem;font-weight:800;letter-spacing:.12em;color:#7ef0a8;margin:0 0 .45rem}
.sm-hub h2{font-size:clamp(1.55rem,3.8vw,2.5rem);line-height:1.15;margin:0 0 .65rem;color:#fff}
.sm-lead{color:#cfd8e3;line-height:1.6;max-width:52rem;margin:0 0 1rem}
.sm-manifesto{margin:1rem 0 1.25rem;padding:.95rem 1.15rem;border-inline-start:3px solid #f0b97a;background:#1e2632;border-radius:10px}
.sm-manifesto p{margin:0 0 .35rem;font-size:1.03rem;line-height:1.55;color:#fff6e8;font-weight:600}
.sm-manifesto cite{font-style:normal;font-size:.82rem;color:#f0b97a}
.sm-actions-bar{display:flex;flex-wrap:wrap;gap:.55rem;margin:0 0 1.25rem}
.sm-actions-bar a{display:inline-flex;align-items:center;min-height:44px;padding:.45rem .9rem;border-radius:999px;border:1px solid #48586d;background:#1f2835;color:#f5f0e6;text-decoration:none;font-size:.88rem;font-weight:600}
.sm-actions-bar a:hover,.sm-actions-bar a:focus-visible{border-color:#7ef0a8;color:#7ef0a8;outline:2px solid #7ef0a8;outline-offset:2px}
.sm-pillars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.75rem;margin:0 0 1.2rem}
.sm-pillar{background:#1b222c;border:1px solid #303c4b;border-radius:12px;padding:.85rem}
.sm-pillar strong{display:block;font-size:.92rem;color:#f0b97a;margin-bottom:.3rem}
.sm-pillar p{margin:0;font-size:.84rem;line-height:1.5;color:#cfd8e3}
.sm-filters{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;margin:0 0 1rem}
.sm-filters button{min-height:44px;padding:.45rem .85rem;border-radius:999px;border:1px solid #425164;background:#1b222c;color:#e6edf5;font:600 .85rem/1.2 system-ui,sans-serif;cursor:pointer}
.sm-filters button[aria-pressed="true"]{background:#7ef0a8;color:#0e1412;border-color:#7ef0a8}
.sm-filters button:focus-visible{outline:2px solid #f0b97a;outline-offset:2px}
.sm-count{margin-inline-start:auto;font-size:.82rem;color:#aebbc9}
.sm-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}
.sm-card{background:#1c232e;border:1px solid #323f50;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.sm-card[hidden]{display:none}
.sm-thumb{position:relative;aspect-ratio:16/9;background:#0b0e13;overflow:hidden}
.sm-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.sm-thumb .seven-media-slot{position:absolute;inset:0;background:#000}
.sm-thumb .seven-media-slot iframe{width:100%;height:100%;border:0;display:block}
.sm-body{padding:.9rem;display:flex;flex-direction:column;gap:.45rem;flex:1}
.sm-badge{font-size:.75rem;font-weight:700;color:#7ef0a8;line-height:1.35}
.sm-card h3{margin:0;font-size:1.02rem;line-height:1.35;color:#fff;overflow-wrap:anywhere}
.sm-card p{margin:0;font-size:.86rem;line-height:1.5;color:#ccd5e0}
.sm-card-actions{margin-top:auto;padding-top:.5rem;display:flex;flex-wrap:wrap;gap:.45rem;align-items:center}
.sm-card-actions button{min-height:44px;padding:.4rem .8rem;border-radius:8px;border:1px solid #7ef0a8;background:#12271d;color:#aef7c8;font:700 .84rem/1.2 system-ui,sans-serif;cursor:pointer}
.sm-card-actions a{display:inline-flex;align-items:center;min-height:44px;padding:.35rem .65rem;color:#f0b97a;font-size:.84rem;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.sm-card-actions button:focus-visible,.sm-card-actions a:focus-visible{outline:2px solid #fff;outline-offset:2px}
.sm-sub{margin-top:1.75rem;padding-top:1.35rem;border-top:1px solid #2d3847}
.sm-sub h3{margin:0 0 .35rem;font-size:clamp(1.2rem,2.4vw,1.55rem);color:#fff}
.sm-sub>p{margin:0 0 1rem;color:#c7d1dc;font-size:.92rem;line-height:1.55}
.sm-link-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.85rem}
.sm-link-card{background:#1b222c;border:1px solid #323f50;border-radius:12px;padding:.9rem;display:flex;flex-direction:column;gap:.35rem;min-width:0}
.sm-link-card small{color:#f0b97a;font-size:.76rem;font-weight:700}
.sm-link-card h4{margin:0;font-size:.98rem;line-height:1.35;color:#fff}
.sm-link-card p{margin:0;font-size:.84rem;line-height:1.48;color:#c8d2dd}
.sm-link-card a{margin-top:auto;display:inline-flex;align-items:center;min-height:44px;color:#7ef0a8;font-size:.85rem;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.sm-tiktok-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.85rem}
.sm-tiktok-card{background:#1b222c;border:1px solid #323f50;border-radius:12px;padding:.9rem;display:flex;flex-direction:column;gap:.45rem;min-width:0}
.sm-tiktok-card .seven-media-slot{width:100%;aspect-ratio:9/16;max-height:420px;background:#000;border-radius:8px;overflow:hidden}
.sm-tiktok-card .seven-media-slot iframe{width:100%;height:100%;border:0;display:block}
.sm-metrics{display:flex;flex-wrap:wrap;gap:.35rem .75rem;font-size:.8rem;color:#e7edf5}
.sm-metrics strong{color:#f0b97a}
.sm-disclaimer{margin:1.35rem 0 0;font-size:.8rem;line-height:1.55;color:#a8b5c4}
.sm-home-links{display:flex;flex-wrap:wrap;gap:.55rem 1.1rem;margin:.35rem 0 .75rem}
.sm-home-links a{display:inline-flex;align-items:center;min-height:44px;color:inherit;font-weight:700;text-underline-offset:.22em}
@media(max-width:960px){.sm-pillars{grid-template-columns:repeat(2,minmax(0,1fr))}.sm-grid,.sm-link-grid,.sm-tiktok-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.sm-pillars,.sm-grid,.sm-link-grid,.sm-tiktok-grid{grid-template-columns:1fr}.sm-count{margin-inline-start:0;width:100%}}
@media(prefers-reduced-motion:reduce){.sm-hub *{transition:none!important;animation:none!important}}
`;

const filterScript = `<script>(function(){document.querySelectorAll('[data-sm-filter-root]').forEach(function(root){var btns=root.querySelectorAll('[data-sm-filter]');var cards=root.querySelectorAll('[data-sm-pillar]');var counter=root.querySelector('[data-sm-count]');function apply(key){var shown=0;cards.forEach(function(c){var ok=key==='all'||c.getAttribute('data-sm-pillar')===key;c.hidden=!ok;if(ok)shown++;});btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-sm-filter')===key?'true':'false');});if(counter)counter.textContent=String(shown);}btns.forEach(function(b){b.addEventListener('click',function(){apply(b.getAttribute('data-sm-filter'));});});});})();</script>`;

function youtubeUrl(item) {
  if (item.kind === 'shorts') return `https://www.youtube.com/shorts/${item.id}`;
  if (item.kind === 'live') return `https://www.youtube.com/live/${item.id}`;
  return `https://www.youtube.com/watch?v=${item.id}`;
}

function renderVideoCard(item, langIndex, t, slotPrefix) {
  const title = item.title[langIndex];
  const cta = item.cta[langIndex];
  const summary = item.summary[langIndex];
  const url = youtubeUrl(item);
  const embed = `https://www.youtube-nocookie.com/embed/${item.id}`;
  const thumb = `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
  const slotId = `${slotPrefix}-${item.id}`;
  return `<article class="sm-card" data-sm-video="${item.id}" data-sm-pillar="${item.pillar}" data-seven-embed="${embed}" data-seven-player-title="${esc(title)}">` +
    `<div class="sm-thumb"><img src="${thumb}" alt="${esc(title)}" width="480" height="360" loading="lazy" decoding="async" referrerpolicy="no-referrer"><div class="seven-media-slot" id="${slotId}" hidden></div></div>` +
    `<div class="sm-body"><span class="sm-badge">${esc(t.pillars[item.pillar])} · ${esc(cta)}</span><h3>${esc(title)}</h3><p>${esc(summary)}</p>` +
    `<div class="sm-card-actions"><button type="button" data-seven-play data-seven-close="${esc(t.close)}" aria-controls="${slotId}" aria-expanded="false" hidden>${esc(t.play)}</button>` +
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t.openSource)} ↗</a></div></div></article>`;
}

function renderLinkCards(langIndex, t) {
  return mobilizationLinks.map(item =>
    `<article class="sm-link-card" data-sm-link-pillar="${item.pillar}">` +
    `<small>${esc(item.platform)} · ${esc(t.pillars[item.pillar])}</small>` +
    `<h4>${esc(item.title[langIndex])}</h4>` +
    `<p>${esc(item.note[langIndex])}</p>` +
    `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(t.openSource)} ↗</a></article>`
  ).join('');
}

function renderTikTokCards(tiktokRecords, locale, langIndex, t, slotPrefix) {
  const fmt = new Intl.NumberFormat(locale);
  return tiktokRecords.map(({ rec, titles }) => {
    const title = titles[langIndex];
    const idMatch = String(rec.url || '').match(/\/video\/([0-9]{19})/);
    const videoNum = idMatch ? idMatch[1] : null;
    const m = rec.metrics || {};
    const slotId = `${slotPrefix}-tt-${rec.id}`;
    const embedAttrs = videoNum
      ? ` data-seven-embed="https://www.tiktok.com/player/v1/${videoNum}" data-seven-player-title="${esc(title)}"`
      : '';
    const metricsHtml = [
      ['views', t.views],
      ['likes', t.likes],
      ['comments', t.comments],
      ['shares', t.shares],
    ]
      .filter(([k]) => Number.isFinite(m[k]) && m[k] >= 0)
      .map(([k, label]) => `<span><strong><bdi>${fmt.format(m[k])}</bdi></strong> ${esc(label)}</span>`)
      .join('');
    return `<article class="sm-tiktok-card" data-sm-tiktok="${esc(rec.id)}"${embedAttrs}>` +
      `<small>TikTok · <bdi>${esc(rec.date || '')}</bdi> · <bdi>${esc(rec.metric_as_of || '2026-12-04')}</bdi></small>` +
      `<h4><bdi dir="auto">${esc(title)}</bdi></h4>` +
      `<div class="sm-metrics">${metricsHtml}</div>` +
      (videoNum ? `<div class="seven-media-slot" id="${slotId}" hidden></div>` : '') +
      `<div class="sm-card-actions">` +
      (videoNum ? `<button type="button" data-seven-play data-seven-close="${esc(t.close)}" aria-controls="${slotId}" aria-expanded="false" hidden>${esc(t.play)}</button>` : '') +
      `<a href="${esc(rec.url)}" target="_blank" rel="noopener noreferrer">${esc(t.openSource)} ↗</a></div></article>`;
  }).join('');
}

function renderSection({ id, dataAttr, title, kicker, lead, locale, langIndex, videos, tiktokRecords, slotPrefix }) {
  const t = ui[locale];
  const dir = locale === 'he' || locale === 'ar' ? 'rtl' : 'ltr';
  const pillarKeys = ['story', 'youth', 'activate', 'civic'];
  const pillarsHtml = pillarKeys.map(k =>
    `<div class="sm-pillar"><strong>${esc(t.pillars[k])}</strong><p>${esc(t.pillarDesc[k])}</p></div>`
  ).join('');
  const filtersHtml = `<div class="sm-filters" role="group" aria-label="${esc(t.filterLabel)}">` +
    `<button type="button" data-sm-filter="all" aria-pressed="true">${esc(t.all)} (${videos.length})</button>` +
    pillarKeys.map(k => {
      const count = videos.filter(v => v.pillar === k).length;
      return `<button type="button" data-sm-filter="${k}" aria-pressed="false">${esc(t.pillars[k])} (${count})</button>`;
    }).join('') +
    `<span class="sm-count"><strong data-sm-count>${videos.length}</strong> ${esc(t.itemsShown)}</span></div>`;

  const actionBar = `<nav class="sm-actions-bar" aria-label="${esc(t.kicker)}">` +
    `<a href="https://www.youtube.com/@Igor.vepretski" target="_blank" rel="noopener noreferrer">${esc(t.watchChannel)} ↗</a>` +
    `<a href="https://linktr.ee/igor.vepretski" target="_blank" rel="noopener noreferrer">${esc(t.openLinktree)} ↗</a>` +
    `<a href="https://starton.org.il/" target="_blank" rel="noopener noreferrer">${esc(t.startonAction)} ↗</a>` +
    `<a href="https://t.me/+RFNzCZzbCa42MjQ0" target="_blank" rel="noopener noreferrer">${esc(t.joinTelegram)} ↗</a></nav>`;

  return `<section id="${id}" class="sm-hub" ${dataAttr}="20261223" data-sm-filter-root lang="${locale}" dir="${dir}" aria-labelledby="${id}-title">` +
    `<header><p class="sm-kicker">${esc(kicker)}</p><h2 id="${id}-title">${esc(title)}</h2><p class="sm-lead">${esc(lead)}</p></header>` +
    `<blockquote class="sm-manifesto"><p>${esc(t.manifestoQuote)}</p><cite>${esc(t.manifestoCredit)}</cite></blockquote>` +
    actionBar +
    `<div class="sm-pillars">${pillarsHtml}</div>` +
    filtersHtml +
    `<div class="sm-grid">${videos.map(v => renderVideoCard(v, langIndex, t, slotPrefix)).join('')}</div>` +
    `<div class="sm-sub"><h3>${esc(t.viralHeading)}</h3><p>${esc(t.viralLead)}</p><div class="sm-link-grid">${renderLinkCards(langIndex, t)}</div></div>` +
    `<div class="sm-sub"><h3>${esc(t.tiktokHeading)}</h3><p>${esc(t.tiktokLead)}</p><div class="sm-tiktok-grid">${renderTikTokCards(tiktokRecords, locale, langIndex, t, slotPrefix)}</div></div>` +
    `<p class="sm-disclaimer">${esc(t.disclaimer)}</p>` +
    `</section>`;
}

export async function installSocialMobilization(output) {
  const seen = new Set();
  for (const item of channelStreamVideos) {
    if (!/^[A-Za-z0-9_-]{11}$/.test(item.id) || seen.has(item.id)) {
      throw new Error(`Invalid or duplicate channel stream video ID: ${item.id}`);
    }
    seen.add(item.id);
    if (item.title.length !== 4 || item.summary.length !== 4 || item.cta.length !== 4) {
      throw new Error(`Incomplete localization for channel stream video: ${item.id}`);
    }
  }

  const verifiedMedia = JSON.parse(
    await fs.readFile(path.join(output, 'knowledge', 'verified-public-media-20261204.json'), 'utf8')
  );
  const byId = new Map((verifiedMedia.records || []).map(r => [r.id, r]));
  const tiktokRecords = featuredTikTokPicks.map(([id, titles]) => {
    const rec = byId.get(id);
    if (!rec || rec.platform !== 'TikTok') throw new Error(`Missing verified TikTok record: ${id}`);
    return { rec, titles };
  });

  await fs.writeFile(path.join(output, 'styles', 'social-mobilization-20261223.css'), css, 'utf8');
  const styleTag = '<link rel="stylesheet" href="/styles/social-mobilization-20261223.css?v=1">';

  // Mobilization-focused subset (12 items covering all 4 pillars) for /influence/,
  // full 18-video stream for /media/.
  const influenceIds = new Set([
    'SOpAglwkJ8I', 's6aTBikwhKk', '2Z0dnj9eWa4', 'UfvyxFbILHc',
    '1xKnaonFb-4', 'n9Xyx-96bNw', 'RNWrGvipAqY', 'KFbjQv243x8',
    'ZRrVRuSF4cA', 'zKe8u4HdGXE', 'iHYp72flXmE', 'NX6Uu7Rt09c',
  ]);
  const influenceVideos = channelStreamVideos.filter(v => influenceIds.has(v.id));

  for (const [langIndex, locale] of locales.entries()) {
    const prefix = locale === 'he' ? '' : `${locale}/`;
    const routePrefix = locale === 'he' ? '/' : `/${locale}/`;
    const t = ui[locale];

    // 1. /influence/ — Social Mobilization Hub right before #social-impact-timeline
    const influenceFile = path.join(output, prefix, 'influence', 'index.html');
    let influenceHtml = await fs.readFile(influenceFile, 'utf8');
    if (influenceHtml.includes('id="social-mobilization"')) {
      throw new Error(`Social mobilization already installed on ${locale}/influence`);
    }
    const infSection = renderSection({
      id: 'social-mobilization',
      dataAttr: 'data-social-mobilization',
      title: t.influenceTitle,
      kicker: t.kicker,
      lead: t.influenceLead,
      locale,
      langIndex,
      videos: influenceVideos,
      tiktokRecords,
      slotPrefix: 'sm-inf',
    });
    const infAnchor = /<section id="social-impact-timeline"/;
    if (!infAnchor.test(influenceHtml) || !influenceHtml.includes('</head>')) {
      throw new Error(`Missing influence anchor for social mobilization: ${locale}`);
    }
    influenceHtml = influenceHtml
      .replace(infAnchor, m => `${infSection}\n${m}`)
      .replace('</head>', `${styleTag}\n</head>`)
      .replace('</body>', `${filterScript}\n</body>`);
    await fs.writeFile(influenceFile, influenceHtml, 'utf8');

    // 2. /media/ — Full 18-item Channel Media Stream right after #original-screening-room
    const mediaFile = path.join(output, prefix, 'media', 'index.html');
    let mediaHtml = await fs.readFile(mediaFile, 'utf8');
    if (mediaHtml.includes('id="public-channel-stream"')) {
      throw new Error(`Public channel stream already installed on ${locale}/media`);
    }
    const mediaSection = renderSection({
      id: 'public-channel-stream',
      dataAttr: 'data-public-channel-stream',
      title: t.mediaTitle,
      kicker: t.mediaKicker,
      lead: t.mediaLead,
      locale,
      langIndex,
      videos: channelStreamVideos,
      tiktokRecords,
      slotPrefix: 'sm-med',
    });
    const mediaAnchor = /(<section id="original-screening-room"[\s\S]*?<\/section>)/;
    if (!mediaAnchor.test(mediaHtml) || !mediaHtml.includes('</head>')) {
      throw new Error(`Missing media screening-room anchor: ${locale}`);
    }
    mediaHtml = mediaHtml
      .replace(mediaAnchor, `$1\n${mediaSection}`)
      .replace('</head>', `${styleTag}\n</head>`)
      .replace('</body>', `${filterScript}\n</body>`);
    await fs.writeFile(mediaFile, mediaHtml, 'utf8');

    // 3. Homepage — clean entry links right after the existing profile-home-shortcut
    const homeFile = path.join(output, prefix, 'index.html');
    let homeHtml = await fs.readFile(homeFile, 'utf8');
    const homeAnchor = /(<div class="profile-home-shortcut">[\s\S]*?<\/div>)/;
    if (!homeAnchor.test(homeHtml)) {
      throw new Error(`Missing homepage shortcut anchor: ${locale}`);
    }
    const homeLinks = `<div class="sm-home-links" data-social-mobilization-entry><a href="${routePrefix}influence/#social-mobilization">${esc(t.jumpInfluence)} ↗</a><a href="${routePrefix}media/#public-channel-stream">${esc(t.jumpMedia)} ↗</a></div>`;
    homeHtml = homeHtml
      .replace(homeAnchor, `$1${homeLinks}`)
      .replace('</head>', `${styleTag}\n</head>`);
    await fs.writeFile(homeFile, homeHtml, 'utf8');
  }

  console.log(`SOCIAL_MOBILIZATION_STREAM: PASS (${channelStreamVideos.length} YouTube videos/Shorts + ${tiktokRecords.length} verified TikTok clips + ${mobilizationLinks.length} viral/action links across 4 locales)`);
}
