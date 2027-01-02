// The album shares its navigation and publication index with the public site.
const translations = {
  he: {
    line: 'מייסד StartOn  ·  יוצר  ·  איש שירות ציבורי לשעבר',
    previous: 'הרגע הקודם', next: 'הרגע הבא', search: 'חיפוש באתר ובארכיון',
    hint: 'שם, נושא, פלטפורמה או שנה', close: 'סגירה', pages: 'עמודים באתר',
    publications: 'פרסומים', more: 'עוד תוצאות', empty: 'לא נמצאו תוצאות. נסו מילה אחרת או שנה.',
    loading: 'טוען את הארכיון…', retry: 'טעינת הפרסומים נכשלה. נסו שוב', records: 'רקע מקצועי'
  },
  en: {
    line: 'StartOn founder  ·  Creator  ·  Former public servant',
    previous: 'Previous moment', next: 'Next moment', search: 'Search the site and archive',
    hint: 'Name, topic, platform or year', close: 'Close', pages: 'Site pages',
    publications: 'Publications', more: 'More results', empty: 'No matches. Try another word or year.',
    loading: 'Loading the archive…', retry: 'Could not load publications. Try again', records: 'Background'
  },
  ru: {
    line: 'Основатель StartOn  ·  Автор  ·  Бывший госслужащий',
    previous: 'Предыдущий момент', next: 'Следующий момент', search: 'Поиск по сайту и архиву',
    hint: 'Имя, тема, платформа или год', close: 'Закрыть', pages: 'Страницы сайта',
    publications: 'Публикации', more: 'Ещё результаты', empty: 'Ничего не найдено. Попробуйте другое слово или год.',
    loading: 'Загрузка архива…', retry: 'Не удалось загрузить публикации. Повторить', records: 'Опыт и образование'
  },
  ar: {
    line: 'مؤسس StartOn  ·  مبدع  ·  موظف حكومي سابق',
    previous: 'اللحظة السابقة', next: 'اللحظة التالية', search: 'البحث في الموقع والأرشيف',
    hint: 'اسم أو موضوع أو منصة أو سنة', close: 'إغلاق', pages: 'صفحات الموقع',
    publications: 'المنشورات', more: 'المزيد من النتائج', empty: 'لا نتائج. جرب كلمة أخرى أو سنة أخرى.',
    loading: 'جارٍ تحميل الأرشيف…', retry: 'تعذر تحميل المنشورات. حاول مجددًا', records: 'الخبرة والتعليم'
  }
};

const paths = {
  search: '<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 6 6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  previous: '<path d="m15 5-7 7 7 7"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  play: '<path d="M6 4v16l14-8z" fill="currentColor" stroke="none"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>'
};

export function icon(name) {
  return `<svg class="album-icon icon-${name}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}

export function albumTools(locale) {
  const t = translations[locale];
  const search = `<a class="album-search" href="#culture-social-showcase" aria-label="${t.search}">${icon('search')}</a>`;
  const controls = ['previous','next'].map(key =>
    `<button type="button" data-step="${key}" aria-controls="album-strip" aria-label="${t[key]}" hidden>${icon(key)}</button>`
  ).join('');
  const dialog = `<dialog id="album-finder" aria-labelledby="finder-title">
    <div class="finder-top"><h2 id="finder-title">${t.search}</h2>
      <button type="button" aria-label="${t.close}" data-close>${icon('close')}</button></div>
    <label>${icon('search')}<input type="search" autofocus autocomplete="off" maxlength="120" aria-label="${t.hint}" placeholder="${t.hint}"></label>
    <div class="finder-scroll">
      <p role="status" data-empty="${t.empty}" data-loading="${t.loading}"></p>
      <button type="button" data-retry hidden>${t.retry}</button>
      <section><h3>${t.pages}</h3><div data-pages></div></section>
      <section hidden><h3>${t.publications}</h3><div data-posts></div>
        <button type="button" data-more>${t.more}</button></section>
    </div>
  </dialog>`;
  return { ...t, search, controls, dialog };
}

export const albumPhotos = ['holon-night-bus-stop', 'black-infinity-studio-daw', 'mediterranean-sunset-israel-coast',
  'longboard-city-evening', 'holon-park-lagoon-twilight', 'igor-dusk-profile-flag-sleeve', 'tel-aviv-towers-night-skyline', 'israel-coastal-trail-horizon', 'igor-evening-portrait-white-tee'];

export function photoFrames(locale, verified, escape) {
  const [source, date, ...titles] = {
    he: ['פתיחת המקור', 'תאריך פרסום', 'בדרך לחולון', 'לילה באולפן', 'לחוף הים התיכון', 'לונגבורד בעיר', 'האגם בפארק', 'דמדומים', 'תל אביב בלילה', 'בדרך אל הים', 'דיוקן ערב'],
    en: ['Open original', 'Published', 'On the way to Holon', 'A night in the studio', 'The Mediterranean coast', 'City longboard', 'The park lake', 'At dusk', 'Tel Aviv at night', 'Path to the sea', 'Evening portrait'],
    ru: ['Открыть оригинал', 'Дата публикации', 'По дороге в Холон', 'Ночь в студии', 'Средиземноморье', 'Лонгборд в городе', 'Озеро в парке', 'В сумерках', 'Ночной Тель-Авив', 'Тропа к морю', 'Вечерний портрет'],
    ar: ['فتح الأصل', 'تاريخ النشر', 'في الطريق إلى حولون', 'ليلة في الاستوديو', 'ساحل البحر المتوسط', 'لوح التزلج في المدينة', 'بحيرة الحديقة', 'وقت الغسق', 'تل أبيب ليلاً', 'درب إلى البحر', 'صورة مسائية']
  }[locale];
  if (titles.length !== albumPhotos.length || new Set(albumPhotos).size !== albumPhotos.length) throw Error("Album label or identity mismatch: " + locale);
  return albumPhotos.map((id, index) => {
    const row = verified.get(id);
    if (row.date_type !== 'publication' || !row.date || row.source !== 'https://7ya.io' + row.src || !row['caption_' + locale]) {
      throw Error('Missing album provenance for ' + id);
    }
    return `<a class="album-frame-link" data-visual-record="${id}" data-photo
      href="${escape(row.src)}" data-source="${source}" data-published="${date}" data-date="${escape(row.date)}">
      <img src="${escape(row.src)}" width="${row.width}" height="${row.height}" loading="lazy" decoding="async" alt="${escape(row['caption_' + locale])}">
      <span>${titles[index]} ${icon('arrow')}</span></a>`;
  });
}
