import { getMomentIdentity, mirrorLabels } from './gemini-moment-reconciliation.mjs';
// Publisher thumbnails correspond to the watch IDs below. Labels are editorial translations.
const videos = [
  ['KFbjQv243x8','103FM','השיחה עם ברק סרי','On air with Barak Seri','В эфире с Бараком Сери','على الهواء مع باراك سيري'],
  ['xyNS6o07uEo','Подкаст НДИ','איך זה לגדול כילד עולה','Growing up as an immigrant','Каково расти ребёнком-репатриантом','كيف يعيش الطفل تجربة الهجرة'],
  ['qj6HcVSw8_Q','Pimp My Vibe · EP. 2','איגור מקשיב ל־Avenuepluggg','Listening to Avenuepluggg','Слушаем Avenuepluggg','الاستماع إلى Avenuepluggg'],
  ['D8E876SaWpI','מוחות בתנועה','מוחות בתנועה — הפודקאסט','The Minds in Motion podcast','Подкаст «Мысли в движении»','بودكاست «عقول في حركة»'],
  ['NX5NHRfDNUQ','Mindset','השיחה עם שלומי חסטר','In conversation with Shlomi Haster','Разговор со Шломи Хастером','حوار مع شلومي هاستر'],
  ['2HGMUN2jDwQ','Ron Nesher × Igor Vepretski','מת על אקסל','Met al XL','Met al XL','Met al XL'],
  ['U2d_hulZAC0','Freddy Moskowitz','מה עובר על נוער בסיכון?','What are young people at risk going through?','Что переживают подростки из группы риска?','ما الذي يمرّ به الشباب المعرّضون للخطر؟'],
  ['tL8ofb9d2dY','Pimp My Vibe · EP. 1','הפרק הראשון של Pimp My Vibe','Pimp My Vibe, episode one','Первый выпуск Pimp My Vibe','الحلقة الأولى من Pimp My Vibe']
];
const writing = [
  ['https://www.zman.co.il/352289/','זמן ישראל · 27.11.2022','כללי המשחק השתנו – חינוך בעידן המודרני','Education when the rules of the game change','Образование, когда правила игры меняются','التعليم حين تتغيّر قواعد اللعبة'],
  ['https://www.zman.co.il/350569/','זמן ישראל · 10.11.2022','״לבן שלי אין טיקטוק!״','“My son doesn’t have TikTok!”','«У моего сына нет TikTok!»','«ابني لا يستخدم تيك توك!»'],
  ['https://www.linkedin.com/feed/update/urn:li:ugcPost:7478082728211574784','LinkedIn · 01.07.2026','מה בונה שותפות','What makes a partnership','Из чего складывается партнёрство','ما الذي يصنع الشراكة'],
  ['https://www.tiktok.com/@igor.vepretski/video/7650534474920332565','TikTok · 12.06.2026','ילדים שנופלים בין הכיסאות','Children who slip through the cracks','Дети, которых система упускает','أطفال يغفل عنهم النظام']
];
const languages = ['he','en','ru','ar'];
const labels = {
  he:['מהאולפן ומהשטח','טורים ופוסטים של איגור','לכל ההקלטות','ניגון','לסרטון ב־YouTube'],
  en:['From the studio and the field','Columns and posts by Igor','Browse all recordings','Play','Watch on YouTube'],
  ru:['В студии и за её пределами','Колонки и посты Игоря','Все записи','Воспроизвести','Открыть на YouTube'],
  ar:['من الاستوديو والميدان','مقالات إيغور ومنشوراته','جميع التسجيلات','تشغيل','المشاهدة على YouTube']
};
const homeActions = {
  he: ['לצפייה בסיפור שלי', 'לפרקי החיים'],
  en: ['Watch my story', 'Explore the chapters'],
  ru: ['Моя история на видео', 'Главы моей жизни'],
  ar: ['شاهدوا قصتي', 'فصول حياتي']
};
const mobileHome = {
  he:['תפריט','ניווט ראשי','שפת האתר','הסיפור שלי','מדיה ומוזיקה','StartOn','מחקר','מקורות','דברו איתי','גדלתי בג׳סי כהן. היום אני בונה עם StartOn מקום לצעירים, ויוצר מוזיקה ומתעד את הדרך.'],
  en:['Menu','Primary navigation','Site language','My story','Media & music','StartOn','Research','Sources','Contact','I grew up in Jesse Cohen. Today I’m building a place for young people with StartOn, making music, and documenting the journey.'],
  ru:['Меню','Основная навигация','Язык сайта','Моя история','Медиа и музыка','StartOn','Исследования','Источники','Связаться','Я вырос в Джесси Коэн. Сегодня вместе со StartOn я создаю пространство для молодёжи, пишу музыку и рассказываю о своём пути.'],
  ar:['القائمة','التنقل الرئيسي','لغة الموقع','قصتي','الميديا والموسيقى','StartOn','الأبحاث','المصادر','تواصل معي','نشأتُ في جيسي كوهين. واليوم أعمل مع StartOn على بناء مساحة للشباب، وأصنع الموسيقى وأوثّق رحلتي.']
};
const heroKicker = {he:'7YA · אלבום חיים',en:'7YA · Life album',ru:'7YA · Альбом жизни',ar:'7YA · ألبوم الحياة'};
const filmEntry = {
  he:['צילום מקורי מהאולפן','עוד על הדרך שלי','הסיפור שלי, בקול שלי','זו הקלטה בגוף ראשון. אפשר לצפות כאן בלחיצה, או לפתוח את הסרטון המקורי ב־YouTube.','פתיחה ב־YouTube'],
  en:['Original studio portrait','More about my journey','My story, in my own voice','A first-person recording. Play it here when you’re ready, or open the original on YouTube.','Open on YouTube'],
  ru:['Оригинальный студийный портрет','Подробнее о моём пути','Моя история, моим голосом','Это запись от первого лица. Включите её здесь или откройте оригинал на YouTube.','Открыть на YouTube'],
  ar:['صورة أصلية من الاستوديو','المزيد عن مسيرتي','قصتي بصوتي','تسجيل بصوتي. يمكنك تشغيله هنا أو فتح المقطع الأصلي على يوتيوب.','فتح على يوتيوب'],
};
// The shared home art direction must not pass Hebrew prose into translated pages.
const storyActionLabels = {
  he: ['הרגעים שלי','ההשפעה והחשיפה','הקולות של האנשים'],
  en: ['My moments','Public impact','Audience voices'],
  ru: ['Мои моменты','Общественный отклик','Голоса аудитории'],
  ar: ['لحظاتي','الأثر العام','أصوات الجمهور']
};
const localizedHomeLead = {
  en:['From darkness to unity for change','From Jesse Cohen through years of public service to StartOn, music and research. This is my story, and the next chapter is open.'],
  ru:['Из тьмы к единству ради перемен','Из района Джесси Коэн через годы общественной службы к StartOn, музыке и исследованиям. Это моя история, и следующая глава ещё открыта.'],
  ar:['من الظلام إلى الوحدة من أجل التغيير','من جيسي كوهين، مروراً بسنوات الخدمة العامة، إلى StartOn والموسيقى والبحث. هذه قصتي، والفصل القادم مفتوح.'],
};
const serviceLabels = {
  he: ['צ׳אט עם איגור AI', 'הרצאות וראיונות'],
  en: ['Chat with Igor AI', 'Talks and interviews'],
  ru: ['Чат с ИИ Игоря', 'Выступления и интервью'],
  ar: ['الدردشة مع إيغور AI', 'محاضرات ومقابلات']
};
const localRoot = locale => locale === 'he' ? '/' : '/' + locale + '/';
const discoveryLabels={"he":["\u05d0\u05e8\u05db\u05d9\u05d5\u05df \u05db\u05dc \u05d4\u05e4\u05e8\u05e1\u05d5\u05de\u05d9\u05dd","\u05d7\u05d9\u05e4\u05d5\u05e9 \u05d1\u05ea\u05d5\u05db\u05df","\u05de\u05e1\u05e2 \u05d4\u05d7\u05d9\u05d9\u05dd","\u05db\u05dc\u05d9\u05dd \u05dc\u05d9\u05e6\u05d9\u05e8\u05d4"],"en":["Full publication archive","Search content","Life journey","Create tools"],"ru":["\u0410\u0440\u0445\u0438\u0432 \u043f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u0439","\u041f\u043e\u0438\u0441\u043a \u043f\u043e \u043c\u0430\u0442\u0435\u0440\u0438\u0430\u043b\u0430\u043c","\u0416\u0438\u0437\u043d\u0435\u043d\u043d\u044b\u0439 \u043f\u0443\u0442\u044c","\u0418\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u044b \u0442\u0432\u043e\u0440\u0447\u0435\u0441\u0442\u0432\u0430"],"ar":["\u0623\u0631\u0634\u064a\u0641 \u0627\u0644\u0645\u0646\u0634\u0648\u0631\u0627\u062a","\u0627\u0644\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0645\u062d\u062a\u0648\u0649","\u0645\u0633\u064a\u0631\u0629 \u0627\u0644\u062d\u064a\u0627\u0629","\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u0625\u0628\u062f\u0627\u0639"]};
function mobileNavigation(locale) {
  const [menu, nav, language, ...labels] = mobileHome[locale];
  const root = localRoot(locale);
  const routes = ['igor-vepretski/', 'media/', 'starton/', 'research/', 'evidence/', 'contact/'];
  const [chat, talks] = serviceLabels[locale];
  let links = routes.map((route, i) => `<a href="${root}${route}">${escape(labels[i])}</a>`).join('') +
    `<a href="${root}chat/" data-chat-entry>${escape(chat)}</a><a href="${root}talk/" data-talk-entry>${escape(talks)}</a>`;
  links += ['journey/','create/'].map((route,i)=>`<a href="${root}${route}">${escape(discoveryLabels[locale][i+2])}</a>`).join('');
  const languageNames = {he:'עברית',en:'English',ru:'Русский',ar:'العربية'};
  const languagesMarkup = languages.map(l =>
    `<a lang="${l}" hreflang="${l}" href="${localRoot(l)}" aria-label="${languageNames[l]}"${l === locale ? ' aria-current="page"' : ''}>${l.toUpperCase()}</a>`
  ).join('');
  return `<nav class="mobile-site-nav" aria-label="${escape(nav)}"><a class="mobile-site-brand" href="${root}">IGOR VEPRETSKI <b>7YA</b></a><details><summary>${escape(menu)}</summary><div class="mobile-site-links">${links}<div role="group" aria-label="${escape(language)}" class="mobile-nav-languages">${languagesMarkup}</div></div></details></nav>`;
}

const escape = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

export function addRecordingsEdition(html, locale, route) {
  if (!['','media','articles'].includes(route)) return html;
  const column = languages.indexOf(locale) + 2;
  const [heading, columns, more, play, source] = labels[locale];
  const mediaPath = (locale === 'he' ? '' : '/' + locale) + '/media/#recordings';
  const cards = (route === 'media' ? videos : videos.slice(0,3)).map(row => {
    const [originalId, credit] = row;
    const moment = getMomentIdentity(originalId);
    const id = moment?.canonicalId || originalId;
    const title = escape(row[column]);
    const url = 'https://www.youtube.com/watch?v=' + id;
    const poster = originalId === id ? '/assets/recordings/'+id+'.webp' : 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
    const timestamp = moment?.publishedAt ? `<time datetime="${moment.publishedAt}">${moment.publishedAt.slice(0,10)}</time>` : '';
    const mirrors = moment?.mirrors?.length ? `<details class="recording-mirrors"><summary>${escape(mirrorLabels[locale])}</summary>${moment.mirrors.map(m=>`<a href="${escape(m.url)}" rel="noopener noreferrer">${escape(m.id || 'Podbean')} ↗</a>`).join(' · ')}</details>` : '';
    return `<article class="recording"><a class="recording-cover" data-recording="${id}" href="${url}" aria-label="${play} · ${title}"><img width="480" height="360" loading="lazy" src="${poster}" alt=""><span aria-hidden="true">▶</span></a><small dir="auto">${credit}</small><h3>${title}</h3><a class="recording-source" href="${url}">${source} ↗</a>${timestamp}${mirrors}</article>`;
  }).join('\n');
  const links = writing.map(row => `<a href="${row[0]}"><small dir="auto">${row[1]}</small><strong>${escape(row[column])}</strong><span aria-hidden="true">↗</span></a>`).join('\n');
  const film = route === 'articles' ? '' : `<header><h2>${heading}</h2>${route === '' ? `<a href="${mediaPath}">${more} ↗</a>` : ''}</header><div class="recording-grid">${cards}</div>`;
  const section = `<section class="recording-edition${route === '' ? ' recording-edition--home' : ''}" id="recordings">${film}<h2>${columns}</h2><div class="recording-links">${links}</div></section>`;
  if (route === '') {
    const [story, chapters] = homeActions[locale];
    const [chat, talks] = serviceLabels[locale];
    const root = localRoot(locale);
    html = html.replace(/(<nav class="launch-nav"[^>]*>[\s\S]*?<\/nav>)/i, nav =>
      nav.replace(/<a href="\/(?:en\/|ru\/|ar\/)?talk\/">7YA Talk<\/a>/i,
        `<a href="${root}talk/" data-talk-entry>${escape(talks)}</a>`));
    html = html.replace(/<div class="start-here-cta">[\s\S]*?<\/section>/i, cta =>
      cta.replace(/<a class="btn" href="\/(?:en\/|ru\/|ar\/)?talk\/">[\s\S]*?<\/a>/i,
        `<a class="btn" href="${root}chat/" data-chat-entry>${escape(chat)} <span aria-hidden="true">↗</span></a>`));
    html = html.replace(/(<section class="first-person-video journey-feature")/i, '$1 id="watch-my-story" tabindex="-1"')
      .replace(/(<nav class="life-album-index")/i, '$1 id="life-chapters" tabindex="-1"');
    if (!html.includes('id="watch-my-story"') || !html.includes('id="life-chapters"')) throw new Error(`Missing homepage story targets: ${locale}`);
    html = html.replace(/(<nav class="launch-nav"[^>]*>[\s\S]*?<\/nav>)/i, nav => nav + mobileNavigation(locale));
    if (!html.includes('class="mobile-site-nav"')) throw new Error(`Missing homepage navigation: ${locale}`);
    const [caption, moreBio, filmTitle, filmBlurb, filmSource] = filmEntry[locale];
    html = html.replace(/<section class="first-person-video journey-feature"[^>]*>[\s\S]*?<\/section>/i, block =>
      block.replace(/(<section\b[^>]*>)/, start=>start.replace(/\s(?:lang|dir)="[^"]*"/g,'').replace(/>$/, ` lang="${locale}" dir="${['he','ar'].includes(locale)?'rtl':'ltr'}">`))
        .replace(/(<h2 id="first-person-video-title">)[^<]+(<\/h2>)/i,'$1'+escape(filmTitle)+'$2')
        .replace(/(<h2 id="first-person-video-title">[\s\S]*?<\/h2><p>)[^<]+(<\/p>)/i,'$1'+escape(filmBlurb)+'$2')
        .replace(/(<a href="https:\/\/www\.youtube\.com\/watch\?v=fxFAUrb1h0M"[^>]*>)[^<]+(<\/a>)/i,'$1'+escape(filmSource)+' ↗$2')
        .replace(/(<div class="actions">)[\s\S]*?(<\/div>)/i, actions =>
          actions.replace(/(<a\b[^>]*\bhref="#(personal-moments|audience-pulse|audience-voices)"[^>]*>)[^<]*(<\/a>)/gi,
            (_, open, id, close) => open + escape(storyActionLabels[locale][['personal-moments','audience-pulse','audience-voices'].indexOf(id)]) + close)));
    let updated = false;
    html = html.replace(/<section class="hero[^"]*"[^>]*\bid="home"[^>]*>[\s\S]*?<\/section>/i, hero => {
      const rawBio = hero.match(/<p class="lead">[\s\S]*?<\/p>/i)?.[0];
      const translation = localizedHomeLead[locale];
      const bio = rawBio && translation && /[\u0590-\u05ff]/u.test(rawBio)
        ? '<p class="lead"><strong>'+escape(translation[0])+'</strong><br>'+escape(translation[1])+'</p>'
        : rawBio;
      return (rawBio?hero.replace(rawBio,''):hero)
        .replace(/(<p class="source-note">)(?:<i><\/i>\s*)?[\s\S]*?(<\/p>)/i,(_,open,close)=>open+'<i></i> '+escape(caption)+close)
        .replace(/(<img\b[^>]*\bsrc="\/assets\/igor-home-portrait-20260712\.webp"[^>]*\balt=")[^"]*(")/i,(_,open,close)=>open+escape(caption)+close)

        .replace(/(<p class="eyebrow">)[^<]+(<\/p>)/i,'$1'+escape(heroKicker[locale])+'$2')
        .replace(/(<h1\b[^>]*>[\s\S]*?<\/h1>)/i, '$1<p class="mobile-home-intro">'+escape(mobileHome[locale][9])+'</p>')
        .replace(/<figcaption>[\s\S]*?<\/figcaption>/i,'<figcaption>'+escape(caption)+'</figcaption>')
        .replace(/(<div class="actions"[^>]*>)[\s\S]*?(<\/div>)/i, (_, open, close) => {
          updated = true;
          return open + `<a class="btn primary" data-home-story href="#watch-my-story">${escape(story)} <span aria-hidden="true">▶︎</span></a><a class="btn" data-home-chapters href="#life-chapters">${escape(chapters)} <span aria-hidden="true">↓</span></a>` + close
            + (bio ? '<details class="hero-bio"><summary>'+escape(moreBio)+'</summary>'+bio+'</details>' : '');
        });
    });
    if (!updated) throw new Error(`Missing homepage story actions: ${locale}`);
  }
  if (route === '') {
    const filmPattern=/<section class="first-person-video journey-feature"[^>]*>[\s\S]*?<\/section>/i;
    const chapterPattern=/<nav class="life-album-index"[^>]*>[\s\S]*?<\/nav>/i;
    const firstPerson=html.match(filmPattern)?.[0];
    if (!firstPerson || !chapterPattern.test(html)) throw new Error(`Missing documentary entry sequence: ${locale}`);
    // Reading order mirrors the invitation: hear Igor, choose a chapter, then browse the recordings.
    html=html.replace(filmPattern,'').replace(chapterPattern,chapters=>firstPerson+'\n'+chapters+'\n'+section);
  } else {
    const anchor='</section>';
    const start=html.indexOf(anchor,html.indexOf('<main'));
    if(start<0) throw new Error(`Missing edition anchor: ${locale}/${route}`);
    const pos=start+anchor.length;
    html=html.slice(0,pos)+section+html.slice(pos);
  }
  return html
    .replace('</head>','<link rel="stylesheet" href="/styles/recordings-edition.css?v=portrait-20261205"></head>')
    .replace('</body>',route === 'articles' ? '</body>' : '<script defer src="/scripts/recording-player.js?v=playback-2"></script></body>');
}
