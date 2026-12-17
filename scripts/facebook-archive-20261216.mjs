import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const locales=['he','en','ru','ar'];
const copy=[
 ['מתוך ארכיון הפייסבוק שלי','מסמכים ורגעים ששוחזרו מהפרסומים המקוריים.','למקור החיצוני','תיעוד ארכיוני','הדים ברשת','הפרסום המקורי שלי וההפצה החיצונית הם שני מקורות נפרדים.','תגובות־רגש','תגובות'],
 ['From my Facebook archive','Documents and moments recovered from original posts.','External source','Archive document','Echoes across the web','My original post and its external distribution are separate sources.','Reactions','Comments'],
 ['Из моего архива Facebook','Документы и моменты, восстановленные из исходных публикаций.','Внешний источник','Архивный документ','Отклик в сети','Моя публикация и её распространение — разные источники.','Реакции','Комментарии'],
 ['من أرشيفي في فيسبوك','وثائق ولحظات مستعادة من المنشورات الأصلية.','المصدر الخارجي','وثيقة أرشيفية','صدى على الشبكة','منشوري الأصلي وإعادة نشره مصدران منفصلان.','تفاعلات','تعليقات']
];
const assets=[
 {date:'2022-11-03',file:'facebook-2022-11-03-changemakers.jpg',sha:'fa355ea5bed8c17905739587d3893a4f1145a8fe8aa79c8e7ee3fdf4fe164cf7',title:['Global Change Makers — הכרה ציבורית','Global Change Makers — public recognition','Global Change Makers — общественное признание','Global Change Makers — تقدير عام'],note:['צילום מסך שצורף לפוסט שלי: הרשימה של Startups and Funds אינה דירוג.','Screenshot attached to my post: the Startups and Funds list explicitly states that it is not a ranking.','Снимок из моей публикации: список Startups and Funds не является рейтингом.','لقطة مرفقة بمنشوري: قائمة Startups and Funds ليست ترتيباً تنافسياً.']},
 {date:'2023-03-12',file:'facebook-2023-03-12-nitzotzot.jpg',sha:'635678186b70d236343696e66fa487277efab7ad9471feca245c9dec61c60d5e',url:'https://www.nitzotzot.org.il/spark/איך-כוכב-טיקטוק-משנה-את-העולם/',title:['ניצוצות — איך כוכב טיקטוק משנה את העולם','Nitzotzot — How a TikTok creator changes the world','Ницоцот — Как автор TikTok меняет мир','نيتسوتسوت — كيف يغيّر صانع محتوى على تيك توك العالم'],note:['הצגת ההרצאה מתוך הפוסט על ההצטרפות לנבחרת המנחים.','Archived workshop description from my post about joining the mentors.','Архивное описание занятия из публикации о присоединении к наставникам.','وصف مؤرشف للقاء من منشوري عن الانضمام إلى المرشدين.']},
 {date:'2023-10-14',file:'facebook-2023-10-14-starton.jpg',sha:'7b934e0645644a854f627b1f456a185a5bad36158a09d94aacffd929656b5d66',url:'https://starton.org.il/',title:['StartOn — רעיון למרחב מציאות מדומה','StartOn — a virtual-reality space proposal','StartOn — проект пространства виртуальной реальности','StartOn — مقترح مساحة للواقع الافتراضي'],note:['כרזה היסטורית מהקריאה לסיוע באוקטובר 2023; אינה הוכחת הקמה או יעילות טיפולית.','Historical campaign artwork from October 2023; not evidence of implementation or clinical efficacy.','Исторический плакат октября 2023 года; не доказательство реализации или лечебной эффективности.','ملصق تاريخي من أكتوبر 2023؛ ليس دليلاً على التنفيذ أو الفعالية العلاجية.']}
];
const echoes=[
 {id:'DMG-002',date:'2023-02-18',title:['אבא מושלם — אבא שנוכח','A perfect father — being present','Идеальный отец — быть рядом','الأب المثالي — أن يكون حاضراً']},
 {id:'DMG-037',date:'2023-07-20',title:['הגננת מתקשרת','The kindergarten calls','Звонок из детского сада','اتصال من الروضة']}
];
const publisherLabels=new Map([['סטטוסים מצייצים / lan2lan.sta2sim',['סטטוסים מצייצים / lan2lan.sta2sim','Statousim Mezatztzim / lan2lan.sta2sim','Статусим Мецаццим / lan2lan.sta2sim','ستاتوسيم متساتسيم / lan2lan.sta2sim']]]);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const css='.fb-history{max-width:72rem;margin:2rem auto;padding:clamp(1rem,3vw,2rem);background:#181c25;color:#f4f1eb;border-radius:18px;border:1px solid #414957}.fb-history h2{font-size:clamp(1.6rem,4vw,2.6rem);margin:0;color:inherit}.fb-history p{line-height:1.6;color:#d5dbe5}.fb-history-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}.fb-history article{overflow:hidden;min-width:0;background:#252b37;border:1px solid #424b5b;border-radius:12px;padding:1rem}.fb-history article img{display:block;width:100%;height:auto;max-height:390px;object-fit:contain;background:#11151d;border-radius:8px}.fb-history h3{font-size:1.15rem;color:inherit;line-height:1.4;overflow-wrap:anywhere}.fb-history small{color:#e4c6a0}.fb-history a{color:#f3d19e;overflow-wrap:anywhere;display:inline-flex;align-items:center;min-height:44px}.fb-history a:focus-visible{outline:2px solid #f3d19e}.fb-history summary{cursor:pointer;font-weight:700;min-height:44px}.fb-history details{margin-top:1rem}.fb-history-echoes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}@media(max-width:720px){.fb-history-grid,.fb-history-echoes{grid-template-columns:1fr}.fb-history article img{max-height:360px}}';
export async function installFacebookArchive(out,records){
 for(const a of assets){const bytes=await fs.readFile(path.join(out,'assets','recordings',a.file));if(createHash('sha256').update(bytes).digest('hex')!==a.sha)throw Error('Archive media hash mismatch: '+a.file);}

 for(const [i,l] of locales.entries()){
  const [heading,desc,external,archive,echoHeading,echoDesc,reactions,comments]=copy[i];
  const cards=assets.map(a=>'<article data-fb-archive-date="'+a.date+'" data-fb-source-sha="'+a.sha+'"><img src="/assets/recordings/'+a.file+'" alt="'+esc(a.title[i])+'" loading="lazy" decoding="async"><p><small>'+a.date+' · '+archive+'</small></p><h3>'+esc(a.title[i])+'</h3><p>'+esc(a.note[i])+'</p>'+(a.url?'<a href="'+esc(a.url)+'" rel="noopener noreferrer">'+external+' ↗</a>':'')+'</article>').join('');
  const externalCards=echoes.map(e=>{const r=records.find(x=>x.id===e.id);if(!r||r.archive_only||r.source_class!=='public-url'||!r.url)throw Error('Missing public source '+e.id);return '<article data-fb-source-record="'+e.id+'"><small>'+e.date+' · '+archive+'</small><h3>'+esc(e.title[i])+'</h3><p dir="auto">'+esc(publisherLabels.get(r.publisher)?.[i]??r.publisher)+'</p>'+'<a href="'+esc(r.url)+'" rel="noopener noreferrer">'+external+' ↗</a></article>'}).join('');
  const full='<section class="fb-history" id="facebook-history" aria-labelledby="fb-history-title"><h2 id="fb-history-title">'+heading+'</h2><p>'+desc+'</p><div class="fb-history-grid">'+cards+'</div><details><summary>'+echoHeading+'</summary><p>'+echoDesc+'</p><div class="fb-history-echoes">'+externalCards+'</div></details></section>';
  const social='<section class="fb-history" id="facebook-history" aria-labelledby="fb-history-title"><h2 id="fb-history-title">'+echoHeading+'</h2><p>'+echoDesc+'</p><div class="fb-history-echoes">'+externalCards+'</div><details><summary>'+heading+'</summary><p>'+desc+'</p><div class="fb-history-grid">'+cards+'</div></details></section>';
  for(const route of ['starton','influence']){
   const f=path.join(out,l==='he'?'':l,route,'index.html');let h=await fs.readFile(f,'utf8');
   if(!h.includes('</main>')||!h.includes('</head>'))throw Error('Missing route anchors '+l+'/'+route);
   h=h.replace('</head>','<style>'+css+'</style></head>').replace('</main>',(route==='starton'?full:social)+'</main>');
   await fs.writeFile(f,h,'utf8');
  }
 }
}
