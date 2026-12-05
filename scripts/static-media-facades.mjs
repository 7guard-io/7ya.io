import fs from 'node:fs/promises';
import path from 'node:path';

const strings = {
  he:['פתיחה במקור','הצגת נגן באתר','סגירת נגן'],
  en:['Open original','Show player here','Close player'],
  ru:['Открыть оригинал','Показать плеер','Закрыть плеер'],
  ar:['افتح المصدر','إظهار المشغّل هنا','إغلاق المشغّل']
};
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}=(["'])(.*?)\\1`, 'i'))?.[2] ?? '';
const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export function resolveStaticPlayer(value) {
  let u;
  try { u = new URL(value.replaceAll('&amp;', '&')); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
  if (u.hostname === 'www.youtube-nocookie.com') {
    // The reserved playlist path has 11 characters too. Resolve it before video IDs.
    if (u.pathname === '/embed/videoseries') {
      const list = u.searchParams.get('list');
      return /^[\w-]{10,80}$/.test(list || '')
        ? {provider:'YouTube', player:u.href, source:'https://www.youtube.com/playlist?list='+list}
        : null;
    }
    const id = u.pathname.match(/^\/embed\/([\w-]{11})$/)?.[1];
    if (id) return {provider:'YouTube', id, player:u.href, source:'https://www.youtube.com/watch?v='+id};
  }
  if (u.hostname === 'open.spotify.com' && /^\/embed\/(episode|track|show|album)\/[A-Za-z0-9]+$/.test(u.pathname)) {
    return {provider:'Spotify', player:u.href, source:u.origin+u.pathname.replace('/embed','')};
  }
  return null;
}

export async function loadLocalVideoPosters(output) {
  // Reuse existing local publisher posters before rendering a text-only facade.
  const posterById = new Map();
  for (const directory of ['personal-moments-20261204', 'recordings']) {
    const files = await fs.readdir(path.join(output,'assets',directory)).catch(error => {
      if (error.code === 'ENOENT' && directory !== 'recordings') return [];
      throw error;
    });
    for (const ext of ['jpg','webp']) {
      for (const file of files) {
        if (!/^[A-Za-z0-9_-]{11}\.(jpg|webp)$/.test(file) || !file.endsWith('.'+ext)) continue;
        posterById.set(file.slice(0,11), '/assets/'+directory+'/'+file);
      }
    }
  }
  return posterById;
}

export async function installStaticMediaFacades(output) {
  const posterById = await loadLocalVideoPosters(output);
  let total = 0;
  for (const [locale, copy] of Object.entries(strings)) {
    const [source, play, close] = copy;
    for (const route of ['', 'media', 'library', 'influence']) {
      const filename = path.join(output,locale === 'he' ? '' : locale,route,'index.html');
      const before = await fs.readFile(filename,'utf8');
      let replacements = 0;
      const after = before.replace(/<iframe\b[^>]*><\/iframe>/gi, tag => {
        const item = resolveStaticPlayer(attr(tag,'src'));
        if (!item) return tag;
        ++replacements;
        const title = attr(tag,'title').replaceAll('&amp;','&').replaceAll('&#39;',"'");
        const poster = item.id && posterById.get(item.id);
        return `<div class="seven-media-facade${poster?' seven-media-has-poster':''}" data-seven-embed="${escape(item.player)}" data-seven-player-title="${escape(title || item.provider)}" data-seven-provider="${item.provider}"><div class="seven-media-summary">${poster?`<img src="${escape(poster)}" loading="lazy" decoding="async" alt="">`:''}<div class="seven-media-text"><b>${item.provider}</b>${title?`<span dir="auto">${escape(title)}</span>`:''}</div></div><div class="seven-media-actions"><a href="${escape(item.source)}">${source} ↗</a> <button type="button" data-seven-play aria-expanded="false" data-seven-close="${close}" hidden>${play}</button></div><div class="seven-media-slot" hidden></div></div>`;
      });
      if ((route === '' || route === 'media') && replacements === 0) throw new Error('Expected media replacements on '+locale+'/'+route);
      total += replacements;
      const next = after
        .replace('</head>','<link rel="stylesheet" href="/styles/media-facades-20261204.css"></head>')
        .replace('</body>',replacements?'<script src="/scripts/media-facades-20261204.js" defer></script></body>':'</body>');
      await fs.writeFile(filename,next,'utf8');
    }
  }
  console.log('STATIC_MEDIA_FACADES: '+total+' players now have visible original-source links and opt-in embeds');
}
