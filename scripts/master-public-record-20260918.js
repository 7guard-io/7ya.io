(()=>{const grid=document.getElementById('masterPublicGrid');if(!grid)return;
const q=document.getElementById('masterPublicSearch'),buttons=[...document.querySelectorAll('[data-master-filter]')],shown=document.getElementById('masterPublicShown'),load=document.getElementById('masterPublicMore');
const lang=(document.documentElement.lang||'he').toLowerCase().split('-')[0];
const copy={
 he:{record:'רשומה',undated:'תאריך לא הושלם',civic:'ארכיון אזרחי / פוליטי',life:'אלבום חיים',source:'למקור ↗',ledger:'רשומת מאגר',more:'טען עוד',fail:'מאגר החיים המלא לא נטען כרגע.',verified:'מקור מאומת',snapshot:'צילום מצב מתועד',publicUrl:'מקור ציבורי',media:'מדיה / תוכן'},
 en:{record:'Record',undated:'Date unresolved',civic:'Civic / political archive',life:'Life album',source:'Open source ↗',ledger:'Ledger record',more:'Load more',fail:'The full life archive is unavailable right now.',verified:'Verified source',snapshot:'Dated snapshot',publicUrl:'Public source',media:'Media / content'},
 ru:{record:'Запись',undated:'Дата не определена',civic:'Гражданский / политический архив',life:'Альбом жизни',source:'Открыть источник ↗',ledger:'Запись реестра',more:'Показать ещё',fail:'Полный архив жизни сейчас недоступен.',verified:'Проверенный источник',snapshot:'Зафиксированный снимок',publicUrl:'Открытый источник',media:'Медиа / контент'},
 ar:{record:'سجل',undated:'التاريخ غير محدد',civic:'أرشيف مدني / سياسي',life:'ألبوم الحياة',source:'فتح المصدر ↗',ledger:'سجل الأرشيف',more:'تحميل المزيد',fail:'أرشيف الحياة الكامل غير متاح حالياً.',verified:'مصدر موثّق',snapshot:'لقطة مؤرّخة',publicUrl:'مصدر عام',media:'وسائط / محتوى'}
 }[lang]||null;
const c=copy||{record:'Record',undated:'Date unresolved',civic:'Civic / political archive',life:'Life album',source:'Open source ↗',ledger:'Ledger record',more:'Load more',fail:'The full archive is unavailable right now.',verified:'Verified source',snapshot:'Dated snapshot',publicUrl:'Public source',media:'Media / content'};
const locale=lang==='he'?'he-IL':lang==='ru'?'ru-RU':lang==='ar'?'ar':'en-US';
let all=[],filter='all',limit=60;
const metricLabelsByLang={
 he:{views:'צפיות',reach:'חשיפה',likes_reactions:'לייקים / תגובות־רגש',comments:'תגובות',shares:'שיתופים',saves:'שמירות',other_interactions:'אינטראקציות'},
 en:{views:'views',reach:'reach',likes_reactions:'likes/reactions',comments:'comments',shares:'shares',saves:'saves',other_interactions:'interactions'},
 ru:{views:'просмотров',reach:'охват',likes_reactions:'лайков/реакций',comments:'комментариев',shares:'репостов',saves:'сохранений',other_interactions:'взаимодействий'},
 ar:{views:'مشاهدة',reach:'وصول',likes_reactions:'إعجابات/تفاعلات',comments:'تعليقات',shares:'مشاركات',saves:'حفظ',other_interactions:'تفاعلات'}
};
const metricLabels=metricLabelsByLang[lang]||metricLabelsByLang.en;
function humanStatus(raw){
 const s=String(raw||'').trim();
 if(!s||s==='ledger')return c.ledger;
 if(/^(?:PUBLIC_VIEW_COUNTER_FOUND|COUNTER_FOUND|LISTING_COUNTER_CAPTURED|SNAPSHOT)$/i.test(s))return c.snapshot;
 if(/^(?:VERIFIED|VERIFIED_MULTI_NODE|VERIFIED_MIXED_EXTERNAL|WEB_VERIFIED)$/i.test(s))return c.verified;
 if(/^public-url$/i.test(s))return c.publicUrl;
 if(/UNRESOLVED/i.test(s))return c.undated;
 return s.replaceAll('_',' ').toLowerCase().replace(/^./,ch=>ch.toUpperCase());
}
function humanYear(y){const s=String(y||'').trim();return !s||/UNRESOLVED/i.test(s)?c.undated:s}
function humanObject(o){const s=String(o||'').trim();if(!s)return c.life;if(/^MEDIA\s*\/\s*CONTENT$/i.test(s))return c.media;return s}
function searchable(r){return [r.id,r.year,r.date,r.object_type,r.relationship,r.platform,r.publisher,r.title,r.capacity,r.verification].join(' ').toLowerCase()}
function matches(r){const s=(q?.value||'').trim().toLowerCase();if(s&&!searchable(r).includes(s))return false;if(filter==='all')return true;if(filter==='metrics')return Object.values(r.metrics||{}).some(v=>Number(v)>0);if(filter==='public-url')return !!r.url;if(filter==='archive')return !!r.archive_only;return r.platform===filter}
function timeKey(r){const y=/^\d{4}$/.test(r.year||'')?Number(r.year):0;const ck=/^\d{8}$/.test(r.chronology||'')&&r.chronology!=='99999999'?Number(r.chronology):0;return ck||y*10000}
function card(r){const el=document.createElement(r.url?'a':'div');el.className='master-record-card';if(r.url){el.href=r.url;el.target='_blank';el.rel='noreferrer'}el.dataset.platform=r.platform||'';el.dataset.political=String(!!r.political);
const meta=document.createElement('small');meta.textContent=[r.platform||c.record,humanYear(r.year),r.political?c.civic:humanObject(r.object_type)].join(' · ');el.append(meta);
const h=document.createElement('h3');h.textContent=r.title||r.id;el.append(h);
const p=document.createElement('p');p.textContent=[r.publisher,r.relationship].filter(Boolean).join(' · ');el.append(p);
const ms=Object.entries(r.metrics||{}).filter(([,v])=>Number.isFinite(Number(v))&&Number(v)>0);if(ms.length){const wrap=document.createElement('div');wrap.className='record-metrics';ms.slice(0,5).forEach(([k,v])=>{const s=document.createElement('span');s.textContent=Number(v).toLocaleString(locale)+' '+(metricLabels[k]||k);wrap.append(s)});el.append(wrap)}
const ft=document.createElement('footer');const v=document.createElement('span');v.textContent=humanStatus(r.verification||r.source_class||'ledger');const o=document.createElement('b');o.textContent=r.url?c.source:c.ledger;ft.append(v,o);el.append(ft);return el}
function render(){const rows=all.filter(matches).sort((a,b)=>timeKey(b)-timeKey(a)||(b.id||'').localeCompare(a.id||''));grid.replaceChildren();rows.slice(0,limit).forEach(r=>grid.append(card(r)));if(shown)shown.textContent=rows.length.toLocaleString(locale);if(load){load.hidden=rows.length<=limit;load.textContent=c.more+' '+Math.min(60,Math.max(0,rows.length-limit)).toLocaleString(locale)}}
buttons.forEach(b=>b.addEventListener('click',()=>{buttons.forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.masterFilter;limit=60;render()}));q?.addEventListener('input',()=>{limit=60;render()});load?.addEventListener('click',()=>{limit+=60;render()});
fetch('/knowledge/master-public-record-20260918.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('archive');return r.json()}).then(d=>{all=Array.isArray(d.records)?d.records:[];render()}).catch(()=>{grid.replaceChildren();const p=document.createElement('p');p.textContent=c.fail;grid.append(p)});
})();
