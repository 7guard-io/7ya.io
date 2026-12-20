import {selectChapterMoments,renderChapterMoments} from './life-chapter-moments-20261214.mjs';
import {renderLifeThreads,relatedLifeThreads,lifeThreadImages} from './life-thread-map.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { topLevelChildren } from './compact-personal-experience.mjs';
import { shouldCopyPublicSource } from './public-registry-output.mjs';
import {selectEditorialMoments} from './life-editorial-moments-20261213.mjs';

const styleName = 'life-media-route-20261213.css';
const scriptName = 'life-media-archive-20261213.js';
const locales = ['he', 'en', 'ru', 'ar'];

const copy = {
  he: {
    dir: 'rtl',
    eyebrow: 'אלבום החיים שלי · 1990 ועד היום',
    title: 'החיים אינם קו ישר.',
    intro: 'בחרו רגע מהדרך שלי. אפשר להתחיל בשכונה שבה גדלתי, לעלות איתי לבמה או לשמוע למה חזרתי לג׳סי כהן.',
    chapters: {
      origin: ['מקור', 'האדם לפני המערכת', 'חרקיב → בת ים → חולון'],
      service: ['שירות', 'אחריות במדים ומחוץ להם', 'ביטחון · משטרה · הנהגה'],
      starton: ['StartOn', 'מהסיפור לפעולה', 'הזדמנות לצעירים'],
      music: ['מוזיקה', 'קול, במה ושיתוף פעולה', 'יצירה שנשארת'],
      voice: ['קול ציבורי', 'להיכנס לשיחה', 'ראיונות · פוסטים · דיאלוג'],
      research: ['מחקר', 'לשאול, לבדוק, לבנות', 'זיכרון ציבורי וכלים'],
      impact: ['השפעה', 'כשהתוכן יוצא ממני', 'הפצה · קהל · עקבות'],
      now: ['עכשיו', 'הפרק שעדיין נכתב', '7YA · פעולה · קשר']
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
    eyebrow: 'My life album · 1990 to today',
    title: 'Life is never a straight line.',
    intro: 'Start in the neighborhood where I grew up, join me on stage or hear why I returned to Jesse Cohen.',
    chapters: {
      origin: ['ORIGIN', 'The person before the system', 'Kharkiv → Bat Yam → Holon'],
      service: ['SERVICE', 'Responsibility in uniform and beyond', 'Security · police · leadership'],
      starton: ['STARTON', 'From story to action', 'Opportunity for young people'],
      music: ['MUSIC', 'Voice, stage and collaboration', 'Creation that remains'],
      voice: ['PUBLIC VOICE', 'Enter the conversation', 'Interviews · posts · dialogue'],
      research: ['RESEARCH', 'Ask, check, build', 'Public memory and tools'],
      impact: ['IMPACT', 'When the work travels', 'Distribution · audience · traces'],
      now: ['NOW', 'The chapter still being written', '7YA · action · contact']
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
    eyebrow: 'Мой альбом · с 1990 года по сегодня',
    title: 'Жизнь не идёт по прямой.',
    intro: 'Загляните в район, где я вырос, выйдите со мной на сцену или узнайте, почему я вернулся в Джесси Коэн.',
    chapters: {
      origin: ['ИСТОКИ', 'Человек до системы', 'Харьков → Бат-Ям → Холон'],
      service: ['СЛУЖБА', 'Ответственность в форме и за её пределами', 'Безопасность · полиция · лидерство'],
      starton: ['STARTON', 'От истории к действию', 'Возможности для молодёжи'],
      music: ['МУЗЫКА', 'Голос, сцена и сотрудничество', 'Творчество, которое остаётся'],
      voice: ['ПУБЛИЧНЫЙ ГОЛОС', 'Войти в разговор', 'Интервью · посты · диалог'],
      research: ['ИССЛЕДОВАНИЯ', 'Спросить, проверить, построить', 'Память и инструменты'],
      impact: ['ВЛИЯНИЕ', 'Когда работа выходит наружу', 'Распространение · аудитория · следы'],
      now: ['СЕЙЧАС', 'Глава всё ещё пишется', '7YA · действие · связь']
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
    eyebrow: 'ألبوم حياتي · من 1990 إلى اليوم',
    title: 'الحياة لا تسير في خط مستقيم.',
    intro: 'ابدأ من الحي الذي نشأت فيه، أو رافقني إلى المسرح، أو اسمع لماذا عدت إلى جيسي كوهين.',
    chapters: {
      origin: ['البداية', 'الإنسان قبل النظام', 'خاركوف ← بات يام ← حولون'],
      service: ['الخدمة', 'المسؤولية بالزي وخارجه', 'الأمن · الشرطة · القيادة'],
      starton: ['STARTON', 'من القصة إلى الفعل', 'فرص للشباب'],
      music: ['الموسيقى', 'الصوت والمسرح والتعاون', 'إبداع يبقى'],
      voice: ['الصوت العام', 'الدخول إلى الحوار', 'مقابلات · منشورات · حوار'],
      research: ['البحث', 'اسأل، تحقّق، ابنِ', 'ذاكرة عامة وأدوات'],
      impact: ['الأثر', 'حين يخرج العمل إلى الناس', 'توزيع · جمهور · آثار'],
      now: ['الآن', 'فصل ما زال يُكتب', '7YA · فعل · تواصل']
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
    image: '/assets/recordings/2HGMUN2jDwQ.webp',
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
      ar: ['الحوار ما زال مفتوحاً', 'هنا مجال للرد واللقاء']
    }
  },
  {"chapter":"origin","image":"/assets/recordings/zB-Q1QawmZo.jpg","href":"https://www.youtube.com/watch?v=zB-Q1QawmZo","source":"Igor Vepretski · YouTube","text":{"he":["איך מרגישה הגירה","קטע אישי מהערוץ שלי"],"en":["What it feels like to immigrate","A personal clip from my channel"],"ru":["Как ощущается иммиграция","Личный фрагмент с моего канала"],"ar":["كيف تبدو تجربة الهجرة","مقطع شخصي من قناتي"]}},
  {"chapter":"voice","image":"/assets/recordings/XmJOj1vzBlQ.jpg","href":"https://www.youtube.com/watch?v=XmJOj1vzBlQ","source":"Igor Vepretski · Mishgal · 2025-01-14","text":{"he":["חינוך, חברה ופוליטיקה — שיחה עם משעל","19:20 · ראיון מלא"],"en":["Education, society and politics with Mishgal","19:20 · Full interview"],"ru":["Об образовании, обществе и политике с Мишгалем","19:20 · Полное интервью"],"ar":["حوار مع مشعال عن التعليم والمجتمع والسياسة","19:20 · المقابلة الكاملة"]}},
  {"chapter":"starton","image":"/assets/recordings/ZbJOUaNPmD8.jpg","href":"https://www.youtube.com/watch?v=ZbJOUaNPmD8","source":"Igor Vepretski · StartOn · upload 2026-09-24","text":{"he":["StartOn בבית הנשיא — מהארכיון","0:37 · תיעוד מהערוץ שלי"],"en":["StartOn at the President’s Residence, from the archive","0:37 · Footage from my channel"],"ru":["StartOn в резиденции президента: из архива","0:37 · Запись с моего канала"],"ar":["StartOn في مقر الرئيس، من الأرشيف","0:37 · تسجيل من قناتي"]}},
  {"chapter":"music","image":"/assets/recordings/g9sibxfsjys.jpg","href":"https://www.youtube.com/watch?v=g9sibxfsjys","source":"Igor Vepretski · 2023-10-23","text":{"he":["הרעיון לאלבום היפ־הופ עם נוער בסיכון","1:00 · רעיון ליצירה, לא טענה על השלמת המיזם"],"en":["An idea for a hip-hop album with young people at risk","1:00 · A creative idea, not a claim of completion"],"ru":["Идея хип-хоп-альбома с подростками в трудной ситуации","1:00 · Творческий замысел, а не утверждение о завершении"],"ar":["فكرة ألبوم هيب هوب مع شباب في ظروف صعبة","1:00 · فكرة إبداعية وليست ادعاء بإتمام المشروع"]}}
];


// Reviewed thematic selections from existing public source indexes. Local assets must pass the artifact gate below.
const additionalThematicScenes = [
  {"chapter":"starton","image":"/assets/recordings/R_zfXdJ5URU-portfolio.jpg","href":"https://www.youtube.com/watch?v=R_zfXdJ5URU","source":"YOUTUBE / ORIGINAL PUBLICATION","text":{"he":["StartOn — ראיון באולפן העולם הבוקר","לצפייה בפרסום המקורי"],"en":["StartOn — HaOlam HaBoker studio interview","Watch the original publication"],"ru":["StartOn — интервью в студии HaOlam HaBoker","Смотреть оригинальную публикацию"],"ar":["StartOn — مقابلة في استوديو HaOlam HaBoker","شاهد المنشور الأصلي"]}},
  {"chapter":"starton","image":"/assets/recordings/s6aTBikwhKk-portfolio.jpg","href":"https://www.youtube.com/watch?v=s6aTBikwhKk","source":"YOUTUBE / ORIGINAL PUBLICATION","text":{"he":["ערוץ 14 — חלל אינטראקטיבי לנוער בסיכון","לצפייה בפרסום המקורי"],"en":["Channel 14 — an interactive space for at-risk youth","Watch the original publication"],"ru":["14-й канал — интерактивное пространство для подростков группы риска","Смотреть оригинальную публикацию"],"ar":["القناة 14 — مساحة تفاعلية للشباب المعرضين للخطر","شاهد المنشور الأصلي"]}},
  {"chapter":"voice","image":"/assets/recordings/3XxoBtSL2pg-portfolio.jpg","href":"https://www.youtube.com/watch?v=3XxoBtSL2pg","source":"YOUTUBE / ORIGINAL PUBLICATION","text":{"he":["ראיון נוסף על הונאת קשישים","לצפייה בפרסום המקורי"],"en":["Another interview about fraud against older people","Watch the original publication"],"ru":["Ещё одно интервью о мошенничестве против пожилых","Смотреть оригинальную публикацию"],"ar":["مقابلة أخرى عن الاحتيال على كبار السن","شاهد المنشور الأصلي"]}},
  {"chapter":"now","image":"/assets/recordings/5SFPoRsI7U8-portfolio.jpg","href":"https://www.youtube.com/watch?v=5SFPoRsI7U8","source":"YOUTUBE / ORIGINAL PUBLICATION","text":{"he":["תושבי עפולה נרתמים לתרומות — תיעוד קהילתי","לצפייה בפרסום המקורי"],"en":["Afula residents mobilize donations — community footage","Watch the original publication"],"ru":["Жители Афулы собирают пожертвования — репортаж","Смотреть оригинальную публикацию"],"ar":["سكان العفولة يحشدون التبرعات — توثيق مجتمعي","شاهد المنشور الأصلي"]}},
  {"chapter":"now","image":"/assets/recordings/2Dk1J4y-CXs-portfolio.jpg","href":"https://www.youtube.com/watch?v=2Dk1J4y-CXs","source":"YOUTUBE / ORIGINAL PUBLICATION","text":{"he":["יצירת תוכן שיווקי — נופש בישראל","לצפייה בפרסום המקורי"],"en":["Marketing content — a holiday in Israel","Watch the original publication"],"ru":["Маркетинговый контент — отдых в Израиле","Смотреть оригинальную публикацию"],"ar":["محتوى تسويقي — عطلة في إسرائيل","شاهد المنشور الأصلي"]}},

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
    ar: ['SUPERNOAH · العودة', 'المسار يعود دائماً من الفكرة إلى الإنسان.']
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
  streamItem('service', '/assets/us-archive-20261209/times-square-761.webp', '/journey/#us-archive', 'US ARCHIVE · PUBLIC ASSET', {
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

function renderArchive(locale, archiveRecords, promotedImages = new Set()) {
  const c = archiveCopy[locale];
  const filterKeys = ['all', 'origin', 'service', 'starton', 'music', 'voice', 'now'].filter((key) =>
    key === 'all' || archiveRecords.some((record) => archiveChapterFor(record) === key)
  );
  const filters = filterKeys.map((key, index) =>
    '<button type="button" class="life-archive-filter" data-life-archive-filter="' + key + '" aria-pressed="' + (index === 0 ? 'true' : 'false') + '">' +
    escapeHtml(c.filters[key]) + '</button>'
  ).join('');
  const cards = archiveRecords.map((record) => {
    const title = record['caption_' + locale] || record.caption_en || (locale === 'he' && record.alt) || record.id;
    const chapter = archiveChapterFor(record);
    const source = record.source || record.src;
    const href = source.startsWith('/') && !source.startsWith('/assets/') ? localizePath(locale, source) : source;
    const rights = c.rights[record.rights] || c.rights['external-citation'];
    const kind = c.kinds[record.kind] || String(record.kind || '').toUpperCase();
    const date = record.date ? c.dated + record.date : c.undated;
    const note = record.rights === 'owned' ? c.noteOwned : record.rights === 'cc0' ? c.noteOpen : c.noteExternal;
    const credit = record.credit ? '<small class="life-archive-card-credit">' + escapeHtml(record.credit) + '</small>' : '';
    return '<a class="life-archive-card" data-life-archive-card data-archive-chapter="' + chapter + '" data-archive-id="' + escapeHtml(record.id) + '" href="' + escapeHtml(href) + '"' + (href.startsWith('http') ? ' target="_blank" rel="noreferrer"' : '') + '>' +
      (promotedImages.has(record.src) ? '' : '<span class="life-archive-card-media"><img src="' + escapeHtml(record.src) + '" alt="' + escapeHtml(title) + '" loading="lazy" decoding="async"></span>') +
      '<span class="life-archive-card-body"><small>' + escapeHtml(rights + ' · ' + kind + ' · ' + date) + '</small><strong>' + escapeHtml(title) + '</strong><span>' + escapeHtml(note) + '</span>' + credit + '<em>' + escapeHtml(c.source) + ' ↗</em></span>' +
      '</a>';
  }).join('');
  return '<section class="life-archive-expansion" id="life-media-archive" data-life-media-archive data-total="' + archiveRecords.length + '" aria-labelledby="life-media-archive-title">' +
    '<header><p class="life-media-route-eyebrow">' + escapeHtml(c.eyebrow) + ' · <span data-life-archive-count>' + archiveRecords.length + '</span></p><h2 id="life-media-archive-title">' + escapeHtml(c.title) + '</h2><p>' + escapeHtml(c.intro) + '</p></header>' +
    '<div class="life-archive-controls" role="group" aria-label="' + escapeHtml(c.nav) + '">' + filters + '</div>' +
    '<p class="life-archive-status"><strong data-life-archive-count>' + archiveRecords.length + '</strong> ' + escapeHtml(c.countSuffix) + '</p>' +
    '<div class="life-archive-grid">' + cards + '</div>' +
    '</section>';
}



function renderStream(locale, streamRecords, promotedImages = new Set()) {
  const c = streamCopy[locale];
  const cards = streamRecords.map((item) => {
    const [title, note] = textFor(item, locale);
    const href = escapeHtml(item.href.startsWith('/') ? localizePath(locale, item.href) : item.href);
    const external = item.href.startsWith('http');
    return '<a class="life-media-stream-card" href="' + href + '"' + (external ? ' target="_blank" rel="noreferrer"' : '') + '>' +
      (promotedImages.has(item.image) ? '' : '<span class="life-media-stream-media"><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(title) + '" loading="lazy" decoding="async"></span>') +
      '<span class="life-media-stream-body"><small>' + escapeHtml(item.source) + '</small><strong>' + escapeHtml(title) + '</strong><span>' + escapeHtml(note) + '</span><em>' + escapeHtml(external ? c.external : c.internal) + '</em></span>' +
      '</a>';
  }).join('');
  return '<section class="life-media-stream" id="life-media-stream" aria-labelledby="life-media-stream-title">' +
    '<header><p class="life-media-route-eyebrow">' + escapeHtml(c.eyebrow) + ' · <span data-life-stream-count>' + streamRecords.length + '</span></p><h2 id="life-media-stream-title">' + escapeHtml(c.title) + '</h2><p>' + escapeHtml(c.intro) + '</p></header>' +
    '<div class="life-media-stream-grid">' + cards + '</div>' +
    '</section>';
}


/* Public release IDs reviewed in the existing source registries.
 * These are distinct publication objects, not additional unique life events.
 * No raw Meta export, family post, invented thumbnail or metric is imported. */
const additionalPublicationLanes = {
  "s2cFUpNkVkI":"service","2Z0dnj9eWa4":"starton","HtQtsRF0tmw":"starton","ZqxzyLiC87k":"music","sQE6QZvJh9E":"music",
  '2104798440468728':'now','2540787639682821':'now','2880007062346246':'now','1570058141427278':'now',
  'DZL8R4mIsNx':'music','DTCDBnmjCwg':'research','DXp34xCjA6D':'music','DbsmmH6MJD9':'music','DJP8IEvC4GT':'music',
  '1747103464':'music','1606899778':'music','1723819112':'music','eIH_vuc1cO0':'voice',
  'DUtryxIDLQ2':'impact','DZxDp1UAO0k':'impact',
  '4LjSps93LnMe1c1uYIfb2L':'music','6Lay9tA6tw7YeCAuighg9L':'music','1724569427':'music'
};
const publicationCloseCopy = {he:'סגור נגן',en:'Close player',ru:'Закрыть плеер',ar:'إغلاق المشغل'};
const publicationCopy = {
  he:['עוד מהפרסומים שלי','לפרסום המקורי','פתיחת נגן חיצוני','תצוגה מקדימה של הפרסום','הנגן נטען רק לפי בקשה'],
  en:['More of my original publications','Original publication','Open external player','Original publication preview','Player loads only on request'],
  ru:['Другие мои публикации','Первоисточник','Открыть внешний плеер','Превью публикации','Плеер загружается только по запросу'],
  ar:['المزيد من منشوراتي الأصلية','المنشور الأصلي','فتح المشغل الخارجي','معاينة المنشور الأصلي','يتم تحميل المشغل عند الطلب فقط']
};
export function selectAdditionalPublications(rows, usedUrls) {
  const seen=new Set(usedUrls);
  return rows.flatMap(row=>{
    const chapter=additionalPublicationLanes[row.id];
    if(!chapter || seen.has(row.url) || !row.title || !row.evidence) return [];
    let url; try {url=new URL(row.url)} catch {return []}
    const id=String(row.id);
    if(url.protocol!=='https:' || url.username || url.password || url.port) return [];
    let image='',player='';
    if(row.platform==='Facebook' && /^\d+$/.test(id) && url.hostname==='www.facebook.com' && url.pathname.endsWith('/videos/'+id+'/') && row.evidence.includes('official Facebook video plugin')) {
      player='https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(url.href)+'&show_text=false';
    } else if(row.platform==='Instagram' && /^[A-Za-z0-9_-]+$/.test(id) && url.hostname==='www.instagram.com' && ['/p/'+id+'/','/reel/'+id+'/'].includes(url.pathname) && (row.evidence.includes('Official public Instagram embed') || row.evidence.includes('Official Instagram public embed matched exact object and uploader'))) {
      player=url.href+'embed/';
    } else if(row.platform==='YouTube' && /^[A-Za-z0-9_-]{11}$/.test(id) && url.href==='https://www.youtube.com/watch?v='+id && row.evidence.includes('decoded and reviewed')) {
      image='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
      player='https://www.youtube-nocookie.com/embed/'+id;
    } else if(row.platform==='Spotify' && /^[A-Za-z0-9]{22}$/.test(id) && url.hostname==='open.spotify.com' && ['/album/'+id,'/track/'+id].includes(url.pathname) && !url.search && !url.hash && row.evidence.includes('exact artwork decoded and reviewed')) {
      let art;try{art=new URL(row.image)}catch{return []}
      if(art.protocol!=='https:'||art.hostname!=='image-cdn-fa.spotifycdn.com'||art.username||art.password||art.port||art.search||art.hash||!/^\/image\/[a-f0-9]{40}$/.test(art.pathname))return [];
      image=art.href;
    } else if(row.platform==='Apple Music' && /^\d+$/.test(id) && url.hostname==='music.apple.com' && url.pathname.endsWith('/'+id) && row.evidence.includes('artwork decoded and reviewed')) {
      let art;try{art=new URL(row.image)}catch{return []}
      if(art.protocol!=='https:' || art.hostname!=='is1-ssl.mzstatic.com' || art.username || art.password || art.port) return [];
      image=art.href;
    } else return [];
    seen.add(row.url);
    return [{id,chapter,title:row.title,platform:row.platform,href:url.href,image,player}];
  });
}

// Reuse the precise Facebook editorial allowlist already used by chapter galleries,
// plus verified public owner uploads already admitted to the TikTok gallery.
const facebookChapterIds = {
  'DMG-159':'impact','DMG-045':'impact','DMG-308':'impact',
  'DMG-170':'music','DMG-046':'impact','DMG-068':'music','DMG-069':'voice','DMG-053':'now'
};
const publicationMetaCopy = {
  he:['פרסומים והפצות מהארכיון','פרסום שלי','הפצה חיצונית','צפיות','תצפית מתוארכת'],
  en:['Publications and distribution from the archive','My publication','External distribution','Views','Dated observation'],
  ru:['Публикации и распространение из архива','Моя публикация','Внешнее распространение','Просмотры','Данные на дату'],
  ar:['منشورات وتوزيع من الأرشيف','منشوري','توزيع خارجي','مشاهدات','رصد مؤرخ']
};
export function selectPublicDistribution(facebookRows, verifiedRows, usedUrls) {
  const seen=new Set(usedUrls);
  const results=[];
  for(const row of facebookRows){
    const chapter=facebookChapterIds[row.id];
    if(!chapter||seen.has(row.url)||row.platform!=='Facebook'||row.archive_only!==false||row.political!==false||row.source_class!=='public-url'||!row.title)continue;
    let url;try{url=new URL(row.url)}catch{continue}
    if(url.protocol!=='https:'||url.username||url.password||url.port||url.hostname!=='www.facebook.com'||!/^\/[\w.-]+\/videos\/(?:[^/]+\/)?\d+\/$/.test(url.pathname)||url.search||url.hash)continue;
    const external=/^external /i.test(row.relationship||'');
    if(!external&&!/^owned /i.test(row.relationship||''))continue;
    const views=Number.isFinite(row.metrics?.views)&&row.metrics.views>=0&&row.date==='captured 2026-08-20'?row.metrics.views:null;
    seen.add(row.url);
    results.push({id:row.id,chapter,title:row.title,platform:'Facebook',href:url.href,image:'',player:'https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(url.href)+'&show_text=false',external,views,observed:views!==null?'2026-08-20':''});
  }
  for(const row of verifiedRows){
    if(row.platform!=='TikTok'||row.owned!==true||row.archive_only===true||!row.title||seen.has(row.url)||row.verification?.checked_at!=='2026-12-04'||!row.verification?.method?.includes('matching player video ID'))continue;
    let url;try{url=new URL(row.url)}catch{continue}
    const id=url.pathname.match(/^\/@igor\.vepretski\/video\/(\d+)$/)?.[1];
    if(!id||row.id!=='tiktok-public-'+id||url.protocol!=='https:'||url.hostname!=='www.tiktok.com'||url.username||url.password||url.port||url.search||url.hash)continue;
    const views=Number.isFinite(row.metrics?.views)&&row.metrics.views>=0&&row.metric_as_of==='2026-12-04'?row.metrics.views:null;
    seen.add(row.url);
    results.push({id:row.id,chapter:'impact',title:row.title,platform:'TikTok',href:url.href,image:'',player:'https://www.tiktok.com/player/v1/'+id,external:false,views,observed:views!==null?row.metric_as_of:''});
  }
  // Facebook first, then higher observed views within TikTok. No cross-platform ranking.
  return results.sort((a,b)=>a.platform===b.platform?(b.views??-1)-(a.views??-1):a.platform==='Facebook'?-1:1);
}


// Exact public-channel metadata, dated 2026-12-06. Titles are source titles;
// native players require visitor action; no unreviewed stills or private media.
const furtherVideoChapters = {
  'HtQtsRF0tmw':'starton',
  'C0v8GwOoXoQ':'now','cScvxSNbutk':'now','d3Lz-UkVvr4':'music',
  'lLOTStCqRpI':'voice','BzKzKyicLE4':'voice','n9Xyx-96bNw':'now',
  'jE97U69fmEc':'music','Xsea3ePcDDw':'music','C_gIXXaeasI':'origin',
  'sQE6QZvJh9E':'music','aoV7Geh2Lus':'music','TkLu_dOWKB8':'music',
  '1xKnaonFb-4':'impact','zaMtD5ZrKF0':'origin','RZZ2SdCSGac':'origin',
  'yxa7rtDrnfs':'impact','xYkj997RRMg':'music',
  '2Z0dnj9eWa4':'starton','1Ml7kPWNU7w':'starton','c6ueWxKXNg0':'starton'
};
// These exact source IDs already have provider thumbnails in the public mixed-life archive.
// Give them a thematic home above the deep archive; do not count them as newly discovered.
const promotedChapterFilms = {
  'weuWv0tBt1U':'origin','ZRrVRuSF4cA':'origin',
  's2cFUpNkVkI':'service','RNWrGvipAqY':'music','M25mWyG7TLg':'music'
};
function chapterVideoId(value) {
  try {
    const u=new URL(value);
    if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
    const id=u.hostname==='youtu.be'?u.pathname.slice(1):
      ['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)?
        (u.pathname==='/watch'?u.searchParams.get('v'):/^\/(?:shorts|live|embed)\/([^/]+)$/.exec(u.pathname)?.[1]):null;
    return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:null;
  } catch {return null}
}
export function selectFurtherVideos(rows, usedUrls) {
  const seen=new Set(usedUrls);
  const seenIds=new Set([...seen].map(chapterVideoId).filter(Boolean));
  return rows.flatMap(row=>{
    const id=String(row.id||'');
    const promoted=Object.hasOwn(promotedChapterFilms,id);
    const chapter=promoted?promotedChapterFilms[id]:furtherVideoChapters[id];
    const priorReview=row.source==='YouTube via vidIQ'&&row.metadataSource==='YouTube via vidIQ'&&row.asOf==='2026-12-06';
    const exactReview=promoted&&(
      (row.metadataSource==='YouTube via vidIQ'&&row.metadataAsOf==='2026-12-06'&&row.source==='YouTube public counters'&&row.asOf==='2026-12-05')||
      (row.metadataSource==='vidIQ exact public video ID'&&row.metadataAsOf==='2026-12-08')
    );
    if(!chapter||row.platform!=='YouTube'||(!priorReview&&!exactReview)||row.archive_only===true||row.political===true||!row.title||!/^[A-Za-z0-9_-]{11}$/.test(id)||row.url!=='https://www.youtube.com/watch?v='+id||seen.has(row.url)||seenIds.has(id))return [];
    const datedMetric=priorReview||(row.source==='YouTube public counters'&&row.asOf==='2026-12-05');
    const views=datedMetric&&Number.isFinite(row.metrics?.views)&&row.metrics.views>=0?row.metrics.views:null;
    const published=/^\d{4}-\d{2}-\d{2}$/.test(row.date||'')?row.date:'';
    seen.add(row.url);seenIds.add(id);
    return [{id,chapter,title:row.title,platform:'YouTube',href:row.url,image:promoted?'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg':'',player:'https://www.youtube-nocookie.com/embed/'+id,views,observed:views!==null?row.asOf:'',published}];
  });
}

const editorialMetricLabels={
 he:{views:'צפיות',plays:'הפעלות',likes:'לייקים',comments:'תגובות',shares:'שיתופים',reactions:'תגובות רגשיות',likes_reactions:'תגובות רגשיות',impressions:'חשיפות',reach:'הגעה',saves:'שמירות'},
 en:{views:'views',plays:'plays',likes:'likes',comments:'comments',shares:'shares',reactions:'reactions',likes_reactions:'reactions',impressions:'impressions',reach:'reach',saves:'saves'},
 ru:{views:'просмотры',plays:'воспроизведения',likes:'лайки',comments:'комментарии',shares:'репосты',reactions:'реакции',likes_reactions:'реакции',impressions:'показы',reach:'охват',saves:'сохранения'},
 ar:{views:'مشاهدات',plays:'مرات التشغيل',likes:'إعجابات',comments:'تعليقات',shares:'مشاركات',reactions:'تفاعلات',likes_reactions:'تفاعلات',impressions:'مرات الظهور',reach:'الوصول',saves:'عمليات حفظ'}
};
// Preserve original publisher titles with their own language, not as translated interface copy.
// Explicitly reviewed original uploads: YouTube oEmbed matched @Igor.vepretski and exact IDs on 2026-12-14.
// Reuse the existing public metadata, but do not claim the owner of an upload owns the creative work.
const recoveredRecordings = {
 '4t8MQ2ol7NE':{chapter:'music',date:'2025-02-24'},
 'ab9IjB__3rA':{chapter:'voice',date:''},
 'UfvyxFbILHc':{chapter:'starton',date:''}
};
export function selectRecoveredRecordings(rows, usedUrls){
 const seen=new Set([...usedUrls].map(value=>{
  try{const u=new URL(value);return ['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)?u.searchParams.get('v')||u.pathname.split('/').pop():u.hostname==='youtu.be'||u.hostname==='music.youtube.com'?u.pathname.split('/').pop():value}catch{return value}
 }));
 const out=[];
 for(const row of rows){
  const id=String(row.id||''),entry=Object.hasOwn(recoveredRecordings,id)?recoveredRecordings[id]:null;
  if(!entry||seen.has(id)||row.political===true||row.archive_only===true||row.platform!=='YouTube'||row.url!=='https://www.youtube.com/watch?v='+id||!row.title)continue;
  seen.add(id);
  out.push({id,chapter:entry.chapter,title:row.title,platform:'YouTube',href:row.url,player:'https://www.youtube-nocookie.com/embed/'+id,published:entry.date,image:''});
 }
 return out;
}

function publicationOriginalTitle(value) {
 const title=String(value??'');
 const lang=/[\u0590-\u05ff]/u.test(title)?'he':/[\u0400-\u04ff]/u.test(title)?'ru':/[\u0600-\u06ff]/u.test(title)?'ar':'en';
 return '<span data-ya-original lang="'+lang+'" dir="auto">'+escapeHtml(title)+'</span>';
}
// Owner-requested recognition highlights. Preserve original source titles and
// never use an unrelated picture or load family footage on the visitor's behalf.
const recognitionIds = ['DMG-080','DZxDp1UAO0k','tiktok-public-7704679704673996053'];
export function selectRecognitionSource(rows, usedUrls) {
  const url='https://www.youtube.com/shorts/xQBFuu5qE6E';
  const seen=new Set([...usedUrls].map(chapterVideoId).filter(Boolean));
  if(seen.has('xQBFuu5qE6E'))return [];
  const row=rows.find(r=>r.id==='DMG-080'&&r.url===url&&r.platform==='YouTube Shorts'&&r.source_class==='public-url'&&r.archive_only===false&&r.political===false&&/^owned Short\b/i.test(r.relationship||'')&&typeof r.title==='string'&&r.title.startsWith('אבא רוסי'));
  // Date is approximate in the ledger; do not turn it into a precise publication date.
  return row?[{id:row.id,chapter:'impact',title:row.title,platform:'YouTube Shorts',href:url,image:'',player:'',external:false}]:[];
}
const recognitionCopy={
  he:'רגעים שאולי אתם זוכרים',
  en:'Moments you might remember',
  ru:'Моменты, которые вы могли запомнить',
  ar:'لحظات قد تتذكرونها'
};
export function splitRecognitionPublications(items){
  const featured=recognitionIds.map(id=>items.find(item=>item.id===id&&item.chapter==='impact')).filter(Boolean);
  const selected=new Set(featured.map(item=>item.id));
  return {featured,remaining:items.filter(item=>!selected.has(item.id))};
}
export function renderAdditionalPublications(locale, items, heading=publicationMetaCopy[locale][0]) {
  if(!items.length)return '';
  const c=publicationCopy[locale];
  const meta=publicationMetaCopy[locale];
  return '<div class="life-publications"><h4>'+escapeHtml(heading)+'</h4><div class="life-publications-grid" role="group" tabindex="0" aria-label="'+escapeHtml(heading)+'">'+items.map(item=>
    '<article class="life-publication" data-life-publication="'+escapeHtml(item.id)+'">'+
      (item.image?'<a href="'+escapeHtml(item.href)+'" target="_blank" rel="noopener noreferrer"><img src="'+escapeHtml(item.image)+'" alt="'+escapeHtml(c[3])+'" loading="lazy" decoding="async" referrerpolicy="no-referrer"></a>':'')+
      '<div class="life-publication-copy"><small>'+escapeHtml(item.platform+(typeof item.external==='boolean'?' · '+meta[item.external?2:1]:''))+'</small><h5 dir="auto">'+publicationOriginalTitle(item.title)+'</h5>'+(item.published?'<time datetime="'+escapeHtml(item.published)+'">'+escapeHtml(item.published)+'</time>':'')+
      (Number.isFinite(item.views)&&item.observed?'<p class="life-publication-observation"><strong dir="ltr">'+new Intl.NumberFormat(locale).format(item.views)+'</strong> '+escapeHtml(meta[3])+'<small>'+escapeHtml(meta[4]+' · '+item.observed)+'</small></p>':'')+
      (item.observed&&item.metrics&&Object.keys(item.metrics).length?'<p class="life-publication-observation">'+Object.entries(item.metrics).map(([key,value])=>'<strong dir="ltr">'+new Intl.NumberFormat(locale).format(value)+'</strong> '+escapeHtml(editorialMetricLabels[locale][key]||key)).join(' · ')+'<small>'+escapeHtml(meta[4]+' · '+item.observed)+'</small></p>':'')+
      (item.player?'<button type="button" data-life-publication-player="'+escapeHtml(item.player)+'" aria-expanded="false" data-player-close="'+escapeHtml(publicationCloseCopy[locale])+'">'+escapeHtml(c[2])+'</button><small>'+escapeHtml(c[4])+'</small>':'')+
      '<a href="'+escapeHtml(item.href)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(c[1])+' ↗</a></div></article>'
  ).join('')+'</div></div>';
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
  const frames = [
    '/assets/personal-hero-20260716/igor-closeup.webp',
    '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
    '/assets/personal-hero-20260716/igor-executive.webp',
    '/assets/personal-moments-20261204/SOx8DUXFIEw.webp'
  ];
  const links = items.map(([title, description, href], index) =>
    '<a class="life-visitor-link" href="' + escapeHtml(localizePath(locale, href)) + '">' +
    '<img class="life-visitor-frame" src="' + escapeHtml(frames[index]) + '" alt="" width="640" height="400" loading="lazy" decoding="async">' +
    '<span class="life-visitor-copy"><small aria-hidden="true">0' + (index + 1) + '</small><strong>' +
    escapeHtml(title) + '</strong><span>' + escapeHtml(description) +
    '</span></span><span class="life-visitor-arrow" aria-hidden="true">↗</span></a>').join('');
  return '<nav class="life-visitor-routes" aria-labelledby="life-visitor-title"><h3 id="life-visitor-title">' +
    escapeHtml(heading) + '</h3><div class="life-visitor-grid">' + links + '</div></nav>';
}

// The narrative has seven chapters. Keep all eight original deep links:
// music and research are two parts of the same creative chapter.
const sections = [['origin'], ['service'], ['impact'], ['voice'], ['starton'], ['music', 'research'], ['now']];
const albumChapters = {
  he: ['התחלה','שירות ומסע','רגעים ששינו הכול','הקול הציבורי','להחזיר לחברה','בתוך הראש שלי','הפרק הבא'],
  en: ['Beginnings','Service and travel','Turning points','My public voice','Giving back','Inside my mind','The next chapter'],
  ru: ['Начало','Служба и путь','Поворотные моменты','Мой голос','Помогать другим','Мои мысли','Следующая глава'],
  ar: ['البداية','الخدمة والرحلة','لحظات غيّرت كل شيء','صوتي العام','العطاء للمجتمع','داخل أفكاري','الفصل التالي']
};

const sceneDetailsLabels = {"he":"מקור ופרטים","en":"Source and details","ru":"Источник и подробности","ar":"المصدر والتفاصيل"};

// Give every chapter a specific next step. Keep external media one click away.
const continuations = {
  origin: ['/journey/', 'הדרך מחרקיב לג׳סי כהן', 'From Kharkiv to Jesse Cohen', 'Из Харькова в Джесси-Коэн', 'من خاركيف إلى جيسي كوهين'],
  service: ['#service-visual-gallery', 'לתמונות ולתעודה משנות השירות', 'Service photographs and certificate', 'Фотографии и свидетельство со службы', 'صور وشهادة من سنوات الخدمة'],
  impact: ['/influence/', 'איפה עוד פרסמו את הסיפור שלי?', 'Who else shared my story?', 'Кто ещё рассказал мою историю?', 'من نشر قصتي أيضًا؟'],
  voice: ['/talk/', 'להזמין אותי לשיחה או להרצאה', 'Invite me to speak or give an interview', 'Пригласить меня на лекцию или интервью', 'ادعوني إلى محاضرة أو مقابلة'],
  starton: ['/starton/', 'מה אנחנו בונים לנוער בג׳סי כהן?', 'What are we building for young people in Jesse Cohen?', 'Что мы создаём для подростков в Джесси-Коэн?', 'ماذا نبني لشباب جيسي كوهين؟'],
  music: ['/media/', 'לעוד שירים ושיתופי פעולה', 'More music and collaborations', 'Другие песни и совместные проекты', 'المزيد من الأغاني والأعمال المشتركة'],
  research: ['/research/', 'לקריאת המחקרים שלי', 'Read my research', 'Читать мои исследования', 'اقرأوا أبحاثي'],
  now: ['/contact/', 'יש לכם רעיון שנוכל לפתח יחד? דברו איתי', 'Have an idea we can work on together? Get in touch', 'Есть идея для совместного проекта? Напишите мне', 'هل لديكم فكرة نعمل عليها معًا؟ تواصلوا معي']
};
function continueFrom(locale,key) {
  const [target,...labels] = continuations[key];
  const index = locales.indexOf(locale);
  const back = ['כל הפרקים','All chapters','Все главы','جميع الفصول'][index];
  return `<div class="iv-connections"><a href="${localizePath(locale,target)}">${escapeHtml(labels[index])} ↗</a><a href="#life-media-route">${back} ↑</a></div>`;
}

function block(locale, archiveRecords, streamRecords, routeScenes, additionalPublications) {
  const c = copy[locale];
  const chapters = albumChapters[locale];
  const chapterMoments=selectChapterMoments(archiveRecords,streamRecords,archiveChapterFor).filter(item=>!lifeThreadImages.has(item.image));
  const chapterNav = renderLifeThreads(locale,c.chapters,streamCopy[locale].nav,archiveCopy[locale].nav);
  const recognition=splitRecognitionPublications(additionalPublications);

  const renderLane = (key, chapter, position) => {
    const meta = c.chapters[key];
    const label = key === 'music' ? chapters[chapter] + ' · ' + meta[0] : position ? meta[0] : chapters[chapter];
    const number = '0' + (chapter + 1);
    const cards = routeScenes.filter((scene) => scene.chapter === key).map((scene) => {
      const [title, note] = textFor(scene, locale);
      const imageLoading = 'lazy';
      const metric = scene.metric ? '<strong class="life-media-metric">' + escapeHtml(scene.metric) + '</strong>' : '';
      const href = escapeHtml(scene.href.startsWith('/') ? localizePath(locale, scene.href) : scene.href);
      return '<article class="life-media-scene"' + (scene.kind==='document'?' data-life-document':'') + '><a class="life-media-card" href="' + href + '"' + (scene.href.startsWith('http') ? ' target="_blank" rel="noreferrer"' : '') + '>' +
        '<span class="life-media-card-media"><img src="' + escapeHtml(scene.image) + '" alt="' + escapeHtml(title) + '" loading="' + imageLoading + '" decoding="async"></span>' +
        '<span class="life-media-card-body"><strong>' + escapeHtml(title) + '</strong><span>' + escapeHtml(note) + '</span><em>' + escapeHtml(c.sourceLabel || 'Open source') + ' ↗</em></span>' +
        '</a><details class="life-media-source-details"><summary>' + escapeHtml(sceneDetailsLabels[locale]) + '</summary><div class="life-media-card-meta"><small dir="auto">' + escapeHtml(scene.source) + '</small>' + metric + '</div></details></article>';
    }).join('');
    return '<section class="life-media-lane" id="life-media-' + key + '" aria-labelledby="life-media-' + key + '-title">' +
      '<header class="life-media-lane-head"><span>' + number + '</span><div><p>' + escapeHtml(label) + '</p><h3 id="life-media-' + key + '-title">' + escapeHtml(meta[1]) + '</h3><small>' + escapeHtml(meta[2]) + '</small></div><b>' + routeScenes.filter((scene) => scene.chapter === key).length + ' ' + (locale === 'he' ? 'סצנות' : locale === 'ru' ? 'сцены' : locale === 'ar' ? 'مشاهد' : 'scenes') + '</b></header>' +
      (key==='impact'?renderAdditionalPublications(locale,recognition.featured,recognitionCopy[locale]):'') +
      '<div class="life-media-grid" role="group" tabindex="0" aria-labelledby="life-media-' + key + '-title">' + cards + '</div>' + renderChapterMoments(locale,key,chapterMoments,localizePath) + relatedLifeThreads(locale,key,c.chapters) + continueFrom(locale,key) + renderAdditionalPublications(locale, recognition.remaining.filter(item=>item.chapter===key)) + '</section>';
  };
  const lanes = sections.map((keys, chapter) =>
    '<div data-life-chapter="' + (chapter + 1) + '">' +
    keys.map((key, position) => renderLane(key, chapter, position)).join('') + '</div>'
  ).join('');


  const promotedImages = new Set([...lifeThreadImages,...chapterMoments.map(item=>item.image)]);
  const stream = renderStream(locale, streamRecords, promotedImages);
  const archive = renderArchive(locale, archiveRecords, promotedImages);
  // Keep all eight lanes in the main flow. The two longer collections
  // retain their IDs, navigation links, existing hash handler and copy.
  const more = (label, size, content) =>
    '<details class="seven-compact-fold" data-life-more><summary>' + escapeHtml(label) +
    ' (' + size + ')</summary><div class="seven-compact-content">' + content + '</div></details>';
  const process = c.process.map((step) => '<a class="life-process-step" href="' + escapeHtml(localizePath(locale, step[4])) + '"><span>' + step[0] + '</span><strong>' + escapeHtml(step[1]) + '</strong><h3>' + escapeHtml(step[2]) + '</h3><p>' + escapeHtml(step[3]) + '</p><b>↗</b></a>').join('');
  const footerLinks = c.footerLinks.map((item) => '<a href="' + escapeHtml(localizePath(locale, item[1])) + '">' + escapeHtml(item[0]) + ' <b>↗</b></a>').join('');

  return '<section class="life-media-route" data-life-media-route id="life-media-route" dir="' + c.dir + '" aria-labelledby="life-media-route-title">' +
    '<div class="life-media-route-inner">' +
      '<header class="life-media-route-head"><p class="life-media-route-eyebrow">' + escapeHtml(c.eyebrow) + '</p><h2 id="life-media-route-title">' + escapeHtml(c.title) + '</h2><p>' + escapeHtml(c.intro) + '</p></header>' +
      chapterNav +
      '<div class="life-media-lanes">' + lanes + '</div>' +
      more(streamCopy[locale].nav, streamRecords.length, stream) +
      more(archiveCopy[locale].nav, archiveRecords.length, archive) +
      '<section class="life-process" aria-labelledby="life-process-title"><header><h2 id="life-process-title">' + escapeHtml(c.processTitle) + '</h2><p>' + escapeHtml(c.processIntro) + '</p></header><div class="life-process-grid">' + process + '</div></section>' +
      '<footer class="life-media-footer"><h2>' + escapeHtml(c.footerTitle) + '</h2><div>' + footerLinks + '</div></footer>' +
    '</div></section>';
}

// The home reframe places #story inside a closed <details>. Inserting at
// that marker hid the entire media route. Keep it before the reframe/navigation
// block, outside the archive disclosure and immediately after personal moments.
export function placeVisibleLifeMediaRoute(html, routeMarkup, locale) {
  const resetIndex=html.indexOf('<section class="igor-home-reset"');
  const archiveIndex=html.indexOf('<details class="home-deep-archive"');
  const storyIndex=html.indexOf('<section class="story" id="story"');
  const markerIndex=archiveIndex>=0
    ? (resetIndex>=0&&resetIndex<archiveIndex?resetIndex:archiveIndex)
    : storyIndex;
  if(markerIndex<0)throw new Error('Life media route missing archive marker for '+locale);
  return html.slice(0,markerIndex)+routeMarkup+html.slice(markerIndex);
}
// Only explicitly listed, already-redacted public exhibits may be promoted.
const achievementScenes = [
  [
    "huji-ba-diploma-2021",
    "huji-ba-diploma-2021.webp",
    "research",
    [
      "תעודת בוגר האוניברסיטה העברית · קרימינולוגיה ומדעי הרוח (91.03)",
      "Hebrew University B.A. diploma · Criminology & Humanities (91.03)",
      "Диплом бакалавра Еврейского университета · криминология и гуманитарные науки (91.03)",
      "شهادة بكالوريوس الجامعة العبرية · علم الإجرام والعلوم الإنسانية (91.03)"
    ]
  ],
  [
    "jaffa-youth-lecture-certificate-2022",
    "jaffa-youth-lecture-certificate-2022.webp",
    "starton",
    [
      "תעודת הערכה · מחלק נוער תחנת יפו (נובמבר 2022)",
      "Certificate of Appreciation · Jaffa Police Youth Department (Nov 2022)",
      "Благодарственная грамота · молодёжный отдел полиции Яффо (ноябрь 2022)",
      "شهادة تقدير · قسم الشباب في شرطة يافا (نوفمبر 2022)"
    ]
  ],
  [
    "achievement-20261210-1",
    "academic-results.png",
    "research",
    [
      "סיום לימודי תואר ראשון · 2021",
      "Undergraduate results · 2021",
      "Итоги бакалавриата · 2021",
      "نتائج البكالوريوس · 2021"
    ]
  ],
  [
    "academic-reference",
    "academic-reference.webp",
    "research",
    [
      "המלצה אקדמית · 2022",
      "Academic reference · 2022",
      "Академическая рекомендация · 2022",
      "توصية أكاديمية · 2022"
    ]
  ],
  [
    "academic-courses-1",
    "academic-courses-1.webp",
    "research",
    [
      "גיליון קורסים · חלק 1",
      "Course results · part 1",
      "Оценки по курсам · часть 1",
      "نتائج المساقات · الجزء الأول"
    ]
  ],
  [
    "academic-courses-2",
    "academic-courses-2.webp",
    "research",
    [
      "גיליון קורסים · חלק 2",
      "Course results · part 2",
      "Оценки по курсам · часть 2",
      "نتائج المساقات · الجزء الثاني"
    ]
  ],
  [
    "jolt-dm",
    "jolt-dm.webp",
    "now",
    [
      "הכשרת שיווק דיגיטלי · 2023",
      "Digital marketing training · 2023",
      "Обучение цифровому маркетингу · 2023",
      "تدريب التسويق الرقمي · 2023"
    ]
  ],
  [
    "jolt-meta",
    "jolt-meta.webp",
    "now",
    [
      "הכשרת Meta Ads · 2023",
      "Meta Ads training · 2023",
      "Обучение Meta Ads · 2023",
      "تدريب Meta Ads · 2023"
    ]
  ],
  [
    "jolt-google",
    "jolt-google.webp",
    "now",
    [
      "הכשרת Google Ads · 2023",
      "Google Ads training · 2023",
      "Обучение Google Ads · 2023",
      "تدريب Google Ads · 2023"
    ]
  ],
  [
    "achievement-20261210-3",
    "municipal-role.webp",
    "service",
    [
      "תיעוד תפקיד בעיריית הרצליה",
      "Herzliya municipal role record",
      "Подтверждение должности в муниципалитете Герцлии",
      "توثيق الوظيفة في بلدية هرتسليا"
    ]
  ],
  [
    "achievement-20261210-2",
    "professional-recommendation.webp",
    "service",
    [
      "המלצה מקצועית · 2024",
      "Professional reference · 2024",
      "Профессиональная рекомендация · 2024",
      "توصية مهنية · 2024"
    ]
  ]
];
const achievementNote = ['קטע ציבורי ממסמך מקורי; פרטים מזהים הושמטו','Public excerpt from an original record; identifiers omitted','Публичный фрагмент оригинала; идентификаторы удалены','مقتطف عام من مستند أصلي؛ حُذفت بيانات التعريف'];
export async function collectAchievementScenes(output, registry, existingImages=new Set()) {
  if(registry?.classification!=='PUBLIC_REDACTED_EXCERPTS'||!Array.isArray(registry.records))return [];
  const result=[], seenHashes=new Set(), seenImages=new Set(existingImages);
  for(const [id,name,chapter,titles] of achievementScenes){
    const image='/assets/achievement-evidence-20261210/'+name;
    const matches=registry.records.filter(r=>r.id===id);
    if(matches.length!==1)continue;
    const record=matches[0];
    if(record.sourceLink!==image||record.status!=='DOCUMENTED'||!/^[a-f0-9]{64}$/.test(record.sha256||'')||seenHashes.has(record.sha256)||seenImages.has(image))continue;
    if(!shouldCopyPublicSource(process.cwd(),path.join(process.cwd(),image.slice(1))))continue;
    const bytes=await fs.readFile(path.join(output,image.slice(1))).catch(()=>null);
    if(!bytes?.length||createHash('sha256').update(bytes).digest('hex')!==record.sha256)continue;
    result.push({chapter,image,kind:'document',href:'https://7ya.io'+image,source:'7YA · Public redacted original excerpt',text:Object.fromEntries(locales.map((l,i)=>[l,[titles[i],achievementNote[i]]]))});
    seenHashes.add(record.sha256);seenImages.add(image);
  }
  return result;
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
  const usPortrait=streamScenes.find(item=>item.image==='/assets/us-archive-20261209/times-square-761.webp');
  if(usPortrait&&!existingImages.has(usPortrait.image)&&shouldCopyPublicSource(process.cwd(),path.join(process.cwd(),usPortrait.image.slice(1)))){
    const stat=await fs.stat(path.join(output,usPortrait.image.slice(1))).catch(()=>null);
    if(stat?.isFile()&&stat.size>0){routeScenes.push(usPortrait);existingImages.add(usPortrait.image);existingSources.add(usPortrait.href);}
  }
  // Promote already approved original archival photographs into their life chapters.
  // The canonical record supplies the exact image, source, captions and credit.
  // No new raw/private archive path or unreviewed photograph can enter this lane.
  const visibleOriginals = {
    'legacy-holon-newspaper-cover':'origin',
    'police-photo':'service',
    'police-cert':'service',
    'legacy-service-portrait':'service',
    'starton-president-hall':'starton',
    'starton-president-meeting':'starton',
    'starton-team-garden':'starton',
    'legacy-starton-working-portrait':'starton',
    'legacy-studio-behind-scenes':'music',
    'legacy-creative-collaboration':'music',
    'legacy-lecture-presentation':'voice',
    'legacy-radio-studio-conversation':'voice',
    'legacy-dfine-studio-conversation':'voice',
    'starton-tv-cover-1':'starton',
    'starton-tv-cover-2':'starton',
    'starton-tv-cover-3':'starton',
    'legacy-starton-discussion':'starton',
    'legacy-community-event':'origin',
    'legacy-group-meeting':'now',
    'legacy-public-meeting':'now',
    'starton-founders-portrait':'starton',
    'starton-explainer-cover':'starton',
    'legacy-public-reception':'now',
    'legacy-public-group-portrait':'now',
    'meta-vis-00168':'now',
    'meta-vis-00319':'music',
    'meta-vis-00645':'music', // BIZZI original publication poster
    'meta-vis-00650':'now', // MY STORY original publication poster
    'meta-vis-00652':'music', // Original creative collaboration publication poster
    'meta-vis-00651':'now',
    'meta-vis-00657':'voice',
    'meta-vis-00659':'now',
    'meta-cafe-20261215':'now',
    'podcast':'voice',
    'radio':'voice',
    'yt-qj6HcVSw8_Q':'music',
    'yt-sJhjAUaNF20':'music',
    'police-course-distinction-2016':'service',
    'police-patrol-helmet':'service',
    'police-field-duty':'service',
    'idf-palsar-briefing':'service',
    'idf-field-humvee':'service',
    'idf-dead-sea-overlook':'service',
    'idf-dead-sea-convoy':'service',
    'idf-field-camouflage':'service',
    'microsoft-for-startups-tel-aviv':'starton',
    'nitzotzot-lod-thank-you':'starton',
    'igor-studio-headshot-20261218':'origin',
    'studio-podcast-conversation-2024':'voice',
    'studio-headphones-portrait':'music',
    'studio-evening-smile':'now',
    'igor-studio-blazer-portrait-20261001':'now',
    'black-infinity-studio-daw':'music',
    'studio-daw-arrangement-night':'music',
    'studio-headphones-laugh-purple':'music',
    'igor-studio-blue-glow-night':'music',
    'service-coast-field-break':'service',
    'igor-hebrew-nametag-portrait':'service',
    'igor-dusk-profile-flag-sleeve':'service',
    'holon-night-bus-stop':'origin',
    'holon-park-lagoon-twilight':'origin',
    'mediterranean-sunset-israel-coast':'origin',
    'israel-coastal-trail-horizon':'origin',
    'igor-twilight-field-silhouette':'origin',
    'igor-candid-smile-commute':'voice',
    'igor-concrete-stairs-night':'now',
    'igor-thoughtful-dark-portrait':'now',
    'igor-evening-portrait-white-tee':'now',
    'igor-yellow-cap-portrait':'now',
    '7ya-official-catalog-concept':'now',
    'tel-aviv-towers-night-skyline':'now',
    'chicago-downtown-balustrade-2011':'origin',
    'us-years-candid-portrait':'origin',
    'starton-3space-hub-vision-card':'starton',
    'starton-microsoft-vr-youth-concept':'starton',
    'starton-holon-foundational-record':'starton',
    'idf-night-supply-support-field':'service',
    'jerusalem-police-heritage-museum':'service',
    'creator-visibility-95-days-milestone':'voice',
    'creator-visibility-161-days-milestone':'voice',
    'igor-stairs-monochrome-documentary':'now'
  };
  const originalNote = {
    he:'מהארכיון המקורי · לפתיחת המקור',
    en:'From the original archive · open the source',
    ru:'Из оригинального архива · открыть источник',
    ar:'من الأرشيف الأصلي · افتح المصدر'
  };
  // Exact existing public publisher previews, not an open-ended YouTube allowlist.
  const reviewedRecordingPosters = new Map([
    ['podcast', ['/assets/recordings/D8E876SaWpI.webp', 'https://www.youtube.com/watch?v=D8E876SaWpI']],
    ['radio', ['/assets/recordings/KFbjQv243x8.webp', 'https://www.youtube.com/watch?v=KFbjQv243x8']],
    ['yt-qj6HcVSw8_Q', ['/assets/recordings/qj6HcVSw8_Q-reviewed.jpg', 'https://www.youtube.com/watch?v=qj6HcVSw8_Q']],
    ['yt-sJhjAUaNF20', ['/assets/recordings/sJhjAUaNF20-reviewed.jpg', 'https://www.youtube.com/watch?v=sJhjAUaNF20']],
  ]);
  const isReviewedRecordingPoster = record => {
    const expected = reviewedRecordingPosters.get(record.id);
    return !!expected && record.rights === 'external-citation' && record.src === expected[0] && record.source === expected[1];
  };
  const promotedHashes = new Set();
  for (const record of manifest.records || []) {
    if (!record || !Object.hasOwn(visibleOriginals,record.id) ||
        !['owned','external-citation','cc0'].includes(record.rights) ||
        (!['photo','document'].includes(record.kind) && !(record.kind === 'video' &&
          record.representation === 'original-publication-poster' &&
          (isReviewedRecordingPoster(record) || ((/^\/assets\/meta-original-20261211\/meta-vis-\d+\.webp$/.test(record.src || '') || (record.id==='meta-cafe-20261215' && record.src==="/assets/meta-original-20261215/cafe-reel-preview.jpg" && record.source==="https://www.instagram.com/reel/DfC5yqqAh_M/")) &&
          /^https:\/\/www\.(?:instagram|facebook)\.com\//.test(record.source || ''))))) ||
        !/^\/assets\/[\w/-]+\.(?:webp|jpg|png)$/.test(record.src || '') ||
        !/^https:\/\/[^/]/.test(record.source || '') ||
        !/^[a-f0-9]{64}$/.test(record.sha256 || '') ||
        !record.credit || locales.some(l=>typeof record['caption_'+l] !== 'string' || !record['caption_'+l].trim()) ||
        existingImages.has(record.src) || existingSources.has(record.source) || promotedHashes.has(record.sha256)) continue;
    const relative = record.src.slice(1);
    if (!shouldCopyPublicSource(process.cwd(), path.join(process.cwd(),relative))) continue;
    const bytes = await fs.readFile(path.join(output,relative)).catch(()=>null);
    if (!bytes?.length || createHash('sha256').update(bytes).digest('hex') !== record.sha256) continue;
    routeScenes.push({chapter:visibleOriginals[record.id],image:record.src,href:record.source,
      source:record.credit,text:Object.fromEntries(locales.map(l=>[l,[record['caption_'+l],originalNote[l]]]))});
    existingImages.add(record.src);
    existingSources.add(record.source);
    promotedHashes.add(record.sha256);
  }
  const achievementRegistry=await fs.readFile(path.join(process.cwd(),'data','achievement-evidence-20261210.json'),'utf8').then(JSON.parse).catch(error=>{if(error.code==='ENOENT')return null;throw error});
  const restoredAchievements=await collectAchievementScenes(output,achievementRegistry,existingImages);
  for(const scene of restoredAchievements){routeScenes.push(scene);existingImages.add(scene.image);existingSources.add(scene.href);}
  console.log('LIFE_MEDIA_ACHIEVEMENTS: '+restoredAchievements.length+' verified public original excerpts');
  console.log('LIFE_MEDIA_VISIBLE_ORIGINALS: '+promotedHashes.size+' promoted canonical archival images');
  console.log('LIFE_MEDIA_THEMATIC: ' + (routeScenes.length - scenes.length) + ' additional source-linked frames');
  const sceneSources = new Set(routeScenes.map((scene) => scene.href).filter((href) => href.startsWith('http')));
  const sceneImages = new Set(routeScenes.map((scene) => scene.image));
  const archiveOrder = ['origin', 'service', 'starton', 'music', 'voice', 'now'];
  const archiveRecords = [];
  const archiveImages = new Set(sceneImages);
  const archiveHashes = new Set(promotedHashes);
  for (const record of manifest.records || []) {
    if (!record || typeof record.src !== 'string' || !record.src.startsWith('/assets/') ||
        sceneSources.has(record.source) || archiveImages.has(record.src) ||
        !['owned', 'external-citation', 'cc0'].includes(record.rights) ||
        (record.sha256 && archiveHashes.has(record.sha256))) continue;
    const relative = record.src.slice(1);
    if (relative.split('/').some(part => !part || part === '.' || part === '..') || /[?#\\%]/.test(relative)) continue;
    if (record.source && !/^(?:https:\/\/[^/]|\/(?!\/))/.test(record.source)) continue;
    if (!shouldCopyPublicSource(process.cwd(), path.join(process.cwd(), relative))) continue;
    const target = await fs.stat(path.join(output, relative)).catch(() => null);
    if (!target?.isFile() || target.size === 0) continue;
    archiveImages.add(record.src);
    if (record.sha256) archiveHashes.add(record.sha256);
    archiveRecords.push(record);
  }
  archiveRecords.sort((a, b) => archiveOrder.indexOf(archiveChapterFor(a)) - archiveOrder.indexOf(archiveChapterFor(b)));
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
  // Reuse only the public projection, not the raw source registry. Match a
  // publication to its own existing, shipped poster (never a generic portrait).
  // Localized editorial titles are keyed by reviewed recording, never by position.
  // An arbitrary public record does not grant permission to show its poster.
  const recordings = new Map([
    ['U2d_hulZAC0', {
      en:'Igor Vepretski and Fredi Moskovich on young people at risk',
      ru:'Игорь Вепрецкий и Фреди Москович о подростках в группе риска',
      ar:'إيغور فيبريتسكي وفريدي موسكوفيتش يتحدثان عن الشباب المعرّضين للخطر'
    }],
    ['pGABP5n6DnM', {
      en:'Igor Vepretski on how crises shape a leader',
      ru:'Игорь Вепрецкий о том, как кризисы формируют лидера',
      ar:'إيغور فيبريتسكي عن دور الأزمات في تشكيل شخصية القائد'
    }]
  ]);
  const videoId = (url) => {
    try {
      const u = new URL(url);
      if (u.protocol !== 'https:') return null;
      const host = u.hostname.toLowerCase();
      let id = null;
      if (host === 'youtu.be') id = u.pathname.split('/')[1];
      if (['youtube.com','www.youtube.com','m.youtube.com'].includes(host)) {
        id = u.pathname === '/watch' ? u.searchParams.get('v') :
          /^\/(?:shorts|live)\/([^/]+)/.exec(u.pathname)?.[1];
      }
      return /^[\w-]{11}$/.test(id || '') ? id : null;
    } catch { return null; }
  };
  const usedVideos = new Set([...routeScenes.map(s=>s.href), ...archiveRecords.map(r=>r.source),
    ...streamRecords.map(s=>s.href)].map(videoId).filter(Boolean));
  const publicLedgerPath = path.join(output, 'knowledge', 'master-public-record-20260918.json');
  const ledger = await fs.readFile(publicLedgerPath, 'utf8').then(JSON.parse).catch(error => {
    if (error.code === 'ENOENT') return {records:[]};
    throw error;
  });
  let rediscovered = 0;
  const note = {
    he:'כותרת הפרסום המקורי. לצפייה בקטע המלא פתחו את המקור.',
    en:'Watch the full recording on YouTube.',
    ru:'Смотреть полную запись на YouTube.',
    ar:'شاهد التسجيل الكامل على يوتيوب.'
  };
  for (const record of ledger.records || []) {
    if (rediscovered === recordings.size) break;
    if (record.political !== false || !record.title || typeof record.title !== 'string') continue;
    const id = videoId(record.url);
    if (!recordings.has(id) || usedVideos.has(id)) continue;
    let poster;
    for (const dir of ['recordings','personal-moments-20261204']) {
      for (const ext of ['webp','jpg','png']) {
        const relative = 'assets/' + dir + '/' + id + '.' + ext;
        if (usedRouteImages.has('/'+relative) || !shouldCopyPublicSource(process.cwd(),path.join(process.cwd(),relative))) continue;
        const stat = await fs.stat(path.join(output,relative)).catch(()=>null);
        if (stat?.isFile() && stat.size > 0) { poster = '/'+relative; break; }
      }
      if (poster) break;
    }
    if (!poster) continue;
    const text = Object.fromEntries(locales.map(locale => [locale, [locale === 'he' ? record.title : recordings.get(id)[locale], note[locale]]]));
    streamRecords.push({chapter:'voice', image:poster, href:record.url,source:'YouTube · '+(record.publisher || 'original publication'),text});
    usedVideos.add(id);
    usedRouteImages.add(poster);
    rediscovered++;
  }
  console.log('LIFE_MEDIA_REDISCOVERED: ' + rediscovered + ' public recordings with matching local posters');
  console.log('LIFE_MEDIA_STREAM: ' + streamRecords.length + ' additional archive assets');

  const reviewed = await Promise.all(['reviewed-media-chapters-20261208.json','reviewed-public-media-expansion-20261208.json'].map(async name=>JSON.parse(await fs.readFile(path.join(process.cwd(),'knowledge',name),'utf8')).records));
  const additionalPublications=selectAdditionalPublications(reviewed.flat(),new Set([...sceneSources,...archiveRecords.map(r=>r.source),...streamRecords.map(r=>r.href)]));
  const [distributionLedger,verified]=await Promise.all(['master-public-record-20260918.json','verified-public-media-20261204.json'].map(async name=>JSON.parse(await fs.readFile(path.join(process.cwd(),'knowledge',name),'utf8')).records));
  additionalPublications.push(...selectPublicDistribution(distributionLedger,verified,new Set([...sceneSources,...archiveRecords.map(r=>r.source),...streamRecords.map(r=>r.href),...additionalPublications.map(r=>r.href)])));
  const impact=JSON.parse(await fs.readFile(path.join(process.cwd(),'knowledge','impact-public-posts-20261205.json'),'utf8')).records;
  additionalPublications.push(...selectFurtherVideos(impact,new Set([...sceneSources,...archiveRecords.map(r=>r.source),...streamRecords.map(r=>r.href),...additionalPublications.map(r=>r.href)])));
  const socialCorpus=JSON.parse(await fs.readFile(path.join(process.cwd(),'knowledge','social-corpus-20260918.json'),'utf8')).moments;
  additionalPublications.push(...selectEditorialMoments(socialCorpus,distributionLedger,new Set([...sceneSources,...archiveRecords.map(r=>r.source),...streamRecords.map(r=>r.href),...additionalPublications.map(r=>r.href)])));
  additionalPublications.push(...selectRecoveredRecordings(impact,new Set([...sceneSources,...archiveRecords.map(r=>r.source),...streamRecords.map(r=>r.href),...additionalPublications.map(r=>r.href)])));
  additionalPublications.push(...selectRecognitionSource(distributionLedger,new Set([...sceneSources,...archiveRecords.map(r=>r.source),...streamRecords.map(r=>r.href),...additionalPublications.map(r=>r.href)])));
  console.log('LIFE_MEDIA_PUBLICATIONS: '+additionalPublications.length+' additional source-linked publications');
  await fs.copyFile(sourceStyle, targetStyle);
  await fs.mkdir(path.dirname(targetScript), { recursive: true });
  await fs.copyFile(sourceScript, targetScript);
  console.log('LIFE_MEDIA_ARCHIVE: ' + archiveRecords.length + ' additional catalog frames');

  for (const locale of locales) {
    const file = path.join(output, locale === 'he' ? 'index.html' : locale + '/index.html');
    let html = await fs.readFile(file, 'utf8');
    if (!html.includes('data-life-media-route')) {
      const main = html.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);
      if (!main) throw new Error('Missing main for ' + locale);
      const body = main[2];
      const children = topLevelChildren(body);
      const hero = children.find(({opening}) => /^<section\b/i.test(opening) && /\sid=["']home["']/i.test(opening));
      // Never insert at the legacy story marker inside a closed disclosure.
      const archive = children.find(({opening}) => /^<details\b/i.test(opening) && /\sdata-home-deep-archive\b/i.test(opening));
      if (!hero || !archive || hero.end > archive.start) {
        throw new Error('Invalid homepage boundaries for ' + locale);
      }
      const intro = children.find(({opening}) => /\bfirst-person-video\b/.test(opening));
      const insertAt = intro && intro.end > hero.end && intro.end <= archive.start ? intro.end : hero.end;
      const next = body.slice(0, hero.end) + renderVisitorRoutes(locale) +
        body.slice(hero.end, insertAt) + block(locale, archiveRecords, streamRecords, routeScenes, additionalPublications) +
        body.slice(insertAt);
      html = html.replace(main[0], () => main[1] + next + main[3]);

    }
    if (!html.includes('data-life-media-route-style')) {
      html = html.replace('</head>', '<link rel="stylesheet" href="/styles/' + styleName + '?v=12" data-life-media-route-style></head>');
    }
    if (!html.includes('data-life-media-route-script')) {
      html = html.replace('</body>', '<script src="/scripts/' + scriptName + '?v=8" data-life-media-route-script defer></script></body>');
    }
    await fs.writeFile(file, html, 'utf8');
  }
}
