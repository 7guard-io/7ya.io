import fs from 'node:fs/promises';
import path from 'node:path';
import { lifePublications, albumStyle } from './life-publications.mjs';
import { serviceArchive, serviceStyle, serviceJump } from './service-archive-20261208.mjs';

const copy={
 he:['לצפות, להאזין ולגלות','חפשו סרטון, נושא, שם או שנה','חיפוש','חיפוש בארכיון הציבורי','לא נמצאו תוצאות','לא ניתן לטעון את החיפוש כרגע','לארכיון המלא','עוד מהחיים שלי','הפרסומים והתגובות','המשך הסיפור והמקורות','הרחבת הארכיון והמדיה','פתיחת המקור','תוצאות','הסיפור שלי','המדיה שלי','העשייה שלי','דברו איתי'],
 en:['Watch, listen and discover','Find a video, topic, name or year','Search','Search the public archive','No results','Search is temporarily unavailable','Full archive','More from my life','Publications and responses','More of the story and sources','Explore the full media archive','Original source','results','My story','My media','My work','Get in touch'],
 ru:['Смотреть, слушать и открывать','Найдите видео, тему, имя или год','Поиск','Поиск по публичному архиву','Нет результатов','Поиск временно недоступен','Весь архив','Больше из моей жизни','Публикации и отклики','Продолжение истории и источники','Весь медиаархив','Первоисточник','результатов','Моя история','Мои медиа','Мои проекты','Связаться'],
 ar:['شاهد واستمع واكتشف','ابحث عن فيديو أو موضوع أو اسم أو سنة','بحث','البحث في الأرشيف العام','لا توجد نتائج','البحث غير متاح مؤقتاً','الأرشيف الكامل','المزيد من حياتي','المنشورات وردود الفعل','متابعة القصة والمصادر','استكشف أرشيف الوسائط','المصدر الأصلي','نتائج','قصتي','وسائطي','أعمالي','تواصل معي']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Tokenize only HTML element boundaries. Skip comments, raw text elements and quoted attributes.
export function topLevelChildren(html){
 const token=/<!--[\s\S]*?-->|<(script|style|textarea)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<\/?[a-z][\w:-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
 const voids=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
 const result=[];let stack=[],start=0,opening='';
 for(const m of html.matchAll(token)){
  const t=m[0];if(t.startsWith('<!--'))continue;
  const name=t.match(/^<\/?([\w:-]+)/)?.[1].toLowerCase();
  if(!name)continue;
  if(t.startsWith('</')){
   if(stack.at(-1)!==name)throw Error('Unbalanced homepage element: '+name+' expected '+stack.at(-1));
   stack.pop();if(!stack.length)result.push({start,end:m.index+t.length,opening});
  }else if(m[1]||voids.has(name)||t.endsWith('/>')){
   if(!stack.length)result.push({start:m.index,end:m.index+t.length,opening:t});
  }else{
   if(!stack.length){start=m.index;opening=t;}
   stack.push(name);
  }
 }
 if(stack.length)throw Error('Unclosed homepage element: '+stack.at(-1));
 return result;
}
const style=`<style data-seven-compact-style>
.seven-compact-tools,.seven-compact-fold{box-sizing:border-box;width:min(100% - 2rem,72rem);margin:1rem auto;color:inherit;border:1px solid #7777;border-radius:14px;background:transparent}
.seven-compact-tools{padding:clamp(1rem,3vw,2rem)}.seven-compact-tools h2{font-size:clamp(1.4rem,3vw,2.1rem);margin:0 0 .7rem}.seven-compact-tools form{display:flex;gap:.6rem;flex-wrap:wrap;align-items:center}.seven-compact-tools input{min-width:0;flex:1 1 12rem;border:1px solid #888;border-radius:8px;padding:.75rem;background:#171916;color:#f5f4ef;font:inherit}.seven-compact-tools button,.seven-compact-tools a,.seven-compact-fold summary{min-height:44px;line-height:1.4}.seven-compact-tools button{padding:.6rem 1rem;border-radius:8px;border:1px solid #aaa;background:#e7e4db;color:#141613;font:inherit;cursor:pointer}.seven-compact-links{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.7rem}.seven-compact-links a{display:inline-flex;align-items:center;text-decoration:underline;text-underline-offset:4px;padding:.25rem .45rem}.seven-compact-fold summary{box-sizing:border-box;cursor:pointer;padding:.85rem 1rem;font-size:1rem;font-weight:600;display:list-item;list-style-position:inside}.seven-compact-fold:not([open])>.seven-compact-content{display:none!important}.seven-compact-results{display:grid;gap:.45rem;padding:0;list-style:none}.seven-compact-results li{border-top:1px solid #8885;padding:.6rem 0;min-width:0;overflow-wrap:anywhere}.seven-compact-results a{display:block;color:inherit}.seven-compact-results small{display:block;opacity:.8}.seven-compact-tools :focus-visible,.seven-compact-fold summary:focus-visible{outline:2px solid currentColor;outline-offset:3px}
</style>`;
function tools(locale){
 const l=copy[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 return '<section class="seven-compact-tools" data-seven-compact-tools aria-labelledby="seven-compact-title"><h2 id="seven-compact-title">'+esc(l[0])+'</h2><form data-seven-compact-search role="search"><input name="q" type="search" maxlength="120" aria-label="'+esc(l[3])+'" placeholder="'+esc(l[1])+'" required><button type="submit">'+esc(l[2])+'</button></form><p data-seven-compact-status role="status"></p><ul class="seven-compact-results" data-seven-compact-results></ul><nav class="seven-compact-links" aria-label="'+esc(l[0])+'">'+[['journey/',l[13]],['media/',l[14]],['starton/',l[15]],['contact/',l[16]],['influence/#public-impact',l[6]]].map(([r,t])=>'<a href="'+prefix+r+'">'+esc(t)+' ↗</a>').join('')+'</nav></section>';
}
function runtime(locale){
 const l=copy[locale];
 return '<script data-seven-compact-runtime>(()=>{const openHash=()=>{let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}if(!id)return;const target=document.getElementById(id);if(!target)return;let e=target;while(e){if(e.matches("details.seven-compact-fold"))e.open=true;e=e.parentElement;}requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));};addEventListener("hashchange",openHash);openHash();document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a)return;const u=new URL(a.href,location.href);if(u.pathname===location.pathname&&u.origin===location.origin&&u.hash===location.hash)openHash();});const f=document.querySelector("[data-seven-compact-search]"),list=document.querySelector("[data-seven-compact-results]"),status=document.querySelector("[data-seven-compact-status]");if(!f||!list||!status)return;let data;const norm=x=>String(x||"").normalize("NFKC").toLocaleLowerCase();const c='+JSON.stringify([l[4],l[5],l[11],l[12]]).replace(/</g,'\\u003c')+';f.addEventListener("submit",async e=>{e.preventDefault();list.replaceChildren();const q=norm(f.elements.q.value).trim();if(!q)return;status.textContent="…";try{if(!data){const r=await fetch("/knowledge/impact-archive-20261205.json");if(!r.ok)throw Error();data=(await r.json()).records;}const tokens=q.split(/\\s+/),hits=data.filter(r=>tokens.every(t=>norm([r.title,r.platform,r.date].join(" ")).includes(t)));status.textContent=hits.length+" "+c[3];if(!hits.length){status.textContent=c[0];return;}for(const r of hits.slice(0,12)){let u;try{u=new URL(r.url)}catch{continue}if(u.protocol!=="https:"||!["www.youtube.com","www.tiktok.com","www.instagram.com","www.facebook.com","youtube.com","tiktok.com","instagram.com","facebook.com","youtu.be"].includes(u.hostname))continue;const li=document.createElement("li"),a=document.createElement("a"),small=document.createElement("small");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=r.title||c[2];a.dir="auto";small.textContent=[r.platform,r.date].filter(Boolean).join(" · ");li.append(a,small);list.append(li);}}catch{status.textContent=c[1];}});})();</script>';
}

const humanCopy={
 he:['איגור ופרצקי','מהשכונה אל הבמה. מהבמה אל העשייה.','הסיפור בקולי','מוזיקה','הומור','StartOn','שאלו את איגור','AI מבוסס מקורות ציבוריים'],
 en:['Igor Vepretski','From the neighborhood to the stage. From the stage to action.','My story, in my voice','Music','Humor','StartOn','Ask Igor','AI grounded in public sources'],
 ru:['Игорь Вепрецкий','От своего района к сцене. От сцены к делу.','Моя история моим голосом','Музыка','Юмор','StartOn','Спросите Игоря','ИИ на основе публичных источников'],
 ar:['إيغور فيبريتسكي','من الحي إلى المسرح. ومن المسرح إلى العمل.','قصتي بصوتي','موسيقى','فكاهة','StartOn','اسأل إيغور','ذكاء اصطناعي يستند إلى مصادر عامة']
};
export function humanOpening(hero,locale){
 if(!hero.includes('data-first-fold-life'))return hero;
 const l=humanCopy[locale],prefix=locale==='he'?'/':'/'+locale+'/';
 const tile=(id,ext,label)=>'<a class="human-scene" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer"><img src="/assets/recordings/'+id+'.'+ext+'" width="480" height="360" decoding="async" alt=""><span>'+esc(label)+' <b aria-hidden="true">↗</b></span></a>';
 const montage='<div class="human-reel" data-human-reel>'+tile('fxFAUrb1h0M','webp',l[2])+tile('R58T4DQu33w','jpg',l[3])+tile('5qxA4hgUhV8','jpg',l[4])+'</div>';
 const extra='<div class="human-paths">'+serviceJump(locale)+'<a href="'+prefix+'starton/">'+esc(l[5])+' ↗</a><a href="'+prefix+'chat/">'+esc(l[6])+' ↗ <small>'+esc(l[7])+'</small></a></div>';
 return hero.replace('data-first-fold-life','data-first-fold-life data-human-cut="v3"')
 .replace(/(<p class="eyebrow">)[\s\S]*?(<\/p>)/,(_,a,b)=>a+'7YA · THE HUMAN CUT'+b)
 .replace(/(<h1 id="home-title">)[\s\S]*?(<\/h1>)/,(_,a,b)=>a+esc(l[0])+b)
 .replace(/(<p class="mobile-home-intro">)/, '<p class="human-deck">'+esc(l[1])+'</p>$1')
 .replace(/(<\/div>)(<figure class="portrait">)/,extra+'$1$2')
 .replace('</figure>','</figure>'+montage);
}

export function compactHomepage(html,locale){
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
 if(!main)throw Error('Missing homepage main '+locale);
 const body=main[1],children=topLevelChildren(body),l=copy[locale];
 const keep=e=>/\bid=["'](?:home|home-media-archive|viral-first|editorial-opening|visitor-path|work)["']/.test(e.opening)||/\bclass=["']yi-path["']/.test(e.opening);
 let out='',cursor=0,group=null,n=0;
 const close=()=>{if(group!==null){out+='</div></details>';group=null;}};
 for(const e of children){
  out+=body.slice(cursor,e.start);
  if(keep(e)){
   close();const isHome=/\bid=["']home["']/.test(e.opening);out+=isHome?humanOpening(body.slice(e.start,e.end),locale):body.slice(e.start,e.end);
   if(isHome)out+=serviceArchive(locale)+lifePublications(locale);
   if(/\bid=["']editorial-opening["']/.test(e.opening))out+=tools(locale);
  }else{
   if(group===null){group=n++;out+='<details class="seven-compact-fold"><summary>'+esc(l[7+Math.min(group,3)])+'</summary><div class="seven-compact-content">';}
   out+=body.slice(e.start,e.end);
  }
  cursor=e.end;
 }
 close();out+=body.slice(cursor);
 if(n<2||!out.includes('data-seven-compact-tools'))throw Error('Homepage grouping incomplete '+locale);
 return html.replace(main[0],()=>main[0].replace(body,()=>out)).replace('</head>',style+albumStyle+serviceStyle+'</head>').replace('</body>',runtime(locale)+'</body>');
}
export async function installCompactExperience(out){
 for(const locale of Object.keys(copy)){
  const file=path.join(out,locale==='he'?'':locale,'index.html');
  await fs.writeFile(file,compactHomepage(await fs.readFile(file,'utf8'),locale));
 }
}
