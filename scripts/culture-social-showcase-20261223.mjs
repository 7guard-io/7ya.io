import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import { isPubliclyExposable, publicUrl, allowedMetrics } from './public-projection-policy.mjs';
import { canonicalMetaRecords } from './meta-edition.mjs';

const LOCALES = ['he', 'en', 'ru', 'ar'];

const COPY = {
  he: {
    sourcePreview: 'תצוגת הפרסום המקורי', contextPreview: 'תמונת הקשר · לא אומתה כתמונת הפוסט', sourceOnly: 'תצוגות מקור בלבד',
    eyebrow: 'תרבות · מוזיקה · רשתות חברתיות · ארכיון מאומת',
    heading: 'מעולם לא הפסקתי ליצור.',
    lead: 'גם כשהחיים השתנו, המשכתי לספר, להצחיק, ליצור ולחבר אנשים. סרטונים מפרופיל הפייסבוק האישי, להיטי טיקטוק, רילס באינסטגרם, קליפים ומוזיקה, הומור, לינקדאין, פודקאסטים ותקשורת — כל פריט מחובר למקור, עם חיפוש, סינון וטעינה מלאה.',
    disclaimer: 'המדדים הם צילומי מצב מתוארכים של כל פרסום בפני עצמו ואינם מחוברים לסכום קהל ייחודי. הפצה חיצונית מסומנת במפורש.',
    all: 'הכול',
    facebook: 'פייסבוק',
    tiktok: 'טיקטוק',
    instagram: 'אינסטגרם',
    youtube: 'יוטיוב',
    music: 'מוזיקה',
    linkedin: 'לינקדאין',
    press: 'תקשורת ופודקאסטים',
    culture: 'תרבות והומור',
    owned: 'פוסט שלי', unknownOwner: 'פרסום במקור',
    external: 'הפצה חיצונית',
    openSource: 'לצפייה במקור',
    views: 'צפיות',
    likes: 'לייקים',
    reactions: 'תגובות־רגש',
    comments: 'תגובות',
    shares: 'שיתופים',
    reach: 'חשיפה',
    impressions: 'חשיפות',
    liveBadge: 'עדכון חי מהרשתות',
    showing: 'מוצגים',
    of: 'מתוך',
    items: 'פרסומים',
    allChannels: 'לעמוד ההשפעה המלא',
    searchPlaceholder: 'חיפוש בכל הפרסומים (למשל: אבא רוסי, BIZZI, StartOn, אקסל, TikTok...)',
    sortTop: 'מיון: הכי נצפים / מדורגים',
    sortNewest: 'מיון: הכי חדשים',
    loadMore: 'טעינת עוד 36 פרסומים',
    allLoaded: 'כל הפרסומים התואמים מוצגים',
    noResults: 'לא נמצאו פרסומים תואמים לחיפוש הזה',
  },
  en: {
    sourcePreview: 'Original publication preview', contextPreview: 'Context image · not verified as this post', sourceOnly: 'Original previews only',
    eyebrow: 'CULTURE · MUSIC · SOCIAL MEDIA · VERIFIED ARCHIVE',
    heading: 'I never stopped creating.',
    lead: 'As life changed, I kept telling stories, making people laugh, creating and connecting. Personal Facebook profile videos & reels, TikTok hits, Instagram reels, YouTube music & comedy, LinkedIn essays, podcasts, and press coverage — searchable, filterable, and linked directly to every dated source.',
    disclaimer: 'Metrics are dated per-post snapshots and are never summed as unique reach. External distributions are labeled separately.',
    all: 'All',
    facebook: 'Facebook',
    tiktok: 'TikTok',
    instagram: 'Instagram',
    youtube: 'YouTube',
    music: 'Music',
    linkedin: 'LinkedIn',
    press: 'Press & Podcasts',
    culture: 'Culture & Humor',
    owned: 'My post', unknownOwner: 'Source publication',
    external: 'External share',
    openSource: 'Open original',
    views: 'views',
    likes: 'likes',
    reactions: 'reactions',
    comments: 'comments',
    shares: 'shares',
    reach: 'reach',
    impressions: 'impressions',
    liveBadge: 'Live from social feed',
    showing: 'Showing',
    of: 'of',
    items: 'posts',
    allChannels: 'Open full Viral Universe',
    searchPlaceholder: 'Search all posts (e.g. Met Al XL, BIZZI, StartOn, Facebook, TikTok...)',
    sortTop: 'Sort: Most viewed / top engagement',
    sortNewest: 'Sort: Newest first',
    loadMore: 'Load 36 more posts',
    allLoaded: 'All matching posts displayed',
    noResults: 'No posts match that filter or search',
  },
  ru: {
    sourcePreview: 'Превью оригинальной публикации', contextPreview: 'Контекстный кадр · не подтверждён как изображение поста', sourceOnly: 'Только оригинальные превью',
    eyebrow: 'КУЛЬТУРА · МУЗЫКА · СОЦСЕТИ · ПРОВЕРЕННЫЙ АРХИВ',
    heading: 'Я никогда не переставал творить.',
    lead: 'Даже когда жизнь менялась, я продолжал рассказывать истории, смешить, творить и объединять людей. Личные видео и Reels из Facebook, популярные ролики TikTok, Instagram, музыкальные клипы и юмор на YouTube, LinkedIn, подкасты и пресса — с поиском, фильтрами и прямыми ссылками.',
    disclaimer: 'Показатели — это датированные снимки отдельных публикаций; они не суммируются как уникальная аудитория. Внешние репосты отмечены отдельно.',
    all: 'Все',
    facebook: 'Facebook',
    tiktok: 'TikTok',
    instagram: 'Instagram',
    youtube: 'YouTube',
    music: 'Музыка',
    linkedin: 'LinkedIn',
    press: 'Пресса и подкасты',
    culture: 'Культура и юмор',
    owned: 'Моя публикация', unknownOwner: 'Публикация источника',
    external: 'Внешний репост',
    openSource: 'Открыть источник',
    views: 'просмотров',
    likes: 'лайков',
    reactions: 'реакций',
    comments: 'комментариев',
    shares: 'репостов',
    reach: 'охват',
    impressions: 'показов',
    liveBadge: 'Свежее из соцсетей',
    showing: 'Показано',
    of: 'из',
    items: 'публикаций',
    allChannels: 'Открыть весь Вирусный мир',
    searchPlaceholder: 'Поиск по всем публикациям (BIZZI, StartOn, TikTok, Facebook...)',
    sortTop: 'Сортировка: самые популярные',
    sortNewest: 'Сортировка: сначала новые',
    loadMore: 'Показать ещё 36 публикаций',
    allLoaded: 'Показаны все подходящие публикации',
    noResults: 'По этому запросу ничего не найдено',
  },
  ar: {
    sourcePreview: 'معاينة المنشور الأصلي', contextPreview: 'صورة سياقية · غير مؤكدة كصورة للمنشور', sourceOnly: 'المعاينات الأصلية فقط',
    eyebrow: 'ثقافة · موسيقى · شبكات اجتماعية · أرشيف موثق',
    heading: 'لم أتوقف يوماً عن الإبداع.',
    lead: 'حتى عندما تغيّرت حياتي، واصلت سرد القصص وإضحاك الناس والإبداع والتواصل معهم. مقاطع فيسبوك الشخصية، أبرز مقاطع تيك توك وإنستغرام، الموسيقى والفكاهة على يوتيوب، لينكدإن، البودكاست والصحافة — مع بحث وتصفية وروابط مباشرة لكل مصدر مؤرخ.',
    disclaimer: 'المؤشرات هي لقطات مؤرخة لكل منشور على حدة ولا تُجمع كجمهور فريد. المنشورات الخارجية مميزة بوضوح.',
    all: 'الكل',
    facebook: 'فيسبوك',
    tiktok: 'تيك توك',
    instagram: 'إنستغرام',
    youtube: 'يوتيوب',
    music: 'موسيقى',
    linkedin: 'لينكدإن',
    press: 'صحافة وبودكاست',
    culture: 'ثقافة وفكاهة',
    owned: 'منشوري', unknownOwner: 'منشور المصدر',
    external: 'نشر خارجي',
    openSource: 'فتح المصدر',
    views: 'مشاهدة',
    likes: 'إعجاب',
    reactions: 'تفاعل',
    comments: 'تعليق',
    shares: 'مشاركة',
    reach: 'وصول',
    impressions: 'ظهور',
    liveBadge: 'تحديث مباشر من المنصات',
    showing: 'عرض',
    of: 'من',
    items: 'منشور',
    allChannels: 'فتح عالم الانتشار الكامل',
    searchPlaceholder: 'ابحث في جميع المنشورات (BIZZI, StartOn, TikTok, Facebook...)',
    sortTop: 'الترتيب: الأكثر مشاهدة وتفاعلاً',
    sortNewest: 'الترتيب: الأحدث أولاً',
    loadMore: 'تحميل 36 منشوراً إضافياً',
    allLoaded: 'تم عرض جميع المنشورات المطابقة',
    noResults: 'لا توجد منشورات مطابقة لهذا البحث',
  },
};

const PLATFORM_FALLBACK_IMAGES = {
  facebook: [
    '/assets/legacy-original-20261211/studio-evening-smile.webp',
    '/assets/legacy-original-20261211/legacy-studio-behind-scenes.webp',
    '/assets/legacy-original-20261211/legacy-creative-collaboration.webp',
    '/assets/legacy-original-20261211/studio-podcast-conversation-2024.webp',
  ],
  tiktok: [
    '/assets/cycle2-archive-20261219/creator-visibility-161-days-milestone.webp',
    '/assets/cycle2-archive-20261219/creator-visibility-95-days-milestone.webp',
    '/assets/legacy-original-20261211/studio-headphones-portrait.webp',
  ],
  instagram: [
    '/assets/cycle2-archive-20261219/igor-stairs-monochrome-documentary.webp',
    '/assets/legacy-original-20261211/studio-evening-smile.webp',
    '/assets/legacy-original-20261211/legacy-dfine-studio-conversation.webp',
  ],
  youtube: [
    '/assets/recordings/2HGMUN2jDwQ.webp',
    '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
    '/assets/recordings/0O3tpLwJg4Y.jpg',
    '/assets/legacy-original-20261211/legacy-radio-studio-conversation.webp',
  ],
  music: [
    '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
    '/assets/recordings/2HGMUN2jDwQ.webp',
    '/assets/legacy-original-20261211/studio-headphones-portrait.webp',
  ],
  linkedin: [
    '/assets/legacy-original-20261211/igor-studio-headshot-20261218.webp',
    '/assets/legacy-original-20261211/legacy-lecture-presentation.webp',
  ],
  press: [
    '/assets/legacy-original-20261211/legacy-radio-studio-conversation.webp',
    '/assets/legacy-original-20261211/studio-podcast-conversation-2024.webp',
  ],
};

// 36 curated flagship SSR items (fully localized in 4 languages for zero-JS & zero-Hebrew-leakage rendering)
const FLAGSHIP_ITEMS = [
  {
    platform: 'youtube', category: 'music', owned: true, date: '2019-02-20', asOf: '2026-12-05',
    source: 'YouTube public counters', url: 'https://www.youtube.com/watch?v=2HGMUN2jDwQ',
    image: '/assets/recordings/2HGMUN2jDwQ.webp',
    metrics: { views: 129728, likes: 3002, comments: 465 },
    titles: ['רון נשר & איגור ופרצקי — מת על אקסל', 'Ron Nesher & Igor Vepretski — Met Al XL', 'Рон Нешер и Игорь Вепрецкий — Met Al XL', 'رون نيشر وإيغور فيبريتسكي — Met Al XL'],
  },
  {
    platform: 'tiktok', category: 'culture', owned: true, date: '2026-11-05', asOf: '2026-12-13',
    source: 'TikTok · Metricool', url: 'https://www.tiktok.com/@igor.vepretski/video/7704679704673996053',
    image: '/assets/cycle2-archive-20261219/creator-visibility-161-days-milestone.webp',
    metrics: { views: 92871, likes: 4575, shares: 1638, comments: 198 },
    titles: ['#7YA · עברית וקווקזית נשמעות אחרת', '#7YA · Hebrew and Caucasian sound different', '#7YA · Иврит и кавказский звучат иначе', '#7YA · العبرية والقوقازية لهما إيقاع مختلف'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-08-20', asOf: '2026-08-20',
    source: 'Facebook · @igor7vepretski', url: 'https://www.facebook.com/igor7vepretski/videos/1069464309366360/',
    image: '/assets/cycle2-archive-20261219/creator-visibility-161-days-milestone.webp',
    metrics: { views: 43000 },
    titles: ['פייסבוק אישי · #7YA / 2LONGATDE', 'Personal Facebook · #7YA / 2LONGATDE', 'Личный Facebook · #7YA / 2LONGATDE', 'فيسبوك شخصي · #7YA / 2LONGATDE'],
  },
  {
    platform: 'facebook', category: 'music', owned: true, date: '2026-12-12', asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski', url: 'https://www.facebook.com/1112231098/videos/2245139169733997/',
    image: '/assets/legacy-original-20261211/legacy-studio-behind-scenes.webp',
    metrics: {},
    titles: ['7YA · דאנס / טראפ — Ask G4 (פייסבוק אישי)', '7YA · Dance / Trap — Ask G4 (Personal Facebook)', '7YA · Dance / Trap — Ask G4 (Личный Facebook)', '7YA · دانس / تراب — Ask G4 (فيسبوك شخصي)'],
  },
  {
    platform: 'instagram', category: 'culture', owned: true, date: '2026-11-18', asOf: '2026-12-15',
    source: 'Instagram · Metricool', url: 'https://www.instagram.com/reel/DfXJfMjgm95/',
    image: '/assets/legacy-original-20261211/studio-evening-smile.webp',
    metrics: { views: 5875, shares: 186, likes: 145, reach: 3975 },
    titles: ['ישראלים VS קווקזים — ריל תרבותי', 'Israelis vs. Caucasians — Cultural Reel', 'Израильтяне и кавказцы — культурный Reels', 'إسرائيليون مقابل قوقازيين — ريل ثقافي'],
  },
  {
    platform: 'youtube', category: 'culture', owned: false, date: '2025-07-01', asOf: '2026-08-19',
    source: 'Nawan1 · External YouTube Short', url: 'https://www.youtube.com/watch?v=k9haTADKG3M',
    image: '/assets/recordings/k9haTADKG3M.jpg',
    metrics: { views: 5132272, likes: 82575, comments: 717 },
    titles: ['Joy Stick · הפצה חיצונית בערוץ Nawan1', 'Joy Stick · External creator release (Nawan1)', 'Joy Stick · Внешний релиз на канале Nawan1', 'Joy Stick · نشر خارجي على قناة Nawan1'],
  },
  {
    platform: 'tiktok', category: 'culture', owned: true, date: '2026-04-19', asOf: '2026-12-13',
    source: 'TikTok · Metricool', url: 'https://www.tiktok.com/@igor.vepretski/video/7630592258869349653',
    image: '/assets/cycle2-archive-20261219/creator-visibility-95-days-milestone.webp',
    metrics: { views: 41399, likes: 1305, shares: 173 },
    titles: ['טיקטוק · #ביום הזה', 'TikTok · #OnThisDay highlight', 'TikTok · #ВЭтотДень — популярный ролик', 'تيك توك · #في_هذا_اليوم'],
  },
  {
    platform: 'facebook', category: 'music', owned: true, date: '2026-12-08', asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski', url: 'https://www.facebook.com/1112231098/videos/1148303418056397/',
    image: '/assets/legacy-original-20261211/studio-headphones-portrait.webp',
    metrics: {},
    titles: ['פייסבוק אישי · Fresh Off the Blocc', 'Personal Facebook · Fresh Off the Blocc', 'Личный Facebook · Fresh Off the Blocc', 'فيسبوك شخصي · Fresh Off the Blocc'],
  },
  {
    platform: 'youtube', category: 'music', owned: true, date: '2025-08-07', asOf: '2026-12-05',
    source: 'YouTube · Official Release', url: 'https://www.youtube.com/watch?v=jRjZjpqAgEw',
    image: '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
    metrics: {},
    titles: ['BIZZI — NAWAN feat. VEPRETSKI (קליפ רשמי)', 'BIZZI — NAWAN feat. VEPRETSKI (Official Video)', 'BIZZI — NAWAN feat. VEPRETSKI (Официальный клип)', 'BIZZI — NAWAN feat. VEPRETSKI (فيديو رسمي)'],
  },
  {
    platform: 'youtube', category: 'culture', owned: true, date: '2025-05-01', asOf: '2026-12-07',
    source: 'YouTube · vidIQ', url: 'https://www.youtube.com/watch?v=Ar9G5kirHCA',
    image: '/assets/cycle2-archive-20261219/igor-stairs-monochrome-documentary.webp',
    metrics: { views: 31673 },
    titles: ['אבא רוסי — קומדיה וזהות תרבותית', 'Russian Dad — Cultural Comedy Short', 'Русский папа — культурный юмор', 'أب روسي — كوميديا وهوية ثقافية'],
  },
  {
    platform: 'facebook', category: 'culture', owned: false, date: '2023-02-18', asOf: '2026-06-08',
    source: 'Facebook · External Share', url: 'https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl',
    image: '/assets/legacy-original-20261211/studio-podcast-conversation-2024.webp',
    metrics: { reactions: 4124, comments: 148, shares: 26 },
    titles: ['אבא מושלם — אבא ששם (שיתוף חיצוני בפייסבוק)', 'A Perfect Father — Showing Up (External Facebook Share)', 'Идеальный отец — быть рядом (Внешний репост Facebook)', 'الأب المثالي — أن يكون حاضراً (مشاركة خارجية على فيسبوك)'],
  },
  {
    platform: 'tiktok', category: 'culture', owned: true, date: '2026-10-24', asOf: '2026-12-13',
    source: 'TikTok · Metricool', url: 'https://www.tiktok.com/@igor.vepretski/video/7700168727408446741',
    image: '/assets/legacy-original-20261211/legacy-radio-studio-conversation.webp',
    metrics: { views: 26939, likes: 605, comments: 170, shares: 104 },
    titles: ['#7YA · רגע ויראלי ודיון חי (24.10.2026)', '#7YA · Viral clip & live discussion (Oct 24, 2026)', '#7YA · Вирусный ролик и обсуждение (24.10.2026)', '#7YA · مقطع واسع الانتشار ونقاش حي (24.10.2026)'],
  },
  {
    platform: 'facebook', category: 'music', owned: true, date: '2026-12-11', asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski', url: 'https://www.facebook.com/1112231098/videos/1147749361580983/',
    image: '/assets/legacy-original-20261211/legacy-creative-collaboration.webp',
    metrics: {},
    titles: ['7YA · Vepretski — Getting Money (פייסבוק אישי)', '7YA · Vepretski — Getting Money (Personal Facebook)', '7YA · Vepretski — Getting Money (Личный Facebook)', '7YA · Vepretski — Getting Money (فيسبوك شخصي)'],
  },
  {
    platform: 'youtube', category: 'culture', owned: true, date: '2025-06-01', asOf: '2026-12-07',
    source: 'YouTube · vidIQ', url: 'https://www.youtube.com/watch?v=0O3tpLwJg4Y',
    image: '/assets/recordings/0O3tpLwJg4Y.jpg',
    metrics: { views: 24624 },
    titles: ['הפוזה לא משתלמת — סרטון הומור ויראלי', 'The Pose Does Not Pay — Viral Comedy Short', 'Понты не окупаются — вирусный ролик', 'المظاهر لا تنفع — مقطع فكاهي واسع الانتشار'],
  },
  {
    platform: 'instagram', category: 'music', owned: true, date: '2026-11-24', asOf: '2026-12-15',
    source: 'Instagram · Metricool', url: 'https://www.instagram.com/reel/Dfq3FNEgg5V/',
    image: '/assets/recordings/2HGMUN2jDwQ.webp',
    metrics: { views: 4990, reach: 3510, likes: 30, shares: 11 },
    titles: ['ריל אינסטגרם · קטע עם ״מת על אקסל״', 'Instagram Reel · Clip featuring Met Al XL', 'Instagram Reels · Фрагмент с «Met Al XL»', 'ريل إنستغرام · مقطع مع Met Al XL'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-08-20', asOf: '2026-08-20',
    source: 'Facebook · @vepretski7', url: 'https://www.facebook.com/vepretski7/videos/1247048263980665/',
    image: '/assets/legacy-original-20261211/legacy-creative-collaboration.webp',
    metrics: { views: 5400 },
    titles: ['פייסבוק אישי · #7YA / @therealliko', 'Personal Facebook · #7YA / @therealliko', 'Личный Facebook · #7YA / @therealliko', 'فيسبوك شخصي · #7YA / @therealliko'],
  },
  {
    platform: 'tiktok', category: 'culture', owned: true, date: '2026-04-27', asOf: '2026-12-13',
    source: 'TikTok · Metricool', url: 'https://www.tiktok.com/@igor.vepretski/video/7633393184558664980',
    image: '/assets/cycle2-archive-20261219/chicago-downtown-balustrade-2011.webp',
    metrics: { views: 21470, likes: 1455, comments: 89, shares: 30 },
    titles: ['#7YA · רגע ישיר וכנה בטיקטוק (27.04.2026)', '#7YA · Direct candid TikTok moment (Apr 27, 2026)', '#7YA · Откровенный момент в TikTok (27.04.2026)', '#7YA · لحظة صريحة على تيك توك (27.04.2026)'],
  },
  {
    platform: 'facebook', category: 'music', owned: true, date: '2026-12-11', asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski', url: 'https://www.facebook.com/1112231098/videos/1708617593936516/',
    image: '/assets/legacy-original-20261211/legacy-dfine-studio-conversation.webp',
    metrics: {},
    titles: ['7YA · Into It (וידאו מפייסבוק אישי)', '7YA · Into It (Personal Facebook Video)', '7YA · Into It (Личное видео Facebook)', '7YA · Into It (فيديو من فيسبوك الشخصي)'],
  },
  {
    platform: 'instagram', category: 'music', owned: true, date: '2026-12-03', asOf: '2026-12-15',
    source: 'Instagram · Metricool', url: 'https://www.instagram.com/reel/DgJ5pbYg9F-/',
    image: '/assets/legacy-original-20261211/studio-headphones-portrait.webp',
    metrics: { views: 4096, likes: 365, comments: 38, shares: 38 },
    titles: ['קטע מול המיקרופון — אינסטגרם', 'A Moment at the Microphone — Instagram Reel', 'Фрагмент у микрофона — Instagram Reels', 'لحظة أمام الميكروفون — ريل إنستغرام'],
  },
  {
    platform: 'youtube', category: 'culture', owned: true, date: '2025-04-01', asOf: '2026-12-07',
    source: 'YouTube · vidIQ', url: 'https://www.youtube.com/watch?v=zGlti-jlGc0',
    image: '/assets/cycle2-archive-20261219/us-years-candid-portrait.webp',
    metrics: { views: 19169 },
    titles: ['חינוך רוסי — קטע תרבות והומור', 'Russian Education — Culture & Humor Short', 'Русское воспитание — юмор и культура', 'التربية الروسية — ثقافة وفكاهة'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-08-20', asOf: '2026-08-20',
    source: 'Facebook · @igor.vepretski',
    url: 'https://www.facebook.com/igor.vepretski/videos/%D7%A8%D7%90%D7%99%D7%95%D7%9F-%D7%91%D7%9C%D7%A2%D7%93%D7%99-%D7%A1%D7%99%D7%A4%D7%95%D7%A8-%D7%94%D7%99%D7%A9%D7%A8%D7%93%D7%95%D7%AA-%D7%9E%D7%98%D7%91%D7%97-%D7%9E%D7%A1%D7%99%D7%91%D7%AA-%D7%A0%D7%95%D7%91%D7%94-7-%D7%91%D7%90%D7%95%D7%A7%D7%98%D7%95%D7%91%D7%A8-%EF%B8%8F-%D7%A2%D7%93%D7%95%D7%AA-%D7%9E%D7%A8%D7%92%D7%A9%D7%AA-%D7%9E%D7%9E%D7%99-%D7%A9%D7%A0%D7%99%D7%A6%D7%9C-%D7%9E%D7%94%D7%96%D7%95/1509026479692452/',
    image: '/assets/legacy-original-20261211/legacy-radio-studio-conversation.webp',
    metrics: {},
    titles: ['פייסבוק אישי · ראיון בלעדי — עדות הישרדות ממסיבת נובה', 'Personal Facebook · Exclusive Interview — Nova Survival Testimony', 'Личный Facebook · Интервью — свидетельство выжившего на Нове', 'فيسبوك شخصي · مقابلة حصرية — شهادة نجاة من مهرجان نوفا'],
  },
  {
    platform: 'facebook', category: 'music', owned: true, date: '2026-08-20', asOf: '2026-08-20',
    source: 'Facebook · @vepretski7',
    url: 'https://www.facebook.com/vepretski7/videos/%D7%9C%D7%A4%D7%A0%D7%99-%D7%9B%D7%9C-%D7%94%D7%98%D7%99%D7%99%D7%98%D7%9C%D7%99%D7%9D-%D7%94%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98%D7%99%D7%9D-%D7%95%D7%94%D7%93%D7%A8%D7%9A-%D7%A9%D7%91%D7%A0%D7%99%D7%AA%D7%99-%D7%94%D7%99%D7%99%D7%AA%D7%94-%D7%92%D7%9D-%D7%9E%D7%95%D7%96%D7%99%D7%A7%D7%94-%D7%9C%D7%90-%D7%A7%D7%90%D7%9E%D7%91%D7%A7%D7%9C%D7%90-%D7%A0%D7%95%D7%A1%D7%98%D7%9C%D7%92%D7%99%D7%94%D7%A4%D7%A9%D7%95%D7%98-/1658215122070911/',
    image: '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
    metrics: {},
    titles: ['פייסבוק אישי · BIZZI — לפני כל הטייטלים הייתה גם מוזיקה', 'Personal Facebook · BIZZI — Before All the Titles, There Was Music', 'Личный Facebook · BIZZI — до всех титулов была музыка', 'فيسبوك شخصي · BIZZI — قبل كل الألقاب كانت الموسيقى'],
  },
  {
    platform: 'instagram', category: 'culture', owned: true, date: '2023-05-24', asOf: '2026-06-08',
    source: 'Instagram · Public Post', url: 'https://www.instagram.com/p/CsnfS5WoSw8/',
    image: '/assets/cycle2-archive-20261219/igor-stairs-monochrome-documentary.webp',
    metrics: { likes: 2440, comments: 41 },
    titles: ['על ילדות בין שפות וזהויות בשנות ה־90', 'Growing up between languages and identities in the 1990s', 'Детство между языками и идентичностями в 90-е', 'طفولة بين لغات وهويات في التسعينيات'],
  },
  {
    platform: 'youtube', category: 'culture', owned: true, date: '2025-03-01', asOf: '2026-12-07',
    source: 'YouTube · vidIQ', url: 'https://www.youtube.com/watch?v=vgIdB58f8QA',
    image: '/assets/legacy-original-20261211/legacy-creative-collaboration.webp',
    metrics: { views: 14175 },
    titles: ['רק ילדי שנות ה־90 יבינו — קומדיה ויראלית', 'Only 90s Kids Will Understand — Viral Comedy', 'Поймут только дети 90-х — вирусный юмор', 'فقط جيل التسعينيات سيفهم — كوميديا منتشرة'],
  },
  {
    platform: 'tiktok', category: 'culture', owned: true, date: '2026-10-11', asOf: '2026-12-13',
    source: 'TikTok · Metricool', url: 'https://www.tiktok.com/@igor.vepretski/video/7695486363172441364',
    image: '/assets/legacy-original-20261211/studio-podcast-conversation-2024.webp',
    metrics: { views: 11823, likes: 847, comments: 137, shares: 42 },
    titles: ['#7YA · שיח קהל חי בטיקטוק (11.10.2026)', '#7YA · Live audience conversation on TikTok (Oct 11, 2026)', '#7YA · Живой отклик аудитории в TikTok (11.10.2026)', '#7YA · تفاعل حي على تيك توك (11.10.2026)'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-12-11', asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski', url: 'https://www.facebook.com/1112231098/videos/1312568347717666/',
    image: '/assets/legacy-original-20261211/studio-evening-smile.webp',
    metrics: {},
    titles: ['7YA · קורא רק תגובות באנגלית (פייסבוק אישי)', '7YA · Reading Only English Comments (Personal Facebook)', '7YA · Читаю только комментарии на английском (Facebook)', '7YA · قراءة التعليقات الإنجليزية فقط (فيسبوك شخصي)'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-08-20', asOf: '2026-08-20',
    source: 'Facebook · @igor.vepretski',
    url: 'https://www.facebook.com/igor.vepretski/photos/%D7%94%D7%A4%D7%A8%D7%95%D7%99%D7%99%D7%A7%D7%98-%D7%94%D7%9E%D7%99%D7%95%D7%97%D7%93-%D7%A9%D7%9C%D7%99-%D7%9C%D7%A0%D7%95%D7%A2%D7%A8-%D7%91%D7%A1%D7%99%D7%9B%D7%95%D7%9F-starton_israel-%D7%91%D7%95-%D7%90%D7%A0%D7%95-%D7%9E%D7%A7%D7%99%D7%9E%D7%99%D7%9D-%D7%9E%D7%AA%D7%97%D7%9E%D7%99%D7%9D-%D7%98%D7%9B%D7%A0%D7%95%D7%9C%D7%95%D7%92%D7%99%D7%99%D7%9D-/469765792232762/',
    image: '/assets/cycle2-archive-20261219/starton-3space-hub-vision-card.webp',
    metrics: {},
    titles: ['פייסבוק אישי · StartOn — הפרויקט המיוחד שלי לנוער בסיכון', 'Personal Facebook · StartOn — My Special Project for Youth at Risk', 'Личный Facebook · StartOn — мой проект для подростков группы риска', 'فيسبوك شخصي · StartOn — مشروعي الخاص للشباب'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-08-20', asOf: '2026-08-20',
    source: 'Facebook · @vepretski', url: 'https://www.facebook.com/vepretski/videos/7ya/1406851307537028/',
    image: '/assets/legacy-original-20261211/studio-evening-smile.webp',
    metrics: {},
    titles: ['פייסבוק אישי · אבא רוסי (#7YA וידאו מקורי)', 'Personal Facebook · Russian Dad (#7YA Original Video)', 'Личный Facebook · Русский папа (оригинальное видео #7YA)', 'فيسبوك شخصي · أب روسي (فيديو أصلي #7YA)'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-04-29', asOf: '2026-04-29',
    source: 'Facebook · @vepretski', url: 'https://m.facebook.com/vepretski/videos/%D7%90%D7%99%D7%A0%D7%A1%D7%98%D7%99%D7%A0%D7%A7%D7%98-%D7%A9%D7%9C-%D7%99%D7%9C%D7%93-%D7%A8%D7%95%D7%A1%D7%99-/1000026288773132/',
    image: '/assets/cycle2-archive-20261219/us-years-candid-portrait.webp',
    metrics: { reactions: 17 },
    titles: ['פייסבוק אישי · אינסטינקט של ילד רוסי', 'Personal Facebook · Instinct of a Russian Kid', 'Личный Facebook · Инстинкт русского ребёнка', 'فيسبوك شخصي · غريزة طفل روسي'],
  },
  {
    platform: 'facebook', category: 'music', owned: true, date: '2026-08-20', asOf: '2026-08-20',
    source: 'Facebook · @vepretski', url: 'https://www.facebook.com/vepretski/photos/d41d8cd9/10241580107295496/',
    image: '/assets/legacy-original-20261211/studio-headphones-portrait.webp',
    metrics: {},
    titles: ['פייסבוק אישי · #7YA — ריליס חדש עם Nawan', 'Personal Facebook · #7YA — New Release with Nawan', 'Личный Facebook · #7YA — новый релиз с Nawan', 'فيسبوك شخصي · #7YA — إصدار جديد مع Nawan'],
  },
  {
    platform: 'linkedin', category: 'culture', owned: true, date: '2026-09-13', asOf: '2026-09-13',
    source: 'LinkedIn · Igor Vepretski', url: 'https://www.linkedin.com/feed/update/urn:li:share:7504811986866794496',
    image: '/assets/legacy-original-20261211/igor-studio-headshot-20261218.webp',
    metrics: { impressions: 112 },
    titles: ['לינקדאין · StartOn: מטכנולוגיה לתשתית של שייכות', 'LinkedIn · StartOn: From Technology to Infrastructure of Belonging', 'LinkedIn · StartOn: от технологий к инфраструктуре сопричастности', 'لينكدإن · StartOn: من التقنية إلى بنية الانتماء'],
  },
  {
    platform: 'press', category: 'culture', owned: false, date: '2023-02-09', asOf: '2026-08-19',
    source: 'Channel 13 · TV Interview', url: 'https://www.youtube.com/watch?v=AE5hDzLM5XU',
    image: '/assets/recordings/AE5hDzLM5XU.webp',
    metrics: {},
    titles: ['חדשות 13 · ראיון טלוויזיה על הונאות קשישים', 'Channel 13 News · TV Interview on Elder Fraud', '13-й канал · Интервью о мошенничестве против пожилых', 'أخبار القناة 13 · مقابلة تلفزيونية حول الاحتيال على المسنين'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-12-15', asOf: '2026-12-15',
    source: 'Facebook Reel · Igor Ido Vepretski', url: 'https://www.facebook.com/reel/1790000238219783/',
    image: '/assets/cycle2-archive-20261219/idf-night-supply-support-field.webp',
    metrics: {},
    titles: ['ריל פייסבוק אישי · Bring Them Home', 'Personal Facebook Reel · Bring Them Home', 'Личный Reels Facebook · Bring Them Home', 'ريل فيسبوك شخصي · Bring Them Home'],
  },
  {
    platform: 'facebook', category: 'music', owned: true, date: '2026-12-15', asOf: '2026-12-15',
    source: 'Facebook Reel · Igor Ido Vepretski', url: 'https://www.facebook.com/reel/1217946059654730/',
    image: '/assets/legacy-original-20261211/legacy-studio-behind-scenes.webp',
    metrics: {},
    titles: ['ריל פייסבוק אישי · Ace · Dame Un Grrr', 'Personal Facebook Reel · Ace · Dame Un Grrr', 'Личный Reels Facebook · Ace · Dame Un Grrr', 'ريل فيسبوك شخصي · Ace · Dame Un Grrr'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-08-05', asOf: '2026-08-20',
    source: 'Facebook · @vepretski7', url: 'https://www.facebook.com/vepretski7/videos/28150098377949271/',
    image: '/assets/cycle2-archive-20261219/igor-stairs-monochrome-documentary.webp',
    metrics: {},
    titles: ['פייסבוק אישי · #7YA Art It Is True', 'Personal Facebook · #7YA Art It Is True', 'Личный Facebook · #7YA Art It Is True', 'فيسبوك شخصي · #7YA Art It Is True'],
  },
  {
    platform: 'facebook', category: 'culture', owned: true, date: '2026-08-19', asOf: '2026-08-20',
    source: 'Facebook · @igor7vepretski', url: 'https://www.facebook.com/igor7vepretski/videos/1326253289662560/',
    image: '/assets/legacy-original-20261211/legacy-dfine-studio-conversation.webp',
    metrics: {},
    titles: ['פייסבוק אישי · #7YA — לא צריך להגיד לי (רוסית)', 'Personal Facebook · #7YA — No Need to Tell Me (Russian)', 'Личный Facebook · #7YA — Мне не надо говорить', 'فيسبوك شخصي · #7YA — لا داعي لإخباري (بالروسية)'],
  },
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function engagementScore(item) {
  const m = item.metrics || {};
  return (m.views || 0) + (m.likes || 0) * 10 + (m.reactions || 0) * 10 + (m.shares || 0) * 20 + (m.comments || 0) * 15 + (m.impressions || 0);
}

async function buildFullPublicCatalog(root) {
  const read = async p => JSON.parse(await fs.readFile(path.join(root, p), 'utf8'));
  const [master, social, impact, tiktokSnap, tiktokIdx, fbIdx, verifiedMedia] = await Promise.all([
    read('knowledge/master-public-record-20260918.json'),
    read('knowledge/social-corpus-20260918.json'),
    read('knowledge/impact-public-posts-20261205.json'),
    read('knowledge/metricool-public-tiktok-snapshot-20261213.json'),
    read('knowledge/tiktok-public-index-20261214.json'),
    read('knowledge/facebook-public-index-20261215.json'),
    read('knowledge/verified-public-media-20261204.json'),
  ]);

  const restrictedIds = new Set([
    ...master.records.filter(r => !isPubliclyExposable(r, 'ledger')),
    ...social.moments.filter(r => !isPubliclyExposable(r, 'social')),
  ].map(r => r.id).filter(Boolean));

  const byUrl = new Map();
  let imgCounter = 0;
  const pickImage = (plat, existing) => {
    if (existing) return existing;
    const arr = PLATFORM_FALLBACK_IMAGES[plat] || PLATFORM_FALLBACK_IMAGES.youtube;
    return arr[(imgCounter++) % arr.length];
  };

  const add = (raw) => {
    const cleanUrl = publicUrl(raw.url);
    if (!cleanUrl) return;
    if (raw.id && restrictedIds.has(raw.id)) return;
    const key = cleanUrl.replace(/\/$/, '').toLowerCase();
    const metrics = allowedMetrics(raw.metrics);
    const plat = raw.platform;
    const prev = byUrl.get(key);
    if (!prev) {
      byUrl.set(key, {
        platform: plat,
        category: raw.category || (plat === 'music' ? 'music' : 'culture'),
        owned: raw.owned !== false,
        title: String(raw.title || '').trim() || `#7YA · ${plat}`,
        date: /^\d{4}-\d{2}-\d{2}/.test(raw.date || '') ? raw.date.slice(0, 10) : '',
        asOf: /^\d{4}-\d{2}-\d{2}/.test(raw.asOf || '') ? raw.asOf.slice(0, 10) : '2026-12-15',
        source: String(raw.source || plat).trim(),
        url: cleanUrl,
        image: pickImage(plat, raw.image),
        metrics,
        featured: Boolean(raw.featured),
      });
    } else {
      prev.metrics = { ...prev.metrics, ...metrics };
      if (raw.image && !prev.featured) prev.image = raw.image;
      if (raw.featured) prev.featured = true;
      if ((!prev.title || prev.title.startsWith('#7YA · ')) && raw.title) prev.title = String(raw.title).trim();
      if (!prev.date && /^\d{4}-\d{2}-\d{2}/.test(raw.date || '')) prev.date = raw.date.slice(0, 10);
    }
  };

  // Seed with flagship items first (guaranteed clean titles & thumbnails)
  for (const item of FLAGSHIP_ITEMS) {
    add({ ...item, title: item.titles[0], featured: true });
  }

  // 1. Dec 2026 personal Facebook index
  for (const r of fbIdx.records || []) {
    add({ platform: 'facebook', category: 'culture', owned: true, title: r.title, date: r.date || r.checkedAt, asOf: r.checkedAt, source: 'Facebook · ' + (r.account || 'Igor Ido Vepretski'), url: r.url });
  }

  // 2. Canonical reviewed Meta Edition (Instagram + StartOn FB)
  for (const r of canonicalMetaRecords()) {
    const plat = r.platform === 'Facebook' ? 'facebook' : 'instagram';
    add({ platform: plat, category: r.theme === 'music' ? 'music' : 'culture', owned: r.owned, title: r.title, date: r.date, asOf: r.latest_observation?.as_of || r.metric_as_of, source: r.latest_observation?.source || r.metric_source, url: r.url, metrics: r.latest_observation?.metrics || r.metrics });
  }

  // 3. Metricool TikTok 2026-12-13 (118 posts with real counters)
  const impactByUrl = new Map((impact.records || []).map(r => [String(r.url || '').replace(/\/$/, '').toLowerCase(), r]));
  for (const r of tiktokSnap.records || []) {
    const match = impactByUrl.get(String(r.url || '').replace(/\/$/, '').toLowerCase());
    add({ platform: 'tiktok', category: 'culture', owned: true, title: match?.title || '#7YA · TikTok', date: match?.date || r.metric_as_of, asOf: r.metric_as_of, source: 'TikTok · Metricool', url: r.url, metrics: r.metrics });
  }

  // 4. Impact Archive (339 YouTube + 118 TikTok)
  for (const r of impact.records || []) {
    const plat = String(r.platform || '').toLowerCase() === 'tiktok' ? 'tiktok' : 'youtube';
    add({ platform: plat, category: /music|שיר|אקסל|bizzi|trap|rap|song/i.test(r.title || '') ? 'music' : 'culture', owned: true, title: r.title, date: r.date || '', asOf: r.asOf || '2026-12-05', source: r.source || plat, url: r.url, metrics: r.metrics });
  }

  // 5. Verified public media
  for (const r of verifiedMedia.records || []) {
    const plat = String(r.platform || 'youtube').toLowerCase();
    const norm = ['facebook', 'instagram', 'tiktok', 'youtube', 'linkedin'].includes(plat) ? plat : 'press';
    add({ platform: norm, owned: r.owned !== false, title: r.title, date: r.date, asOf: r.metric_as_of || '2026-12-04', source: r.metric_source || r.platform, url: r.url, metrics: r.metrics });
  }

  // 6. Master public record (strictly exposable, non-political — includes 105+ Facebook, 25 IG, 57 YT, 11 LI, Music, Podcasts, Press)
  for (const r of master.records || []) {
    if (!isPubliclyExposable(r, 'ledger') || r.political) continue;
    const pStr = String(r.platform || '');
    const norm = /facebook/i.test(pStr) ? 'facebook'
      : /instagram/i.test(pStr) ? 'instagram'
      : /youtube/i.test(pStr) ? 'youtube'
      : /tiktok/i.test(pStr) ? 'tiktok'
      : /linkedin/i.test(pStr) ? 'linkedin'
      : /spotify|apple music|deezer|amazon music|qobuz|shazam|iheart/i.test(pStr) ? 'music'
      : 'press';
    const rawTitle = String(r.title || '').replace(/ · title unresolved/i, '').trim();
    // Never emit legacy internal FBD-/DMG- codes as titles
    const cleanTitle = /^Facebook owned native child/i.test(rawTitle)
      ? 'Facebook · Personal Profile Post'
      : rawTitle.replace(/\b(?:FBD|DMG)-\d+\b/gi, '').replace(/\s*·\s*$/, '').trim();
    add({
      id: r.id,
      platform: norm,
      category: norm === 'music' ? 'music' : 'culture',
      owned: r.owned === true || /vepretski|1112231098/i.test(r.url),
      title: cleanTitle || `7YA · ${pStr}`,
      date: /^\d{4}-\d{2}-\d{2}/.test(r.date || '') ? r.date.slice(0, 10) : '',
      asOf: '2026-09-18',
      source: r.publisher || pStr,
      url: r.url,
      metrics: r.metrics,
    });
  }

  // 7. Full TikTok public index (695 public @igor.vepretski videos)
  for (const r of tiktokIdx.records || []) {
    if (!r.url) continue;
    add({
      platform: 'tiktok',
      category: 'culture',
      owned: true,
      title: r.title || `#7YA · TikTok (${r.date || '2026'})`,
      date: r.date || '',
      asOf: tiktokIdx.checkedAt || '2026-12-14',
      source: 'TikTok · @igor.vepretski',
      url: r.url,
      metrics: {},
    });
  }

  // Exact owner-channel oEmbed stills, never a context-photo substitution.
  const reviewed=await read('data/source-posters-20270102.json');
  const exactId=url=>{try{const u=new URL(url);if(!['www.youtube.com','youtube.com','m.youtube.com','youtu.be'].includes(u.hostname))return '';return u.hostname==='youtu.be'?u.pathname.slice(1):u.pathname==='/watch'?u.searchParams.get('v')||'':u.pathname.match(/^\/(?:shorts|embed)\/([A-Za-z0-9_-]{11})$/)?.[1]||'';}catch{return '';}};
  const posters=new Map();
  for(const r of reviewed.items){
    if(!/^[A-Za-z0-9_-]{11}$/.test(r.video_id)||r.rights_status!=='OWNER_CHANNEL'||r.privacy_review!=='CLEAR_SELF_ONLY'||r.local!=='/assets/verified-source-posters-20270102/'+r.video_id+'.jpg'||exactId(r.source_url)!==r.video_id||r.poster_url!=='https://i.ytimg.com/vi/'+r.video_id+'/hqdefault.jpg'||!Array.isArray(r.titles)||r.titles.length!==4||r.titles.some(t=>typeof t!=='string'||!t.trim())||posters.has(r.video_id))throw Error('Invalid reviewed poster');
    const b=await fs.readFile(path.join(root,r.local.slice(1)));if(createHash('sha256').update(b).digest('hex')!==r.sha256)throw Error('Source poster hash '+r.video_id);
    posters.set(r.video_id,r);
  }
  for(const it of byUrl.values())it.image_kind='context';
  // Preserve one exact video identity across watch/shorts URL variants. For
  // these reviewed videos, the dated per-video impact snapshot is authoritative;
  // don't silently combine or overwrite its counters with older ledger rows.
  for(const r of posters.values()){
    const matches=[...byUrl.entries()].filter(([,it])=>it.platform==='youtube'&&exactId(it.url)===r.video_id);
    if(!matches.length)throw Error('Reviewed source poster missing '+r.video_id);
    const it=matches.find(([,x])=>x.url===r.source_url)?.[1]||matches[0][1];
    const observations=impact.records.filter(x=>x.platform==='YouTube'&&x.id===r.video_id&&/^\d{4}-\d{2}-\d{2}$/.test(x.asOf||'')).sort((a,b)=>b.asOf.localeCompare(a.asOf));
    const latest=observations[0]||matches.map(([,x])=>x).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.asOf||'')).sort((a,b)=>b.asOf.localeCompare(a.asOf))[0];if(!latest)throw Error('Missing dated observation '+r.video_id);
    for(const [key] of matches)byUrl.delete(key);
    byUrl.set(r.source_url.toLowerCase(),{...it,url:r.source_url,image:r.local,image_kind:'source-poster',image_source:r.poster_url,owned:true,title:r.source_title,titles:r.titles,metrics:allowedMetrics(latest.metrics),asOf:latest.asOf,source:latest.source||'YouTube public counters',date:latest.date||it.date});
  }
  const surfaced=new Set([...byUrl.values()].filter(x=>x.image_kind==='source-poster').map(x=>exactId(x.url)));
  if(surfaced.size!==posters.size)throw Error('Reviewed source posters not matched: '+surfaced.size+'/'+posters.size);
  // Reuse previously published, source-matched canonical archive images. Identity
  // and publication permission are separate: never promote an archive-only source.
  const canonical=await read('data/public-media.json');
  const projection=await read('data/social-source-projections-20270102.json');
  const sourceIdentity=url=>{ const yt=exactId(url); if(yt)return 'youtube:'+yt;
    try{const u=new URL(url);if(['instagram.com','www.instagram.com'].includes(u.hostname)){
      const id=u.pathname.match(/^\/(?:p|reel)\/([A-Za-z0-9_-]+)\/?$/)?.[1];if(id)return 'instagram:'+id;
    }}catch{} return '';
  };
  const deny=new Set([...master.records,...social.moments].filter(r=>r.archive_only===true||r.political===true||!publicUrl(r.url)).map(r=>sourceIdentity(r.url)).filter(Boolean));
  const usedImages=new Set([...byUrl.values()].filter(x=>x.image_kind==='source-poster').map(x=>x.image));
  const usedIdentities=new Set([...byUrl.values()].filter(x=>x.image_kind==='source-poster').map(x=>sourceIdentity(x.url)));
  for(const p of projection.items){
    const r=canonical.records.find(x=>x.id===p.asset_id);
    const identity=sourceIdentity(p.url),titles=LOCALES.map(l=>r?.['caption_'+l]);
    if(!r||r.source!==p.url||!publicUrl(p.url)||!identity||!identity.startsWith(p.platform+':')||
      deny.has(identity)||usedIdentities.has(identity)||usedImages.has(r.src)||
      !['original-publication-poster','original-archive-photograph'].includes(r.representation)||
      !['owned','external-citation'].includes(r.rights)||!/^\/assets\/[\w/-]+\.(?:webp|jpg|png)$/.test(r.src)||
      titles.some(t=>typeof t!=='string'||!t.trim())||!['youtube','instagram'].includes(p.platform)||
      ![true,false,null].includes(p.owned)||!/^\d{4}-\d{2}-\d{2}$/.test(p.checked_at)||!p.publisher)throw Error('Invalid canonical source projection '+p.asset_id);
    const b=await fs.readFile(path.join(root,r.src.slice(1)));
    if(createHash('sha256').update(b).digest('hex')!==r.sha256)throw Error('Canonical source hash '+r.id);
    const matches=[...byUrl.entries()].filter(([,x])=>sourceIdentity(x.url)===identity);
    const prior=matches.sort((a,b)=>(b[1].asOf||'').localeCompare(a[1].asOf||''))[0]?.[1];
    const latest=p.platform==='youtube'?impact.records.filter(x=>x.platform==='YouTube'&&x.id===exactId(p.url)&&/^\d{4}-\d{2}-\d{2}$/.test(x.asOf||'')).sort((a,b)=>b.asOf.localeCompare(a.asOf))[0]:null;
    for(const [key] of matches)byUrl.delete(key);
    byUrl.set(p.url.toLowerCase(),{...prior,url:p.url,platform:prior?.platform==='press'?'press':p.platform,category:p.category,owned:p.owned,
      title:titles[0],titles,image:r.src,image_kind:'source-poster',image_source:p.url,source_asset_id:r.id,source_rights:r.rights,
      publisher:p.publisher,source:(latest?.source||prior?.source||p.publisher).replace('ערוץ 14','Channel 14'),metrics:allowedMetrics(latest?.metrics||prior?.metrics||{}),asOf:latest?.asOf||prior?.asOf||p.checked_at,
      date:latest?.date||prior?.date||(r.date_type==='publication'?r.date:'')||'',featured:!!prior?.featured});
    usedImages.add(r.src);usedIdentities.add(identity);
  }
  const items = [...byUrl.values()].sort((a, b) =>
    Number(b.featured) - Number(a.featured)
    || engagementScore(b) - engagementScore(a)
    || (b.date || '').localeCompare(a.date || '')
    || a.url.localeCompare(b.url)
  );

  const counts = { all: items.length };
  for (const it of items) {
    counts[it.platform] = (counts[it.platform] || 0) + 1;
    if (it.category === 'culture') counts.culture = (counts.culture || 0) + 1;
  }

  return {
    schema_version: 1,
    generated_at: '2026-12-23',
    scope: 'verified public multi-platform cultural and social catalog (non-political, privacy-filtered)',
    counts,
    items,
  };
}

const SHOWCASE_CSS = `
[data-image-kind="source-poster"] .csh-thumb{background:#20252c;aspect-ratio:4/3}[data-image-kind="source-poster"] .csh-thumb img{object-fit:contain;object-position:center}.csh-image-provenance{position:absolute;inset-inline:5px;bottom:5px;background:rgba(12,14,16,.9);padding:5px 7px;color:#fff!important;font:600 .72rem/1.3 system-ui;text-align:start;border-radius:4px;z-index:2;overflow-wrap:anywhere}

/* 7YA Full Culture & Multi-Platform Social Media Hub · 2026-12-23 */
.culture-social-hub {
  box-sizing: border-box;
  width: min(1240px, calc(100% - 28px));
  margin: clamp(20px, 4vw, 44px) auto;
  padding: clamp(18px, 3vw, 34px);
  background: #111316;
  color: #f4f1ea;
  border: 1px solid rgba(228, 201, 155, 0.24);
  border-radius: 16px;
}
.culture-social-hub * { box-sizing: border-box; }
.csh-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 18px;
}
.csh-eyebrow {
  margin: 0 0 6px;
  color: #e4c99b !important;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
}
.csh-head h2 {
  margin: 0 0 8px !important;
  color: #ffffff !important;
  font-size: clamp(1.5rem, 3.2vw, 2.35rem) !important;
  line-height: 1.15 !important;
}
.csh-lead {
  margin: 0;
  max-width: 68ch;
  color: #cfd4dc !important;
  font-size: 0.96rem;
  line-height: 1.6;
}
.csh-all-link {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 8px 16px;
  border-radius: 999px;
  background: #e4c99b;
  color: #111312 !important;
  text-decoration: none;
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
}
.csh-all-link:hover { background: #f2dab0; }
.csh-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin: 0 0 14px;
}
.csh-search {
  flex: 1 1 260px;
  min-width: 0;
  min-height: 42px;
  padding: 9px 14px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: #1a1e24;
  color: #ffffff;
  font: 500 14px/1.3 system-ui, -apple-system, sans-serif;
}
.csh-search::placeholder { color: #96a0ae; }
.csh-search:focus-visible, .csh-sort:focus-visible { outline: 2px solid #e4c99b; outline-offset: 2px; }
.csh-sort {
  flex: 0 0 auto;
  min-height: 42px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: #1a1e24;
  color: #f4f1ea;
  font: 600 13px/1.3 system-ui, -apple-system, sans-serif;
  cursor: pointer;
}
.csh-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 18px;
}
.csh-filter {
  appearance: none;
  min-height: 38px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.05);
  color: #e9e6de;
  font: 700 13px/1.2 system-ui, -apple-system, sans-serif;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}
.csh-filter:hover { border-color: #e4c99b; color: #ffffff; }
.csh-filter[aria-pressed="true"] {
  background: #e4c99b;
  color: #111312;
  border-color: #e4c99b;
}
.csh-status {
  margin-inline-start: auto;
  font-size: 12px;
  color: #b7bec8;
}
.csh-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(275px, 1fr));
  gap: 14px;
}
.csh-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #181b20;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  transition: transform 150ms ease, border-color 150ms ease;
}
.csh-card:hover {
  transform: translateY(-2px);
  border-color: rgba(228, 201, 155, 0.55);
}
.csh-card[hidden] { display: none !important; }
.csh-thumb {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  background: #0d0f12;
  overflow: hidden;
}
.csh-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 25%;
  opacity: 1 !important;
  filter: none !important;
}
.csh-badges {
  position: absolute;
  inset-inline: 10px;
  top: 10px;
  display: flex;
  justify-content: space-between;
  gap: 6px;
  pointer-events: none;
}
.csh-pill {
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.03em;
  background: rgba(12, 14, 16, 0.86);
  color: #f4f1ea;
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(6px);
}
.csh-pill--facebook { border-color: rgba(105, 161, 255, 0.65); color: #bcd7ff; }
.csh-pill--tiktok { border-color: rgba(255, 128, 160, 0.65); color: #ffd0dc; }
.csh-pill--instagram { border-color: rgba(242, 168, 120, 0.65); color: #ffe0ca; }
.csh-pill--youtube { border-color: rgba(255, 118, 118, 0.65); color: #ffd2d2; }
.csh-pill--music { border-color: rgba(160, 224, 185, 0.65); color: #c7f5d8; }
.csh-pill--linkedin { border-color: rgba(120, 190, 255, 0.65); color: #c5e3ff; }
.csh-pill--press { border-color: rgba(228, 201, 155, 0.65); color: #f5dfb4; }
.csh-pill--ext { border-color: rgba(228, 201, 155, 0.65); color: #e4c99b; }
.csh-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 8px;
  padding: 14px;
}
.csh-body h3 {
  margin: 0 !important;
  font-size: 1rem !important;
  line-height: 1.38 !important;
  color: #ffffff !important;
  overflow-wrap: anywhere;
}
.csh-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 2px 0;
}
.csh-metric {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
  color: #e8e4da;
  font-size: 12px;
  white-space: nowrap;
}
.csh-metric strong { color: #e4c99b; font-weight: 800; }
.csh-meta {
  font-size: 11px;
  color: #9fa7b3;
  line-height: 1.4;
}
.csh-cta {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  color: #e4c99b !important;
  text-decoration: none;
  font-size: 13px;
  font-weight: 700;
  min-height: 36px;
}
.csh-cta:hover { color: #ffffff !important; }
.csh-more-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
.csh-load-more {
  min-height: 46px;
  padding: 10px 26px;
  border-radius: 999px;
  border: 1px solid #e4c99b;
  background: rgba(228, 201, 155, 0.14);
  color: #f4e2be;
  font: 800 14px/1.2 system-ui, -apple-system, sans-serif;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;
}
.csh-load-more:hover { background: #e4c99b; color: #111312; }
.csh-load-more[hidden] { display: none !important; }
.csh-disclaimer {
  margin: 16px 0 0;
  font-size: 12px;
  color: #9ba3b0 !important;
  line-height: 1.5;
}
@media (max-width: 640px) {
  .culture-social-hub { width: calc(100% - 16px); padding: 14px; border-radius: 12px; }
  .csh-grid { grid-template-columns: 1fr; gap: 12px; }
  .csh-filters { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding-bottom: 4px; }
  .csh-filters::-webkit-scrollbar { display: none; }
  .csh-filter { flex: 0 0 auto; white-space: nowrap; }
  .csh-status { display: none; }
  .csh-sort { width: 100%; }
}
`;

const SHOWCASE_JS = `(()=>{
  let catalogPromise=null;
  const loadCatalog=()=>{
    if(!catalogPromise){
      catalogPromise=fetch('/knowledge/culture-social-catalog-20261223.json').then(r=>r.ok?r.json():null).catch(()=>null);
    }
    return catalogPromise;
  };
  const PLAT_NAMES={facebook:'Facebook',tiktok:'TikTok',instagram:'Instagram',youtube:'YouTube',music:'Music',linkedin:'LinkedIn',press:'Press'};
  const score=it=>{const m=it.metrics||{};return (m.views||0)+(m.likes||0)*10+(m.reactions||0)*10+(m.shares||0)*20+(m.comments||0)*15+(m.impressions||0);};

  document.querySelectorAll('[data-culture-social-hub]').forEach(hub=>{
    const buttons=[...hub.querySelectorAll('[data-csh-filter]')];
    const searchInput=hub.querySelector('[data-csh-search]');
    const sortSelect=hub.querySelector('[data-csh-sort]');
    const status=hub.querySelector('[data-csh-status]');
    const grid=hub.querySelector('[data-csh-grid]');
    const moreBtn=hub.querySelector('[data-csh-load-more]');
    const lang=(document.documentElement.lang||'he').slice(0,2);
    const fmt=new Intl.NumberFormat(lang);
    const labels=JSON.parse(hub.dataset.labels||'{}');
    const route=hub.dataset.route||'';

    let allItems=null;
    let activeFilter='all';
    let query='';
    let sortMode='top';
    const batchSize=route ? 36 : 12;
    let pageLimit=batchSize;

    const makeCard=it=>{
      const art=document.createElement('article');
      art.className='csh-card';
      art.setAttribute('data-csh-card','1');
      art.setAttribute('data-platform',it.platform);
      art.setAttribute('data-category',it.category||'culture');
      art.setAttribute('data-url',it.url);
      art.setAttribute('data-image-kind',it.image_kind||'context');

      const thumb=document.createElement('a');
      thumb.className='csh-thumb';
      thumb.href=it.url;
      thumb.target='_blank';
      thumb.rel='noopener noreferrer';

      const img=document.createElement('img');
      img.src=it.image||'/assets/legacy-original-20261211/studio-evening-smile.webp';
      img.alt=it.image_kind==='source-poster'?(it.titles?.[labels.localeIndex]||it.title||''):(labels.contextPreview||'Context image');
      img.width=480;img.height=300;img.loading='lazy';img.decoding='async';
      thumb.append(img);
      const caption=document.createElement('span');caption.className='csh-image-provenance';caption.textContent=it.image_kind==='source-poster'?labels.sourcePreview:labels.contextPreview;thumb.append(caption);

      const badges=document.createElement('span');
      badges.className='csh-badges';
      const p1=document.createElement('span');
      p1.className='csh-pill csh-pill--'+it.platform;
      p1.textContent=PLAT_NAMES[it.platform]||it.platform;
      const p2=document.createElement('span');
      p2.className='csh-pill'+(it.owned?'':' csh-pill--ext');
      p2.textContent=it.owned===null?(labels.unknownOwner||'Source publication'):it.owned?(labels.owned||'My post'):(labels.external||'External');
      badges.append(p1,p2);
      thumb.append(badges);

      const body=document.createElement('div');
      body.className='csh-body';
      const h3=document.createElement('h3');
      h3.dir='auto';
      h3.textContent=it.titles?.[labels.localeIndex]||it.title||'';
      body.append(h3);

      const mKeys=['views','likes','reactions','comments','shares','reach','impressions'];
      const mWrap=document.createElement('div');
      mWrap.className='csh-metrics';
      for(const k of mKeys){
        if(Number.isInteger(it.metrics?.[k])&&it.metrics[k]>0){
          const sp=document.createElement('span');
          sp.className='csh-metric';
          const st=document.createElement('strong');
          const bdi=document.createElement('bdi');
          bdi.dir='ltr';
          bdi.textContent=fmt.format(it.metrics[k]);
          st.append(bdi);
          sp.append(st,' ',labels[k]||k);
          mWrap.append(sp);
        }
      }
      if(mWrap.childNodes.length)body.append(mWrap);

      const meta=document.createElement('div');
      meta.className='csh-meta';
      const srcBdi=document.createElement('bdi');
      srcBdi.dir='ltr';
      srcBdi.textContent=[it.publisher,it.source||it.platform].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · ');
      const tm=document.createElement('time');
      tm.dir='ltr';
      tm.textContent=it.asOf||'';
      meta.append(srcBdi,' · ',tm);
      body.append(meta);

      const cta=document.createElement('a');
      cta.className='csh-cta';
      cta.href=it.url;
      cta.target='_blank';
      cta.rel='noopener noreferrer';
      const s1=document.createElement('span');
      s1.textContent=labels.openSource||'Open original';
      const s2=document.createElement('span');
      s2.setAttribute('aria-hidden','true');
      s2.textContent='↗';
      cta.append(s1,s2);
      body.append(cta);

      art.append(thumb,body);
      return art;
    };

    const renderCatalog=(reportSearch=false)=>{
      if(!allItems||!grid)return;
      const q=query.trim().toLowerCase();
      let list=allItems.filter(it=>{
        if(route==='music'&&!(it.category==='music'||it.platform==='music'||it.platform==='youtube'))return false;
        const okFilter=activeFilter==='all'||(activeFilter==='source-poster'?it.image_kind==='source-poster':it.platform===activeFilter||it.category===activeFilter);
        if(!okFilter)return false;
        if(!q)return true;
        return (it.title+' '+(it.titles||[]).join(' ')+' '+it.source+' '+it.platform+' '+(it.date||'')).toLowerCase().includes(q);
      });
      if(sortMode==='newest'){
        list=[...list].sort((a,b)=>(b.date||'').localeCompare(a.date||'')||score(b)-score(a));
      }else{
        list=[...list].sort((a,b)=>score(b)-score(a)||(b.date||'').localeCompare(a.date||''));
      }
      if(reportSearch)globalThis.sevenyaUX?.searchOutcome("culture_social",Boolean(q),list.length>0);
      const slice=list.slice(0,pageLimit);
      grid.replaceChildren(...slice.map(makeCard));
      if(!slice.length){
        const p=document.createElement('p');
        p.className='csh-lead';
        p.textContent=labels.noResults||'No matching posts';
        grid.append(p);
      }
      if(status)status.textContent=(labels.showing||'Showing')+' '+fmt.format(slice.length)+' '+(labels.of||'of')+' '+fmt.format(list.length)+' '+(labels.items||'posts');
      if(moreBtn){
        const remaining=list.length-slice.length;
        moreBtn.hidden=remaining<=0;
        if(remaining>0)moreBtn.textContent=(labels.loadMore||'Load more')+' ('+fmt.format(remaining)+' '+((labels.items||'posts'))+')';
      }
    };

    const ensureLoaded=async()=>{
      if(allItems)return;
      const data=await loadCatalog();
      if(data&&Array.isArray(data.items)){
        allItems=data.items;
      }
    };

    buttons.forEach(b=>b.addEventListener('click',async()=>{
      activeFilter=b.getAttribute('data-csh-filter');
      pageLimit=batchSize;
      for(const x of buttons)x.setAttribute('aria-pressed',String(x===b));
      await ensureLoaded();
      renderCatalog();
    }));

    if(searchInput){
      let timer=null;
      searchInput.addEventListener('input',()=>{
        clearTimeout(timer);
        timer=setTimeout(async()=>{
          query=searchInput.value;
          pageLimit=batchSize;
          await ensureLoaded();
          renderCatalog(true);
        },160);
      });
    }

    if(sortSelect){
      sortSelect.addEventListener('change',async()=>{
        sortMode=sortSelect.value;
        pageLimit=batchSize;
        await ensureLoaded();
        renderCatalog();
      });
    }

    if(moreBtn){
      moreBtn.addEventListener('click',async()=>{
        await ensureLoaded();
        pageLimit+=batchSize;
        renderCatalog();
      });
    }

    // Progressive live /api/social-feed hydration when Cloudflare Pages secrets are configured
    if(grid&&typeof fetch==='function'){
      fetch('/api/social-feed').then(r=>r.ok?r.json():null).then(d=>{
        if(!d||!d.configured||!Array.isArray(d.items)||!d.items.length)return;
        const existing=new Set([...grid.querySelectorAll('[data-url]')].map(c=>c.getAttribute('data-url')));
        for(const item of d.items.slice(0,6)){
          if(!item.url||existing.has(item.url))continue;
          const plat=(item.source||'').toLowerCase().includes('facebook')?'facebook':'instagram';
          const card=makeCard({
            platform:plat,category:'culture',owned:true,
            title:(item.text||item.source||'Live update').slice(0,110),
            date:(item.publishedAt||'').slice(0,10),
            source:(labels.liveBadge||'Live')+' · '+(item.source||''),
            url:item.url,image:item.image||'/assets/legacy-original-20261211/studio-evening-smile.webp',metrics:{}
          });
          grid.prepend(card);
        }
      }).catch(()=>{});
    }
  });
})();`;

const PLATFORM_NAMES = {
  facebook: 'Facebook',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  youtube: 'YouTube',
  music: 'Music',
  linkedin: 'LinkedIn',
  press: 'Press',
};

function renderHub(locale, route, catalog) {
  const catalogCounts=catalog.counts;
  const eligible=it=>route!=='music'||it.category==='music'||it.platform==='music'||it.platform==='youtube';
  const reviewed=catalog.items.filter(it=>it.image_kind==='source-poster'&&eligible(it));
  const reviewedByUrl=new Map(reviewed.map(it=>[it.url.replace(/\/$/,''),it]));
  const idx = LOCALES.indexOf(locale);
  const t = COPY[locale];
  const prefix = locale === 'he' ? '/' : `/${locale}/`;
  const fmt = new Intl.NumberFormat(locale);
  const subset = route === 'music'
    ? FLAGSHIP_ITEMS.filter(item => item.category === 'music' || item.platform === 'youtube')
    : route ? FLAGSHIP_ITEMS : FLAGSHIP_ITEMS.slice(0, 12);

  const flagged=subset.map(x=>{const exact=reviewedByUrl.get(x.url.replace(/\/$/,''));return exact?{...x,...exact}:x;});
  const existing=new Set(flagged.map(x=>x.url.replace(/\/$/,'')));
  const candidates=reviewed.filter(x=>!existing.has(x.url.replace(/\/$/,'')));
  // Surface different creative worlds first, not twenty near-identical high-counter cards.
  const showFirst=route==='music'?['music-bizzi','music-excel','meta-vis-00645','meta-vis-00652','music-supa','yt-qj6HcVSw8_Q']:
    ['igor-studio-blazer-portrait-20261001','meta-vis-00652','music-bizzi','portfolio-R_zfXdJ5URU','meta-vis-00657','yt-cRdXv2txHwA','meta-vis-00651','meta-vis-00659','meta-vis-00650','meta-vis-00645'];
  const picks=showFirst.map(id=>candidates.find(x=>x.source_asset_id===id)).filter(Boolean);
  const extra=[...picks,...candidates.filter(x=>!picks.includes(x))].slice(0,route?24:6);
  const priority=[...flagged.slice(0,4),...extra,...flagged.slice(4).filter(x=>x.image_kind==='source-poster'),...flagged.slice(4).filter(x=>x.image_kind!=='source-poster')];
  const displayed=route?priority:priority.slice(0,12);
  const cards = displayed.map(item => {
    const title = item.titles[idx] || item.titles[0];
    const mParts = [];
    for (const key of ['views', 'likes', 'reactions', 'comments', 'shares', 'reach', 'impressions']) {
      if (Number.isInteger(item.metrics?.[key]) && item.metrics[key] > 0) {
        mParts.push(`<span class="csh-metric"><strong><bdi dir="ltr">${esc(fmt.format(item.metrics[key]))}</bdi></strong> ${esc(t[key])}</span>`);
      }
    }
    const ownerTag = item.owned===null ? t.unknownOwner : item.owned ? t.owned : t.external;
    return `<article class="csh-card" data-csh-card="1" data-platform="${item.platform}" data-category="${item.category}" data-image-kind="${esc(item.image_kind||'context')}" data-url="${esc(item.url)}">`
      + `<a class="csh-thumb" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">`
      + `<img src="${esc(item.image)}" alt="${esc(item.image_kind==='source-poster'?title:t.contextPreview)}" width="480" height="300" loading="lazy" decoding="async">`
      + `<span class="csh-image-provenance">${esc(item.image_kind==='source-poster'?t.sourcePreview:t.contextPreview)}</span>`
      + `<span class="csh-badges"><span class="csh-pill csh-pill--${item.platform}">${PLATFORM_NAMES[item.platform]}</span>`
      + `<span class="csh-pill${item.owned ? '' : ' csh-pill--ext'}">${esc(ownerTag)}</span></span></a>`
      + `<div class="csh-body"><h3 dir="auto">${esc(title)}</h3>`
      + (mParts.length ? `<div class="csh-metrics">${mParts.join('')}</div>` : '')
      + `<div class="csh-meta"><bdi dir="ltr">${esc([item.publisher,item.source].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '))}</bdi> · <time dir="ltr">${esc(item.asOf)}</time></div>`
      + `<a class="csh-cta" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(t.openSource)}</span><span aria-hidden="true">↗</span></a></div></article>`;
  }).join('\n');

  const totalCount = catalog.items.filter(eligible).length;

  const filters = route === 'music'
    ? [
        ['all', `${t.all} (${fmt.format(totalCount)})`],
        ['music', `${t.music} (${fmt.format(catalogCounts.music || 0)})`],
        ['youtube', `${t.youtube} (${fmt.format(catalogCounts.youtube || 0)})`],
      ]
    : [
        ['all', `${t.all} (${fmt.format(catalogCounts.all || 0)})`],
        ['facebook', `${t.facebook} (${fmt.format(catalogCounts.facebook || 0)})`],
        ['tiktok', `${t.tiktok} (${fmt.format(catalogCounts.tiktok || 0)})`],
        ['youtube', `${t.youtube} (${fmt.format(catalogCounts.youtube || 0)})`],
        ['instagram', `${t.instagram} (${fmt.format(catalogCounts.instagram || 0)})`],
        ['music', `${t.music} (${fmt.format(catalogCounts.music || 0)})`],
        ['linkedin', `${t.linkedin} (${fmt.format(catalogCounts.linkedin || 0)})`],
        ['press', `${t.press} (${fmt.format(catalogCounts.press || 0)})`],
      ];

  filters.splice(1,0,['source-poster',t.sourceOnly+' ('+fmt.format(reviewed.length)+')']);
  const labelsPayload = esc(JSON.stringify({
    sourcePreview:t.sourcePreview,contextPreview:t.contextPreview,localeIndex:idx,
    owned: t.owned, unknownOwner:t.unknownOwner, external: t.external, openSource: t.openSource,
    views: t.views, likes: t.likes, reactions: t.reactions, comments: t.comments,
    shares: t.shares, reach: t.reach, impressions: t.impressions,
    liveBadge: t.liveBadge, showing: t.showing, of: t.of, items: t.items,
    loadMore: t.loadMore, noResults: t.noResults,
  }));

  const remaining = Math.max(0, totalCount - displayed.length);

  return `<section class="culture-social-hub" id="culture-social-showcase" data-culture-social-hub="20261223" data-route="${esc(route)}" data-labels="${labelsPayload}" aria-labelledby="culture-social-title">`
    + `<div class="csh-head"><div><p class="csh-eyebrow">${esc(t.eyebrow)}</p><h2 id="culture-social-title">${esc(t.heading)}</h2><p class="csh-lead">${esc(t.lead)}</p></div>`
    + (route !== 'influence' ? `<a class="csh-all-link" href="${prefix}influence/">${esc(t.allChannels)} ↗</a>` : '')
    + `</div>`
    + `<div class="csh-toolbar"><input type="search" class="csh-search" data-csh-search placeholder="${esc(t.searchPlaceholder)}" aria-label="${esc(t.searchPlaceholder)}">`
    + `<select class="csh-sort" data-csh-sort aria-label="${esc(t.sortTop)}"><option value="top">${esc(t.sortTop)}</option><option value="newest">${esc(t.sortNewest)}</option></select></div>`
    + `<div class="csh-filters" role="group" aria-label="${esc(t.heading)}">`
    + filters.map(([key, label], i) => `<button type="button" class="csh-filter" data-csh-filter="${key}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(label)}</button>`).join('')
    + `<span class="csh-status" data-csh-status>${esc(t.showing)} ${fmt.format(displayed.length)} ${esc(t.of)} ${fmt.format(totalCount)} ${esc(t.items)}</span></div>`
    + `<div class="csh-grid" data-csh-grid>${cards}</div>`
    + `<div class="csh-more-wrap"><button type="button" class="csh-load-more" data-csh-load-more${remaining <= 0 ? ' hidden' : ''}>${esc(t.loadMore)} (${fmt.format(remaining)} ${esc(t.items)})</button></div>`
    + `<p class="csh-disclaimer">${esc(t.disclaimer)}</p></section>`;
}

export async function installCultureSocialShowcase(output) {
  const root = process.cwd();
  const catalog = await buildFullPublicCatalog(root);
  await fs.writeFile(
    path.join(output, 'knowledge', 'culture-social-catalog-20261223.json'),
    JSON.stringify(catalog) + '\n',
    'utf8'
  );
  await fs.writeFile(path.join(output, 'styles', '7ya-culture-social-showcase-20261223.css'), SHOWCASE_CSS, 'utf8');
  await fs.writeFile(path.join(output, 'scripts', '7ya-culture-social-showcase-20261223.js'), SHOWCASE_JS, 'utf8');

  const cssTag = '<link rel="stylesheet" href="/styles/7ya-culture-social-showcase-20261223.css?v=3" data-7ya-culture-showcase="20261223">';
  const jsTag = '<script src="/scripts/7ya-culture-social-showcase-20261223.js?v=4" data-7ya-culture-showcase="20261223" defer></script>';

  const targets = ['', 'influence', 'media', 'music'];
  let mounted = 0;

  for (const locale of LOCALES) {
    const prefix = locale === 'he' ? '' : locale;
    for (const route of targets) {
      const file = path.join(output, prefix, route, 'index.html');
      let html = await fs.readFile(file, 'utf8');
      if (html.includes('id="culture-social-showcase"')) continue;
      const section = renderHub(locale, route, catalog);

      if (route === '' && html.includes('id="meta-edition"')) {
        html = html.replace(/<section\b[^>]*id="meta-edition"/i, m => section + '\n' + m);
      } else if (route === 'media' && html.includes('id="original-screening-room"')) {
        html = html.replace(/<section\b[^>]*id="original-screening-room"/i, m => section + '\n' + m);
      } else if (route === 'influence') {
        const h1Idx = html.search(/<h1\b/i);
        const afterH1 = h1Idx >= 0 ? html.slice(h1Idx) : '';
        const closeSec = afterH1.search(/<\/section>/i);
        if (h1Idx >= 0 && closeSec >= 0) {
          const at = h1Idx + closeSec + '</section>'.length;
          html = html.slice(0, at) + '\n' + section + '\n' + html.slice(at);
        } else {
          html = html.replace('</main>', section + '\n</main>');
        }
      } else {
        html = html.replace('</main>', section + '\n</main>');
      }

      html = html.replace('</head>', cssTag + '\n</head>').replace('</body>', jsTag + '\n</body>');
      await fs.writeFile(file, html, 'utf8');
      mounted += 1;
    }
  }
  console.log(`CULTURE_SOCIAL_SHOWCASE: PASS (${catalog.items.length} total verified public items in catalog; ${catalog.items.filter(x=>x.image_kind==='source-poster').length} exact original source previews across ${mounted} localized routes; counts=${JSON.stringify(catalog.counts)})`);
}
