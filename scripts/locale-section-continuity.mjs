import fs from 'node:fs/promises';
import path from 'node:path';
import { canonicalRoutes } from './site-contract.mjs';

const languages=['he','en','ru','ar'];
const visibleIds=html=>new Set([...html.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
 .matchAll(/<[a-z][^<>]*\sid\s*=\s*["']([A-Za-z][\w-]{0,95})["']/gi)].map(m=>m[1]));


const albumCopy = {
 en: ['Life album · Eight chapters','Turn the pages, not just scroll.','Choose a chapter to return to a moment, a project or an original source.','Current chapter','Life album chapter map',['Beginning','Moments','Resonance','Journey','Work','Creations','Archive','Next chapter']],
 ru: ['Альбом жизни · Восемь глав','Не прокручивайте — листайте.','Выберите главу, чтобы вернуться к моменту, проекту или первоисточнику.','Текущая глава','Карта глав альбома жизни',['Начало','Моменты','Отклик','Путь','Дела','Творчество','Архив','Следующая глава']],
 ar: ['ألبوم الحياة · ثمانية فصول','تصفّح الفصول بدلاً من التمرير.','اختر فصلاً للعودة إلى لحظة أو عمل أو مصدر أصلي.','الفصل الحالي','خريطة فصول ألبوم الحياة',['البداية','لحظات','الأثر','المسيرة','العمل','الإبداعات','الأرشيف','الفصل التالي']]
};

// Scope copy changes to the eight-chapter navigation; preserve IDs,
// hrefs, behavior hooks and all original publication text.
export function localizeAlbumNavigation(html, locale) {
 const copy=albumCopy[locale];
 if(!copy)return html;
 const [eyebrow,title,intro,current,label,chapters]=copy;
 return html.replace(/<nav\b(?=[^>]*\bdata-life-album-index(?:\s|=|>))[^>]*>[\s\S]*?<\/nav>/i,nav=>{
  let index=0;
  const localized=nav
   .replace(/^(<nav\b[^>]*\saria-label=)["'][^"']*["']/i,(_,p)=>p+'"'+label+'"')
   .replace(/(<p\b[^>]*class=["']life-album-index-eyebrow["'][^>]*>)[\s\S]*?(<\/p>)/i,(_,a,b)=>a+eyebrow+b)
   .replace(/(<h2\b[^>]*>)[\s\S]*?(<\/h2>)/i,(_,a,b)=>a+title+b)
   .replace(/(<p\b[^>]*class=["']life-album-index-intro["'][^>]*>)[\s\S]*?(<\/p>)/i,(_,a,b)=>a+intro+b)
   .replace(/(<p\b[^>]*class=["']life-album-index-current["'][^>]*>\s*<span>)[\s\S]*?(<\/span>)/i,(_,a,b)=>a+current+b)
   .replace(/(<strong\b[^>]*\bdata-life-album-current[^>]*>)[\s\S]*?(<\/strong>)/i,(_,a,b)=>a+'01 / 08 · '+chapters[0]+b)
   .replace(/(<span\b[^>]*class=["']life-album-chapter-name["'][^>]*>)[\s\S]*?(<\/span>)/gi,(match,a,b)=>index<chapters.length?a+chapters[index++]+b:match)
   .replace(/(<[^>]*\brole=["']progressbar["'][^>]*\baria-label=)["'][^"']*["']/i,(_,a)=>a+'"'+current+'"');
  // Do not partially rewrite a different chapter structure.
  return index===chapters.length?localized:nav;
 });
}

export async function installLocaleSectionContinuity(output) {
 for(const route of canonicalRoutes){
  const urls=Object.fromEntries(languages.map(l=>[l,(l==='he'?'/':'/'+l+'/')+(route?route+'/':'')]));
  const files=languages.map(l=>path.join(output,urls[l].slice(1),'index.html'));
  const pages=(await Promise.all(files.map(p=>fs.readFile(p,'utf8')))).map((html,i)=>route===''?localizeAlbumNavigation(html,languages[i]):html);
  const ids=pages.map(visibleIds);
  const shared=[...ids[0]].filter(i=>ids.every(s=>s.has(i))).sort();
  const runtime=`<script data-locale-section-continuity>(()=>{const routes=${JSON.stringify(urls)},valid=new Set(${JSON.stringify(shared)}),links=[];for(const a of document.querySelectorAll('a[lang][href]')){const dest=routes[a.lang];if(!dest)continue;const u=new URL(a.getAttribute('href'),location.origin);if(u.origin===location.origin&&u.pathname===dest&&!u.search&&!u.hash)links.push([a,dest]);}const sync=()=>{let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch{}const suffix=valid.has(id)?'#'+encodeURIComponent(id):'';for(const [a,dest] of links)a.setAttribute('href',dest+suffix);};window.addEventListener('hashchange',sync);sync();})();</script>`;
  await Promise.all(files.map((file,i)=>fs.writeFile(file,pages[i].replace('</body>',runtime+'</body>'),'utf8')));
 }
}
