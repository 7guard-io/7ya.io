import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const recordId='nitzotzot-lod-thank-you';
const clip='https://www.youtube.com/watch?v=ByBQX5K9z6U';
const text={
 he:{kicker:'מהשטח · מכתב מקורי',title:'מה נשאר אחרי המפגש?',quote:'כל שיעור היה מלא תוכן מעניין, ולא רק לימד אותנו, אלא גם עשה לנו הרבה סדר בראש.',credit:'מתוך מכתב תודה קבוצתי של תלמידים בתכנית ניצוצות · תאריך לא ידוע',body:'זהו תיעוד של משוב תלמידים, לא מדד כמותי להשפעה. לצד המכתב נשמר גם סרטון ממפגש אחר בבית ספר הראל בלוד, שעוסק בשימוש בהשפעה דיגיטלית. אין לייחס את המכתב למשתתפי הסרטון.',source:'לצילום המכתב המקורי',watch:'לסרטון ההרצאה המקורי'},
 en:{kicker:'From the classroom · original letter',title:'What stays after the session?',quote:'Each lesson was full of interesting content. It not only taught us, but also helped us make sense of things.',credit:'Translated excerpt from a collective student thank-you letter, Nitzotzot · date unknown',body:'This documents student feedback, not a quantitative outcome. A separate recording from Harel School in Lod addresses digital influence. The letter is not attributed to the participants in that recording.',source:'View the original letter',watch:'Original workshop recording'},
 ru:{kicker:'Из класса · оригинал письма',title:'Что остаётся после занятия?',quote:'Каждый урок был наполнен интересным содержанием. Он не только учил нас, но и помог многое упорядочить в голове.',credit:'Перевод фрагмента коллективного письма учеников программы «Ницоцот» · дата неизвестна',body:'Это свидетельство обратной связи учеников, а не количественный показатель результата. Отдельная запись занятия в школе Харель в Лоде посвящена цифровому влиянию. Письмо не приписывается участникам этой записи.',source:'Оригинал письма',watch:'Запись занятия в первоисточнике'},
 ar:{kicker:'من الصف · رسالة أصلية',title:'ما الذي يبقى بعد اللقاء؟',quote:'كان كل درس مليئاً بالمحتوى الممتع. لم يعلّمنا فقط، بل ساعدنا أيضاً على ترتيب أفكارنا.',credit:'ترجمة مقتطف من رسالة شكر جماعية لطلاب برنامج نيتسوتسوت · التاريخ غير معروف',body:'هذه شهادة على آراء الطلاب، وليست قياساً كمياً للأثر. ويوجد تسجيل منفصل من مدرسة هارئيل في اللد يتناول التأثير الرقمي. ولا تُنسب الرسالة إلى المشاركين في ذلك التسجيل.',source:'عرض الرسالة الأصلية',watch:'التسجيل الأصلي للقاء'}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=`
.education-voice{box-sizing:border-box;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:clamp(16px,3vw,32px);align-items:center;max-width:1080px;margin:clamp(18px,4vw,44px) auto!important;padding:clamp(17px,3vw,30px)!important;background:#f4eee2!important;color:#23241f!important;border:1px solid #c1af92;border-radius:12px;scroll-margin-top:100px;min-width:0}
.education-voice>*{min-width:0}.education-voice figure{margin:0!important}.education-voice figure>a{display:block;min-width:0}.education-voice img{display:block!important;width:100%!important;height:auto!important;max-height:440px!important;object-fit:contain!important;filter:none!important;border-radius:6px}.education-voice small{display:block;color:#4b5345!important;font-weight:700}.education-voice h2{font-size:clamp(1.3rem,3vw,2.25rem)!important;color:#23241f!important;margin:.5rem 0!important;line-height:1.2!important;overflow-wrap:anywhere}.education-voice blockquote{border-inline-start:3px solid #7b653c;margin:12px 0!important;padding:8px 12px!important;color:#262921!important;font-size:clamp(1.05rem,2.1vw,1.35rem);line-height:1.6!important;font-weight:650}.education-voice p{font-size:.95rem;color:#414139!important;line-height:1.65;margin:.7rem 0!important}.education-voice a:not(:has(img)){display:inline-flex;align-items:center;min-height:44px;margin-inline-end:12px;color:#503d16!important;text-decoration:underline!important;font-weight:650;overflow-wrap:anywhere}.education-voice a:focus-visible{outline:3px solid #2c5138;outline-offset:3px}@media(max-width:640px){.education-voice{grid-template-columns:minmax(0,1fr);margin:12px 0!important;gap:12px}.education-voice img{max-height:340px!important}}
`;
export async function installEducationVoice(output,root=process.cwd()){
 const registry=JSON.parse(await fs.readFile(path.join(root,'data/public-media.json'),'utf8'));
 const rows=registry.records.filter(r=>r.id===recordId);
 if(rows.length!==1)throw Error('Education source identity');
 const r=rows[0];
 if(r.rights!=='owned'||r.src!=='/assets/starton-original-20261211/nitzotzot-lod-thank-you.webp'||r.date!==null||r.source!=='https://7ya.io'+r.src)throw Error('Education source gate');
 const bytes=await fs.readFile(path.join(output,r.src.slice(1)));
 if(createHash('sha256').update(bytes).digest('hex')!==r.sha256)throw Error('Education source integrity');
 await fs.writeFile(path.join(output,'styles/education-voice-20270102.css'),css);
 let count=0;
 for(const [locale,t] of Object.entries(text))for(const [route,mount] of Object.entries({speaker:'<section id="talks">',research:'<section class="seven-route-depth" id="research-publication-map">'})){
  const file=path.join(output,locale==='he'?'':locale,route,'index.html');
  const html=await fs.readFile(file,'utf8');
  if(html.split(mount).length!==2||html.includes('id="education-voice"')||!html.includes('</head>'))throw Error('Education mount: '+locale+'/'+route);
  const card='<section class="education-voice" id="education-voice" aria-labelledby="education-voice-title"><figure><a href="'+esc(r.src)+'"><img src="'+esc(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+esc(r['caption_'+locale])+'" loading="lazy" decoding="async"></a></figure><div><small>'+esc(t.kicker)+'</small><h2 id="education-voice-title">'+esc(t.title)+'</h2><blockquote lang="'+locale+'">'+esc(t.quote)+'</blockquote><small>'+esc(t.credit)+'</small><p>'+esc(t.body)+'</p><a href="'+esc(r.src)+'">'+esc(t.source)+' ↗</a><a href="'+clip+'" target="_blank" rel="noopener noreferrer">'+esc(t.watch)+' ↗</a></div></section>';
  await fs.writeFile(file,html.replace(mount,()=>card+'\n'+mount).replace('</head>','<link rel="stylesheet" href="/styles/education-voice-20270102.css">\n</head>'));
  count++;
 }
 console.log('EDUCATION_VOICE: '+count+' localized accessible exhibits; verified source bytes; distinct workshop and letter.');
}
