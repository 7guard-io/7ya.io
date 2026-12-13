import fs from 'node:fs/promises';
import path from 'node:path';
import { shouldCopyPublicSource } from './public-registry-output.mjs';

const styleName = 'life-media-route-20261213.css';
const scriptName = 'life-media-archive-20261213.js';
const locales = ['he', 'en', 'ru', 'ar'];

const copy = {
  he: {
    dir: 'rtl',
    eyebrow: 'MEDIA IS THE STORY · אלבום חיים אמיתי',
    title: 'לא לקרוא על החיים. לפגוש אותם בפריימים.',
    intro: 'המסלול הזה מחבר בין האדם, השירות, הקול הציבורי, StartOn, המוזיקה והמחקר — דרך מדיה מקורית ומקורות שאפשר לפתוח ולבדוק.',
    chapters: {
      origin: ['01', 'מקור', 'האדם לפני המערכת', 'חרקיב → בת ים → חולון'],
      service: ['02', 'שירות', 'אחריות במדים ומחוץ להם', 'ביטחון · משטרה · הנהגה'],
      starton: ['03', 'StartOn', 'מהסיפור לפעולה', 'הזדמנות לצעירים'],
      music: ['04', 'מוזיקה', 'קול, במה ושיתוף פעולה', 'יצירה שנשארת'],
      voice: ['05', 'קול ציבורי', 'להיכנס לשיחה', 'ראיונות · פוסטים · דיאלוג'],
      research: ['06', 'מחקר', 'לשאול, לבדוק, לבנות', 'זיכרון ציבורי וכלים'],
      impact: ['07', 'השפעה', 'כשהתוכן יוצא ממני', 'הפצה · קהל · עקבות'],
      now: ['08', 'עכשיו', 'הפרק שעדיין נכתב', '7YA · פעולה · קשר']
    },
    processTitle: 'איך להשתמש באתר הזה',
    processIntro: 'האתר לא מבקש שתאמינו לי. הוא נותן לכם דרך לפגוש, לפתוח מקור, לבדוק ולהחליט לאן להמשיך.',
    process: [
      ['01', 'פוגשים', 'את האדם והקול', 'מתחילים בסצנה, לא בסיסמה.', '/igor-vepretski/'],
      ['02', 'צופים', 'במקור עצמו', 'וידאו, תמונה או פרסום שמחזיקים את הרגע.', '/media/'],
      ['03', 'בודקים', 'מקור · תאריך · מדד', 'הקשר לפני מסקנה. ראיות לפני רושם.', '/evidence/'],
      ['04', 'פועלים', 'מה אפשר לעשות עכשיו', 'StartOn, יצירה, שיחה או צעד משלכם.', '/create/']
    ],
    footerTitle: 'בחרו את הדרך שלכם',
    footerLinks: [['הסיפור המלא', '/journey/'], ['כל המדיה', '/media/'], ['StartOn', '/starton/'], ['דברו איתי', '/contact/']],
    sourceLabel: 'למקור',
    snapshotLabel: 'צילום מצב מאומת'
  },
  en: {
    dir: 'ltr',
    eyebrow: 'MEDIA IS THE STORY · VERIFIED LIFE ALBUM',
    title: 'Do not read about the life. Meet it in frames.',
    intro: 'This route connects the person, service, public voice, StartOn, music and research through original media and sources you can open and check.',
    chapters: {
      origin: ['01', 'ORIGIN', 'The person before the system', 'Kharkiv → Bat Yam → Holon'],
      service: ['02', 'SERVICE', 'Responsibility in uniform and beyond', 'Security · police · leadership'],
      starton: ['03', 'STARTON', 'From story to action', 'Opportunity for young people'],
      music: ['04', 'MUSIC', 'Voice, stage and collaboration', 'Creation that remains'],
      voice: ['05', 'PUBLIC VOICE', 'Enter the conversation', 'Interviews · posts · dialogue'],
      research: ['06', 'RESEARCH', 'Ask, check, build', 'Public memory and tools'],
      impact: ['07', 'IMPACT', 'When the work travels', 'Distribution · audience · traces'],
      now: ['08', 'NOW', 'The chapter still being written', '7YA · action · contact']
    },
    processTitle: 'How to use this site',
    processIntro: 'The site does not ask you to believe me. It gives you a way to meet, open a source, check and choose where to go next.',
    process: [
      ['01', 'MEET', 'The person and the voice', 'Start with a scene, not a slogan.', '/igor-vepretski/'],
      ['02', 'WATCH', 'The source itself', 'A video, image or publication holding the moment.', '/media/'],
      ['03', 'CHECK', 'Source · date · metric', 'Context before conclusion. Evidence before impression.', '/evidence/'],
      ['04', 'ACT', 'What can happen next', 'StartOn, creation, conversation or your own step.', '/create/']
    ],
    footerTitle: 'Choose your route',
    footerLinks: [['The full story', '/journey/'], ['All media', '/media/'], ['StartOn', '/starton/'], ['Talk to Igor', '/contact/']],
    sourceLabel: 'Open source',
    snapshotLabel: 'Verified snapshot'
  },
  ru: {
    dir: 'ltr',
    eyebrow: 'MEDIA IS THE STORY · ПРОВЕРЕННЫЙ АЛЬБОМ ЖИЗНИ',
    title: 'Не читайте о жизни. Встретьте её в кадрах.',
    intro: 'Этот маршрут соединяет человека, службу, публичный голос, StartOn, музыку и исследования через оригинальные материалы и проверяемые источники.',
    chapters: {
      origin: ['01', 'ИСТОКИ', 'Человек до системы', 'Харьков → Бат-Ям → Холон'],
      service: ['02', 'СЛУЖБА', 'Ответственность в форме и за её пределами', 'Безопасность · полиция · лидерство'],
      starton: ['03', 'STARTON', 'От истории к действию', 'Возможности для молодёжи'],
      music: ['04', 'МУЗЫКА', 'Голос, сцена и сотрудничество', 'Творчество, которое остаётся'],
      voice: ['05', 'ПУБЛИЧНЫЙ ГОЛОС', 'Войти в разговор', 'Интервью · посты · диалог'],
      research: ['06', 'ИССЛЕДОВАНИЯ', 'Спросить, проверить, построить', 'Память и инструменты'],
      impact: ['07', 'ВЛИЯНИЕ', 'Когда работа выходит наружу', 'Распространение · аудитория · следы'],
      now: ['08', 'СЕЙЧАС', 'Глава всё ещё пишется', '7YA · действие · связь']
    },
    processTitle: 'Как пользоваться сайтом',
    processIntro: 'Сайт не просит верить Игорю. Он даёт путь: встретить, открыть источник, проверить и выбрать следующий шаг.',
    process: [
      ['01', 'ВСТРЕТИТЬ', 'Человека и голос', 'Начните со сцены, не со слогана.', '/igor-vepretski/'],
      ['02', 'ПОСМОТРЕТЬ', 'Сам источник', 'Видео, фото или публикация, которые держат момент.', '/media/'],
      ['03', 'ПРОВЕРИТЬ', 'Источник · дата · метрика', 'Контекст до вывода. Доказательства до впечатления.', '/evidence/'],
      ['04', 'ДЕЙСТВОВАТЬ', 'Что можно сделать дальше', 'StartOn, творчество, разговор или ваш шаг.', '/create/']
    ],
    footerTitle: 'Выберите свой маршрут',
    footerLinks: [['Полная история', '/journey/'], ['Все медиа', '/media/'], ['StartOn', '/starton/'], ['Связаться', '/contact/']],
    sourceLabel: 'Открыть источник',
    snapshotLabel: 'Проверенный снимок'
  },
  ar: {
    dir: 'rtl',
    eyebrow: 'MEDIA IS THE STORY · ألبوم حياة موثق',
    title: 'لا تقرأ عن الحياة. قابلها في الإطارات.',
    intro: 'يربط هذا المسار بين الإنسان والخدمة والصوت العام وStartOn والموسيقى والبحث عبر مواد أصلية ومصادر يمكن فتحها والتحقق منها.',
    chapters: {
      origin: ['01', 'البداية', 'الإنسان قبل النظام', 'خاركوف ← بات يام ← حولون'],
      service: ['02', 'الخدمة', 'المسؤولية بالزي وخارجه', 'الأمن · الشرطة · القيادة'],
      starton: ['03', 'STARTON', 'من القصة إلى الفعل', 'فرص للشباب'],
      music: ['04', 'الموسيقى', 'الصوت والمسرح والتعاون', 'إبداع يبقى'],
      voice: ['05', 'الصوت العام', 'الدخول إلى الحوار', 'مقابلات · منشورات · حوار'],
      research: ['06', 'البحث', 'اسأل، تحقّق، ابنِ', 'ذاكرة عامة وأدوات'],
      impact: ['07', 'الأثر', 'حين يخرج العمل إلى الناس', 'توزيع · جمهور · آثار'],
      now: ['08', 'الآن', 'فصل ما زال يُكتب', '7YA · فعل · تواصل']
    },
    processTitle: 'كيف تستخدم الموقع',
    processIntro: 'الموقع لا يطلب منك أن تصدقني. إنه يمنحك طريقاً للقاء وفتح المصدر والتحقق واختيار الخطوة التالية.',
    process: [
      ['01', 'قابل', 'الإنسان والصوت', 'ابدأ بمشهد، لا بشعار.', '/igor-vepretski/'],
      ['02', 'شاهد', 'المصدر نفسه', 'فيديو أو صورة أو منشور يحمل اللحظة.', '/media/'],
      ['03', 'تحقّق', 'المصدر · التاريخ · المقياس', 'السياق قبل الاستنتاج. الدليل قبل الانطباع.', '/evidence/'],
      ['04', 'تحرّك', 'ما الذي يمكن فعله الآن', 'StartOn أو إبداع أو حوار أو خطوتك الخاصة.', '/create/']
    ],
    footerTitle: 'اختر طريقك',
    footerLinks: [['القصة الكاملة', '/journey/'], ['كل الوسائط', '/media/'], ['StartOn', '/starton/'], ['تحدث مع إيغور', '/contact/']],
    sourceLabel: 'فتح المصدر',
    snapshotLabel: 'لقطة موثقة'
  }
};


const archiveCopy = {
  he: {
    eyebrow: 'ARCHIVE EXPANSION · מדיה חדשה מהקטלוג הקנוני',
    title: 'החיים ממשיכים מעבר לפריימים הראשונים.',
    intro: 'כאן נפתחים פריימים נוספים שלא הופיעו במסלול הגלילה הראשון. כל כרטיס נשען על רשומת מדיה קיימת, מציג את התמונה או הווידאו, ומשאיר את המקור פתוח לבדיקה.',
    nav: 'ארכיון חי',
    source: 'למקור המקורי',
    countSuffix: 'פריימים פתוחים במסלול',
    filters: { all: 'הכול', origin: 'שורשים ושכונה', service: 'שירות', starton: 'StartOn', music: 'מוזיקה', voice: 'ראיונות וקול', now: 'עכשיו' },
    rights: { owned: 'מדיה אישית', 'external-citation': 'מקור חיצוני', cc0: 'מקור פתוח' },
    kinds: { photo: 'תמונה', video: 'וידאו', document: 'מסמך' },
    dated: 'מתוארך ל־',
    undated: 'ללא תאריך',
    noteOwned: 'פריים מתוך ארכיון 7YA האישי.',
    noteExternal: 'פריים ציבורי מקושר; המקור המלא נשאר אצל המפרסם.',
    noteOpen: 'פריים ממקור פתוח עם קרדיט למקור.'
  },
  en: {
    eyebrow: 'ARCHIVE EXPANSION · NEW MEDIA FROM THE CANON',
    title: 'The life continues beyond the first frames.',
    intro: 'These are additional frames that were not in the first scroll route. Each card is bound to an existing media record, shows the image or video, and keeps the source open for inspection.',
    nav: 'Live archive',
    source: 'Open original source',
    countSuffix: 'frames open in this route',
    filters: { all: 'ALL', origin: 'ROOTS + NEIGHBORHOOD', service: 'SERVICE', starton: 'STARTON', music: 'MUSIC', voice: 'INTERVIEWS + VOICE', now: 'NOW' },
    rights: { owned: 'PERSONAL MEDIA', 'external-citation': 'EXTERNAL SOURCE', cc0: 'OPEN SOURCE' },
    kinds: { photo: 'PHOTO', video: 'VIDEO', document: 'DOCUMENT' },
    dated: 'Dated ',
    undated: 'Undated',
    noteOwned: 'Frame from the personal 7YA archive.',
    noteExternal: 'Linked public frame; the full source remains with its publisher.',
    noteOpen: 'Frame from an open source with source credit.'
  },
  ru: {
    eyebrow: 'РАСШИРЕНИЕ АРХИВА · НОВЫЕ МАТЕРИАЛЫ ИЗ КАНОНА',
    title: 'Жизнь продолжается за пределами первых кадров.',
    intro: 'Здесь открываются дополнительные кадры, которых не было в первом маршруте прокрутки. Каждая карточка связана с существующей записью и открывает источник для проверки.',
    nav: 'Живой архив',
    source: 'Открыть оригинальный источник',
    countSuffix: 'кадров открыто в маршруте',
    filters: { all: 'ВСЕ', origin: 'ИСТОКИ + РАЙОН', service: 'СЛУЖБА', starton: 'STARTON', music: 'МУЗЫКА', voice: 'ИНТЕРВЬЮ + ГОЛОС', now: 'СЕЙЧАС' },
    rights: { owned: 'ЛИЧНЫЙ МАТЕРИАЛ', 'external-citation': 'ВНЕШНИЙ ИСТОЧНИК', cc0: 'ОТКРЫТЫЙ ИСТОЧНИК' },
    kinds: { photo: 'ФОТО', video: 'ВИДЕО', document: 'ДОКУМЕНТ' },
    dated: 'Дата: ',
    undated: 'Без даты',
    noteOwned: 'Кадр из личного архива 7YA.',
    noteExternal: 'Связанный публичный кадр; полный источник остаётся у издателя.',
    noteOpen: 'Кадр из открытого источника с указанием происхождения.'
  },
  ar: {
    eyebrow: 'توسيع الأرشيف · وسائط جديدة من السجل الكنسي',
    title: 'تستمر الحياة بعد الإطارات الأولى.',
    intro: 'هنا تظهر إطارات إضافية لم تكن في مسار التمرير الأول. كل بطاقة مرتبطة بسجل وسائط قائم، وتعرض الصورة أو الفيديو وتبقي المصدر مفتوحاً للتحقق.',
    nav: 'الأرشيف الحي',
    source: 'فتح المصدر الأصلي',
    countSuffix: 'إطاراً مفتوحاً في هذا المسار',
    filters: { all: 'الكل', origin: 'الجذور والحي', service: 'الخدمة', starton: 'STARTON', music: 'الموسيقى', voice: 'المقابلات والصوت', now: 'الآن' },
    rights: { owned: 'وسائط شخصية', 'external-citation': 'مصدر خارجي', cc0: 'مصدر مفتوح' },
    kinds: { photo: 'صورة', video: 'فيديو', document: 'وثيقة' },
    dated: 'بتاريخ ',
    undated: 'بلا تاريخ',
    noteOwned: 'إطار من أرشيف 7YA الشخصي.',
    noteExternal: 'إطار عام مرتبط؛ المصدر الكامل يبقى لدى الناشر.',
    noteOpen: 'إطار من مصدر مفتوح مع حفظ الإسناد.'
  }
};

const archiveMusicIds = new Set([
  'music-excel', 'music-bizzi', 'music-supa', 'vibe', 'yt-qj6HcVSw8_Q',
  'yt-sJhjAUaNF20', 'meta-vis-00319', 'meta-vis-00645', 'legacy-creative-collaboration'
]);
const archiveVoiceIds = new Set([
  'podcast', 'radio', 'channel13-interview', 'research-conversation',
  'yt-iTIibRHEEDo', 'yt-nEowNMk5IDc', 'yt-3_op69h6fbE',
  'meta-vis-00168', 'meta-vis-00650', 'meta-vis-00651', 'meta-vis-00652',
  'meta-vis-00659', 'legacy-studio-behind-scenes',
  'legacy-radio-studio-conversation', 'legacy-dfine-studio-conversation'
]);

function archiveChapterFor(record) {
  const id = String(record.id || '');
  const tags = new Set([...(record.tags || []), ...(record.chapters || [])]);
  if (archiveMusicIds.has(id)) return 'music';
  if (archiveVoiceIds.has(id)) return 'voice';
  if (tags.has('police')) return 'service';
  if (tags.has('starton')) return 'starton';
  if (tags.has('immigration') || tags.has('jersey')) return 'origin';
  return 'now';
}

const scenes = [
  {
    chapter: 'origin',
    image: '/assets/personal-hero-20260716/igor-closeup.webp',
    href: '/igor-vepretski/',
    source: '7YA ORIGINAL · PERSONAL PORTRAIT',
    text: {
      he: ['האדם לפני המערכת', 'חרקיב → בת ים → חולון · נקודת הפתיחה'],
      en: ['The person before the system', 'Kharkiv → Bat Yam → Holon · the starting point'],
      ru: ['Человек до системы', 'Харьков → Бат-Ям → Холон · точка начала'],
      ar: ['الإنسان قبل النظام', 'خاركوف ← بات يام ← حولون · نقطة البداية']
    }
  },
  {
    chapter: 'origin',
    image: '/assets/personal-moments-20261204/fxFAUrb1h0M.webp',
    href: 'https://www.youtube.com/watch?v=fxFAUrb1h0M',
    source: 'PERSONAL VIDEO · SOURCE-LINKED',
    text: {
      he: ['הסיפור בקול שלי', 'וידאו אישי · המקור המקורי פתוח לבדיקה'],
      en: ['The story in my voice', 'Personal video · the original source is open to check'],
      ru: ['История моим голосом', 'Личное видео · оригинальный источник открыт'],
      ar: ['القصة بصوتي', 'فيديو شخصي · المصدر الأصلي مفتوح للتحقق']
    }
  },
  {
    chapter: 'service',
    image: '/assets/personal-hero-20260716/igor-speaker.webp',
    href: '/talk/',
    source: '7YA ORIGINAL · FIRST-PERSON RECORD',
    text: {
      he: ['לדבר מתוך ניסיון', 'הקול הציבורי יוצא מתוך חיים ועבודה'],
      en: ['Speak from experience', 'A public voice built from life and work'],
      ru: ['Говорить из опыта', 'Публичный голос, выросший из жизни и работы'],
      ar: ['التحدث من الخبرة', 'صوت عام خرج من الحياة والعمل']
    }
  },
  {
    chapter: 'service',
    image: '/assets/personal-moments-20261204/kS2CRiqRaXo.webp',
    href: 'https://www.youtube.com/watch?v=kS2CRiqRaXo',
    source: 'SERVICE RECORD · SOURCE-LINKED',
    text: {
      he: ['שירות, אחריות ומערכת', 'רגע מתועד מתוך שנות השירות והאחריות'],
      en: ['Service, responsibility and systems', 'A documented moment from years of service'],
      ru: ['Служба, ответственность и система', 'Зафиксированный момент из лет службы'],
      ar: ['الخدمة والمسؤولية والنظام', 'لحظة موثقة من سنوات الخدمة']
    }
  },
  {
    chapter: 'starton',
    image: '/assets/personal-moments-20261204/SOx8DUXFIEw.webp',
    href: 'https://www.youtube.com/watch?v=SOx8DUXFIEw',
    source: 'STARTON · ORIGINAL VIDEO',
    text: {
      he: ['StartOn — מהסיפור לפעולה', 'מרחב הזדמנות לצעירים שנבנה מתוך ניסיון'],
      en: ['StartOn — from story to action', 'A space of opportunity for young people'],
      ru: ['StartOn — от истории к действию', 'Пространство возможностей для молодёжи'],
      ar: ['StartOn — من القصة إلى الفعل', 'مساحة فرص للشباب']
    }
  },
  {
    chapter: 'starton',
    image: '/assets/recordings/hDcKJ46PBJ4.jpg',
    href: 'https://www.youtube.com/watch?v=hDcKJ46PBJ4',
    source: 'STARTON · FIELD RECORD',
    text: {
      he: ['לחזור לשכונה עם כלים', 'Jesse Cohen הוא לא רק עבר — הוא נקודת פעולה'],
      en: ['Return to the neighborhood with tools', 'Jesse Cohen is not only the past — it is a point of action'],
      ru: ['Вернуться в район с инструментами', 'Jesse Cohen — не только прошлое, но и точка действия'],
      ar: ['العودة إلى الحي بالأدوات', 'Jesse Cohen ليس الماضي فقط، بل نقطة عمل']
    }
  },
  {
    chapter: 'music',
    image: '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
    href: 'https://www.youtube.com/watch?v=jRjZjpqAgEw',
    source: 'MUSIC · BIZZI × VEPRETSKI',
    text: {
      he: ['BIZZI × Vepretski', 'המוזיקה היא חלק מהביוגרפיה, לא קישוט'],
      en: ['BIZZI × Vepretski', 'Music is part of the biography, not decoration'],
      ru: ['BIZZI × Vepretski', 'Музыка — часть биографии, а не украшение'],
      ar: ['BIZZI × Vepretski', 'الموسيقى جزء من السيرة وليست زينة']
    }
  },
  {
    chapter: 'music',
    image: 'https://i.ytimg.com/vi/2HGMUN2jDwQ/hqdefault.jpg',
    href: 'https://www.youtube.com/watch?v=2HGMUN2jDwQ',
    source: 'PUBLIC VIDEO · 129.7K VIEWS',
    metric: '129,731 views · 07.12.2026',
    text: {
      he: ['מת על אקסל', 'פרסום מוזיקלי שנשאר בתוך התרבות הציבורית'],
      en: ['Crazy About Excel', 'A music release that stayed in public culture'],
      ru: ['Без ума от Excel', 'Музыкальный релиз, оставшийся в публичной культуре'],
      ar: ['مهووس بإكسل', 'إصدار موسيقي بقي في الثقافة العامة']
    }
  },
  {
    chapter: 'voice',
    image: 'https://i.ytimg.com/vi/AE5hDzLM5XU/hqdefault.jpg',
    href: 'https://www.youtube.com/watch?v=AE5hDzLM5XU',
    source: 'CHANNEL 13 · EXTERNAL SOURCE',
    text: {
      he: ['ראיון שמוציא את הסיפור החוצה', 'מקור חיצוני שמפגיש את הדרך עם קהל חדש'],
      en: ['An interview that carries the story outward', 'An external source meeting the path with a new audience'],
      ru: ['Интервью, которое выносит историю наружу', 'Внешний источник встречает путь с новой аудиторией'],
      ar: ['مقابلة تُخرج القصة إلى الناس', 'مصدر خارجي يعرّف جمهوراً جديداً على المسار']
    }
  },
  {
    chapter: 'voice',
    image: 'https://i.ytimg.com/vi/3h-oEuW8GJI/hqdefault.jpg',
    href: 'https://www.youtube.com/watch?v=3h-oEuW8GJI',
    source: 'EXTERNAL CONVERSATION · SOURCE-LINKED',
    text: {
      he: ['שיחה ארוכה, בלי קיצור דרך', 'הקשר נבנה דרך זמן, שאלות והקשבה'],
      en: ['A long conversation, no shortcut', 'Context is built through time, questions and listening'],
      ru: ['Длинный разговор без короткого пути', 'Контекст строится через время, вопросы и внимание'],
      ar: ['حوار طويل بلا اختصار', 'السياق يُبنى بالوقت والأسئلة والاستماع']
    }
  },
  {
    chapter: 'research',
    image: '/assets/personal-hero-20260716/igor-executive.webp',
    href: '/research/',
    source: '7YA ORIGINAL · RESEARCH DESK',
    text: {
      he: ['לשאול, לבדוק, לבנות', 'ניסיון אישי הופך לשאלות, מקורות וכלים'],
      en: ['Ask, check, build', 'Personal experience becomes questions, sources and tools'],
      ru: ['Спросить, проверить, построить', 'Личный опыт превращается в вопросы и инструменты'],
      ar: ['اسأل، تحقّق، ابنِ', 'التجربة الشخصية تتحول إلى أسئلة ومصادر وأدوات']
    }
  },
  {
    chapter: 'research',
    image: '/assets/recordings/xyNS6o07uEo.webp',
    href: 'https://www.youtube.com/watch?v=xyNS6o07uEo',
    source: 'PUBLIC RESEARCH VIDEO · SOURCE-LINKED',
    text: {
      he: ['זהות, עלייה והחיים שבין לבין', 'הסיפור האישי פוגש שאלה ציבורית רחבה יותר'],
      en: ['Identity, immigration and the in-between', 'A personal story meets a wider public question'],
      ru: ['Идентичность, переезд и жизнь между мирами', 'Личная история встречается с общественным вопросом'],
      ar: ['الهوية والهجرة والحياة بينهما', 'القصة الشخصية تلتقي بسؤال عام أوسع']
    }
  },
  {
    chapter: 'impact',
    image: 'https://i.ytimg.com/vi/k9haTADKG3M/hqdefault.jpg',
    href: 'https://www.youtube.com/shorts/k9haTADKG3M',
    source: 'JOY STICK · EXTERNAL DISTRIBUTION',
    metric: '5,132,419 views · 07.12.2026',
    text: {
      he: ['Joy stick · כשהתוכן יוצא ממני', 'הפצה חיצונית עם צילום מצב מתועד'],
      en: ['Joy stick · when the work travels', 'External distribution with a dated snapshot'],
      ru: ['Joy stick · когда работа выходит наружу', 'Внешнее распространение с датированным снимком'],
      ar: ['Joy stick · حين يخرج العمل إلى الناس', 'انتشار خارجي مع لقطة مؤرخة']
    }
  },
  {
    chapter: 'impact',
    image: 'https://i.ytimg.com/vi/ByBQX5K9z6U/hqdefault.jpg',
    href: 'https://www.youtube.com/watch?v=ByBQX5K9z6U',
    source: 'PUBLIC LECTURE · ORIGINAL RECORD',
    text: {
      he: ['איך כוכב TikTok משנה את העולם?', 'מהמסך אל שיחה על אחריות, קהל והשפעה'],
      en: ['How does a TikTok star change the world?', 'From the screen to a conversation about responsibility and impact'],
      ru: ['Как звезда TikTok меняет мир?', 'От экрана к разговору об ответственности и влиянии'],
      ar: ['كيف يغيّر نجم TikTok العالم؟', 'من الشاشة إلى حديث عن المسؤولية والأثر']
    }
  },
  {
    chapter: 'now',
    image: '/assets/igor-home-portrait-20260712.webp',
    href: '/contact/',
    source: '7YA ORIGINAL · NOW',
    text: {
      he: ['מה עכשיו?', 'הפרק הבא נבנה דרך אנשים, כלים ומעשים'],
      en: ['What now?', 'The next chapter is built through people, tools and action'],
      ru: ['Что дальше?', 'Следующая глава строится людьми, инструментами и действиями'],
      ar: ['ماذا الآن؟', 'الفصل التالي يُبنى بالناس والأدوات والعمل']
    }
  },
  {
    chapter: 'now',
    image: 'https://i.ytimg.com/vi/EsaD-lVsKHc/hqdefault.jpg',
    href: 'https://www.youtube.com/watch?v=EsaD-lVsKHc',
    source: 'EXTERNAL VIDEO · PUBLIC SOURCE',
    text: {
      he: ['השיחה עדיין פתוחה', 'גם אתר אישי צריך להשאיר מקום לתגובה ולמפגש'],
      en: ['The conversation stays open', 'A personal site should leave room for response and encounter'],
      ru: ['Разговор продолжается', 'Личный сайт должен оставлять место для ответа и встречи'],
      ar: ['الحوار ما زال مفتوحاً', 'الموقع الشخصي должен оставлять место للرد والвстречи']
    }
  }
];


// Reviewed thematic selections from existing public source indexes. Local assets must pass the artifact gate below.
const additionalThematicScenes = [
  {
    "chapter": "origin",
    "image": "/assets/recordings/zB-Q1QawmZo.jpg",
    "href": "https://www.youtube.com/watch?v=zB-Q1QawmZo",
    "source": "YOUTUBE · ORIGINAL PUBLICATION",
    "text": {
      "he": [
        "חוויית הגירה",
        "תצוגה מקדימה · לפרסום המקורי"
      ],
      "en": [
        "The experience of immigration",
        "Preview · open original publication"
      ],
      "ru": [
        "Опыт иммиграции",
        "Превью · открыть оригинальную публикацию"
      ],
      "ar": [
        "تجربة الهجرة",
        "معاينة · افتح المنشور الأصلي"
      ]
    }
  },
  {
    "chapter": "origin",
    "image": "/assets/recordings/hisArYLNszw-reviewed.jpg",
    "href": "https://www.youtube.com/watch?v=hisArYLNszw",
    "source": "YOUTUBE · ORIGINAL PUBLICATION",
    "text": {
      "he": [
        "ילדות בעוני והיחס לחומריות",
        "תצוגה מקדימה · לפרסום המקורי"
      ],
      "en": [
        "Growing up in poverty and attitudes to material things",
        "Preview · open original publication"
      ],
      "ru": [
        "Детство в бедности и отношение к материальному",
        "Превью · открыть оригинальную публикацию"
      ],
      "ar": [
        "النشأة في الفقر والنظرة إلى الماديات",
        "معاينة · افتح المنشور الأصلي"
      ]
    }
  },
  {
    "chapter": "starton",
    "image": "/assets/recordings/ZbJOUaNPmD8.jpg",
    "href": "https://www.youtube.com/watch?v=ZbJOUaNPmD8",
    "source": "YOUTUBE · ORIGINAL PUBLICATION",
    "text": {
      "he": [
        "StartOn בבית הנשיא",
        "תצוגה מקדימה · לפרסום המקורי"
      ],
      "en": [
        "StartOn at the President’s Residence",
        "Preview · open original publication"
      ],
      "ru": [
        "StartOn в резиденции президента",
        "Превью · открыть оригинальную публикацию"
      ],
      "ar": [
        "StartOn في مقر الرئيس",
        "معاينة · افتح المنشور الأصلي"
      ]
    }
  },
  {
    "chapter": "starton",
    "image": "/assets/recordings/3u9j0U6ugf0-reviewed.jpg",
    "href": "https://www.youtube.com/watch?v=3u9j0U6ugf0",
    "source": "YOUTUBE · ORIGINAL PUBLICATION",
    "text": {
      "he": [
        "מתחם טכנולוגי בשכונות מצוקה",
        "תצוגה מקדימה · לפרסום המקורי"
      ],
      "en": [
        "Technology spaces in underserved neighborhoods",
        "Preview · open original publication"
      ],
      "ru": [
        "Технологические пространства в неблагополучных районах",
        "Превью · открыть оригинальную публикацию"
      ],
      "ar": [
        "مساحات تقنية في الأحياء المحرومة",
        "معاينة · افتح المنشور الأصلي"
      ]
    }
  },
  {
    "chapter": "music",
    "image": "/assets/recordings/tL8ofb9d2dY.webp",
    "href": "https://www.youtube.com/watch?v=tL8ofb9d2dY",
    "source": "YOUTUBE · ORIGINAL PUBLICATION",
    "text": {
      "he": [
        "Pimp My Vibe · פרק 1",
        "תצוגה מקדימה · לפרסום המקורי"
      ],
      "en": [
        "Pimp My Vibe · Episode 1",
        "Preview · open original publication"
      ],
      "ru": [
        "Pimp My Vibe · выпуск 1",
        "Превью · открыть оригинальную публикацию"
      ],
      "ar": [
        "Pimp My Vibe · الحلقة 1",
        "معاينة · افتح المنشور الأصلي"
      ]
    }
  },
  {
    "chapter": "music",
    "image": "/assets/recordings/aFGLZHqwAXw.jpg",
    "href": "https://www.youtube.com/watch?v=aFGLZHqwAXw",
    "source": "YOUTUBE · ORIGINAL PUBLICATION",
    "text": {
      "he": [
        "СупаПорп · NAWAN & Papipablo",
        "תצוגה מקדימה · לפרסום המקורי"
      ],
      "en": [
        "СупаПорп · NAWAN & Papipablo",
        "Preview · open original publication"
      ],
      "ru": [
        "СупаПорп · NAWAN & Papipablo",
        "Превью · открыть оригинальную публикацию"
      ],
      "ar": [
        "СупаПорп · NAWAN & Papipablo",
        "معاينة · افتح المنشور الأصلي"
      ]
    }
  },
  {
    "chapter": "music",
    "image": "/assets/recordings/DYGmSk2Pyms-reviewed.jpg",
    "href": "https://www.youtube.com/watch?v=DYGmSk2Pyms",
    "source": "YOUTUBE · ORIGINAL PUBLICATION",
    "text": {
      "he": [
        "כולם מוכנים? · ראפ ישראלי",
        "תצוגה מקדימה · לפרסום המקורי"
      ],
      "en": [
        "Everybody ready? · Israeli rap",
        "Preview · open original publication"
      ],
      "ru": [
        "Все готовы? · израильский рэп",
        "Превью · открыть оригинальную публикацию"
      ],
      "ar": [
        "هل الجميع مستعد؟ · راب إسرائيلي",
        "معاينة · افتح المنشور الأصلي"
      ]
    }
  },
  {
    "chapter": "music",
    "image": "/assets/recordings/jY4GcUNVOQg-reviewed.jpg",
    "href": "https://www.youtube.com/watch?v=jY4GcUNVOQg",
    "source": "YOUTUBE · ORIGINAL PUBLICATION",
    "text": {
      "he": [
        "חצופה · היפ הופ",
        "תצוגה מקדימה · לפרסום המקורי"
      ],
      "en": [
        "Hatzufa · hip hop",
        "Preview · open original publication"
      ],
      "ru": [
        "Hatzufa · хип-хоп",
        "Превью · открыть оригинальную публикацию"
      ],
      "ar": [
        "Hatzufa · هيب هوب",
        "معاينة · افتح المنشور الأصلي"
      ]
    }
  }
];

const streamItem = (chapter, image, href, source, text) => ({ chapter, image, href, source, text });

const streamScenes = [
  streamItem('origin', '/assets/igor-hero-storm-20260715.webp', '/igor-vepretski/', '7YA ORIGINAL · PERSONAL PORTRAIT', {
    he: ['האדם בפריים פתוח', 'דיוקן אישי שמכניס אותנו למסע לפני ההקשר.'],
    en: ['The person in an open frame', 'A personal portrait that enters the journey before the context.'],
    ru: ['Человек в открытом кадре', 'Личный портрет, который вводит в путь до контекста.'],
    ar: ['الإنسان في إطار مفتوح', 'صورة شخصية تفتح الطريق قبل السياق.']
  }),
  streamItem('service', '/assets/personal-hero-20260716/igor-public-service.webp', '/talk/', '7YA ORIGINAL · PUBLIC SERVICE', {
    he: ['נוכחות בשירות הציבורי', 'עוד שכבה של עבודה, אחריות וקול שנבנה בשטח.'],
    en: ['Presence in public service', 'Another layer of work, responsibility and a voice built in the field.'],
    ru: ['Присутствие в общественной службе', 'Ещё один слой работы, ответственности и голоса, созданного в поле.'],
    ar: ['الحضور في الخدمة العامة', 'طبقة أخرى من العمل والمسؤولية والصوت الذي بُني في الميدان.']
  }),
  streamItem('origin', '/assets/infostory/01-origins.webp', '/igor-vepretski/', '7YA ORIGINAL · INFOSTORY', {
    he: ['01 · מקורות', 'הפרק הראשון של האלבום: מאיפה מתחילים לספר אדם?'],
    en: ['01 · Origins', 'The first chapter of the album: where does a person story begin?'],
    ru: ['01 · Истоки', 'Первая глава альбома: с чего начинается история человека?'],
    ar: ['01 · الجذور', 'الفصل الأول من الألبوم: من أين تبدأ قصة الإنسان؟']
  }),
  streamItem('voice', '/assets/infostory/02-public-voice.webp', '/media/', '7YA ORIGINAL · INFOSTORY', {
    he: ['02 · קול ציבורי', 'המדיה היא גם במה, וגם דרך להישאר בשיחה.'],
    en: ['02 · Public voice', 'Media is both a stage and a way to stay in the conversation.'],
    ru: ['02 · Публичный голос', 'Медиа — это и сцена, и способ оставаться в разговоре.'],
    ar: ['02 · الصوت العام', 'الإعلام منصة وطريقة للبقاء داخل الحوار.']
  }),
  streamItem('music', '/assets/infostory/03-creator-night.webp', '/media/', '7YA ORIGINAL · INFOSTORY', {
    he: ['03 · לילה של יצירה', 'החיים אינם רק תפקידים; יש בהם גם קצב, ניסוי ודמיון.'],
    en: ['03 · Creator night', 'Life is not only roles; it also has rhythm, experiment and imagination.'],
    ru: ['03 · Ночь творчества', 'Жизнь — это не только роли, но и ритм, эксперимент и воображение.'],
    ar: ['03 · ليلة إبداع', 'الحياة ليست أدواراً فقط؛ فيها إيقاع وتجربة وخيال.']
  }),
  streamItem('research', '/assets/infostory/04-force-system.webp', '/research/', '7YA ORIGINAL · INFOSTORY', {
    he: ['04 · כוח ומערכת', 'השאלה שמחברת בין החוויה האישית לעבודה המחקרית.'],
    en: ['04 · Force and system', 'The question connecting personal experience with research work.'],
    ru: ['04 · Сила и система', 'Вопрос, соединяющий личный опыт с исследовательской работой.'],
    ar: ['04 · القوة والنظام', 'السؤال الذي يربط التجربة الشخصية بالبحث.']
  }),
  streamItem('research', '/assets/research-original-20261210/resonant-self-cover.jpg', '/research/', '7YA ORIGINAL · RESEARCH COVER', {
    he: ['העצמי המהדהד', 'פריים מתוך שכבת המחקר והכתיבה של 7YA.'],
    en: ['The resonant self', 'A frame from the 7YA research and writing layer.'],
    ru: ['Резонирующее «я»', 'Кадр из исследовательского и авторского слоя 7YA.'],
    ar: ['الذات الرنانة', 'إطار من طبقة البحث والكتابة في 7YA.']
  }),
  streamItem('research', '/assets/research-original-20261210/strategic-sedation-manuscript.jpg', '/research/', '7YA ORIGINAL · MANUSCRIPT', {
    he: ['כתב יד אסטרטגי', 'המחקר נשאר מחובר לחומר שממנו הוא נבנה.'],
    en: ['Strategic manuscript', 'Research stays connected to the material from which it is built.'],
    ru: ['Стратегическая рукопись', 'Исследование остаётся связано с материалом, из которого создано.'],
    ar: ['مخطوط استراتيجي', 'يبقى البحث مرتبطاً بالمادة التي بُني منها.']
  }),
  streamItem('research', '/assets/research-original-20261210/strategic-sedation-release.jpg', '/research/', '7YA ORIGINAL · PUBLICATION RELEASE', {
    he: ['פרסום יוצא לאור', 'עוד נקודת כניסה לרעיונות, למסמכים ולשאלות הפתוחות.'],
    en: ['A publication released', 'Another entry point to ideas, documents and open questions.'],
    ru: ['Публикация выходит', 'Ещё одна точка входа в идеи, документы и открытые вопросы.'],
    ar: ['إصدار منشور', 'مدخل آخر إلى الأفكار والوثائق والأسئلة المفتوحة.']
  }),
  streamItem('research', '/assets/research-original-20261210/supernoah-carousel-01-ark.jpg', '/research/', '7YA ORIGINAL · SUPERNOAH', {
    he: ['SUPERNOAH · ארכיון', 'מערכת רעיונית מוצגת דרך חומר חזותי, לא רק דרך טקסט.'],
    en: ['SUPERNOAH · The ark', 'An idea system shown through visual material, not text alone.'],
    ru: ['SUPERNOAH · Ковчег', 'Система идей показана через визуальный материал, а не только текст.'],
    ar: ['SUPERNOAH · الفلك', 'منظومة أفكار تُعرض عبر مادة بصرية، لا النص وحده.']
  }),
  streamItem('research', '/assets/research-original-20261210/supernoah-carousel-03-preservation.jpg', '/research/', '7YA ORIGINAL · SUPERNOAH', {
    he: ['SUPERNOAH · שימור', 'פריים נוסף מתוך סדרת המקורות החזותיים.'],
    en: ['SUPERNOAH · Preservation', 'Another frame from the visual source series.'],
    ru: ['SUPERNOAH · Сохранение', 'Ещё один кадр из серии визуальных источников.'],
    ar: ['SUPERNOAH · الحفظ', 'إطار آخر من سلسلة المصادر البصرية.']
  }),
  streamItem('research', '/assets/research-original-20261210/supernoah-carousel-04-verification.jpg', '/research/', '7YA ORIGINAL · SUPERNOAH', {
    he: ['SUPERNOAH · אימות', 'המקור החזותי פותח דלת לשאלת האימות.'],
    en: ['SUPERNOAH · Verification', 'The visual source opens a door to the question of verification.'],
    ru: ['SUPERNOAH · Проверка', 'Визуальный источник открывает вопрос о проверке.'],
    ar: ['SUPERNOAH · التحقق', 'المصدر البصري يفتح سؤال التحقق.']
  }),
  streamItem('research', '/assets/research-original-20261210/supernoah-carousel-05-flood.jpg', '/research/', '7YA ORIGINAL · SUPERNOAH', {
    he: ['SUPERNOAH · מבול', 'הסיפור המחקרי מתרחב מעבר למסך הראשון.'],
    en: ['SUPERNOAH · Flood', 'The research story expands beyond the first screen.'],
    ru: ['SUPERNOAH · Потоп', 'Исследовательская история выходит за пределы первого экрана.'],
    ar: ['SUPERNOAH · الطوفان', 'القصة البحثية تتجاوز الشاشة الأولى.']
  }),
  streamItem('research', '/assets/research-original-20261210/supernoah-carousel-06-layers.jpg', '/research/', '7YA ORIGINAL · SUPERNOAH', {
    he: ['SUPERNOAH · שכבות', 'רעיונות, זיכרון ומערכת בתוך אותו אלבום.'],
    en: ['SUPERNOAH · Layers', 'Ideas, memory and system inside the same album.'],
    ru: ['SUPERNOAH · Слои', 'Идеи, память и система внутри одного альбома.'],
    ar: ['SUPERNOAH · طبقات', 'الأفكار والذاكرة والنظام داخل الألبوم نفسه.']
  }),
  streamItem('research', '/assets/research-original-20261210/supernoah-carousel-07-return.jpg', '/research/', '7YA ORIGINAL · SUPERNOAH', {
    he: ['SUPERNOAH · חזרה', 'המסלול חוזר תמיד מן הרעיון אל האדם.'],
    en: ['SUPERNOAH · Return', 'The route always returns from the idea to the person.'],
    ru: ['SUPERNOAH · Возвращение', 'Маршрут всегда возвращается от идеи к человеку.'],
    ar: ['SUPERNOAH · Возвращение', 'المسار يعود دائماً من الفكرة إلى الإنسان.']
  }),
  streamItem('origin', '/assets/us-archive-20261209/welcome-1200.webp', '/media/', 'US ARCHIVE · PUBLIC ASSET', {
    he: ['אמריקה · כניסה לארכיון', 'פריים מתוך שכבת מיאמי וארצות הברית במסע החיים.'],
    en: ['America · archive entry', 'A frame from the Miami and United States layer of the life journey.'],
    ru: ['Америка · вход в архив', 'Кадр из слоя Майами и США в жизненном пути.'],
    ar: ['أمريكا · مدخل الأرشيف', 'إطار من طبقة ميامي والولايات المتحدة في مسار الحياة.']
  }),
  streamItem('origin', '/assets/us-archive-20261209/beach-1194.webp', '/media/', 'US ARCHIVE · PUBLIC ASSET', {
    he: ['אמריקה · מרחב פתוח', 'הארכיון מתעד גם את המקומות שבהם הסיפור קיבל מרחק.'],
    en: ['America · open space', 'The archive also records the places where the story gained distance.'],
    ru: ['Америка · открытое пространство', 'Архив хранит места, где история получила дистанцию.'],
    ar: ['أمريكا · مساحة مفتوحة', 'يحفظ الأرشيف أيضاً الأماكن التي اكتسبت فيها القصة مسافة.']
  }),
  streamItem('origin', '/assets/us-archive-20261209/times-square-761.webp', '/media/', 'US ARCHIVE · PUBLIC ASSET', {
    he: ['אמריקה · עיר בתנועה', 'פריים שמוסיף קנה מידה למסע האישי.'],
    en: ['America · a city in motion', 'A frame that adds scale to the personal journey.'],
    ru: ['Америка · город в движении', 'Кадр, который добавляет масштаба личному пути.'],
    ar: ['أمريكا · مدينة متحركة', 'إطار يضيف مقياساً إلى الرحلة الشخصية.']
  }),
  streamItem('now', '/assets/igor-hero-storm-20260715.webp', '/igor-vepretski/', '7YA ORIGINAL · PERSONAL PORTRAIT', {
    he: ['החיים גם במזג אוויר קשה', 'דיוקן נוסף של האדם שממשיך לבנות בתוך המציאות.'],
    en: ['Life in difficult weather too', 'Another portrait of the person who keeps building inside reality.'],
    ru: ['Жизнь и в трудную погоду', 'Ещё один портрет человека, который продолжает строить внутри реальности.'],
    ar: ['الحياة في الطقس الصعب أيضاً', 'صورة أخرى للإنسان الذي يواصل البناء داخل الواقع.']
  }),
  streamItem('now', '/assets/igor-hero-storm-20260716.webp', '/igor-vepretski/', '7YA ORIGINAL · PERSONAL PORTRAIT', {
    he: ['הפרק שנכתב עכשיו', 'האלבום נשאר חי גם אחרי שהעמוד נטען.'],
    en: ['The chapter being written now', 'The album stays alive after the page has loaded.'],
    ru: ['Глава, которая пишется сейчас', 'Альбом остаётся живым после загрузки страницы.'],
    ar: ['الفصل الذي يُكتب الآن', 'يبقى الألبوم حياً بعد تحميل الصفحة.']
  }),
  streamItem('voice', '/assets/recordings/v7158BaZkiQ.webp', 'https://www.youtube.com/watch?v=v7158BaZkiQ', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['פריים מתוך שיחה ציבורית', 'פותחים את המקור כדי לשמוע את ההקשר המלא.'],
    en: ['Frame from a public conversation', 'Open the source to hear the full context.'],
    ru: ['Кадр из публичного разговора', 'Откройте источник, чтобы услышать полный контекст.'],
    ar: ['إطار من حوار عام', 'افتح المصدر لسماع السياق الكامل.']
  }),
  streamItem('voice', '/assets/recordings/0O3tpLwJg4Y.jpg', 'https://www.youtube.com/watch?v=0O3tpLwJg4Y', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['עוד קול מן הארכיון', 'פריים ציבורי שמוביל אל הווידאו המלא.'],
    en: ['Another voice from the archive', 'A public frame leading to the full video.'],
    ru: ['Ещё один голос из архива', 'Публичный кадр, ведущий к полному видео.'],
    ar: ['صوت آخر من الأرشيف', 'إطار عام يقود إلى الفيديو الكامل.']
  }),
  streamItem('voice', '/assets/recordings/0WXNQrnXWoU.jpg', 'https://www.youtube.com/watch?v=0WXNQrnXWoU', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['המדיה ממשיכה לנוע', 'לא עוד תקציר — עוד נקודת כניסה למקור.'],
    en: ['The media keeps moving', 'Not another summary — another entry point to the source.'],
    ru: ['Медиа продолжает двигаться', 'Не ещё одно резюме, а ещё одна точка входа в источник.'],
    ar: ['الإعلام يواصل الحركة', 'ليست خلاصة أخرى، بل مدخل آخر إلى المصدر.']
  }),
  streamItem('voice', '/assets/recordings/5qxA4hgUhV8.jpg', 'https://www.youtube.com/watch?v=5qxA4hgUhV8', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['הסיפור נשמע גם דרך אחרים', 'כל מקור מוסיף זווית, זמן וקהל.'],
    en: ['The story is also heard through others', 'Each source adds a perspective, time and audience.'],
    ru: ['История звучит и через других', 'Каждый источник добавляет перспективу, время и аудиторию.'],
    ar: ['تُسمع القصة أيضاً عبر الآخرين', 'كل مصدر يضيف زاوية وزمناً وجمهوراً.']
  }),
  streamItem('voice', '/assets/recordings/ASlpxqylMSg.jpg', 'https://www.youtube.com/watch?v=ASlpxqylMSg', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['תיעוד שנשאר פתוח', 'הצופה יכול לעבור מן הפריים אל המקור החיצוני.'],
    en: ['A record left open', 'The viewer can move from the frame to the external source.'],
    ru: ['Открытая запись', 'Зритель может перейти от кадра к внешнему источнику.'],
    ar: ['سجل مفتوح', 'يمكن للمشاهد الانتقال من الإطار إلى المصدر الخارجي.']
  }),
  streamItem('research', '/assets/recordings/against-all-odds-book-cover.webp', '/research/', '7YA ORIGINAL · READING TRACE', {
    he: ['קריאת נגד הסיכויים', 'גם הספרים וההשפעות שמאחורי העבודה מקבלים מקום.'],
    en: ['Reading against the odds', 'The books and influences behind the work also have a place.'],
    ru: ['Чтение вопреки обстоятельствам', 'Книги и влияния за работой тоже получают место.'],
    ar: ['قراءة رغم الصعاب', 'للكتب والتأثيرات خلف العمل مكان أيضاً.']
  }),
  streamItem('voice', '/assets/recordings/D_vPqEwVPOE.jpg', 'https://www.youtube.com/watch?v=D_vPqEwVPOE', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['פריים נוסף, מקור פתוח', 'המסלול בנוי מהצטברות של רגעים ולא מרגע יחיד.'],
    en: ['Another frame, an open source', 'The route is built from accumulated moments, not one moment.'],
    ru: ['Ещё один кадр, открытый источник', 'Маршрут строится из накопленных моментов, а не одного момента.'],
    ar: ['إطار آخر، مصدر مفتوح', 'المسار مبني من لحظات متراكمة لا من لحظة واحدة.']
  }),
  streamItem('voice', '/assets/recordings/K2w_U45Q6ic.webp', 'https://www.youtube.com/watch?v=K2w_U45Q6ic', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['הקשר לפני המסקנה', 'עוד מקור לצפייה, הקשבה ובדיקה.'],
    en: ['Context before conclusion', 'Another source for viewing, listening and checking.'],
    ru: ['Контекст до вывода', 'Ещё один источник для просмотра, слушания и проверки.'],
    ar: ['السياق قبل النتيجة', 'مصدر آخر للمشاهدة والاستماع والتحقق.']
  }),
  streamItem('voice', '/assets/recordings/R58T4DQu33w.jpg', 'https://www.youtube.com/watch?v=R58T4DQu33w', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['הארכיון אינו שקט', 'כל פריים מאפשר להמשיך אל שיחה, הופעה או עדות.'],
    en: ['The archive is not silent', 'Each frame lets the visitor continue to a conversation, performance or record.'],
    ru: ['Архив не молчит', 'Каждый кадр ведёт к разговору, выступлению или записи.'],
    ar: ['الأرشيف ليس صامتاً', 'كل إطار يواصل الطريق إلى حوار أو أداء أو سجل.']
  }),
  streamItem('voice', '/assets/recordings/SOpAglwkJ8I.jpg', 'https://www.youtube.com/watch?v=SOpAglwkJ8I', 'PUBLIC VIDEO · SOURCE-LINKED', {
    he: ['עוד שער אל המדיה', 'האתר משאיר את המקור במרחק של לחיצה.'],
    en: ['Another doorway to media', 'The site keeps the source one click away.'],
    ru: ['Ещё одна дверь в медиа', 'Сайт оставляет источник на расстоянии одного клика.'],
    ar: ['بوابة أخرى إلى الإعلام', 'يبقي الموقع المصدر على بعد نقرة واحدة.']
  })
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));
}

function localizePath(locale, href) {
  if (!href.startsWith('/') || locale === 'he' || href.startsWith('/' + locale + '/')) return href;
  return '/' + locale + href;
}

function textFor(scene, locale) {
  return scene.text[locale] || scene.text.en;
}



const streamCopy = {
  he: { eyebrow: 'MEDIA STREAM · זרם המדיה', title: 'עוד חיים נכנסים לגלילה.', intro: 'זהו זרם נוסף של נכסים חזותיים שכבר קיימים בארכיון 7YA — דיוקנאות, אמריקה, מחקר ופריימים ציבוריים. כל כרטיס משאיר את ההקשר או את המקור פתוח.', nav: 'זרם מדיה', external: 'למקור הציבורי ↗', internal: 'להמשך המסע ↗' },
  en: { eyebrow: 'MEDIA STREAM · MORE OF THE LIFE ALBUM', title: 'More life enters the scroll.', intro: 'An additional stream of visual assets already present in the 7YA archive — portraits, America, research and public frames. Every card keeps the context or source open.', nav: 'Media stream', external: 'Open public source ↗', internal: 'Continue the journey ↗' },
  ru: { eyebrow: 'MEDIA STREAM · ПОТОК МЕДИА', title: 'В ленту входит ещё больше жизни.', intro: 'Дополнительный поток визуальных материалов, уже находящихся в архиве 7YA: портреты, Америка, исследования и публичные кадры. Каждый кадр сохраняет контекст или источник открытым.', nav: 'Поток медиа', external: 'Открыть публичный источник ↗', internal: 'Продолжить путь ↗' },
  ar: { eyebrow: 'MEDIA STREAM · تدفق الوسائط', title: 'المزيد من الحياة يدخل إلى التمرير.', intro: 'تدفق إضافي من المواد البصرية الموجودة في أرشيف 7YA: صور شخصية وأمريكا وأبحاث وإطارات عامة. كل بطاقة تُبقي السياق أو المصدر مفتوحاً.', nav: 'تدفق الوسائط', external: 'فتح المصدر العام ↗', internal: 'متابعة الرحلة ↗' }
};

const archiveSearchCopy = {
  he: ['חיפוש באלבום החיים', 'חפשו שם, נושא או רגע…', 'לא נמצאו פריטים. נסו חיפוש אחר.'],
  en: ['Search the life album', 'Search a name, topic or moment…', 'No matching items. Try another search.'],
  ru: ['Поиск по альбому жизни', 'Имя, тема или момент…', 'Ничего не найдено. Попробуйте другой запрос.'],
  ar: ['البحث في ألبوم الحياة', 'ابحث عن اسم أو موضوع أو لحظة…', 'لا توجد نتائج. جرّب بحثاً آخر.']
};

function renderArchive(locale, archiveRecords) {
  const c = archiveCopy[locale];
  const [searchLabel, searchPlaceholder, emptyLabel] = archiveSearchCopy[locale];
  const filterKeys = ['all', 'origin', 'service', 'starton', 'music', 'voice', 'now'].filter((key) =>
    key === 'all' || archiveRecords.some((record) => archiveChapterFor(record) === key)
  );
  const filters = filterKeys.map((key, index) =>
    '<button type="button" class="life-archive-filter" data-life-archive-filter="' + key + '" aria-pressed="' + (index === 0 ? 'true' : 'false') + '">' +
    escapeHtml(c.filters[key]) + '</button>'
  ).join('');
  const cards = archiveRecords.map((record, index) => {
    const title = record['caption_' + locale] || record.caption_en || record.alt || record.id;
    const chapter = archiveChapterFor(record);
    const source = record.source || record.src;
    const href = source.startsWith('/') ? localizePath(locale, source) : source;
    const rights = c.rights[record.rights] || c.rights['external-citation'];
    const kind = c.kinds[record.kind] || String(record.kind || '').toUpperCase();
    const date = record.date ? c.dated + record.date : c.undated;
    const note = record.rights === 'owned' ? c.noteOwned : record.rights === 'cc0' ? c.noteOpen : c.noteExternal;
    const credit = record.credit ? '<small class="life-archive-card-credit">' + escapeHtml(record.credit) + '</small>' : '';
    return '<a class="life-archive-card" data-life-archive-card data-archive-chapter="' + chapter + '" data-archive-id="' + escapeHtml(record.id) + '" href="' + escapeHtml(href) + '"' + (href.startsWith('http') ? ' target="_blank" rel="noreferrer"' : '') + '>' +
      '<span class="life-archive-card-media"><img src="' + escapeHtml(record.src) + '" alt="' + escapeHtml(title) + '" loading="' + (index < 3 ? 'eager' : 'lazy') + '" decoding="async"></span>' +
      '<span class="life-archive-card-body"><small>' + escapeHtml(rights + ' · ' + kind + ' · ' + date) + '</small><strong>' + escapeHtml(title) + '</strong><span>' + escapeHtml(note) + '</span>' + credit + '<em>' + escapeHtml(c.source) + ' ↗</em></span>' +
      '</a>';
  }).join('');
  return '<section class="life-archive-expansion" id="life-media-archive" data-life-media-archive data-total="' + archiveRecords.length + '" aria-labelledby="life-media-archive-title">' +
    '<header><p class="life-media-route-eyebrow">' + escapeHtml(c.eyebrow) + ' · <span data-life-archive-count>' + archiveRecords.length + '</span></p><h2 id="life-media-archive-title">' + escapeHtml(c.title) + '</h2><p>' + escapeHtml(c.intro) + '</p></header>' +
    '<label class="life-archive-search"><span>' + escapeHtml(searchLabel) + '</span><input type="search" data-life-archive-search autocomplete="off" placeholder="' + escapeHtml(searchPlaceholder) + '"></label>' +
    '<div class="life-archive-controls" role="group" aria-label="' + escapeHtml(c.nav) + '">' + filters + '</div>' +
    '<p class="life-archive-status" role="status" aria-live="polite"><strong data-life-archive-count>' + archiveRecords.length + '</strong> ' + escapeHtml(c.countSuffix) + '</p>' +
    '<p class="life-archive-empty" data-life-archive-empty hidden>' + escapeHtml(emptyLabel) + '</p>' +
    '<div class="life-archive-grid">' + cards + '</div>' +
    '</section>';
}



function renderStream(locale, streamRecords) {
  const c = streamCopy[locale];
  const cards = streamRecords.map((item, index) => {
    const [title, note] = textFor(item, locale);
    const href = escapeHtml(item.href.startsWith('/') ? localizePath(locale, item.href) : item.href);
    const external = item.href.startsWith('http');
    return '<a class="life-media-stream-card" href="' + href + '"' + (external ? ' target="_blank" rel="noreferrer"' : '') + '>' +
      '<span class="life-media-stream-media"><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(title) + '" loading="' + (index < 4 ? 'eager' : 'lazy') + '" decoding="async"></span>' +
      '<span class="life-media-stream-body"><small>' + escapeHtml(item.source) + '</small><strong>' + escapeHtml(title) + '</strong><span>' + escapeHtml(note) + '</span><em>' + escapeHtml(external ? c.external : c.internal) + '</em></span>' +
      '</a>';
  }).join('');
  return '<section class="life-media-stream" id="life-media-stream" aria-labelledby="life-media-stream-title">' +
    '<header><p class="life-media-route-eyebrow">' + escapeHtml(c.eyebrow) + ' · <span data-life-stream-count>' + streamRecords.length + '</span></p><h2 id="life-media-stream-title">' + escapeHtml(c.title) + '</h2><p>' + escapeHtml(c.intro) + '</p></header>' +
    '<div class="life-media-stream-grid">' + cards + '</div>' +
    '</section>';
}

const visitorRoutes = {
  "he": {
    "heading": "מה מסקרן אותך?",
    "items": [
      [
        "להכיר את האדם",
        "החיים, השורשים והדרך",
        "#life-media-origin"
      ],
      [
        "לצפות ולהאזין",
        "סרטונים, ראיונות ומוזיקה",
        "/media/"
      ],
      [
        "להעמיק ולהבין",
        "רעיונות, מחקרים ומקורות",
        "/research/"
      ],
      [
        "להשתתף וליצור",
        "כלים ליצירה ופעולה",
        "/create/"
      ]
    ]
  },
  "en": {
    "heading": "What brings you here?",
    "items": [
      [
        "Meet the person",
        "Life, roots and the journey",
        "#life-media-origin"
      ],
      [
        "Watch and listen",
        "Videos, interviews and music",
        "/media/"
      ],
      [
        "Explore the ideas",
        "Research, ideas and sources",
        "/research/"
      ],
      [
        "Take part and create",
        "Tools for making and taking action",
        "/create/"
      ]
    ]
  },
  "ru": {
    "heading": "Что вам интересно?",
    "items": [
      [
        "Познакомиться с человеком",
        "Жизнь, корни и путь",
        "#life-media-origin"
      ],
      [
        "Смотреть и слушать",
        "Видео, интервью и музыка",
        "/media/"
      ],
      [
        "Разобраться глубже",
        "Исследования, идеи и источники",
        "/research/"
      ],
      [
        "Участвовать и создавать",
        "Инструменты для творчества и действий",
        "/create/"
      ]
    ]
  },
  "ar": {
    "heading": "ما الذي يثير اهتمامك؟",
    "items": [
      [
        "تعرّف على الإنسان",
        "الحياة والجذور والمسيرة",
        "#life-media-origin"
      ],
      [
        "شاهد واستمع",
        "فيديوهات ومقابلات وموسيقى",
        "/media/"
      ],
      [
        "تعمّق في الأفكار",
        "أبحاث وأفكار ومصادر",
        "/research/"
      ],
      [
        "شارك وابتكر",
        "أدوات للإبداع والعمل",
        "/create/"
      ]
    ]
  }
};

function renderVisitorRoutes(locale) {
  const { heading, items } = visitorRoutes[locale];
  const links = items.map(([title, description, href]) =>
    '<a class="life-visitor-link" href="' + escapeHtml(localizePath(locale, href)) + '"><strong>' +
    escapeHtml(title) + '</strong><span>' + escapeHtml(description) +
    '</span><span class="life-visitor-arrow" aria-hidden="true">↗</span></a>').join('');
  return '<nav class="life-visitor-routes" aria-labelledby="life-visitor-title"><h3 id="life-visitor-title">' +
    escapeHtml(heading) + '</h3><div class="life-visitor-grid">' + links + '</div></nav>';
}

function block(locale, archiveRecords, streamRecords, routeScenes) {
  const c = copy[locale];
  const chapterKeys = Object.keys(c.chapters);
  const chapterNav = chapterKeys.map((key) => {
    const item = c.chapters[key];
    return '<a href="#life-media-' + key + '"><span>' + item[0] + '</span><strong>' + item[1] + '</strong></a>';
  }).join('') + '<a href="#life-media-stream"><span>∞</span><strong>' + escapeHtml(streamCopy[locale].nav) + '</strong></a><a href="#life-media-archive"><span>+</span><strong>' + escapeHtml(archiveCopy[locale].nav) + '</strong></a>';

  const lanes = chapterKeys.map((key) => {
    const meta = c.chapters[key];
    const cards = routeScenes.filter((scene) => scene.chapter === key).map((scene, index) => {
      const [title, note] = textFor(scene, locale);
      const imageLoading = 'lazy';
      const metric = scene.metric ? '<strong class="life-media-metric">' + escapeHtml(scene.metric) + '</strong>' : '';
      const href = escapeHtml(scene.href.startsWith('/') ? localizePath(locale, scene.href) : scene.href);
      return '<a class="life-media-card" href="' + href + '"' + (scene.href.startsWith('http') ? ' target="_blank" rel="noreferrer"' : '') + '>' +
        '<span class="life-media-card-media"><img src="' + escapeHtml(scene.image) + '" alt="' + escapeHtml(title) + '" loading="' + imageLoading + '" decoding="async"></span>' +
        '<span class="life-media-card-body"><span class="life-media-card-meta"><small>' + escapeHtml(scene.source) + '</small>' + metric + '</span><strong>' + escapeHtml(title) + '</strong><span>' + escapeHtml(note) + '</span><em>' + escapeHtml(c.sourceLabel || 'Open source') + ' ↗</em></span>' +
        '</a>';
    }).join('');
    return '<section class="life-media-lane" id="life-media-' + key + '" aria-labelledby="life-media-' + key + '-title">' +
      '<header class="life-media-lane-head"><span>' + meta[0] + '</span><div><p>' + escapeHtml(meta[1]) + '</p><h3 id="life-media-' + key + '-title">' + escapeHtml(meta[2]) + '</h3><small>' + escapeHtml(meta[3]) + '</small></div><b>' + routeScenes.filter((scene) => scene.chapter === key).length + ' ' + (locale === 'he' ? 'סצנות' : locale === 'ru' ? 'сцены' : locale === 'ar' ? 'مشاهد' : 'scenes') + '</b></header>' +
      '<div class="life-media-grid">' + cards + '</div></section>';
  }).join('');

  const stream = renderStream(locale, streamRecords);
  const archive = renderArchive(locale, archiveRecords);
  const process = c.process.map((step) => '<a class="life-process-step" href="' + escapeHtml(localizePath(locale, step[4])) + '"><span>' + step[0] + '</span><strong>' + escapeHtml(step[1]) + '</strong><h3>' + escapeHtml(step[2]) + '</h3><p>' + escapeHtml(step[3]) + '</p><b>↗</b></a>').join('');
  const footerLinks = c.footerLinks.map((item) => '<a href="' + escapeHtml(localizePath(locale, item[1])) + '">' + escapeHtml(item[0]) + ' <b>↗</b></a>').join('');

  return '<section class="life-media-route" data-life-media-route id="life-media-route" dir="' + c.dir + '" aria-labelledby="life-media-route-title">' +
    '<div class="life-media-route-inner">' +
      '<header class="life-media-route-head"><p class="life-media-route-eyebrow">' + escapeHtml(c.eyebrow) + '</p><h2 id="life-media-route-title">' + escapeHtml(c.title) + '</h2><p>' + escapeHtml(c.intro) + '</p></header>' +
      renderVisitorRoutes(locale) +
      '<nav class="life-media-chapters" aria-label="Life Album chapters">' + chapterNav + '</nav>' +
      '<div class="life-media-lanes">' + lanes + '</div>' + stream + archive +
      '<section class="life-process" aria-labelledby="life-process-title"><header><p class="life-media-route-eyebrow">VISITOR PROCESS</p><h2 id="life-process-title">' + escapeHtml(c.processTitle) + '</h2><p>' + escapeHtml(c.processIntro) + '</p></header><div class="life-process-grid">' + process + '</div></section>' +
      '<footer class="life-media-footer"><h2>' + escapeHtml(c.footerTitle) + '</h2><div>' + footerLinks + '</div></footer>' +
    '</div></section>';
}

export async function installLifeMediaRoute(output) {
  const sourceStyle = path.join(process.cwd(), 'styles', styleName);
  const targetStyle = path.join(output, 'styles', styleName);
  const sourceScript = path.join(process.cwd(), 'scripts', scriptName);
  const targetScript = path.join(output, 'scripts', scriptName);
  const manifest = JSON.parse(await fs.readFile(path.join(process.cwd(), 'data', 'public-media.json'), 'utf8'));
  const routeScenes = [...scenes];
  const existingSources = new Set(routeScenes.map(scene => scene.href));
  const existingImages = new Set(routeScenes.map(scene => scene.image));
  for (const item of additionalThematicScenes) {
    if (existingSources.has(item.href) || existingImages.has(item.image)) continue;
    const relative = item.image.slice(1);
    if (!shouldCopyPublicSource(process.cwd(), path.join(process.cwd(), relative))) continue;
    const target = await fs.stat(path.join(output, relative)).catch(() => null);
    if (!target?.isFile() || target.size === 0) continue;
    routeScenes.push(item);
    existingSources.add(item.href);
    existingImages.add(item.image);
  }
  console.log('LIFE_MEDIA_THEMATIC: ' + (routeScenes.length - scenes.length) + ' additional source-linked frames');
  const sceneSources = new Set(routeScenes.map((scene) => scene.href).filter((href) => href.startsWith('http')));
  const sceneImages = new Set(routeScenes.map((scene) => scene.image));
  const archiveOrder = ['origin', 'service', 'starton', 'music', 'voice', 'now'];
  const archiveRecords = (manifest.records || [])
    .filter((record) => record && typeof record.src === 'string' && record.src.startsWith('/assets/') && !sceneSources.has(record.source) && !sceneImages.has(record.src))
    .sort((a, b) => archiveOrder.indexOf(archiveChapterFor(a)) - archiveOrder.indexOf(archiveChapterFor(b)));
  const usedRouteImages = new Set([...routeScenes.map((scene) => scene.image), ...archiveRecords.map((record) => record.src)]);
  const usedRouteSources = new Set([...sceneSources, ...archiveRecords.map(record => record.source).filter(source => typeof source === 'string' && source.startsWith('http'))]);
  // Never link private or withheld archive derivatives, even when tracked in Git.
  // Verify the actual public artifact, and deduplicate the stream itself.
  const streamRecords = [];
  for (const item of streamScenes) {
    if (!item?.image?.startsWith('/assets/') || usedRouteImages.has(item.image) || (item.href?.startsWith('http') && usedRouteSources.has(item.href))) continue;
    const relative = item.image.slice(1);
    if (!shouldCopyPublicSource(process.cwd(), path.join(process.cwd(), relative))) continue;
    const target = await fs.stat(path.join(output, relative)).catch(() => null);
    if (!target?.isFile() || target.size === 0) continue;
    usedRouteImages.add(item.image);
    if (item.href?.startsWith('http')) usedRouteSources.add(item.href);
    streamRecords.push(item);
  }
  console.log('LIFE_MEDIA_STREAM: ' + streamRecords.length + ' additional archive assets');

  await fs.copyFile(sourceStyle, targetStyle);
  await fs.mkdir(path.dirname(targetScript), { recursive: true });
  await fs.copyFile(sourceScript, targetScript);
  console.log('LIFE_MEDIA_ARCHIVE: ' + archiveRecords.length + ' additional catalog frames');

  for (const locale of locales) {
    const file = path.join(output, locale === 'he' ? 'index.html' : locale + '/index.html');
    let html = await fs.readFile(file, 'utf8');
    if (!html.includes('data-life-media-route')) {
      const markers = ['<section class="story" id="story"', '<details class="home-deep-archive"'];
      const marker = markers.find((candidate) => html.includes(candidate));
      const markerIndex = marker ? html.indexOf(marker) : -1;
      if (markerIndex < 0) throw new Error('Life media route missing archive marker for ' + locale);
      html = html.slice(0, markerIndex) + block(locale, archiveRecords, streamRecords, routeScenes) + html.slice(markerIndex);
    }
    if (!html.includes('data-life-media-route-style')) {
      html = html.replace('</head>', '<link rel="stylesheet" href="/styles/' + styleName + '?v=5" data-life-media-route-style></head>');
    }
    if (!html.includes('data-life-media-route-script')) {
      html = html.replace('</body>', '<script src="/scripts/' + scriptName + '?v=3" data-life-media-route-script defer></script></body>');
    }
    await fs.writeFile(file, html, 'utf8');
  }
}
