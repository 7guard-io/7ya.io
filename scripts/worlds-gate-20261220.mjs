import fs from 'node:fs/promises';
import path from 'node:path';

export const WORLDS_LOCALES = ['he', 'en', 'ru', 'ar'];

const OG_LOCALES = {
  he: 'he_IL',
  en: 'en_US',
  ru: 'ru_RU',
  ar: 'ar_IL',
};

const COPY = {
  he: {
    dir: 'rtl',
    title: 'איגור ופרצקי — שבעת העולמות | 7YA',
    description:
      'שער ניווט קצר ורב־לשוני אל שבעת העולמות של איגור ופרצקי ו־7YA: אלבום החיים, מדיה, מוזיקה, מחקר, StartOn, השפעה וכלי יצירה.',
    skip: 'דלג לתוכן הראשי',
    brand: 'איגור ופרצקי // 7YA.IO',
    brandHomeLabel: 'איגור ופרצקי — דף הבית',
    primaryNavLabel: 'ניווט ראשי',
    primaryLinks: [
      ['ראשי', '/'],
      ['הסיפור שלי', '/igor-vepretski/'],
      ['העשייה', '/starton/'],
      ['מדיה', '/media/'],
      ['ראיות', '/evidence/'],
      ['דברו איתי', '/contact/'],
    ],
    langNavLabel: 'בחירת שפה',
    eyebrow: 'איגור ופרצקי · 7YA',
    heading: 'שבעת העולמות של 7YA',
    lead: 'שער ניווט קצר לסיפור הדוקומנטרי של איגור ופרצקי, לארכיון המקורות המאומתים ולכלי היצירה — ללא גלישה אינסופית.',
    note: 'מקורות, זכויות ותאריכי אירוע מופרדים מתאריכי פרסום. StartOn נבנה כמיזם חברתי־טכנולוגי עצמאי ונפרד מהמסלול הפוליטי.',
    worldsNavLabel: 'שבעת העולמות',
    worlds: [
      ['01', 'אלבום החיים', 'רצף כרונולוגי מוקפד של פרקים ונקודות מפנה.', '/journey/'],
      ['02', 'יקום המדיה', 'שידורים, ראיונות, פודקאסטים וכתבות מקור.', '/media/'],
      ['03', 'מוזיקה ותרבות', 'דיסקוגרפיה, קליפים והקשר תרבותי מיוחס.', '/music/'],
      ['04', 'מחקר ותיעוד', 'מחקרים, מסמכים והבחנה בין עובדה, ציטוט ופרשנות.', '/research/'],
      ['05', 'StartOn', 'מיזם חברתי־טכנולוגי לנוער — בתהליך בנייה והרחבה, נפרד מהמסלול הפוליטי.', '/starton/'],
      ['06', 'יקום ויראלי', 'הפצות חיצוניות ומדדים מתועדים לפי תאריך ומקור.', '/influence/'],
      ['07', '7YA Create', 'סדנה מעשית וכלים פתוחים לקהילה.', '/create/'],
    ],
    footerNavLabel: 'קישורי עומק',
    footerLinks: [
      ['/journey/', '/journey/'],
      ['/history/', '/history/'],
      ['/igor-vepretski/', '/igor-vepretski/'],
      ['/create/#community-tools', '/create/#community-tools'],
      ['דברו איתי', '/contact/'],
    ],
  },
  en: {
    dir: 'ltr',
    title: 'Igor Vepretski — The Seven Worlds | 7YA',
    description:
      'Concise multilingual entry gate to Igor Vepretski and the Seven Worlds of 7YA: Life Album, Media, Music, Research, StartOn, Viral Universe, and Create.',
    skip: 'Skip to main content',
    brand: 'IGOR VEPRETSKI // 7YA.IO',
    brandHomeLabel: 'Igor Vepretski — Home',
    primaryNavLabel: 'Primary navigation',
    primaryLinks: [
      ['Home', '/en/'],
      ['My story', '/en/igor-vepretski/'],
      ['Work', '/en/starton/'],
      ['Media', '/en/media/'],
      ['Evidence', '/en/evidence/'],
      ['Contact', '/en/contact/'],
    ],
    langNavLabel: 'Language switcher',
    eyebrow: 'IGOR VEPRETSKI · 7YA',
    heading: 'The Seven Worlds of 7YA',
    lead: 'Concise entry gate to Igor Vepretski’s documentary narrative, verified source archive, and creation tools.',
    note: 'Event dates, sources, and rights remain separate from publication dates. StartOn is an independent social-tech youth mission separate from political records.',
    worldsNavLabel: 'The Seven Worlds',
    worlds: [
      ['01', 'Life Album', 'Chronological chapters and turning points.', '/en/journey/'],
      ['02', 'Media Universe', 'Broadcasts, interviews, podcasts, and press anchors.', '/en/media/'],
      ['03', 'Music & Culture', 'Discography, videos, and attributed cultural records.', '/en/music/'],
      ['04', 'Research & Archive', 'Research, monographs, and source-grounded notes.', '/en/research/'],
      ['05', 'StartOn', 'Social-tech youth initiative — in active build and expansion, separate from political tracks.', '/en/starton/'],
      ['06', 'Viral Universe', 'Dated external echoes and separated metrics.', '/en/influence/'],
      ['07', '7YA Create', 'Practical workshop and community tools.', '/en/create/'],
    ],
    footerNavLabel: 'Direct archive paths',
    footerLinks: [
      ['/en/journey/', '/en/journey/'],
      ['/en/history/', '/en/history/'],
      ['/en/igor-vepretski/', '/en/igor-vepretski/'],
      ['/en/create/#community-tools', '/en/create/#community-tools'],
      ['Contact', '/en/contact/'],
    ],
  },
  ru: {
    dir: 'ltr',
    title: 'Игорь Вепрецкий — Семь миров | 7YA',
    description:
      'Краткий многоязычный вход в семь миров Игоря Вепрецкого и 7YA: Альбом жизни, Медиа, Музыка, Исследования, StartOn, Вирусный мир и 7YA Create.',
    skip: 'Перейти к основному содержанию',
    brand: 'ИГОРЬ ВЕПРЕЦКИЙ // 7YA.IO',
    brandHomeLabel: 'Игорь Вепрецкий — Главная',
    primaryNavLabel: 'Основная навигация',
    primaryLinks: [
      ['Главная', '/ru/'],
      ['Моя история', '/ru/igor-vepretski/'],
      ['Проекты', '/ru/starton/'],
      ['Медиа', '/ru/media/'],
      ['Источники', '/ru/evidence/'],
      ['Связаться', '/ru/contact/'],
    ],
    langNavLabel: 'Выбор языка',
    eyebrow: 'ИГОРЬ ВЕПРЕЦКИЙ · 7YA',
    heading: 'Семь миров 7YA',
    lead: 'Краткий вход к документальному повествованию Игоря Вепрецкого, проверенному архиву источников и инструментам.',
    note: 'Даты событий, источники и права отделены от дат публикации. StartOn развивается как независимая социально-технологическая инициатива вне политического трека.',
    worldsNavLabel: 'Семь миров',
    worlds: [
      ['01', 'Альбом жизни', 'Хронологические главы и поворотные точки.', '/ru/journey/'],
      ['02', 'Медиавселенная', 'Эфиры, интервью, подкасты и публикации.', '/ru/media/'],
      ['03', 'Музыка и культура', 'Дискография, клипы и культурный контекст.', '/ru/music/'],
      ['04', 'Исследования', 'Материалы, источники и верификация.', '/ru/research/'],
      ['05', 'StartOn', 'Социально-технологическая инициатива для молодёжи — в развитии, отдельно от политики.', '/ru/starton/'],
      ['06', 'Вирусный мир', 'Датированные отклики и разделённые метрики.', '/ru/influence/'],
      ['07', '7YA Create', 'Практическая мастерская и инструменты.', '/ru/create/'],
    ],
    footerNavLabel: 'Прямые разделы архива',
    footerLinks: [
      ['/ru/journey/', '/ru/journey/'],
      ['/ru/history/', '/ru/history/'],
      ['/ru/igor-vepretski/', '/ru/igor-vepretski/'],
      ['/ru/create/#community-tools', '/ru/create/#community-tools'],
      ['Связаться', '/ru/contact/'],
    ],
  },
  ar: {
    dir: 'rtl',
    title: 'إيغور فيبريتسكي — عوالم 7YA السبعة',
    description:
      'بوابة مختصرة متعددة اللغات إلى عوالم إيغور فيبريتسكي السبعة في 7YA: ألبوم الحياة، الإعلام، الموسيقى، الأبحاث، StartOn، الانتشار الرقمي وأدوات الإنشاء.',
    skip: 'انتقل إلى المحتوى الرئيسي',
    brand: 'إيغور فيبريتسكي // 7YA.IO',
    brandHomeLabel: 'إيغور فيبريتسكي — الرئيسية',
    primaryNavLabel: 'التنقل الرئيسي',
    primaryLinks: [
      ['الرئيسية', '/ar/'],
      ['قصتي', '/ar/igor-vepretski/'],
      ['العمل', '/ar/starton/'],
      ['الإعلام', '/ar/media/'],
      ['الأدلة', '/ar/evidence/'],
      ['تواصل معي', '/ar/contact/'],
    ],
    langNavLabel: 'تبديل اللغة',
    eyebrow: 'إيغور فيبريتسكي · 7YA',
    heading: 'عوالم 7YA السبعة',
    lead: 'بوابة مختصرة للسرد الوثائقي لإيغور فيبريتسكي والأرشيف الموثق وأدوات الإنشاء.',
    note: 'تواريخ الأحداث والمصادر والحقوق منفصلة عن تواريخ النشر. مبادرة StartOn مشروع اجتماعي وتقني مستقل للشباب ومنفصل عن المسار السياسي.',
    worldsNavLabel: 'العوالم السبعة',
    worlds: [
      ['01', 'ألبوم الحياة', 'فصول زمنية ونقاط تحول موثقة.', '/ar/journey/'],
      ['02', 'عالم الإعلام', 'مقابلات وبث تلفزيوني وصحافة أصلية.', '/ar/media/'],
      ['03', 'الموسيقى والثقافة', 'أعمال موسيقية وتوثيق ثقافي منسوب.', '/ar/music/'],
      ['04', 'الأبحاث', 'دراسات ومصادر موثقة دون خلط.', '/ar/research/'],
      ['05', 'StartOn', 'مبادرة اجتماعية وتقنية للشباب — قيد البناء والتوسع، ومنفصلة عن المسار السياسي.', '/ar/starton/'],
      ['06', 'الانتشار الرقمي', 'أصداء مؤرخة ومؤشرات مفصولة حسب المصدر.', '/ar/influence/'],
      ['07', '7YA Create', 'ورشة عملية وأدوات مجتمعية.', '/ar/create/'],
    ],
    footerNavLabel: 'روابط الأرشيف المباشرة',
    footerLinks: [
      ['/ar/journey/', '/ar/journey/'],
      ['/ar/history/', '/ar/history/'],
      ['/ar/igor-vepretski/', '/ar/igor-vepretski/'],
      ['/ar/create/#community-tools', '/ar/create/#community-tools'],
      ['تواصل معي', '/ar/contact/'],
    ],
  },
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

export function worldsPathFor(locale) {
  return locale === 'he' ? '/worlds/' : `/${locale}/worlds/`;
}

export function worldsCanonicalUrl(locale) {
  return `https://7ya.io${worldsPathFor(locale)}`;
}

export function renderWorldsGateHtml(locale = 'he') {
  const lang = COPY[locale] ? locale : 'he';
  const data = COPY[lang];
  const canonical = worldsCanonicalUrl(lang);
  const ogImage = 'https://7ya.io/assets/igor-home-portrait-20260712.webp';
  const alternates = [
    ...WORLDS_LOCALES.map(code =>
      `  <link rel="alternate" hreflang="${code}" href="${worldsCanonicalUrl(code)}" />`
    ),
    `  <link rel="alternate" hreflang="x-default" href="${worldsCanonicalUrl('he')}" />`,
  ].join('\n');

  const primaryNav = data.primaryLinks.map(([label, href], idx) => {
    const cls = idx === data.primaryLinks.length - 1 ? ' class="nav-cta"' : '';
    return `        <a${cls} href="${esc(href)}">${esc(label)}</a>`;
  }).join('\n');

  const langLinks = WORLDS_LOCALES.map(code => {
    const current = code === lang ? ' aria-current="page"' : '';
    return `        <a href="${worldsPathFor(code)}" hreflang="${code}" lang="${code}"${current}>${code.toUpperCase()}</a>`;
  }).join('\n');

  const cards = data.worlds.map(([idx, title, desc, href]) => (
    `        <a class="card" href="${esc(href)}">\n` +
    `          <div class="idx">${esc(idx)}</div>\n` +
    `          <div class="title">${esc(title)}</div>\n` +
    `          <p class="desc">${esc(desc)}</p>\n` +
    `        </a>`
  )).join('\n');

  const footerLinks = data.footerLinks.map(([label, href]) => {
    const text = label.startsWith('/') ? `<bdi dir="ltr">${esc(label)}</bdi>` : esc(label);
    return `        <a href="${esc(href)}">${text}</a>`;
  }).join('\n');

  return `<!doctype html>
<html lang="${lang}" dir="${data.dir}" data-7ya-worlds-gate="20261220">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(data.title)}</title>
  <meta name="description" content="${esc(data.description)}" />
  <link rel="canonical" href="${canonical}" />
${alternates}
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(data.title)}" />
  <meta property="og:description" content="${esc(data.description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:locale" content="${OG_LOCALES[lang]}" />
  <meta property="og:image" content="${ogImage}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(data.title)}" />
  <meta name="twitter:description" content="${esc(data.description)}" />
  <meta name="twitter:image" content="${ogImage}" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="manifest" href="/site.webmanifest" data-7ya-pwa="20260817" />
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/7ya-app-icon-180.png" data-7ya-app-icon="20260817" />
  <meta name="apple-mobile-web-app-title" content="7YA" data-7ya-app-icon="20260817" />
  <meta name="apple-mobile-web-app-capable" content="yes" data-7ya-app-icon="20260817" />
  <meta name="mobile-web-app-capable" content="yes" data-7ya-app-icon="20260817" />
  <link rel="stylesheet" href="/styles/personal-media-runtime-20260921.css?v=1" data-7ya-personal-media="20260921" />
  <style>
    :root {
      --bg: #0B0B0B;
      --surface: #111111;
      --fg: #F2F2EE;
      --muted: #8A8A8A;
      --accent: #FF5A1F;
      --border: #262626;
    }
    * { box-sizing: border-box; }
    html { background: var(--bg); color: var(--fg); }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--fg);
      font-family: Inter, "IBM Plex Sans", system-ui, -apple-system, sans-serif;
      line-height: 1.5;
      min-height: 100vh;
    }
    .skip {
      position: absolute;
      inset-inline-start: -9999px;
      top: 0;
      padding: 10px 16px;
      background: var(--accent);
      color: #0B0B0B;
      font-weight: 700;
      text-decoration: none;
      z-index: 100;
    }
    .skip:focus { inset-inline-start: 16px; top: 16px; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 28px 20px 64px; }
    header {
      display: flex;
      flex-wrap: wrap;
      gap: 14px 20px;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border);
      padding-bottom: 16px;
    }
    .brand {
      font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;
      letter-spacing: 0.06em;
      font-size: 13px;
      color: var(--fg);
      text-decoration: none;
    }
    .brand:hover, .brand:focus-visible { color: var(--accent); outline: none; }
    .header-nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px 16px;
    }
    .primary-nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 14px;
    }
    .primary-nav a {
      color: var(--fg);
      text-decoration: none;
      font-size: 14px;
      padding: 6px 4px;
      min-height: 36px;
      display: inline-flex;
      align-items: center;
    }
    .primary-nav a:hover, .primary-nav a:focus-visible {
      color: var(--accent);
      outline: none;
    }
    .primary-nav a.nav-cta {
      border: 1px solid var(--accent);
      color: var(--accent);
      padding: 6px 12px;
    }
    .primary-nav a.nav-cta:hover, .primary-nav a.nav-cta:focus-visible {
      background: var(--accent);
      color: #0B0B0B;
    }
    .lang-bar { display: flex; gap: 6px; }
    .lang-bar a {
      background: transparent;
      color: var(--fg);
      border: 1px solid var(--border);
      padding: 6px 11px;
      text-decoration: none;
      font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;
      font-size: 12px;
      min-height: 34px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .lang-bar a:hover, .lang-bar a:focus-visible {
      border-color: var(--accent);
      color: var(--accent);
      outline: none;
    }
    .lang-bar a[aria-current="page"] {
      border-color: var(--accent);
      color: var(--accent);
      font-weight: 600;
    }
    .eyebrow {
      font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;
      color: var(--accent);
      font-size: 12px;
      letter-spacing: 0.08em;
      margin: 28px 0 8px;
    }
    h1 { font-size: clamp(28px, 4vw, 44px); margin: 0 0 12px; font-weight: 600; line-height: 1.18; }
    p.lead { color: var(--muted); max-width: 68ch; margin: 0 0 28px; font-size: 16px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 14px;
    }
    a.card {
      display: block;
      text-decoration: none;
      color: inherit;
      border: 1px solid var(--border);
      padding: 18px;
      background: var(--surface);
      transition: border-color 140ms ease;
    }
    a.card:hover, a.card:focus-visible {
      border-color: var(--accent);
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .idx {
      font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;
      color: var(--accent);
      font-size: 12px;
    }
    .title { font-size: 18px; font-weight: 600; margin: 6px 0; color: var(--fg); }
    .desc { color: var(--muted); font-size: 14px; margin: 0; }
    footer {
      margin-top: 40px;
      padding-top: 18px;
      border-top: 1px solid var(--border);
      color: var(--muted);
      font-size: 13px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 16px;
    }
    footer a {
      color: var(--fg);
      text-decoration: none;
      border-bottom: 1px solid var(--border);
      padding-bottom: 2px;
    }
    footer a:hover, footer a:focus-visible {
      border-color: var(--accent);
      color: var(--accent);
      outline: none;
    }
    @media (prefers-reduced-motion: reduce) {
      a.card { transition: none; }
    }
  </style>
</head>
<body>
  <a class="skip" href="#worlds-main">${esc(data.skip)}</a>
  <div class="wrap">
    <header>
      <a class="brand" href="${lang === 'he' ? '/' : `/${lang}/`}" aria-label="${esc(data.brandHomeLabel)}">${esc(data.brand)}</a>
      <div class="header-nav">
        <nav class="primary-nav" aria-label="${esc(data.primaryNavLabel)}">
${primaryNav}
        </nav>
        <nav class="lang-bar" data-seven-languages aria-label="${esc(data.langNavLabel)}">
${langLinks}
        </nav>
      </div>
    </header>

    <main id="worlds-main">
      <p class="eyebrow">${esc(data.eyebrow)}</p>
      <h1>${esc(data.heading)}</h1>
      <p class="lead">${esc(data.lead)}</p>
      <nav class="grid" aria-label="${esc(data.worldsNavLabel)}">
${cards}
      </nav>
    </main>

    <footer>
      <span>${esc(data.note)}</span>
      <nav class="footer-links" aria-label="${esc(data.footerNavLabel)}">
${footerLinks}
      </nav>
    </footer>
  </div>
  <script src="/scripts/personal-media-runtime-20260921.js?v=2" data-7ya-personal-media="20260921" defer></script>
</body>
</html>
`;
}

export async function installWorldsGate(targetRoot) {
  for (const locale of WORLDS_LOCALES) {
    const dir = locale === 'he'
      ? path.join(targetRoot, 'worlds')
      : path.join(targetRoot, locale, 'worlds');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'index.html'), renderWorldsGateHtml(locale), 'utf8');
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
  await installWorldsGate(target);
  console.log(`WORLDS_GATE_SYNC: PASS (${WORLDS_LOCALES.length} locales -> ${target})`);
}
