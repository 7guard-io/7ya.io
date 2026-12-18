(() => {
  'use strict';

  const PENDING = 'PENDING_ASSET_VERIFICATION';
  const VERIFIED = 'VERIFIED';
  const LOCALES = ['he', 'en', 'ru', 'ar'];
  const RTL = new Set(['he', 'ar']);

  const COPY = {
    he: {
      skip: 'דילוג לתוכן', languageLabel: 'שפה', heroEyebrow: 'מנוע הרגעים · תצוגה מקדימה',
      heroTitle: 'חיים אינם פיד.', heroEmphasis: 'הם נעים בפרקים.',
      heroLead: 'שבעה עולמות. חיים אחד בתנועה. עקבו אחר הסיפור, ואז בדקו את המקורות — בלי לבלבל בין הנרטיב לראיות.',
      heroCta: 'פתיחת יומן הראיות', previewFlag: 'תצוגה מקדימה בלבד · לא נטענו מדיה מאומתת',
      worldsEyebrow: '01 / ניווט', worldsTitle: 'שבעה עולמות. סיפור חיים אחד.',
      worldsLead: 'בחירת עולם מסננת את יומן המקורות. אין תמונות מאגר; כל משבצת חזותית ממתינה לבדיקת המקור.',
      worldRoots: 'שורשים', worldService: 'שירות', worldMoments: 'רגעי חיים', worldMusic: 'מוזיקה',
      worldSocial: 'עשייה חברתית', worldResearch: 'מחשבה ומחקר', worldCreate: 'צרו משלכם',
      chapterEyebrow: 'שכבת הנרטיב', chapterTitle: 'הפרקים נותנים הקשר. הראיות נשארות נפרדות.',
      chapterLead: 'פרקי החיים הם נרטיב עריכתי. שכבת ההוכחה למטה היא רישום נפרד ומסונן של מקוריות המידע והמקורות.',
      startonContext: ' היא יוזמה חברתית־טכנולוגית מעשית לצעירים, הנמצאת בפיתוח ובהתרחבות.',
      ledgerEyebrow: 'ב / הוכחת עבודה', ledgerTitle: 'יומן הראיות',
      ledgerLead: 'ארכיון שמתחיל במקור. מידע חסר נשאר חסר — לא מנחשים ולא ממלאים במדיה זמנית.',
      showing: 'מוצגים', filterWorld: 'עולם', filterCategory: 'קטגוריה', filterYear: 'שנה', filterStatus: 'אימות',
      allWorlds: 'כל העולמות', allCategories: 'כל הקטגוריות', allYears: 'כל השנים', allStatuses: 'כל המצבים',
      categorySource: 'רשומת מקור', categoryPhoto: 'צילום', categoryVideo: 'וידאו', categoryDocument: 'מסמך', categoryAudio: 'אודיו', categoryOther: 'אחר',
      pendingStatus: 'ממתין לאימות נכס', verifiedStatus: 'מאומת', placeholderKicker: 'משבצת תצוגה · ללא נכס',
      placeholderTitle: 'רשומת מקור הממתינה לקליטה',
      placeholderDescription: 'זהו פריט ממשק המסומן בבירור. לא צורפו מדיה, טענה, תאריך או מקור.',
      openProvenance: 'פתיחת פרטי מקור', emptyState: 'אין רשומות התואמות למסננים האלה.',
      integrityNote: 'שנים יוצגו רק כשיסופק תאריך מקור. SHA-256 יישאר ריק עד לחישוב; C2PA לא יאומת ללא אישור קריפטוגרפי.',
      drawerKicker: 'רשומת מקור', close: 'סגירה', drawerTitle: 'פרטי מקוריות', sourceUrl: 'כתובת מקור מדויקת',
      shaLabel: 'גיבוב SHA-256', photographer: 'צלם/ת', usageRights: 'זכויות שימוש / ייחוס', photoDate: 'תאריך צילום',
      publicationDate: 'תאריך פרסום', c2paStatus: 'אימות C2PA', c2paUnverified: 'לא מאומת',
      notSupplied: 'לא סופק', notCalculated: 'לא חושב', rightsNotProvided: 'לא נמסרו',
      drawerFootnote: 'לא הומצאו מקור, גיבוב, ייחוס או תאריך עבור משבצת התצוגה הזו.',
      footerNote: 'רכיב לתצוגה מקדימה בלבד · HTML, CSS ו־JavaScript טהורים · ללא חיבור לשרת'
    },
    en: {
      skip: 'Skip to content', languageLabel: 'Language', heroEyebrow: 'THE MOMENT ENGINE · PREVIEW',
      heroTitle: 'A life is not a feed.', heroEmphasis: 'It moves in chapters.',
      heroLead: 'Seven worlds. One life in motion. Follow the story, then inspect the sources—without confusing the narrative with its evidence.',
      heroCta: 'Open the Evidence Ledger', previewFlag: 'Preview only · no verified media loaded',
      worldsEyebrow: '01 / NAVIGATION', worldsTitle: 'Seven worlds. One life story.',
      worldsLead: 'Choose a world to filter the source ledger. No stock imagery; each visual slot waits for source review.',
      worldRoots: 'Roots', worldService: 'Service', worldMoments: 'Life moments', worldMusic: 'Music',
      worldSocial: 'Social action', worldResearch: 'Thought & research', worldCreate: 'Create your own',
      chapterEyebrow: 'NARRATIVE LAYER', chapterTitle: 'Chapters give context. Evidence stays separate.',
      chapterLead: 'Life chapters are an editorial narrative. The Proof of Work layer below is a separate, filterable record of source provenance.',
      startonContext: ' is a practical social-technological youth initiative in development and expansion.',
      ledgerEyebrow: 'B / PROOF OF WORK', ledgerTitle: 'Evidence Ledger',
      ledgerLead: 'A source-first archive. Missing provenance stays visible as missing—not guessed or filled with placeholder media.',
      showing: 'Showing', filterWorld: 'World', filterCategory: 'Category', filterYear: 'Year', filterStatus: 'Verification',
      allWorlds: 'All worlds', allCategories: 'All categories', allYears: 'All years', allStatuses: 'All statuses',
      categorySource: 'Source record', categoryPhoto: 'Photograph', categoryVideo: 'Video', categoryDocument: 'Document', categoryAudio: 'Audio', categoryOther: 'Other',
      pendingStatus: 'Pending asset verification', verifiedStatus: 'Verified', placeholderKicker: 'PREVIEW SLOT · NO ASSET',
      placeholderTitle: 'Source record awaiting intake',
      placeholderDescription: 'This is a clearly marked interface fixture. No media, claim, date, or source is attached.',
      openProvenance: 'Open provenance', emptyState: 'No records match these filters.',
      integrityNote: 'Years appear only when a source date is supplied. SHA-256 is blank until calculated; C2PA remains unverified unless cryptographically confirmed.',
      drawerKicker: 'SOURCE RECORD', close: 'Close', drawerTitle: 'Provenance details', sourceUrl: 'Exact source URL',
      shaLabel: 'SHA-256 hash', photographer: 'Photographer', usageRights: 'Usage rights / attribution', photoDate: 'Photo date',
      publicationDate: 'Publication date', c2paStatus: 'C2PA verification', c2paUnverified: 'Unverified',
      notSupplied: 'Not supplied', notCalculated: 'Not calculated', rightsNotProvided: 'Not provided',
      drawerFootnote: 'No source, hash, attribution, or date has been invented for this preview slot.',
      footerNote: 'Preview-only module · Static HTML, CSS and Vanilla JavaScript · No backend connection'
    },
    ru: {
      skip: 'Перейти к содержанию', languageLabel: 'Язык', heroEyebrow: 'ДВИЖОК МОМЕНТОВ · ПРЕДПРОСМОТР',
      heroTitle: 'Жизнь — не лента.', heroEmphasis: 'Она движется главами.',
      heroLead: 'Семь миров. Одна жизнь в движении. Проследите историю, затем проверьте источники — не смешивая повествование с доказательствами.',
      heroCta: 'Открыть реестр доказательств', previewFlag: 'Только предпросмотр · проверенные медиа не загружены',
      worldsEyebrow: '01 / НАВИГАЦИЯ', worldsTitle: 'Семь миров. Одна история жизни.',
      worldsLead: 'Выберите мир, чтобы отфильтровать реестр источников. Стоковых изображений нет; каждый визуальный слот ждёт проверки источника.',
      worldRoots: 'Истоки', worldService: 'Служба', worldMoments: 'Моменты жизни', worldMusic: 'Музыка',
      worldSocial: 'Социальная деятельность', worldResearch: 'Мысль и исследования', worldCreate: 'Создайте своё',
      chapterEyebrow: 'СЛОЙ ПОВЕСТВОВАНИЯ', chapterTitle: 'Главы дают контекст. Доказательства — отдельно.',
      chapterLead: 'Главы жизни — редакционное повествование. Расположенный ниже слой доказательств — отдельный реестр происхождения источников с фильтрами.',
      startonContext: ' — практическая социально-технологическая инициатива для молодёжи, находящаяся в стадии развития и расширения.',
      ledgerEyebrow: 'Б / ДОКУМЕНТИРОВАНИЕ РАБОТЫ', ledgerTitle: 'Реестр доказательств',
      ledgerLead: 'Архив, начинающийся с источников. Отсутствующие данные о происхождении остаются пустыми — без догадок и подстановки медиа.',
      showing: 'Показано', filterWorld: 'Мир', filterCategory: 'Категория', filterYear: 'Год', filterStatus: 'Проверка',
      allWorlds: 'Все миры', allCategories: 'Все категории', allYears: 'Все годы', allStatuses: 'Все статусы',
      categorySource: 'Запись источника', categoryPhoto: 'Фотография', categoryVideo: 'Видео', categoryDocument: 'Документ', categoryAudio: 'Аудио', categoryOther: 'Другое',
      pendingStatus: 'Ожидает проверки актива', verifiedStatus: 'Проверено', placeholderKicker: 'СЛОТ ПРЕДПРОСМОТРА · БЕЗ МЕДИА',
      placeholderTitle: 'Запись источника ожидает добавления',
      placeholderDescription: 'Это явно обозначенный элемент интерфейса. Медиа, утверждения, даты и источник не приложены.',
      openProvenance: 'Открыть сведения об источнике', emptyState: 'По этим фильтрам записей нет.',
      integrityNote: 'Год отображается только при наличии даты источника. SHA-256 остаётся пустым до вычисления; C2PA не подтверждён без криптографической проверки.',
      drawerKicker: 'ЗАПИСЬ ИСТОЧНИКА', close: 'Закрыть', drawerTitle: 'Сведения о происхождении', sourceUrl: 'Точный URL источника',
      shaLabel: 'Хеш SHA-256', photographer: 'Фотограф', usageRights: 'Права использования / атрибуция', photoDate: 'Дата съёмки',
      publicationDate: 'Дата публикации', c2paStatus: 'Проверка C2PA', c2paUnverified: 'Не проверено',
      notSupplied: 'Не указано', notCalculated: 'Не вычислен', rightsNotProvided: 'Не указаны',
      drawerFootnote: 'Для этого слота предпросмотра не выдуманы источник, хеш, атрибуция или дата.',
      footerNote: 'Только модуль предпросмотра · Статические HTML, CSS и Vanilla JavaScript · Без подключения к серверу'
    },
    ar: {
      skip: 'انتقل إلى المحتوى', languageLabel: 'اللغة', heroEyebrow: 'محرك اللحظات · معاينة',
      heroTitle: 'الحياة ليست موجزاً.', heroEmphasis: 'إنها تتحرك عبر فصول.',
      heroLead: 'سبعة عوالم. حياة واحدة في حركة. تابعوا القصة، ثم افحصوا المصادر — من دون الخلط بين السرد وأدلته.',
      heroCta: 'افتحوا سجل الأدلة', previewFlag: 'معاينة فقط · لم تُحمّل وسائط موثقة',
      worldsEyebrow: '01 / التنقل', worldsTitle: 'سبعة عوالم. قصة حياة واحدة.',
      worldsLead: 'اختاروا عالماً لتصفية سجل المصادر. لا صور جاهزة؛ كل خانة مرئية بانتظار مراجعة المصدر.',
      worldRoots: 'الجذور', worldService: 'الخدمة', worldMoments: 'لحظات الحياة', worldMusic: 'الموسيقى',
      worldSocial: 'العمل الاجتماعي', worldResearch: 'الفكر والبحث', worldCreate: 'أبدعوا بأنفسكم',
      chapterEyebrow: 'طبقة السرد', chapterTitle: 'الفصول تمنح السياق. وتبقى الأدلة منفصلة.',
      chapterLead: 'فصول الحياة سرد تحريري. أما طبقة إثبات العمل أدناه فهي سجل مستقل قابل للتصفية لمنشأ المصادر.',
      startonContext: ' مبادرة شبابية اجتماعية تقنية عملية، وهي في مرحلة التطوير والتوسع.',
      ledgerEyebrow: 'ب / إثبات العمل', ledgerTitle: 'سجل الأدلة',
      ledgerLead: 'أرشيف يبدأ بالمصدر. تظل بيانات المنشأ المفقودة واضحة بوصفها مفقودة، من دون تخمين أو وسائط بديلة.',
      showing: 'المعروض', filterWorld: 'العالم', filterCategory: 'الفئة', filterYear: 'السنة', filterStatus: 'التحقق',
      allWorlds: 'كل العوالم', allCategories: 'كل الفئات', allYears: 'كل السنوات', allStatuses: 'كل الحالات',
      categorySource: 'سجل مصدر', categoryPhoto: 'صورة', categoryVideo: 'فيديو', categoryDocument: 'مستند', categoryAudio: 'صوت', categoryOther: 'أخرى',
      pendingStatus: 'بانتظار التحقق من الأصل', verifiedStatus: 'موثّق', placeholderKicker: 'خانة معاينة · بلا أصل',
      placeholderTitle: 'سجل مصدر بانتظار الإضافة',
      placeholderDescription: 'هذا عنصر واجهة معلّم بوضوح. لا توجد وسائط أو ادعاءات أو تواريخ أو مصادر مرفقة.',
      openProvenance: 'افتحوا بيانات المنشأ', emptyState: 'لا توجد سجلات تطابق عوامل التصفية هذه.',
      integrityNote: 'لا تظهر السنة إلا عند توفير تاريخ للمصدر. يبقى SHA-256 فارغاً حتى احتسابه؛ وتظل C2PA غير موثقة ما لم يتم التأكيد تشفيرياً.',
      drawerKicker: 'سجل المصدر', close: 'إغلاق', drawerTitle: 'تفاصيل المنشأ', sourceUrl: 'رابط المصدر الدقيق',
      shaLabel: 'تجزئة SHA-256', photographer: 'المصور/ة', usageRights: 'حقوق الاستخدام / الإسناد', photoDate: 'تاريخ التصوير',
      publicationDate: 'تاريخ النشر', c2paStatus: 'التحقق من C2PA', c2paUnverified: 'غير موثّق',
      notSupplied: 'غير متوفر', notCalculated: 'لم يُحتسب', rightsNotProvided: 'غير مذكورة',
      drawerFootnote: 'لم يتم اختلاق مصدر أو تجزئة أو إسناد أو تاريخ لخانة المعاينة هذه.',
      footerNote: 'وحدة للمعاينة فقط · HTML وCSS وJavaScript خالص · بلا اتصال بخادم خلفي'
    }
  };

  const WORLDS = [
    ['roots', 'worldRoots'], ['service', 'worldService'], ['moments', 'worldMoments'],
    ['vibe', 'worldMusic'], ['impact', 'worldSocial'], ['mind', 'worldResearch'], ['create', 'worldCreate']
  ];
  const CATEGORIES = [
    ['source-record', 'categorySource'], ['photo', 'categoryPhoto'], ['video', 'categoryVideo'],
    ['document', 'categoryDocument'], ['audio', 'categoryAudio'], ['other', 'categoryOther']
  ];

  // Deliberately metadata-only preview fixture. Replace only with reviewed records.
  const evidenceItems = [{
    id: 'preview-source-slot',
    titleKey: 'placeholderTitle',
    descriptionKey: 'placeholderDescription',
    world: 'roots',
    category: 'source-record',
    year: null,
    verificationStatus: PENDING,
    assetProvenance: {
      sourceUrl: null,
      sha256: null,
      photographer: null,
      usageRights: null,
      photoDate: null,
      publicationDate: null,
      c2paStatus: 'UNVERIFIED'
    }
  }];

  const byId = (id) => document.getElementById(id);
  const html = document.documentElement;
  const filters = {
    world: byId('world-filter'),
    category: byId('category-filter'),
    year: byId('year-filter'),
    status: byId('status-filter')
  };
  const drawer = byId('proof-drawer');
  const grid = byId('archive-grid');
  const empty = byId('empty-state');
  const localeButtons = [...document.querySelectorAll('[data-language]')];
  let locale = LOCALES.includes(html.lang) ? html.lang : 'en';
  let returnFocus = null;

  const t = (key) => COPY[locale][key] || COPY.en[key] || key;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function setOptions(select, entries, selectedValue) {
    select.replaceChildren();
    for (const [value, label] of entries) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      select.append(option);
    }
    select.value = entries.some(([value]) => value === selectedValue) ? selectedValue : entries[0][0];
  }

  function populateFilters() {
    const yearEntries = [['', t('allYears')], ...Array.from({ length: 13 }, (_, i) => {
      const year = String(2011 + i);
      return [year, year];
    })];
    setOptions(filters.world, [['', t('allWorlds')], ...WORLDS.map(([id, key]) => [id, t(key)])], filters.world.value);
    setOptions(filters.category, [['', t('allCategories')], ...CATEGORIES.map(([id, key]) => [id, t(key)])], filters.category.value);
    setOptions(filters.year, yearEntries, filters.year.value);
    setOptions(filters.status, [['', t('allStatuses')], [PENDING, t('pendingStatus')], [VERIFIED, t('verifiedStatus')]], filters.status.value);
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (COPY[locale][key] !== undefined) node.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
      const key = node.getAttribute('data-i18n-aria');
      if (COPY[locale][key] !== undefined) node.setAttribute('aria-label', t(key));
    });
    html.lang = locale;
    html.dir = RTL.has(locale) ? 'rtl' : 'ltr';
    html.dataset['7yaLocale'] = locale;
    localeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.language === locale)));
    populateFilters();
    renderGrid();
  }

  function getItemYear(item) {
    const provenance = item.assetProvenance;
    const sourceDate = provenance.publicationDate || provenance.photoDate;
    if (!sourceDate) return null;
    const match = String(sourceDate).match(/^(\d{4})/);
    return match ? match[1] : null;
  }

  function getVisibleItems() {
    return evidenceItems.filter((item) => {
      const itemYear = getItemYear(item);
      return (!filters.world.value || item.world === filters.world.value)
        && (!filters.category.value || item.category === filters.category.value)
        && (!filters.year.value || itemYear === filters.year.value)
        && (!filters.status.value || item.verificationStatus === filters.status.value);
    });
  }

  function renderGrid() {
    const visible = getVisibleItems();
    grid.replaceChildren();
    byId('result-count').textContent = String(visible.length);
    empty.hidden = visible.length > 0;
    for (const item of visible) {
      const article = make('article', 'evidence-card');
      article.dataset.world = item.world;
      article.dataset.category = item.category;
      article.dataset.verificationStatus = item.verificationStatus;
      const kicker = make('p', 'card-kicker', t('placeholderKicker'));
      const title = make('h3', '', t(item.titleKey));
      const description = make('p', '', t(item.descriptionKey));
      const button = make('button', 'text-button');
      button.type = 'button';
      button.dataset.openEvidence = item.id;
      button.append(make('span', '', t('openProvenance')), make('span', '', '↗'));
      article.append(kicker, title, description, button);
      grid.append(article);
    }
  }

  function setValue(id, value) {
    byId(id).textContent = value || t('notSupplied');
  }

  function openDrawer(itemId, trigger) {
    const item = evidenceItems.find((candidate) => candidate.id === itemId);
    if (!item || drawer.open) return;
    returnFocus = trigger || document.activeElement;
    const data = item.assetProvenance;
    byId('drawer-title').textContent = t(item.titleKey);
    byId('drawer-status-label').textContent = item.verificationStatus === VERIFIED ? t('verifiedStatus') : t('pendingStatus');
    setValue('provenance-source', data.sourceUrl);
    setValue('provenance-sha', data.sha256 || t('notCalculated'));
    setValue('provenance-photographer', data.photographer);
    setValue('provenance-rights', data.usageRights || t('rightsNotProvided'));
    setValue('provenance-photo-date', data.photoDate);
    setValue('provenance-publication-date', data.publicationDate);
    byId('provenance-c2pa').textContent = data.c2paStatus === 'VERIFIED_CRYPTOGRAPHICALLY'
      ? t('verifiedStatus') : t('c2paUnverified');
    drawer.showModal();
    byId('drawer-title').focus({ preventScroll: true });
  }

  function changeLanguage(nextLocale) {
    if (!LOCALES.includes(nextLocale) || nextLocale === locale) return;
    locale = nextLocale;
    applyTranslations();
  }

  localeButtons.forEach((button) => button.addEventListener('click', () => changeLanguage(button.dataset.language)));
  Object.values(filters).forEach((select) => select.addEventListener('change', renderGrid));

  document.querySelectorAll('[data-world-filter]').forEach((link) => {
    link.addEventListener('click', () => {
      const worldId = link.dataset.worldFilter;
      filters.world.value = worldId;
      renderGrid();
    });
  });

  grid.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-evidence]');
    if (trigger) openDrawer(trigger.dataset.openEvidence, trigger);
  });
  document.querySelector('[data-close-drawer]').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) drawer.close();
  });
  drawer.addEventListener('close', () => {
    if (returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus();
  });

  applyTranslations();
})();
