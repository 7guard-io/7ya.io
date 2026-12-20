import { editIntroduction } from './story-intros.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { renderGlobalRss } from './public-feed-subscription.mjs';
import { topLevelChildren } from './compact-personal-experience.mjs';
import { viralFront } from './viral-front-20261213.mjs';

const languages = ['he', 'en', 'ru', 'ar'];
const discovery = {
  he:['נוספו לגלריה','העתקת קישור','הקישור הועתק','כתבות וראיונות'],
  en:['Recently added','Copy link','Link copied','Press & interviews'],
  ru:['Недавно добавлены','Скопировать ссылку','Ссылка скопирована','Пресса и интервью'],
  ar:['أُضيفت مؤخرًا','نسخ الرابط','تم نسخ الرابط','صحافة ومقابلات']
};
const topics = {
  roots: ['שורשים ומסעות', 'Roots & journeys', 'Корни и путешествия', 'الجذور والرحلات'],
  starton: ['נוער ו־StartOn', 'Youth & StartOn', 'Молодёжь и StartOn', 'الشباب وStartOn'],
  studio: ['מאחורי הקלעים', 'Behind the scenes', 'За кулисами', 'خلف الكواليس'],
  humor: ['הומור', 'Humor', 'Юмор', 'فكاهة'],
  learning: ['לימודים ומחשבות', 'Learning & ideas', 'Учёба и мысли', 'التعلّم والأفكار']
};
const editions = {
  he: ['במילים שלי', 'הכול', 'חיפוש בסרטונים', 'הקודם', 'הבא', 'לצפייה כאן', 'סגירה', 'לסרטון המקורי', 'אין התאמות. נסו נושא אחר.', 'לכל הסרטונים', 'ניקוי', 'עוד מהדרך', 'מקורות, פרסומים ותגובות', 'כלים, כתבות וקישורים', 'כל הסרטונים בנושא', 'לשיחה איתי', 'לערוץ הקהילה'],
  en: ['In my own words', 'All', 'Search these films', 'Previous', 'Next', 'Watch here', 'Close', 'Watch on YouTube', 'No matches. Try another topic.', 'All films', 'Clear', 'More of my story', 'Sources, posts and responses', 'Tools, press and links', 'Explore this topic', 'Contact me', 'Community channel'],
  ru: ['Моими словами', 'Все', 'Поиск по видео', 'Назад', 'Далее', 'Смотреть здесь', 'Закрыть', 'Смотреть на YouTube', 'Ничего не найдено. Выберите другую тему.', 'Все видео', 'Сбросить', 'Продолжение истории', 'Источники, публикации и отклики', 'Инструменты, статьи и ссылки', 'Все видео по теме', 'Связаться со мной', 'Канал сообщества'],
  ar: ['بكلماتي', 'الكل', 'ابحث في المقاطع', 'السابق', 'التالي', 'شاهد هنا', 'إغلاق', 'شاهد على يوتيوب', 'لا توجد نتائج. جرّب موضوعًا آخر.', 'جميع المقاطع', 'مسح', 'المزيد من قصتي', 'المصادر والمنشورات والتعليقات', 'أدوات ومقالات وروابط', 'استكشف الموضوع', 'تواصل معي', 'قناة المجتمع']
};
// Context is editorial. Never infer it from a hashtag, popularity or upload date.
const paths = {
  '': Object.keys(topics),
  journey: ['roots', 'starton'],
  starton: ['starton'],
  media: ['studio', 'humor'],
  'igor-vepretski': ['roots', 'learning'],
  create: ['studio', 'learning'],
  talk: ['learning', 'starton'],
  speaker: ['learning', 'roots'],
  library: ['learning', 'roots', 'studio'],
  influence: ['humor', 'studio']
};
const connections = {
  roots: ['journey', 'origin'], starton: ['starton', 'starton'], studio: ['media', 'music'],
  humor: ['media', 'voice'], learning: ['library', 'research']
};
const esc = s => String(s).replace(/[&<>"']/g, a => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const readJSON = async file => JSON.parse(await readFile(file, 'utf8'));

// A second, explicit visual review is required even for a record in the published index.
// Never copy captions, provider HTML, arbitrary asset URLs or the working manifest to the browser.
export function reviewedFilms(catalog, selections) {
  const ids = new Set(), hashes = new Set();
  return selections.map(entry => {
    const {id, topic, titles, poster_sha256:hash, reviewed_on:review, published_at:published} = entry;
    const url = 'https://www.youtube.com/watch?v=' + id;
    const rows = catalog.filter(r => r.id === id && r.platform === 'YouTube');
    const row = rows[0];
    if (!/^[\w-]{11}$/.test(id) || !Object.hasOwn(topics,topic) || rows.length !== 1 ||
        row.url !== url || typeof row.title !== 'string' || !row.title.trim() || row.owner !== true || row.media?.embed !== 'https://www.youtube-nocookie.com/embed/'+id ||
        row.media?.poster !== 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg' ||
        row.archive_only || row.political || row.private || row.owned === false ||
        entry.publisher !== 'Igor Vepretski' || entry.rights !== 'public-embed' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(review) || new Date(review).toISOString().slice(0,10)!==review ||
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/.test(published) ||
        !Number.isFinite(Date.parse(published)) || published.slice(0,10)>review ||
        !/^[a-f0-9]{64}$/.test(hash) || hashes.has(hash) || ids.has(id) ||
        languages.some(l => typeof titles?.[l] !== 'string' || !titles[l].trim())) {
      throw Error('Invalid or duplicate story film ' + id);
    }
    ids.add(id);
    hashes.add(hash);
    return {id, topic, titles, url, published, review, original:row.title, image:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'};
  });
}

function reel(locale, route, films) {
  const c = editions[locale], index = languages.indexOf(locale);
  const [added, copy, copied, press] = discovery[locale];
  const prefix = locale === 'he' ? '/' : '/' + locale + '/';
  const selected = films.filter(f => paths[route].includes(f.topic));
  const filters = paths[route].map(topic => `<button type="button" data-film-filter="${topic}" aria-pressed="false">${esc(topics[topic][index])}</button>`).join('');
  const sequence = ['צפייה ברצף','Play in order','Смотреть подряд','تشغيل متتابع'][index];
  const sources = ['לסרטונים המקוריים','Original videos','Оригиналы видео','المقاطع الأصلية'][index];
  const batch = films.map(f=>f.review).sort().at(-1);
  const count = selected.filter(f=>f.review===batch).length;
  const fresh = count && count < selected.length
    ? `<button type="button" data-film-filter="latest" aria-pressed="false">${added} (${count})</button>` : '';
  const cards = selected.map(({topic, titles, id, url, image, published, original, review}) => {
    const [destination, chapter] = connections[topic];
    const next = prefix + (route === destination ? '#life-media-' + chapter : destination + '/');
    const title = esc(titles[locale]);
    // Index words from approved public titles only. Never use HTML or descriptions from a provider.
    const terms = [...new Set([original, ...Object.values(titles), ...topics[topic]].join(' ')
      .replace(/['’׳״"“”]/g,'').match(/[\p{L}\p{M}\p{N}]+/gu))].join(' ');
    return `<article class="iv-film" data-film-id="${id}" data-film-topic="${topic}" data-film-terms="${esc(terms)}"${review===batch?' data-added':''} id="film-${id}">
      <div class="iv-poster">
        <img src="${image}" alt="" width="480" height="360" decoding="async" loading="lazy" referrerpolicy="no-referrer">
        <time datetime="${esc(published)}">${esc(['פורסם','Published','Публикация','تاريخ النشر'][index])} · <bdi dir="ltr">${published.slice(0,10)}</bdi></time>
        <h3>${title}</h3>
        <button type="button" data-film-play hidden aria-label="${esc(c[5])} · ${title}"><span class="iv-play-symbol" aria-hidden="true"></span></button>
      </div>
      <div class="iv-film-source"><a class="iv-original" href="${url}" target="_blank" rel="noopener noreferrer" dir="ltr" aria-label="${esc(c[7])} · ${title}">YouTube ↗︎</a>
        <a data-film-link hidden href="${prefix}#film-${id}" aria-label="${copy} · ${title}">${copy}</a>
      </div>
      <div class="iv-film-links"><a href="${next}">${esc(topics[topic][index])} ↗︎</a></div>
    </article>`;
  }).join('');
  return `<section id="story-films" class="iv-reel" data-films aria-labelledby="film-heading" dir="${index===0 || index===3?'rtl':'ltr'}">
    <div class="iv-reel-head"${fresh?' id="new-films"':''}><h2 id="film-heading">${esc(c[route?11:0])}</h2>
    <div class="iv-stepper" hidden><button type="button" data-prev aria-label="${esc(c[3])}" aria-controls="film-strip">‹</button><output aria-live="polite" dir="ltr"></output><button type="button" data-next aria-label="${esc(c[4])}" aria-controls="film-strip">›</button></div></div>
    <div class="iv-filters" hidden>
      <div role="group" aria-labelledby="film-heading"><button type="button" data-film-filter="" aria-pressed="true">${esc(c[1])}</button>${fresh}${paths[route].length>1?filters:''}</div>
      <div class="iv-search"><label><input type="search" dir="auto" aria-label="${esc(c[2])}" placeholder="${esc(c[2])}" maxlength="80" autocomplete="off"></label>
        <button type="button" data-sequence hidden><span class="iv-play-symbol" aria-hidden="true"></span> <span>${sequence}</span></button></div>
    </div>
    <p role="status" data-film-empty hidden>${esc(c[8])} <button type="button" data-reset>${esc(c[10])}</button></p>
    <div role="status" data-link-status data-copied="${copied}"></div>
    <input type="text" dir="ltr" data-link-field aria-label="${copy}" readonly hidden>
    <div id="film-strip" class="iv-strip" tabindex="0" role="group" aria-labelledby="film-heading">${cards}</div>
    <div class="iv-reel-foot">${route?`<a href="${prefix}#story-films">${esc(c[9])} ↗︎</a>`:`<a href="${prefix}contact/">${esc(c[15])} ↗︎</a>`}
      ${route?'':`<a href="#press-preview">${press} ↓</a>`}
      <a href="https://t.me/igor7vepretski" target="_blank" rel="noopener noreferrer">${esc(c[16])} ↗︎</a><a href="/feeds/films.xml">RSS</a></div>
    <dialog aria-labelledby="screen-title"><div class="iv-dialog-head"><strong id="screen-title"></strong><button data-close type="button">${esc(c[6])} ×</button></div>
      <div data-screen></div><div class="iv-dialog-foot"><details data-queue hidden><summary>${sources}</summary><ol></ol></details><a data-original target="_blank" rel="noopener noreferrer">${esc(c[7])} ↗︎</a><button type="button" data-advance>${esc(c[4])} →</button></div></dialog>
  </section>`;
}

const navigation = {
  he: ['הסיפור שלי','העשייה','נושאים','מדיה','דברו איתי','סרטונים'],
  en: ['My story','My work','Topics','Media','Contact me','Films'],
  ru: ['Моя история','Проекты','Темы','Медиа','Связаться','Видео'],
  ar: ['قصتي','عملي','المواضيع','الإعلام','تواصل معي','المقاطع']
};
function homeNavigation(html,locale) {
  const prefix = locale==='he' ? '/' : '/'+locale+'/';
  const t = navigation[locale];
  const links = ['#watch-my-story',prefix+'starton/','#life-media-route',prefix+'media/',prefix+'contact/'];
  const actions = links.map((href,i)=>`<a${i===4?' class="launch-nav-cta"':''} href="${href}">${t[i]}</a>`);
  const direct = `<a class="iv-films-link" href="#story-films">${t[5]}</a>`;
  // Leave the native language switcher, brand, menu, existing deep links and chat entry intact.
  return html.replace(/(<nav class="launch-nav"[^>]*>\s*<a class="launch-brand"[^>]*>[^<]*<\/a>)[\s\S]*?(<span class="launch-languages")/,
    (_,brand,languages)=>brand+actions.slice(0,-1).join('')+direct+actions.at(-1)+languages)
    .replace(/(<a class="mobile-site-brand"[^>]*>[\s\S]*?<\/a>)/, brand=>brand+direct);
}

const routeOpeningMedia = {media:'portfolio-s6aTBikwhKk', library:'portfolio-R_zfXdJ5URU'};
const sourceAction={"he":"\u05dc\u05e6\u05e4\u05d9\u05d9\u05d4 \u05d1\u05de\u05e7\u05d5\u05e8","en":"Watch the original","ru":"\u0421\u043c\u043e\u0442\u0440\u0435\u0442\u044c \u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b","ar":"\u0634\u0627\u0647\u062f \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u0623\u0635\u0644\u064a"};
function openingMedia(hero, route, locale, records) {
  const id=routeOpeningMedia[route]; if(!id)return hero;
  const r=records.find(item=>item.id===id);
  if(!r || r.representation!=='original-publication-poster' || !r.src.startsWith('/assets/') || !r['caption_'+locale] || !/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(r.source))throw Error('Invalid reviewed opening media: '+id);
  const cap=esc(r['caption_'+locale]);
  const figure='<figure class="iv-route-opening" data-opening-media="'+esc(id)+'"><a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+cap+'" decoding="async" fetchpriority="high"><figcaption><strong>'+cap+'</strong><span>'+esc(sourceAction[locale])+' &#8599;</span></figcaption></a></figure>';
  return hero.replace('</section>',figure+'</section>');
}

export async function installStoryFilms(out) {
  const [catalog,selection,media] = await Promise.all([
    readJSON(path.join(out, 'knowledge/impact-archive-20261205.json')),
    readJSON('data/reviewed-story-films.json'),
    readJSON('data/public-media.json')
  ]);
  const films = reviewedFilms(catalog.records, selection.records);
  const byDate = [...films].sort((a,b)=> Date.parse(b.published)-Date.parse(a.published));
  const rss = renderGlobalRss({key:'films',route:'media',labels:['','Igor Vepretski on film'],
    items:byDate.map(f=>['film-'+f.id, f.titles.en])}, {items:byDate.map(f=>({id:'film-'+f.id, title:f.original,url:f.url,publishedAt:f.published}))});
  await writeFile(path.join(out,'feeds','films.xml'),rss);
  for (const locale of languages) for (const route of [...Object.keys(paths),'contact']) {
    const file = path.join(out, locale === 'he' ? '' : locale, route, 'index.html');
    const html = await readFile(file,'utf8');
    if (html.includes('data-films ') || html.includes('data-iv-intro')) continue;
    const main = html.match(/(<main\b[^>]*>)([\s\S]*?)<\/main>/i);
    if (!main) throw Error('Missing main for '+file);
    const children = topLevelChildren(main[2]);
    let next;
    if (route) {
      // Move a complete section so that headings and actions remain together.
      const intro = children.find(c=>/<h1\b/.test(main[2].slice(c.start,c.end)));
      if (!intro) throw Error('Missing page title '+file);
      const hero = openingMedia(editIntroduction(main[2].slice(intro.start,intro.end),route,locale),route,locale,media.records)
        .replace(/^<section\b/,'<section data-iv-intro');
      const others = main[2].slice(0,intro.start) + main[2].slice(intro.end);
      let list = '';
      if (paths[route]) {
        const localFilms = films.filter(f=>!html.includes('href="'+f.url+'"'));
        if (!localFilms.some(f=>paths[route].includes(f.topic))) throw Error('Empty selection for '+file);
        list = reel(locale,route,localFilms);
      }
      const tools = routeOpeningMedia[route] ? '<div class="iv-reader-tools" data-iv-reader-tools></div>' : '';
      next = html.replace(main[0],()=>main[1]+hero+tools+list+others+'</main>');
      if (!list) {await writeFile(file,next);continue;}
    } else {
      const portal = children.find(c=>c.opening.includes('class="life-visitor-routes"'));
      if (!portal) throw Error('Missing visitor navigation '+file);
      const mount = main.index + main[1].length + portal.end;
      // Bring the existing publisher list out of the nested archive, preserving its anchor and links.
      const press = html.match(/<div role="region"[^>]* data-press-archive><h2 id="press-preview">[\s\S]*?<\/div>/);
      if (!press || press.index < mount) throw Error('Missing press preview in '+file);
      next = html.slice(0,mount) + reel(locale,route,films) + press[0] + viralFront(locale) +
        html.slice(mount,press.index) + html.slice(press.index+press[0].length);
      // Put the second, much longer versions of the press and distribution lists
      // behind native disclosures. Retain every historical ID for hash navigation.
      const body = next.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
      let content = body[1];
      for (const child of topLevelChildren(content).reverse()) {
        const label = child.opening.includes('id="viral-first"') ? 12
          : child.opening.includes('id="editorial-opening"') ? 13 : 0;
        if (!label) continue;
        const panel = '<details class="iv-archive"><summary>'+esc(editions[locale][label])+'</summary>' +
          content.slice(child.start,child.end) + '</details>';
        content = content.slice(0,child.start)+panel+content.slice(child.end);
      }
      next = homeNavigation(next.replace(body[1],()=>content),locale);
    }
    await writeFile(file, next.replace('</head>', '<link rel="stylesheet" href="/styles/story-films.css?v=5"><link rel="alternate" type="application/rss+xml" title="Igor Vepretski · YouTube" href="/feeds/films.xml"></head>')
      .replace('</body>', '<script type="module" src="/scripts/story-films.js?v=3"></script></body>'));
  }
}
