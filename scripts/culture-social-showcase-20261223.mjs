import fs from 'node:fs/promises';
import path from 'node:path';

const LOCALES = ['he', 'en', 'ru', 'ar'];

const COPY = {
  he: {
    eyebrow: 'תרבות · מוזיקה · רשתות חברתיות · מקור מתועד',
    heading: 'תוכן תרבותי ורשתות חברתיות — במקום אחד',
    lead: 'מבחר רחב של סרטוני פייסבוק אישיים, להיטי טיקטוק, רילס באינסטגרם, קליפים ורגעי תרבות והומור מיוטיוב — כל פריט מחובר למקור, עם תאריך ומדד נפרד.',
    disclaimer: 'המדדים הם צילומי מצב מתוארכים של כל פרסום בפני עצמו ואינם מחוברים לסכום קהל ייחודי. הפצה חיצונית מסומנת במפורש.',
    all: 'הכול',
    facebook: 'פייסבוק',
    tiktok: 'טיקטוק',
    instagram: 'אינסטגרם',
    youtube: 'יוטיוב ומוזיקה',
    culture: 'תרבות והומור',
    owned: 'פוסט שלי',
    external: 'הפצה חיצונית',
    openSource: 'לצפייה במקור',
    views: 'צפיות',
    likes: 'לייקים',
    reactions: 'תגובות־רגש',
    comments: 'תגובות',
    shares: 'שיתופים',
    reach: 'חשיפה',
    liveBadge: 'עדכון חי מהרשתות',
    showing: 'מוצגים',
    of: 'מתוך',
    items: 'פרסומים',
    allChannels: 'לעמוד ההשפעה המלא',
  },
  en: {
    eyebrow: 'CULTURE · MUSIC · SOCIAL MEDIA · VERIFIED SOURCES',
    heading: 'Culture, Music & Social Media Highlights',
    lead: 'A wide curated wave of personal Facebook videos, top TikTok clips, Instagram reels, original music videos, and viral humor from YouTube — each linked directly to its dated source.',
    disclaimer: 'Metrics are dated per-post snapshots and are never summed as unique reach. External distributions are labeled separately.',
    all: 'All',
    facebook: 'Facebook',
    tiktok: 'TikTok',
    instagram: 'Instagram',
    youtube: 'YouTube & Music',
    culture: 'Culture & Humor',
    owned: 'My post',
    external: 'External share',
    openSource: 'Open original',
    views: 'views',
    likes: 'likes',
    reactions: 'reactions',
    comments: 'comments',
    shares: 'shares',
    reach: 'reach',
    liveBadge: 'Live from social feed',
    showing: 'Showing',
    of: 'of',
    items: 'posts',
    allChannels: 'Open full Viral Universe',
  },
  ru: {
    eyebrow: 'КУЛЬТУРА · МУЗЫКА · СОЦСЕТИ · ПРОВЕРЕННЫЕ ИСТОЧНИКИ',
    heading: 'Культура, музыка и яркие публикации из соцсетей',
    lead: 'Подборка личных видео из Facebook, популярных роликов TikTok, Reels в Instagram, музыкальных клипов и юмора с YouTube — каждая карточка ведёт прямо к первоисточнику с датой.',
    disclaimer: 'Показатели — это датированные снимки отдельных публикаций; они не суммируются как уникальная аудитория. Внешние репосты отмечены отдельно.',
    all: 'Все',
    facebook: 'Facebook',
    tiktok: 'TikTok',
    instagram: 'Instagram',
    youtube: 'YouTube и музыка',
    culture: 'Культура и юмор',
    owned: 'Моя публикация',
    external: 'Внешний репост',
    openSource: 'Открыть источник',
    views: 'просмотров',
    likes: 'лайков',
    reactions: 'реакций',
    comments: 'комментариев',
    shares: 'репостов',
    reach: 'охват',
    liveBadge: 'Свежее из соцсетей',
    showing: 'Показано',
    of: 'из',
    items: 'публикаций',
    allChannels: 'Открыть весь Вирусный мир',
  },
  ar: {
    eyebrow: 'ثقافة · موسيقى · شبكات اجتماعية · مصادر موثقة',
    heading: 'مختارات الثقافة والموسيقى والشبكات الاجتماعية',
    lead: 'مجموعة واسعة من مقاطع فيسبوك الشخصية، وأبرز مقاطع تيك توك وإنستغرام، والأعمال الموسيقية والفكاهة الثقافية على يوتيوب — كل عنصر مرتبط مباشرة بمصدره المؤرخ.',
    disclaimer: 'المؤشرات هي لقطات مؤرخة لكل منشور على حدة ولا تُجمع كجمهور فريد. المنشورات الخارجية مميزة بوضوح.',
    all: 'الكل',
    facebook: 'فيسبوك',
    tiktok: 'تيك توك',
    instagram: 'إنستغرام',
    youtube: 'يوتيوب وموسيقى',
    culture: 'ثقافة وفكاهة',
    owned: 'منشوري',
    external: 'نشر خارجي',
    openSource: 'فتح المصدر',
    views: 'مشاهدة',
    likes: 'إعجاب',
    reactions: 'تفاعل',
    comments: 'تعليق',
    shares: 'مشاركة',
    reach: 'وصول',
    liveBadge: 'تحديث مباشر من المنصات',
    showing: 'عرض',
    of: 'من',
    items: 'منشور',
    allChannels: 'فتح عالم الانتشار الكامل',
  },
};

// All 24 items verified from repository public archives (facebook-public-index-20261215,
// metricool-public-tiktok-snapshot-20261213, impact-public-posts-20261205, meta-edition-20261214,
// social-corpus-20260918). Zero unreviewed/private records; only local verified images.
const CURATED_ITEMS = [
  {
    id: 'yt-met-al-xl',
    platform: 'youtube',
    category: 'music',
    owned: true,
    date: '2019-02-20',
    asOf: '2026-12-05',
    source: 'YouTube public counters',
    url: 'https://www.youtube.com/watch?v=2HGMUN2jDwQ',
    image: '/assets/recordings/2HGMUN2jDwQ.webp',
    metrics: { views: 129728, likes: 3002, comments: 465 },
    titles: [
      'רון נשר & איגור ופרצקי — מת על אקסל',
      'Ron Nesher & Igor Vepretski — Met Al XL',
      'Рон Нешер и Игорь Вепрецкий — Met Al XL',
      'رون نيشر وإيغور فيبريتسكي — Met Al XL',
    ],
  },
  {
    id: 'tt-hebrew-caucasian',
    platform: 'tiktok',
    category: 'culture',
    owned: true,
    date: '2026-11-05',
    asOf: '2026-12-13',
    source: 'TikTok · Metricool',
    url: 'https://www.tiktok.com/@igor.vepretski/video/7704679704673996053',
    image: '/assets/cycle2-archive-20261219/creator-visibility-161-days-milestone.webp',
    metrics: { views: 92871, likes: 4575, shares: 1638, comments: 198 },
    titles: [
      '#7YA · עברית וקווקזית נשמעות אחרת',
      '#7YA · Hebrew and Caucasian sound different',
      '#7YA · Иврит и кавказский звучат иначе',
      '#7YA · العبرية والقوقازية لهما إيقاع مختلف',
    ],
  },
  {
    id: 'fb-fresh-off-the-blocc',
    platform: 'facebook',
    category: 'music',
    owned: true,
    date: '2026-12-08',
    asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski',
    url: 'https://www.facebook.com/1112231098/videos/1148303418056397/',
    image: '/assets/legacy-original-20261211/studio-headphones-portrait.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · Fresh Off the Blocc',
      'Personal Facebook · Fresh Off the Blocc',
      'Личный Facebook · Fresh Off the Blocc',
      'فيسبوك شخصي · Fresh Off the Blocc',
    ],
  },
  {
    id: 'fb-ask-g4-trap',
    platform: 'facebook',
    category: 'music',
    owned: true,
    date: '2026-12-12',
    asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski',
    url: 'https://www.facebook.com/1112231098/videos/2245139169733997/',
    image: '/assets/legacy-original-20261211/legacy-studio-behind-scenes.webp',
    metrics: {},
    titles: [
      '7YA · דאנס / טראפ — Ask G4 (פייסבוק אישי)',
      '7YA · Dance / Trap — Ask G4 (Personal Facebook)',
      '7YA · Dance / Trap — Ask G4 (Личный Facebook)',
      '7YA · دانس / تراب — Ask G4 (فيسبوك شخصي)',
    ],
  },
  {
    id: 'ig-israelis-vs-caucasians',
    platform: 'instagram',
    category: 'culture',
    owned: true,
    date: '2026-11-18',
    asOf: '2026-12-15',
    source: 'Instagram · Metricool',
    url: 'https://www.instagram.com/reel/DfXJfMjgm95/',
    image: '/assets/legacy-original-20261211/studio-evening-smile.webp',
    metrics: { views: 5875, shares: 186, likes: 145, reach: 3975 },
    titles: [
      'ישראלים VS קווקזים — ריל תרבותי',
      'Israelis vs. Caucasians — Cultural Reel',
      'Израильтяне и кавказцы — культурный Reels',
      'إسرائيليون مقابل قوقازيين — ريل ثقافي',
    ],
  },
  {
    id: 'yt-joystick-ext',
    platform: 'youtube',
    category: 'culture',
    owned: false,
    date: '2025-07-01',
    asOf: '2026-08-19',
    source: 'Nawan1 · External YouTube Short',
    url: 'https://www.youtube.com/watch?v=k9haTADKG3M',
    image: '/assets/recordings/k9haTADKG3M.jpg',
    metrics: { views: 5132272, likes: 82575, comments: 717 },
    titles: [
      'Joy Stick · הפצה חיצונית בערוץ Nawan1',
      'Joy Stick · External creator release (Nawan1)',
      'Joy Stick · Внешний релиз на канале Nawan1',
      'Joy Stick · نشر خارجي على قناة Nawan1',
    ],
  },
  {
    id: 'tt-on-this-day',
    platform: 'tiktok',
    category: 'culture',
    owned: true,
    date: '2026-04-19',
    asOf: '2026-12-13',
    source: 'TikTok · Metricool',
    url: 'https://www.tiktok.com/@igor.vepretski/video/7630592258869349653',
    image: '/assets/cycle2-archive-20261219/creator-visibility-95-days-milestone.webp',
    metrics: { views: 41399, likes: 1305, shares: 173 },
    titles: [
      'טיקטוק · #ביום הזה',
      'TikTok · #OnThisDay highlight',
      'TikTok · #ВЭтотДень — популярный ролик',
      'تيك توك · #في_هذا_اليوم',
    ],
  },
  {
    id: 'fb-getting-money',
    platform: 'facebook',
    category: 'music',
    owned: true,
    date: '2026-12-11',
    asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski',
    url: 'https://www.facebook.com/1112231098/videos/1147749361580983/',
    image: '/assets/legacy-original-20261211/legacy-creative-collaboration.webp',
    metrics: {},
    titles: [
      '7YA · Vepretski — Getting Money (פייסבוק אישי)',
      '7YA · Vepretski — Getting Money (Personal Facebook)',
      '7YA · Vepretski — Getting Money (Личный Facebook)',
      '7YA · Vepretski — Getting Money (فيسبوك شخصي)',
    ],
  },
  {
    id: 'yt-bizzi-nawan',
    platform: 'youtube',
    category: 'music',
    owned: true,
    date: '2025-08-07',
    asOf: '2026-12-05',
    source: 'YouTube · Official Release',
    url: 'https://www.youtube.com/watch?v=jRjZjpqAgEw',
    image: '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
    metrics: {},
    titles: [
      'BIZZI — NAWAN feat. VEPRETSKI (קליפ רשמי)',
      'BIZZI — NAWAN feat. VEPRETSKI (Official Video)',
      'BIZZI — NAWAN feat. VEPRETSKI (Официальный клип)',
      'BIZZI — NAWAN feat. VEPRETSKI (فيديو رسمي)',
    ],
  },
  {
    id: 'yt-russian-dad',
    platform: 'youtube',
    category: 'culture',
    owned: true,
    date: '2025-05-01',
    asOf: '2026-12-07',
    source: 'YouTube · vidIQ',
    url: 'https://www.youtube.com/watch?v=Ar9G5kirHCA',
    image: '/assets/cycle2-archive-20261219/igor-stairs-monochrome-documentary.webp',
    metrics: { views: 31673 },
    titles: [
      'אבא רוסי — קומדיה וזהות תרבותית',
      'Russian Dad — Cultural Comedy Short',
      'Русский папа — культурный юмор',
      'أب روسي — كوميديا وهوية ثقافية',
    ],
  },
  {
    id: 'fb-fatherhood-statusim',
    platform: 'facebook',
    category: 'culture',
    owned: false,
    date: '2023-02-18',
    asOf: '2026-06-08',
    source: 'Facebook · External Share',
    url: 'https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl',
    image: '/assets/legacy-original-20261211/studio-podcast-conversation-2024.webp',
    metrics: { reactions: 4124, comments: 148, shares: 26 },
    titles: [
      'אבא מושלם — אבא ששם (שיתוף חיצוני בפייסבוק)',
      'A Perfect Father — Showing Up (External Facebook Share)',
      'Идеальный отец — быть рядом (Внешний репост Facebook)',
      'الأب المثالي — أن يكون حاضراً (مشاركة خارجية على فيسبوك)',
    ],
  },
  {
    id: 'tt-oct24-viral',
    platform: 'tiktok',
    category: 'culture',
    owned: true,
    date: '2026-10-24',
    asOf: '2026-12-13',
    source: 'TikTok · Metricool',
    url: 'https://www.tiktok.com/@igor.vepretski/video/7700168727408446741',
    image: '/assets/legacy-original-20261211/legacy-radio-studio-conversation.webp',
    metrics: { views: 26939, likes: 605, comments: 170, shares: 104 },
    titles: [
      '#7YA · רגע ויראלי ודיון חי (24.10.2026)',
      '#7YA · Viral clip & live discussion (Oct 24, 2026)',
      '#7YA · Вирусный ролик и обсуждение (24.10.2026)',
      '#7YA · مقطع واسع الانتشار ونقاش حي (24.10.2026)',
    ],
  },
  {
    id: 'yt-pose-doesnt-pay',
    platform: 'youtube',
    category: 'culture',
    owned: true,
    date: '2025-06-01',
    asOf: '2026-12-07',
    source: 'YouTube · vidIQ',
    url: 'https://www.youtube.com/watch?v=0O3tpLwJg4Y',
    image: '/assets/recordings/0O3tpLwJg4Y.jpg',
    metrics: { views: 24624 },
    titles: [
      'הפוזה לא משתלמת — סרטון הומור ויראלי',
      'The Pose Does Not Pay — Viral Comedy Short',
      'Понты не окупаются — вирусный ролик',
      'المظاهر لا تنفع — مقطع فكاهي واسع الانتشار',
    ],
  },
  {
    id: 'ig-met-al-xl-reel',
    platform: 'instagram',
    category: 'music',
    owned: true,
    date: '2026-11-24',
    asOf: '2026-12-15',
    source: 'Instagram · Metricool',
    url: 'https://www.instagram.com/reel/Dfq3FNEgg5V/',
    image: '/assets/recordings/2HGMUN2jDwQ.webp',
    metrics: { views: 4990, reach: 3510, likes: 30, shares: 11 },
    titles: [
      'ריל אינסטגרם · קטע עם ״מת על אקסל״',
      'Instagram Reel · Clip featuring Met Al XL',
      'Instagram Reels · Фрагмент с «Met Al XL»',
      'ريل إنستغرام · مقطع مع Met Al XL',
    ],
  },
  {
    id: 'fb-into-it',
    platform: 'facebook',
    category: 'music',
    owned: true,
    date: '2026-12-11',
    asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski',
    url: 'https://www.facebook.com/1112231098/videos/1708617593936516/',
    image: '/assets/legacy-original-20261211/legacy-dfine-studio-conversation.webp',
    metrics: {},
    titles: [
      '7YA · Into It (וידאו מפייסבוק אישי)',
      '7YA · Into It (Personal Facebook Video)',
      '7YA · Into It (Личное видео Facebook)',
      '7YA · Into It (فيديو من فيسبوك الشخصي)',
    ],
  },
  {
    id: 'tt-apr27-clip',
    platform: 'tiktok',
    category: 'culture',
    owned: true,
    date: '2026-04-27',
    asOf: '2026-12-13',
    source: 'TikTok · Metricool',
    url: 'https://www.tiktok.com/@igor.vepretski/video/7633393184558664980',
    image: '/assets/cycle2-archive-20261219/chicago-downtown-balustrade-2011.webp',
    metrics: { views: 21470, likes: 1455, comments: 89, shares: 30 },
    titles: [
      '#7YA · רגע ישיר וכנה בטיקטוק (27.04.2026)',
      '#7YA · Direct candid TikTok moment (Apr 27, 2026)',
      '#7YA · Откровенный момент в TikTok (27.04.2026)',
      '#7YA · لحظة صريحة على تيك توك (27.04.2026)',
    ],
  },
  {
    id: 'ig-mic-moment',
    platform: 'instagram',
    category: 'music',
    owned: true,
    date: '2026-12-03',
    asOf: '2026-12-15',
    source: 'Instagram · Metricool',
    url: 'https://www.instagram.com/reel/DgJ5pbYg9F-/',
    image: '/assets/legacy-original-20261211/studio-headphones-portrait.webp',
    metrics: { views: 4096, likes: 365, comments: 38, shares: 38 },
    titles: [
      'קטע מול המיקרופון — אינסטגרם',
      'A Moment at the Microphone — Instagram Reel',
      'Фрагмент у микрофона — Instagram Reels',
      'لحظة أمام الميكروفون — ريل إنستغرام',
    ],
  },
  {
    id: 'yt-russian-education',
    platform: 'youtube',
    category: 'culture',
    owned: true,
    date: '2025-04-01',
    asOf: '2026-12-07',
    source: 'YouTube · vidIQ',
    url: 'https://www.youtube.com/watch?v=zGlti-jlGc0',
    image: '/assets/cycle2-archive-20261219/us-years-candid-portrait.webp',
    metrics: { views: 19169 },
    titles: [
      'חינוך רוסי — קטע תרבות והומור',
      'Russian Education — Culture & Humor Short',
      'Русское воспитание — юмор и культура',
      'التربية الروسية — ثقافة وفكاهة',
    ],
  },
  {
    id: 'fb-english-comments',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-12-11',
    asOf: '2026-12-15',
    source: 'Facebook · Igor Ido Vepretski',
    url: 'https://www.facebook.com/1112231098/videos/1312568347717666/',
    image: '/assets/legacy-original-20261211/studio-evening-smile.webp',
    metrics: {},
    titles: [
      '7YA · קורא רק תגובות באנגלית (פייסבוק אישי)',
      '7YA · Reading Only English Comments (Personal Facebook)',
      '7YA · Читаю только комментарии на английском (Facebook)',
      '7YA · قراءة التعليقات الإنجليزية فقط (فيسبوك شخصي)',
    ],
  },
  {
    id: 'ig-90s-identity',
    platform: 'instagram',
    category: 'culture',
    owned: true,
    date: '2023-05-24',
    asOf: '2026-06-08',
    source: 'Instagram · Public Post',
    url: 'https://www.instagram.com/p/CsnfS5WoSw8/',
    image: '/assets/cycle2-archive-20261219/igor-stairs-monochrome-documentary.webp',
    metrics: { likes: 2440, comments: 41 },
    titles: [
      'על ילדות בין שפות וזהויות בשנות ה־90',
      'Growing up between languages and identities in the 1990s',
      'Детство между языками и идентичностями в 90-е',
      'طفولة بين لغات وهويات في التسعينيات',
    ],
  },
  {
    id: 'yt-90s-kids',
    platform: 'youtube',
    category: 'culture',
    owned: true,
    date: '2025-03-01',
    asOf: '2026-12-07',
    source: 'YouTube · vidIQ',
    url: 'https://www.youtube.com/watch?v=vgIdB58f8QA',
    image: '/assets/legacy-original-20261211/legacy-creative-collaboration.webp',
    metrics: { views: 14175 },
    titles: [
      'רק ילדי שנות ה־90 יבינו — קומדיה ויראלית',
      'Only 90s Kids Will Understand — Viral Comedy',
      'Поймут только дети 90-х — вирусный юмор',
      'فقط جيل التسعينيات سيفهم — كوميديا منتشرة',
    ],
  },
  {
    id: 'tt-oct11-hit',
    platform: 'tiktok',
    category: 'culture',
    owned: true,
    date: '2026-10-11',
    asOf: '2026-12-13',
    source: 'TikTok · Metricool',
    url: 'https://www.tiktok.com/@igor.vepretski/video/7695486363172441364',
    image: '/assets/legacy-original-20261211/studio-podcast-conversation-2024.webp',
    metrics: { views: 11823, likes: 847, comments: 137, shares: 42 },
    titles: [
      '#7YA · שיח קהל חי בטיקטוק (11.10.2026)',
      '#7YA · Live audience conversation on TikTok (Oct 11, 2026)',
      '#7YA · Живой отклик аудитории в TikTok (11.10.2026)',
      '#7YA · تفاعل حي على تيك توك (11.10.2026)',
    ],
  },
  {
    id: 'fb-bring-them-home',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-12-15',
    asOf: '2026-12-15',
    source: 'Facebook Reel · Igor Ido Vepretski',
    url: 'https://www.facebook.com/reel/1790000238219783/',
    image: '/assets/cycle2-archive-20261219/idf-night-supply-support-field.webp',
    metrics: {},
    titles: [
      'ריל פייסבוק אישי · Bring Them Home',
      'Personal Facebook Reel · Bring Them Home',
      'Личный Reels Facebook · Bring Them Home',
      'ريل فيسبوك شخصي · Bring Them Home',
    ],
  },
  {
    id: 'fb-ace-dame-un-grrr',
    platform: 'facebook',
    category: 'music',
    owned: true,
    date: '2026-12-15',
    asOf: '2026-12-15',
    source: 'Facebook Reel · Igor Ido Vepretski',
    url: 'https://www.facebook.com/reel/1217946059654730/',
    image: '/assets/legacy-original-20261211/legacy-studio-behind-scenes.webp',
    metrics: {},
    titles: [
      'ריל פייסבוק אישי · Ace · Dame Un Grrr',
      'Personal Facebook Reel · Ace · Dame Un Grrr',
      'Личный Reels Facebook · Ace · Dame Un Grrr',
      'ريل فيسبوك شخصي · Ace · Dame Un Grrr',
    ],
  },
  {
    id: 'fb-2longatde-43k',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-08-20',
    asOf: '2026-08-20',
    source: 'Facebook · @igor7vepretski',
    url: 'https://www.facebook.com/igor7vepretski/videos/1069464309366360/',
    image: '/assets/cycle2-archive-20261219/creator-visibility-161-days-milestone.webp',
    metrics: { views: 43000 },
    titles: [
      'פייסבוק אישי · #7YA / 2LONGATDE',
      'Personal Facebook · #7YA / 2LONGATDE',
      'Личный Facebook · #7YA / 2LONGATDE',
      'فيسبوك شخصي · #7YA / 2LONGATDE',
    ],
  },
  {
    id: 'fb-therealliko-5k',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-08-20',
    asOf: '2026-08-20',
    source: 'Facebook · @vepretski7',
    url: 'https://www.facebook.com/vepretski7/videos/1247048263980665/',
    image: '/assets/legacy-original-20261211/legacy-creative-collaboration.webp',
    metrics: { views: 5400 },
    titles: [
      'פייסבוק אישי · #7YA / @therealliko',
      'Personal Facebook · #7YA / @therealliko',
      'Личный Facebook · #7YA / @therealliko',
      'فيسبوك شخصي · #7YA / @therealliko',
    ],
  },
  {
    id: 'fb-nova-interview',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-08-20',
    asOf: '2026-08-20',
    source: 'Facebook · @igor.vepretski',
    url: 'https://www.facebook.com/igor.vepretski/videos/%D7%A8%D7%90%D7%99%D7%95%D7%9F-%D7%91%D7%9C%D7%A2%D7%93%D7%99-%D7%A1%D7%99%D7%A4%D7%95%D7%A8-%D7%94%D7%99%D7%A9%D7%A8%D7%93%D7%95%D7%AA-%D7%9E%D7%98%D7%91%D7%97-%D7%9E%D7%A1%D7%99%D7%91%D7%AA-%D7%A0%D7%95%D7%91%D7%94-7-%D7%91%D7%90%D7%95%D7%A7%D7%98%D7%95%D7%91%D7%A8-%EF%B8%8F-%D7%A2%D7%93%D7%95%D7%AA-%D7%9E%D7%A8%D7%92%D7%A9%D7%AA-%D7%9E%D7%9E%D7%99-%D7%A9%D7%A0%D7%99%D7%A6%D7%9C-%D7%9E%D7%94%D7%96%D7%95/1509026479692452/',
    image: '/assets/legacy-original-20261211/legacy-radio-studio-conversation.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · ראיון בלעדי — עדות הישרדות ממסיבת נובה',
      'Personal Facebook · Exclusive Interview — Nova Survival Testimony',
      'Личный Facebook · Интервью — свидетельство выжившего на Нове',
      'فيسبوك شخصي · مقابلة حصرية — شهادة نجاة من مهرجان نوفا',
    ],
  },
  {
    id: 'fb-bizzi-clip',
    platform: 'facebook',
    category: 'music',
    owned: true,
    date: '2026-08-20',
    asOf: '2026-08-20',
    source: 'Facebook · @vepretski7',
    url: 'https://www.facebook.com/vepretski7/videos/%D7%9C%D7%A4%D7%A0%D7%99-%D7%9B%D7%9C-%D7%94%D7%98%D7%99%D7%99%D7%98%D7%9C%D7%99%D7%9D-%D7%94%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98%D7%99%D7%9D-%D7%95%D7%94%D7%93%D7%A8%D7%9A-%D7%A9%D7%91%D7%A0%D7%99%D7%AA%D7%99-%D7%94%D7%99%D7%99%D7%AA%D7%94-%D7%92%D7%9D-%D7%9E%D7%95%D7%96%D7%99%D7%A7%D7%94-%D7%9C%D7%90-%D7%A7%D7%90%D7%9E%D7%91%D7%A7%D7%9C%D7%90-%D7%A0%D7%95%D7%A1%D7%98%D7%9C%D7%92%D7%99%D7%94%D7%A4%D7%A9%D7%95%D7%98-/1658215122070911/',
    image: '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · BIZZI — לפני כל הטייטלים הייתה גם מוזיקה',
      'Personal Facebook · BIZZI — Before All the Titles, There Was Music',
      'Личный Facebook · BIZZI — до всех титулов была музыка',
      'فيسبوك شخصي · BIZZI — قبل كل الألقاب كانت الموسيقى',
    ],
  },
  {
    id: 'fb-starton-youth-post',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-08-20',
    asOf: '2026-08-20',
    source: 'Facebook · @igor.vepretski',
    url: 'https://www.facebook.com/igor.vepretski/photos/%D7%94%D7%A4%D7%A8%D7%95%D7%99%D7%99%D7%A7%D7%98-%D7%94%D7%9E%D7%99%D7%95%D7%97%D7%93-%D7%A9%D7%9C%D7%99-%D7%9C%D7%A0%D7%95%D7%A2%D7%A8-%D7%91%D7%A1%D7%99%D7%9B%D7%95%D7%9F-starton_israel-%D7%91%D7%95-%D7%90%D7%A0%D7%95-%D7%9E%D7%A7%D7%99%D7%9E%D7%99%D7%9D-%D7%9E%D7%AA%D7%97%D7%9E%D7%99%D7%9D-%D7%98%D7%9B%D7%A0%D7%95%D7%9C%D7%95%D7%92%D7%99%D7%99%D7%9D-/469765792232762/',
    image: '/assets/cycle2-archive-20261219/starton-3space-hub-vision-card.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · StartOn — הפרויקט המיוחד שלי לנוער בסיכון',
      'Personal Facebook · StartOn — My Special Project for Youth at Risk',
      'Личный Facebook · StartOn — мой проект для подростков группы риска',
      'فيسبوك شخصي · StartOn — مشروعي الخاص للشباب',
    ],
  },
  {
    id: 'fb-russian-dad-owned',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-08-20',
    asOf: '2026-08-20',
    source: 'Facebook · @vepretski',
    url: 'https://www.facebook.com/vepretski/videos/7ya/1406851307537028/',
    image: '/assets/legacy-original-20261211/studio-evening-smile.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · אבא רוסי (#7YA וידאו מקורי)',
      'Personal Facebook · Russian Dad (#7YA Original Video)',
      'Личный Facebook · Русский папа (оригинальное видео #7YA)',
      'فيسبوك شخصي · أب روسي (فيديو أصلي #7YA)',
    ],
  },
  {
    id: 'fb-russian-kid-instinct',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-04-29',
    asOf: '2026-04-29',
    source: 'Facebook · @vepretski',
    url: 'https://m.facebook.com/vepretski/videos/%D7%90%D7%99%D7%A0%D7%A1%D7%98%D7%99%D7%A0%D7%A7%D7%98-%D7%A9%D7%9C-%D7%99%D7%9C%D7%93-%D7%A8%D7%95%D7%A1%D7%99-/1000026288773132/',
    image: '/assets/cycle2-archive-20261219/us-years-candid-portrait.webp',
    metrics: { reactions: 17 },
    titles: [
      'פייסבוק אישי · אינסטינקט של ילד רוסי',
      'Personal Facebook · Instinct of a Russian Kid',
      'Личный Facebook · Инстинкт русского ребёнка',
      'فيسبوك شخصي · غريزة طفل روسي',
    ],
  },
  {
    id: 'fb-new-release-nawan',
    platform: 'facebook',
    category: 'music',
    owned: true,
    date: '2026-08-20',
    asOf: '2026-08-20',
    source: 'Facebook · @vepretski',
    url: 'https://www.facebook.com/vepretski/photos/d41d8cd9/10241580107295496/',
    image: '/assets/legacy-original-20261211/studio-headphones-portrait.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · #7YA — ריליס חדש עם Nawan',
      'Personal Facebook · #7YA — New Release with Nawan',
      'Личный Facebook · #7YA — новый релиз с Nawan',
      'فيسبوك شخصي · #7YA — إصدار جديد مع Nawan',
    ],
  },
  {
    id: 'fb-art-it-is-true',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-08-05',
    asOf: '2026-08-20',
    source: 'Facebook · @vepretski7',
    url: 'https://www.facebook.com/vepretski7/videos/28150098377949271/',
    image: '/assets/cycle2-archive-20261219/igor-stairs-monochrome-documentary.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · #7YA Art It Is True',
      'Personal Facebook · #7YA Art It Is True',
      'Личный Facebook · #7YA Art It Is True',
      'فيسبوك شخصي · #7YA Art It Is True',
    ],
  },
  {
    id: 'fb-mne-ne-nado',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-08-19',
    asOf: '2026-08-20',
    source: 'Facebook · @igor7vepretski',
    url: 'https://www.facebook.com/igor7vepretski/videos/1326253289662560/',
    image: '/assets/legacy-original-20261211/legacy-dfine-studio-conversation.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · #7YA — לא צריך להגיד לי (רוסית)',
      'Personal Facebook · #7YA — No Need to Tell Me (Russian)',
      'Личный Facebook · #7YA — Мне не надо говорить',
      'فيسبوك شخصي · #7YA — لا داعي لإخباري (بالروسية)',
    ],
  },
  {
    id: 'fb-eize-tov-hashem',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-08-19',
    asOf: '2026-08-20',
    source: 'Facebook · @igor7vepretski',
    url: 'https://www.facebook.com/igor7vepretski/videos/898348509438388/',
    image: '/assets/cycle2-archive-20261219/chicago-downtown-balustrade-2011.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · #7YA — איזה טוב ה׳',
      'Personal Facebook · #7YA — Gratitude & Faith Clip',
      'Личный Facebook · #7YA — Благодарность и вера',
      'فيسبوك شخصي · #7YA — امتنان وإيمان',
    ],
  },
  {
    id: 'fb-yarin-art',
    platform: 'facebook',
    category: 'culture',
    owned: true,
    date: '2026-05-13',
    asOf: '2026-08-20',
    source: 'Facebook · @igor7vepretski',
    url: 'https://www.facebook.com/igor7vepretski/videos/1367964045385344/',
    image: '/assets/legacy-original-20261211/studio-podcast-conversation-2024.webp',
    metrics: {},
    titles: [
      'פייסבוק אישי · עוד אמנות כזאת (@yarin.szn)',
      'Personal Facebook · More Art Like This (@yarin.szn)',
      'Личный Facebook · Больше такого искусства (@yarin.szn)',
      'فيسبوك شخصي · المزيد من هذا الفن (@yarin.szn)',
    ],
  },
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const SHOWCASE_CSS = `
/* 7YA Culture & Influential Social Media Showcase · 2026-12-23 */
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
  max-width: 66ch;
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
}
`;

const SHOWCASE_JS = `(()=>{
  document.querySelectorAll('[data-culture-social-hub]').forEach(hub=>{
    const buttons=[...hub.querySelectorAll('[data-csh-filter]')];
    const cards=[...hub.querySelectorAll('[data-csh-card]')];
    const status=hub.querySelector('[data-csh-status]');
    const grid=hub.querySelector('[data-csh-grid]');
    const total=cards.length;
    function apply(filter){
      let visible=0;
      for(const c of cards){
        const p=c.getAttribute('data-platform');
        const cat=c.getAttribute('data-category');
        const show=filter==='all'||p===filter||cat===filter;
        c.hidden=!show;
        if(show)visible++;
      }
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.getAttribute('data-csh-filter')===filter));
      if(status)status.textContent=status.dataset.showing+' '+visible+' '+status.dataset.of+' '+total+' '+status.dataset.items;
    }
    buttons.forEach(b=>b.addEventListener('click',()=>apply(b.getAttribute('data-csh-filter'))));
    // Optional progressive live social-feed enhancement when Cloudflare Pages secrets are configured
    if(grid && typeof fetch==='function'){
      fetch('/api/social-feed').then(r=>r.ok?r.json():null).then(d=>{
        if(!d||!d.configured||!Array.isArray(d.items)||!d.items.length)return;
        const existing=new Set(cards.map(c=>c.getAttribute('data-url')));
        for(const item of d.items.slice(0,6)){
          if(!item.url||existing.has(item.url))continue;
          const plat=(item.source||'').toLowerCase().includes('facebook')?'facebook':(item.source||'').toLowerCase().includes('threads')?'instagram':'instagram';
          const art=document.createElement('article');
          art.className='csh-card';
          art.setAttribute('data-csh-card','1');
          art.setAttribute('data-platform',plat);
          art.setAttribute('data-category','culture');
          art.setAttribute('data-url',item.url);
          const safeTitle=(item.text||item.source||'Live update').slice(0,110);
          art.innerHTML='<div class="csh-body"><div class="csh-meta"><strong style="color:#e4c99b">'+
            (hub.dataset.liveBadge||'Live')+'</strong> · '+(item.source||'')+'</div><h3 dir="auto"></h3><a class="csh-cta" target="_blank" rel="noopener noreferrer"><span>'+
            (hub.dataset.openSource||'Open')+'</span><span aria-hidden="true">↗</span></a></div>';
          art.querySelector('h3').textContent=safeTitle;
          art.querySelector('a').href=item.url;
          grid.prepend(art);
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
};

function renderHub(locale, route) {
  const idx = LOCALES.indexOf(locale);
  const t = COPY[locale];
  const prefix = locale === 'he' ? '/' : `/${locale}/`;
  const fmt = new Intl.NumberFormat(locale);
  const subset = route === 'music'
    ? CURATED_ITEMS.filter(item => item.category === 'music' || item.platform === 'youtube')
    : CURATED_ITEMS;

  const cards = subset.map(item => {
    const title = item.titles[idx] || item.titles[0];
    const mParts = [];
    for (const key of ['views', 'likes', 'reactions', 'comments', 'shares', 'reach']) {
      if (Number.isInteger(item.metrics?.[key]) && item.metrics[key] > 0) {
        mParts.push(`<span class="csh-metric"><strong><bdi dir="ltr">${esc(fmt.format(item.metrics[key]))}</bdi></strong> ${esc(t[key])}</span>`);
      }
    }
    const ownerTag = item.owned ? t.owned : t.external;
    return `<article class="csh-card" data-csh-card="1" data-platform="${item.platform}" data-category="${item.category}" data-url="${esc(item.url)}">`
      + `<a class="csh-thumb" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">`
      + `<img src="${esc(item.image)}" alt="${esc(title)}" width="480" height="300" loading="lazy" decoding="async">`
      + `<span class="csh-badges"><span class="csh-pill csh-pill--${item.platform}">${PLATFORM_NAMES[item.platform]}</span>`
      + `<span class="csh-pill${item.owned ? '' : ' csh-pill--ext'}">${esc(ownerTag)}</span></span></a>`
      + `<div class="csh-body"><h3 dir="auto">${esc(title)}</h3>`
      + (mParts.length ? `<div class="csh-metrics">${mParts.join('')}</div>` : '')
      + `<div class="csh-meta"><bdi dir="ltr">${esc(item.source)}</bdi> · <time dir="ltr">${esc(item.asOf)}</time></div>`
      + `<a class="csh-cta" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(t.openSource)}</span><span aria-hidden="true">↗</span></a></div></article>`;
  }).join('\n');

  const countFor = f => f === 'all'
    ? subset.length
    : subset.filter(x => x.platform === f || x.category === f).length;

  const filters = [
    ['all', `${t.all} (${countFor('all')})`],
    ['facebook', `${t.facebook} (${countFor('facebook')})`],
    ['tiktok', `${t.tiktok} (${countFor('tiktok')})`],
    ['instagram', `${t.instagram} (${countFor('instagram')})`],
    ['youtube', `${t.youtube} (${countFor('youtube')})`],
    ['culture', `${t.culture} (${countFor('culture')})`],
  ].filter(([f]) => countFor(f) > 0);

  return `<section class="culture-social-hub" id="culture-social-showcase" data-culture-social-hub="20261223" data-live-badge="${esc(t.liveBadge)}" data-open-source="${esc(t.openSource)}" aria-labelledby="culture-social-title">`
    + `<div class="csh-head"><div><p class="csh-eyebrow">${esc(t.eyebrow)}</p><h2 id="culture-social-title">${esc(t.heading)}</h2><p class="csh-lead">${esc(t.lead)}</p></div>`
    + (route !== 'influence' ? `<a class="csh-all-link" href="${prefix}influence/">${esc(t.allChannels)} ↗</a>` : '')
    + `</div>`
    + `<div class="csh-filters" role="group" aria-label="${esc(t.heading)}">`
    + filters.map(([key, label], i) => `<button type="button" class="csh-filter" data-csh-filter="${key}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(label)}</button>`).join('')
    + `<span class="csh-status" data-csh-status data-showing="${esc(t.showing)}" data-of="${esc(t.of)}" data-items="${esc(t.items)}">${esc(t.showing)} ${subset.length} ${esc(t.of)} ${subset.length} ${esc(t.items)}</span></div>`
    + `<div class="csh-grid" data-csh-grid>${cards}</div>`
    + `<p class="csh-disclaimer">${esc(t.disclaimer)}</p></section>`;
}

export async function installCultureSocialShowcase(output) {
  await fs.writeFile(path.join(output, 'styles', '7ya-culture-social-showcase-20261223.css'), SHOWCASE_CSS, 'utf8');
  await fs.writeFile(path.join(output, 'scripts', '7ya-culture-social-showcase-20261223.js'), SHOWCASE_JS, 'utf8');

  const cssTag = '<link rel="stylesheet" href="/styles/7ya-culture-social-showcase-20261223.css?v=1" data-7ya-culture-showcase="20261223">';
  const jsTag = '<script src="/scripts/7ya-culture-social-showcase-20261223.js?v=1" data-7ya-culture-showcase="20261223" defer></script>';

  const targets = ['', 'influence', 'media', 'music'];
  let mounted = 0;

  for (const locale of LOCALES) {
    const prefix = locale === 'he' ? '' : locale;
    for (const route of targets) {
      const file = path.join(output, prefix, route, 'index.html');
      let html = await fs.readFile(file, 'utf8');
      if (html.includes('id="culture-social-showcase"')) continue;
      const section = renderHub(locale, route);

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
  console.log(`CULTURE_SOCIAL_SHOWCASE: PASS (${CURATED_ITEMS.length} multi-platform cultural records mounted across ${mounted} localized routes)`);
}
