import fs from 'node:fs/promises';
import path from 'node:path';
import { topLevelChildren } from './compact-personal-experience.mjs';

const styleName = 'home-journey-reset-20261213.css';
const locales = ['he', 'en', 'ru', 'ar'];

const copy = {
  he: {
    dir: 'rtl',
    eyebrow: 'מסלול אישי · 1990 → עכשיו',
    title: 'לפני 7YA היה מסלול חיים.',
    intro: 'ג׳סי כהן, שירות, אחריות ציבורית, קול אישי, StartOn, מוזיקה, מחקר — והבחירה להפוך ניסיון לחומר שממנו אפשר לבנות.',
    route: [
      ['01', 'מקור', 'חרקיב → בת ים → חולון וג׳סי כהן', 'הדרך מתחילה באדם, לא במערכת.', '/journey/#seven'],
      ['02', 'שירות', 'ביטחון, משטרה ואחריות', 'שנים של עבודה עם אנשים, מידע ומוסדות.', '/journey/#work'],
      ['03', 'קול ציבורי', 'ראיונות, פוסטים ושיחות', 'החיים הפרטיים יוצאים אל המרחב הציבורי.', '/talk/'],
      ['04', 'StartOn', 'לחזור לשכונה עם כלים', 'הניסיון חוזר למקום שממנו הכול התחיל.', '/starton/'],
      ['05', 'עכשיו', 'מוזיקה · מחקר · 7YA', 'הפרק הבא מחבר יצירה, שאלות ומעשה.', '/research/']
    ],
    workTitle: 'מה אני בונה עכשיו',
    workIntro: 'שלושה שערים בלבד. כל אחד מוביל למדיה ולמקור, לא לעוד שכבת הסבר.',
    work: [
      ['/assets/personal-moments-20261204/SOx8DUXFIEw.webp', 'STARTON', 'מרחב הזדמנות לצעירים', 'מהסיפור האישי אל עשייה חברתית בשטח.', '/starton/'],
      ['/assets/personal-moments-20261204/jRjZjpqAgEw.webp', 'MUSIC', 'קול, במה ושיתוף פעולה', 'המוזיקה אינה קישוט; היא חלק מהביוגרפיה.', '/media/'],
      ['/assets/personal-hero-20260716/igor-executive.webp', 'RESEARCH / 7YA', 'לשאול, לבדוק, לבנות', 'מחקר, זיכרון ציבורי וכלים שמתרגמים ניסיון לפעולה.', '/research/']
    ],
    voicesTitle: 'מקורות חיצוניים שפגשו את הדרך',
    voices: [
      ['ערוץ 13', 'ראיון ציבורי', 'https://www.youtube.com/watch?v=AE5hDzLM5XU'],
      ['mynet חולון', 'StartOn והחזרה לג׳סי כהן', 'https://holon.mynet.co.il/local_news/article/hjxqegkiq'],
      ['שיחה ארוכה', 'מקור וידאו חיצוני', 'https://www.youtube.com/watch?v=3h-oEuW8GJI']
    ],
    actionsTitle: 'לאן ממשיכים?',
    actions: [['להכיר את הסיפור המלא', '/journey/'], ['לראות את המדיה', '/media/'], ['להצטרף ל־StartOn', '/starton/'], ['לדבר איתי', '/contact/']],
    archiveLabel: 'לפתוח את הארכיון המלא והראיות',
    archiveText: 'כל הפרסומים, המדדים, המקורות והמערכות נשמרים כאן — למי שבוחר להעמיק.'
  },
  en: {
    dir: 'ltr',
    eyebrow: 'PERSONAL ROUTE · 1990 → NOW',
    title: 'Before 7YA, there was a life path.',
    intro: 'Jesse Cohen, service, public responsibility, a personal voice, StartOn, music, research — and the choice to turn experience into material for building.',
    route: [
      ['01', 'ORIGIN', 'Kharkiv → Bat Yam → Holon / Jesse Cohen', 'The story begins with a person, not a system.', '/en/journey/'],
      ['02', 'SERVICE', 'Security, police and responsibility', 'Years of work with people, information and institutions.', '/en/journey/'],
      ['03', 'PUBLIC VOICE', 'Interviews, posts and conversations', 'A private life enters the public space.', '/en/talk/'],
      ['04', 'STARTON', 'Return to the neighborhood with tools', 'Experience goes back to where the story began.', '/en/starton/'],
      ['05', 'NOW', 'Music · research · 7YA', 'The next chapter connects creation, questions and action.', '/en/research/']
    ],
    workTitle: 'What I am building now',
    workIntro: 'Three doors only. Each leads to media and a source, not another layer of explanation.',
    work: [
      ['/assets/personal-moments-20261204/SOx8DUXFIEw.webp', 'STARTON', 'A space of opportunity for young people', 'From personal story to social work in the field.', '/en/starton/'],
      ['/assets/personal-moments-20261204/jRjZjpqAgEw.webp', 'MUSIC', 'Voice, stage and collaboration', 'Music is not decoration; it is part of the biography.', '/en/media/'],
      ['/assets/personal-hero-20260716/igor-executive.webp', 'RESEARCH / 7YA', 'Ask, check, build', 'Research, public memory and tools that turn experience into action.', '/en/research/']
    ],
    voicesTitle: 'External sources that met the path',
    voices: [['Channel 13', 'Public interview', 'https://www.youtube.com/watch?v=AE5hDzLM5XU'], ['mynet Holon', 'StartOn and the return to Jesse Cohen', 'https://holon.mynet.co.il/local_news/article/hjxqegkiq'], ['Long conversation', 'External video source', 'https://www.youtube.com/watch?v=3h-oEuW8GJI']],
    actionsTitle: 'Where next?',
    actions: [['Meet the full story', '/en/journey/'], ['See the media', '/en/media/'], ['Join StartOn', '/en/starton/'], ['Talk to Igor', '/en/contact/']],
    archiveLabel: 'Open the full archive and evidence',
    archiveText: 'Publications, metrics, sources and systems remain here for anyone who wants to go deeper.'
  },
  ru: {
    dir: 'ltr',
    eyebrow: 'ЛИЧНЫЙ ПУТЬ · 1990 → СЕЙЧАС',
    title: 'До 7YA была жизнь.',
    intro: 'Харьков, Бат-Ям, Холон, служба, общественная ответственность, StartOn, музыка и исследования — выбор превратить опыт в материал для строительства.',
    route: [['01', 'ИСТОКИ', 'Харьков → Бат-Ям → Холон / Джесси Коэн', 'История начинается с человека, а не с системы.', '/ru/journey/'], ['02', 'СЛУЖБА', 'Безопасность, полиция и ответственность', 'Годы работы с людьми, информацией и институтами.', '/ru/journey/'], ['03', 'ПУБЛИЧНЫЙ ГОЛОС', 'Интервью, посты и разговоры', 'Личная жизнь входит в общественное пространство.', '/ru/talk/'], ['04', 'STARTON', 'Вернуться в район с инструментами', 'Опыт возвращается туда, где началась история.', '/ru/starton/'], ['05', 'СЕЙЧАС', 'Музыка · исследования · 7YA', 'Следующая глава соединяет создание, вопросы и действие.', '/ru/research/']],
    workTitle: 'Что я строю сейчас',
    workIntro: 'Три входа. Каждый ведёт к медиа и источнику, а не к новому слою объяснений.',
    work: [['/assets/personal-moments-20261204/SOx8DUXFIEw.webp', 'STARTON', 'Пространство возможностей для молодёжи', 'От личной истории к социальной работе.', '/ru/starton/'], ['/assets/personal-moments-20261204/jRjZjpqAgEw.webp', 'MUSIC', 'Голос, сцена и сотрудничество', 'Музыка — часть биографии.', '/ru/media/'], ['/assets/personal-hero-20260716/igor-executive.webp', 'RESEARCH / 7YA', 'Спросить, проверить, построить', 'Исследования, публичная память и инструменты действия.', '/ru/research/']],
    voicesTitle: 'Внешние источники, встретившие этот путь',
    voices: [['Канал 13', 'Публичное интервью', 'https://www.youtube.com/watch?v=AE5hDzLM5XU'], ['mynet Holon', 'StartOn и возвращение в Джесси Коэн', 'https://holon.mynet.co.il/local_news/article/hjxqegkiq'], ['Длинный разговор', 'Внешний видеоисточник', 'https://www.youtube.com/watch?v=3h-oEuW8GJI']],
    actionsTitle: 'Куда дальше?',
    actions: [['Полная история', '/ru/journey/'], ['Медиа', '/ru/media/'], ['Присоединиться к StartOn', '/ru/starton/'], ['Поговорить с Игорем', '/ru/contact/']],
    archiveLabel: 'Открыть полный архив и доказательства',
    archiveText: 'Публикации, метрики, источники и системы сохранены для тех, кто хочет углубиться.'
  },
  ar: {
    dir: 'rtl',
    eyebrow: 'المسار الشخصي · 1990 → الآن',
    title: 'قبل 7YA كانت هناك حياة.',
    intro: 'خاركوف، بات يام، حولون، الخدمة والمسؤولية العامة وStartOn والموسيقى والبحث — اختيار تحويل التجربة إلى مادة للبناء.',
    route: [['01', 'البداية', 'خاركوف ← بات يام ← حولون / جيسي كوهين', 'القصة تبدأ بالإنسان، لا بالنظام.', '/ar/journey/'], ['02', 'الخدمة', 'الأمن والشرطة والمسؤولية', 'سنوات من العمل مع الناس والمعلومات والمؤسسات.', '/ar/journey/'], ['03', 'الصوت العام', 'مقابلات ومنشورات وحوارات', 'الحياة الشخصية تدخل إلى المجال العام.', '/ar/talk/'], ['04', 'STARTON', 'العودة إلى الحي بالأدوات', 'الخبرة تعود إلى المكان الذي بدأت منه القصة.', '/ar/starton/'], ['05', 'الآن', 'الموسيقى · البحث · 7YA', 'الفصل التالي يجمع الإبداع والأسئلة والعمل.', '/ar/research/']],
    workTitle: 'ما أبنيه الآن',
    workIntro: 'ثلاثة أبواب فقط. كل باب يقود إلى مادة ومصدر، لا إلى طبقة شرح أخرى.',
    work: [['/assets/personal-moments-20261204/SOx8DUXFIEw.webp', 'STARTON', 'مساحة فرص للشباب', 'من القصة الشخصية إلى العمل الاجتماعي.', '/ar/starton/'], ['/assets/personal-moments-20261204/jRjZjpqAgEw.webp', 'MUSIC', 'الصوت والمسرح والتعاون', 'الموسيقى جزء من السيرة.', '/ar/media/'], ['/assets/personal-hero-20260716/igor-executive.webp', 'RESEARCH / 7YA', 'اسأل، تحقّق، ابنِ', 'بحث وذاكرة عامة وأدوات تحول الخبرة إلى فعل.', '/ar/research/']],
    voicesTitle: 'مصادر خارجية التقت بهذا المسار',
    voices: [['القناة 13', 'مقابلة عامة', 'https://www.youtube.com/watch?v=AE5hDzLM5XU'], ['mynet حولون', 'StartOn والعودة إلى جيسي كوهين', 'https://holon.mynet.co.il/local_news/article/hjxqegkiq'], ['حوار طويل', 'مصدر فيديو خارجي', 'https://www.youtube.com/watch?v=3h-oEuW8GJI']],
    actionsTitle: 'إلى أين نتابع؟',
    actions: [['القصة الكاملة', '/ar/journey/'], ['رؤية الوسائط', '/ar/media/'], ['الانضمام إلى StartOn', '/ar/starton/'], ['التحدث مع إيغور', '/ar/contact/']],
    archiveLabel: 'فتح الأرشيف والأدلة الكاملة',
    archiveText: 'المنشورات والمقاييس والمصادر والأنظمة محفوظة لمن يريد التعمق.'
  }
};

function block(locale, content) {
  const c = copy[locale];
  const eyebrows = {
    he: ['עשייה / עכשיו', 'מקורות / קול ציבורי'],
    en: ['THE WORK / NOW', 'SOURCE / PUBLIC VOICE'],
    ru: ['ДЕЛО / СЕЙЧАС', 'ИСТОЧНИКИ / ПУБЛИЧНЫЙ ГОЛОС'],
    ar: ['العمل / الآن', 'المصادر / الصوت العام']
  }[locale];
  const route = c.route.map((item) => '<a class="home-route-card" href="' + item[4] + '"><span>' + item[0] + '</span><div><strong>' + item[1] + '</strong><h3>' + item[2] + '</h3><p>' + item[3] + '</p></div><b>↗</b></a>').join('');
  const work = c.work.map((item) => '<a class="home-work-card" href="' + item[4] + '"><img src="' + item[0] + '" alt="' + item[2] + '" loading="lazy" decoding="async"><div><small>' + item[1] + '</small><h3>' + item[2] + '</h3><p>' + item[3] + '</p><b>↗</b></div></a>').join('');
  const voices = c.voices.map((item) => '<a href="' + item[2] + '" target="_blank" rel="noreferrer"><span>' + item[0] + '</span><strong>' + item[1] + '</strong><b>↗</b></a>').join('');
  const actions = c.actions.map((item) => '<a href="' + item[1] + '">' + item[0] + ' <b>↗</b></a>').join('');
  return '<section class="igor-home-reset" data-igor-home-reset aria-labelledby="igor-home-reset-title" dir="' + c.dir + '">' +
    '<div class="igor-home-reset-inner">' +
    '<header class="igor-home-reset-head"><p class="igor-home-reset-eyebrow">' + c.eyebrow + '</p><h2 id="igor-home-reset-title">' + c.title + '</h2><p>' + c.intro + '</p></header>' +
    '<div class="home-route-grid">' + route + '</div>' +
    '<section class="home-work" aria-labelledby="home-work-title"><header><p class="igor-home-reset-eyebrow">' + eyebrows[0] + '</p><h2 id="home-work-title">' + c.workTitle + '</h2><p>' + c.workIntro + '</p></header><div class="home-work-grid">' + work + '</div></section>' +
    '<section class="home-voices" aria-labelledby="home-voices-title"><header><p class="igor-home-reset-eyebrow">' + eyebrows[1] + '</p><h2 id="home-voices-title">' + c.voicesTitle + '</h2></header><div class="home-voices-list">' + voices + '</div></section>' +
    '<section class="home-actions" aria-labelledby="home-actions-title"><h2 id="home-actions-title">' + c.actionsTitle + '</h2><div>' + actions + '</div></section>' +
    '</div></section>';
}

function matchOne(source, expression, label) {
  const match = source.match(expression);
  if (!match) throw new Error('Home reframe missing ' + label);
  return match[0];
}

function reframe(html, locale) {
  const mainMatch = html.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);
  if (!mainMatch) throw new Error('Home reframe missing main for ' + locale);
  const current = mainMatch[2];
  // The hero contains nested sections. Moving a fragment of it breaks the
  // outer nav and causes unrelated sections to escape the archive.
  const heroes = topLevelChildren(current).filter(({opening}) =>
    /^<section\b/i.test(opening) && /\sid=["']home["']/i.test(opening));
  if (heroes.length !== 1) throw new Error('Expected one main hero for ' + locale);
  const hero = current.slice(heroes[0].start, heroes[0].end);
  const album = matchOne(current, /<nav\b[^>]*class=["'][^"']*life-album-index[^"']*["'][^>]*>[\s\S]*?<\/nav>/i, 'life album index');
  const firstPerson = matchOne(current, /<section\b[^>]*class=["'][^"']*first-person-video[^"']*["'][^>]*>[\s\S]*?<\/section>/i, 'first person video');
  // The public feed subscription is nested inside personal-moments.
  // Preserve the complete top-level element rather than stopping at its first closing section.
  // The real build nests personal moments inside a compact disclosure. Walk
  // complete element boundaries and move the intact section, not its wrapper.
  const momentSections = [];
  function findMoments(source) {
    for (const {start,end,opening} of topLevelChildren(source)) {
      const element=source.slice(start,end);
      if (/^<section\b/i.test(opening) && /\sclass=["'][^"']*\bpersonal-moments\b[^"']*["']/i.test(opening)) {
        momentSections.push(element); continue;
      }
      if (!element.includes('personal-moments') || /^<(script|style|textarea)\b/i.test(opening)) continue;
      const close=element.lastIndexOf('</');
      if(close>=opening.length) findMoments(element.slice(opening.length,close));
    }
  }
  findMoments(current);
  if (momentSections.length !== 1) throw new Error('Expected one personal moments section for ' + locale);
  const moments = momentSections[0];
  let remainder = current;
  for (const fragment of [hero, album, firstPerson, moments]) remainder = remainder.replace(fragment, '');
  // Preserve the existing top-level service, editorial, and media surfaces.
  // Only group the legacy disclosures. Do not move a nested card on its own.
  const highlights = [];
  const folds = topLevelChildren(remainder).filter(({opening}) =>
    /^<details\b/i.test(opening) && /\bseven-compact-fold\b/.test(opening));
  let cursor = 0;
  const deferred = folds.map(({start, end}) => {
    highlights.push(remainder.slice(cursor, start));
    cursor = end;
    return remainder.slice(start, end);
  });
  highlights.push(remainder.slice(cursor));
  const archive = '<details class="home-deep-archive" data-home-deep-archive><summary><span>' + copy[locale].archiveLabel + '</span><small>' + copy[locale].archiveText + '</small></summary><div class="home-deep-archive-body">' + deferred.join('') + '</div></details>';
  const next = mainMatch[1] + hero + album + firstPerson + moments + block(locale) + archive + highlights.join('') + mainMatch[3];
  return html.replace(mainMatch[0], () => next);
}

export async function installPersonalLifeRoute(output) {
  const sourceStyle = path.join(process.cwd(), 'styles', styleName);
  const targetStyle = path.join(output, 'styles', styleName);
  await fs.copyFile(sourceStyle, targetStyle);
  for (const locale of locales) {
    const file = path.join(output, locale === 'he' ? 'index.html' : locale + '/index.html');
    let html = await fs.readFile(file, 'utf8');
    html = reframe(html, locale);
    if (!html.includes('data-home-journey-reset')) html = html.replace('</head>', '<link rel="stylesheet" href="/styles/' + styleName + '?v=1" data-home-journey-reset></head>');
    await fs.writeFile(file, html, 'utf8');
  }
}
