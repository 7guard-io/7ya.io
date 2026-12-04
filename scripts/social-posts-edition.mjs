import fs from 'node:fs/promises';
import path from 'node:path';

// Public-source picks, not a popularity ranking. Quotes must match the existing
// public corpus exactly, and are attributed to their original publication.
const picks = [
  {id:'instagram-road-remembers-20251227', platform:'Instagram', quotes:['אגדה של בן אדם'],
    title:['הדרך זוכרת','The road remembers','Дорога помнит','الطريق يتذكّر']},
  {id:'facebook-fatherhood-statusim', platform:'Facebook', quotes:['פוסט מעולה. חזק','מהמם ומדויק!'],
    title:['אבא מושלם: זה אבא ששם','A good dad is a dad who shows up','Хороший отец — тот, кто рядом','الأب الذي يكون حاضراً']},
  {id:'linkedin-7ya-20260912', platform:'LinkedIn',
    title:['כשהאינטרנט הופך לתיעוד חיים','When the internet becomes a life record','Когда интернет становится летописью жизни','حين يصبح الإنترنت سجلاً للحياة']},
  {id:'tiktok-public-7700106827287022869', platform:'TikTok',
    title:['#7YA · 24 באוקטובר 2026','#7YA · October 24, 2026','#7YA · 24 октября 2026','#7YA · 24 أكتوبر 2026']},
  {id:'youtube-verified-UfvyxFbILHc', platform:'YouTube',
    title:['איך כוכב TikTok משנה את העולם? הרצאה בלוד','How can a TikTok creator change the world? A talk in Lod','Как автор TikTok меняет мир? Выступление в Лоде','كيف يغيّر صانع محتوى على تيك توك العالم؟ محاضرة في اللد']},
  {id:'spotify-mindset-mirror-20240102', platform:'Spotify',
    title:['שיחה עם שלומי חסטר במיינדסט','A conversation with Shlomi Haster on Mindset','Разговор со Шломи Хастером в Mindset','حوار مع شلومي هاستر في Mindset']},
  {id:'instagram-russian-identity-statusim', platform:'Instagram', quotes:['אוהבים אותך','גישה מדהימה'],
    title:['על ילדות בין שפות וזהויות','Growing up between languages and identities','Детство между языками и культурами','طفولة بين لغات وهويّات']},
  {id:'DMG-330', platform:'X',
    title:['BIZZI: הפרסום המקורי ב־X','BIZZI: the original post on X','BIZZI: оригинальная публикация в X','BIZZI: المنشور الأصلي على X']}
];
const locales = ['he','en','ru','ar'];
const copy = {
  he:['עוד מהפידים שלי','פוסטים, יצירה ותגובות תמיכה שהופיעו בשרשורים המקוריים.','פרסום שלי','פרסום חיצוני','לכל קולות הקהל'],
  en:['Across my feeds','Posts, creative work, and a few words of support from the original threads.','My post','External publication','More voices from the audience'],
  ru:['Из моих лент','Публикации, творчество и слова поддержки из исходных обсуждений.','Моя публикация','Внешняя публикация','Другие голоса аудитории'],
  ar:['من منصّاتي','منشورات وأعمال إبداعية وكلمات دعم من النقاشات الأصلية.','منشوري','نشر خارجي','المزيد من أصوات الجمهور']
};
const host = {
  Instagram:new Set(['www.instagram.com']), Facebook:new Set(['www.facebook.com']),
  LinkedIn:new Set(['www.linkedin.com']), TikTok:new Set(['www.tiktok.com']), YouTube:new Set(['www.youtube.com']),
  Spotify:new Set(['open.spotify.com']), X:new Set(['x.com'])
};
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isOwner = item => item.owned === true || /^(own|owner|owned)(\b|_)/i.test(String(item.relationship || item.ownership || ''));

export async function addSocialPostsEdition(output) {
  const read = async name => JSON.parse(await fs.readFile(path.join(output,'knowledge',name),'utf8'));
  const [social, media, ledger] = await Promise.all([
    read('social-corpus-20260918.json'), read('verified-public-media-20261204.json'), read('master-public-record-20260918.json')
  ]);
  const records = new Map([...ledger.records, ...media.records, ...social.moments].map(record => [record.id, record]));
  const urls = new Set();
  const items = picks.map(pick => {
    const item = records.get(pick.id);
    if (!item || item.platform !== pick.platform) throw new Error('Missing social edition source: '+pick.id);
    const url = new URL(item.url);
    const hasPostPath = pick.platform === 'YouTube'
      ? url.pathname === '/watch' && /^[A-Za-z0-9_-]{11}$/.test(url.searchParams.get('v') || '')
      : url.pathname.split('/').filter(Boolean).length >= 2;
    if (url.protocol !== 'https:' || url.username || url.password || !host[pick.platform].has(url.hostname) ||
      !hasPostPath || urls.has(url.href)) throw new Error('Invalid social edition source: '+pick.id);
    urls.add(url.href);
    for (const quote of pick.quotes || []) {
      if (!item.audience_reactions?.includes(quote)) throw new Error('Missing public quote: '+pick.id);
    }
    return {pick, url:url.href, owned:isOwner(item)};
  });
  for (const [i, locale] of locales.entries()) {
    const filename = path.join(output,locale === 'he' ? '' : locale,'index.html');
    const html = await fs.readFile(filename,'utf8');
    const [title,intro,owned,external,voices] = copy[locale];
    const cards = items.map(({pick,url,owned:mine}) => `<li><a href="${escape(url)}"><small>${escape(pick.platform)} · ${escape(mine ? owned : external)}</small><strong>${escape(pick.title[i])}</strong><span class="social-post-arrow" aria-hidden="true">↗</span></a>${(pick.quotes || []).map(quote => `<blockquote dir="auto" lang="he">${escape(quote)}</blockquote>`).join('')}</li>`).join('');
    const audienceAnchor = html.includes('id="audience-voices"') ? "audience-voices" : "audience-pulse";
    const section = `<div class="social-post-edition" data-social-post-edition><h2>${escape(title)}</h2><p>${escape(intro)}</p><ul>${cards}</ul><a class="social-post-more" href="#${audienceAnchor}">${escape(voices)} ↓</a></div>`;
    const target = /(<section class="recording-edition[^"]*" id="recordings">[\s\S]*?)(<\/section>)/;
    if (!target.test(html) || !html.includes(`id="${audienceAnchor}"`)) throw new Error('Missing existing editorial or audience section: '+locale);
    const next = html.replace(target,(_all,before,after)=>before+section+after)
      .replace(/(href="\/styles\/public-voices-wall-20261127\.css\?v=)3"/g,(_all,prefix)=>prefix+'4"');
    await fs.writeFile(filename,next,'utf8');
  }
  console.log('SOCIAL_POST_EDITION: '+items.length+' public posts across '+new Set(picks.map(pick => pick.platform)).size+' platforms, four localized homepages');
}
