import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {topLevelChildren} from './compact-personal-experience.mjs';
const ids=['longboard-city-evening','longboard-wood-detail','longboard-street-perspective'];
const copy={
 he:{title:'בלי חליפה. בלי במה.',lead:'לילה אחד על הלונגבורד. שלושה פריימים מהפרסום האישי שמתאר את האגם האקולוגי בפתח תקווה, לא מתוך כתבה או קמפיין.',note:'ארכיון הפרסומים של איגור באינסטגרם · 21.10.2025 הוא תאריך הפרסום, לא בהכרח הצילום. כתובת הפוסט לא אומתה. הפריים העירוני חתוך לשמירה על פרטיות.',link:'לשלושת הרגעים המקוריים',culture:'גם תרבות רחוב היא חלק מהסיפור'},
 en:{title:'No suit. No stage.',lead:'A night with the longboard. Three frames from Igor’s personal post describing Eco-Lake in Petah Tikva, not from a press story or campaign.',note:'Igor’s Instagram post archive · 21 October 2025 is the publication date, not necessarily the capture date. The original post URL is unverified. The city frame is cropped for privacy.',link:'Explore the three original frames',culture:'Street culture is part of the story, too'},
 ru:{title:'Без костюма. Без сцены.',lead:'Вечер с лонгбордом. Три кадра из личной публикации Игоря об экологическом озере в Петах-Тикве, а не из статьи или кампании.',note:'Архив публикаций Игоря в Instagram · 21.10.2025 — дата публикации, а не обязательно съёмки. Ссылка на пост не подтверждена. Городской кадр обрезан для приватности.',link:'Три оригинальных кадра',culture:'Уличная культура — тоже часть истории'},
 ar:{title:'بلا بدلة. بلا منصة.',lead:'ليلة مع لوح التزلج. ثلاث صور من منشور إيغور الشخصي عن البحيرة البيئية في بيتاح تكفا، لا من تقرير صحفي أو حملة.',note:'أرشيف منشورات إيغور على إنستغرام · 21.10.2025 تاريخ النشر وليس بالضرورة تاريخ التصوير. لم يُتحقق من رابط المنشور. اقتُصت صورة المدينة لحماية الخصوصية.',link:'استكشف الصور الأصلية الثلاث',culture:'ثقافة الشارع جزء من القصة أيضاً'}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=`
.street-life{box-sizing:border-box;width:calc(100% - 28px);max-width:1160px;margin:22px auto 32px!important;padding:clamp(15px,3vw,30px)!important;background:#eee9de!important;color:#20241d!important;border-radius:12px;border:1px solid #b6ab96;scroll-margin-top:100px;min-width:0}.street-life h2{font-size:clamp(1.8rem,4.5vw,3.4rem)!important;line-height:1.08!important;letter-spacing:-.025em;color:#20241d!important;margin:.4rem 0!important}.street-life p{color:#383d32!important;line-height:1.65!important;font-size:1rem!important;margin:.6rem 0!important;max-width:80ch}.street-life small{display:block;color:#455641!important;font-weight:700;font-size:.85rem}.street-triptych{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) minmax(0,1.25fr);gap:8px;margin:15px 0}.street-triptych figure{margin:0!important;min-width:0;max-width:none!important}.street-triptych a,.street-life-preview figure>a{display:block;min-width:0;background:#1c211b;border-radius:6px;overflow:hidden}.street-triptych img{display:block;width:100%!important;height:clamp(150px,27vw,365px)!important;object-fit:contain!important;filter:none!important;object-position:center}.street-triptych figcaption{font-size:.8rem;color:#42483a!important;line-height:1.4;margin-top:6px!important}.street-life-preview{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:18px;align-items:center}.street-life-preview>div{min-width:0}.street-life-preview figure{margin:0!important}.street-life-preview img{width:100%!important;height:auto!important;max-height:320px!important;object-fit:contain!important;filter:none!important;display:block}.street-life a.street-link{display:inline-flex;align-items:center;min-height:44px;color:#344b2d!important;font-weight:700;text-decoration:underline!important;overflow-wrap:anywhere}.street-life a:focus-visible{outline:3px solid #486140;outline-offset:3px}@media(max-width:640px){.street-life{width:calc(100% - 16px);padding:13px!important}.street-triptych{grid-template-columns:repeat(2,minmax(0,1fr))}.street-triptych figure:first-child{grid-column:1/-1}.street-triptych figure:first-child img{height:min(92vw,400px)!important}.street-triptych img{height:160px!important}.street-life-preview{grid-template-columns:1fr}}
`;
export async function installStreetCultureArchive(output,root=process.cwd()){
 const registry=JSON.parse(await fs.readFile(path.join(root,'data/public-media.json'),'utf8'));
 const rows=ids.map(id=>{const m=registry.records.filter(x=>x.id===id);if(m.length!==1)throw Error('Street media identity '+id);const r=m[0];if(r.rights!=='owned'||r.date!=='2025-10-21'||r.date_type!=='publication'||r.representation!=='original-archive-photograph'||!r.src.startsWith('/assets/instagram-archive-20270102/'))throw Error('Street media source '+id);return r;});
 for(const r of rows){const b=await fs.readFile(path.join(output,r.src.slice(1)));if(createHash('sha256').update(b).digest('hex')!==r.sha256)throw Error('Street media integrity '+r.id);}
 await fs.writeFile(path.join(output,'styles/street-culture-archive-20270102.css'),css);
 for(const [locale,t] of Object.entries(copy)){
  const prefix=locale==='he'?'':'/'+locale;
  const figure=(r,href=r.src)=>'<figure><a href="'+esc(href)+'"><img src="'+esc(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+esc(r['caption_'+locale])+'" loading="lazy" decoding="async"></a><figcaption>'+esc(r['caption_'+locale])+'</figcaption></figure>';
  for(const route of ['journey','music']){
   const f=path.join(output,locale==='he'?'':locale,route,'index.html'),h=await fs.readFile(f,'utf8');
   const m=h.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);
   if(!m||h.includes('id="street-life"')||!h.includes('</head>'))throw Error('Street mount '+locale+'/'+route);
   const children=topLevelChildren(m[2]);const first=children[0];if(!first)throw Error('Street no hero '+route);
   const detail=prefix+'/journey/#street-life';
   const section=route==='journey'?'<section class="street-life" id="street-life" aria-labelledby="street-title"><small>21.10.2025 · 7YA / ARCHIVE</small><h2 id="street-title">'+esc(t.title)+'</h2><p>'+esc(t.lead)+'</p><div class="street-triptych">'+rows.map(r=>figure(r)).join('')+'</div><p>'+esc(t.note)+'</p></section>':'<section class="street-life street-life-preview" id="street-life" aria-labelledby="street-title">'+figure(rows[1],detail)+'<div><small>21.10.2025 · 7YA / ARCHIVE</small><h2 id="street-title">'+esc(t.culture)+'</h2><p>'+esc(t.lead)+'</p><a class="street-link" href="'+detail+'">'+esc(t.link)+' ↗</a></div></section>';
   await fs.writeFile(f,h.replace(m[0],()=>m[1]+m[2].slice(0,first.end)+section+m[2].slice(first.end)+m[3]).replace('</head>','<link rel="stylesheet" href="/styles/street-culture-archive-20270102.css">\n</head>'));
  }
 }
 console.log('STREET_CULTURE_ARCHIVE: 3 new verified original derivatives; 4 localized photo essays and 4 culture links.');
}
