import fs from 'node:fs/promises';
import path from 'node:path';
import { canonicalRoutes } from './site-contract.mjs';

const languages=['he','en','ru','ar'];
const visibleIds=html=>new Set([...html.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
 .matchAll(/<[a-z][^<>]*\sid\s*=\s*["']([A-Za-z][\w-]{0,95})["']/gi)].map(m=>m[1]));

export async function installLocaleSectionContinuity(output) {
 for(const route of canonicalRoutes){
  const urls=Object.fromEntries(languages.map(l=>[l,(l==='he'?'/':'/'+l+'/')+(route?route+'/':'')]));
  const files=languages.map(l=>path.join(output,urls[l].slice(1),'index.html'));
  const pages=await Promise.all(files.map(p=>fs.readFile(p,'utf8')));
  const ids=pages.map(visibleIds);
  const shared=[...ids[0]].filter(i=>ids.every(s=>s.has(i))).sort();
  const runtime=`<script data-locale-section-continuity>(()=>{const routes=${JSON.stringify(urls)},valid=new Set(${JSON.stringify(shared)}),links=[];for(const a of document.querySelectorAll('a[lang][href]')){const dest=routes[a.lang];if(!dest)continue;const u=new URL(a.getAttribute('href'),location.origin);if(u.origin===location.origin&&u.pathname===dest&&!u.search&&!u.hash)links.push([a,dest]);}const sync=()=>{let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch{}const suffix=valid.has(id)?'#'+encodeURIComponent(id):'';for(const [a,dest] of links)a.setAttribute('href',dest+suffix);};window.addEventListener('hashchange',sync);sync();})();</script>`;
  await Promise.all(files.map((file,i)=>fs.writeFile(file,pages[i].replace('</body>',runtime+'</body>'),'utf8')));
 }
}
