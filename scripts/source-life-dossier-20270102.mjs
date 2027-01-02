import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {topLevelChildren} from './compact-personal-experience.mjs';

const sources={
 local:'https://holon.mynet.co.il/local_news/article/hjxqegkiq',
 interview:'https://mindsetisreal.podbean.com/e/igor-vepretzki-102/',
 tv:'https://13tv.co.il/item/news/haolam-haboker/season-01/clips/u0uoy-903061791/',
 registration:'https://starton.org.il/wp-content/uploads/2022/11/starton22.pdf',
 music:'https://music.apple.com/us/album/%D7%90%D7%A0%D7%99-%D7%A2%D7%99%D7%93%D7%95-single/1723819112',
 opinion:'https://www.zman.co.il/352289/'
};
const stages=[
 {id:'roots',date:'1993 / 2022',media:'roots',source:'local',route:'journey',kind:'testimony'},
 {id:'service-study',date:'2011–2021',media:'police-photo',source:'interview',route:'evidence',kind:'testimony'},
 {id:'voice',date:'28.08.2020',source:'music',route:'music',kind:'publication'},
 {id:'return',date:'13–22.05.2022',media:'legacy-holon-newspaper-cover',source:'tv',route:'starton',kind:'report'},
 {id:'starton-registration',date:'02.10.2022',source:'registration',route:'starton',kind:'official'},
 {id:'public-ideas',date:'27.11.2022',source:'opinion',route:'research',kind:'opinion'},
 {id:'next',date:'7YA',route:'library',kind:'vision'}
];
const content={
 he:{title:'מסע אחד, לא רשימת תפקידים',lead:'מג׳סי כהן אל הבנת המערכת, מהמערכת אל עשייה ויצירה. פתחו כל תחנה כדי לבדוק מה המקור מוכיח ומה עדיין פתוח.',open:'מה המקור מוכיח?',source:'למקור',more:'לפרק באתר',journey:'למסע הביוגרפי ומפת המקורות',kinds:{testimony:'עדות אישית בראיון',publication:'פרסום מתועד',report:'סיקור עיתונאי',official:'מסמך רשמי',opinion:'עמדה שפורסמה',vision:'עשייה נוכחית וחזון'},rows:[
 ['מקום שממנו צומחים','בריאיון ל־mynet במאי 2022 תיאר איגור את העלייה ב־1993 ואת ג׳סי כהן כמקום של שייכות. זהו סיפור חיים בגוף ראשון; הווידאו מ־2024 הוא עדות מאוחרת ולא צילום מהילדות.'],
 ['מהשטח להבנת המערכת','הריאיון במיינדסט מחבר בין השירות הצבאי, חוויית השייכות והמעבר ליזמות. מסמכים ציבוריים מושחרים בעמוד הראיות מוסיפים תיעוד ללימודים ולשירות. התצלום הארכיוני אינו מתוארך.'],
 ['קול אישי שאינו רק תפקיד','Apple Music מתעדת את הסינגל ״אני עידו״ של Ido Vepretski באוגוסט 2020. זהו פרסום יצירתי, לא ראיה להיקף חשיפה.'],
 ['לחזור כדי לבנות','במאי 2022 תועד המעבר מהמשטרה לרעיון מרכז נוער; הכתבה והראיון מציגים את ההחלטה ואת הכוונה, לא הוכחה שהמרכז הוקם.'],
 ['מרעיון לישות רשומה','תעודת רשם העמותות מוכיחה את רישום StartOn ב־2.10.2022 ואת מטרות החינוך וההכשרה הטכנולוגית. רישום אינו הוכחה למימון, לפיילוט שהושלם או לתוצאות.'],
 ['ניסיון שהופך לשאלה ציבורית','בטור דעה בזמן ישראל איגור בחן את הקשר בין חינוך, רשתות וקשב. זו העמדה שפרסם, לא מסקנה של מחקר מבוקר.'],
 ['מארכיון פתוח לחזון עתידי','7YA הוא ארכיון ציבורי קיים שמחבר מקורות, יצירה וכלים. המשך הפעולה הציבורית והמנהיגות הם חזון; אין כאן טענה למנדט, לתפקיד או להצלחת תוכנית עתידית.']
 ]},
 en:{title:'One journey, not a list of roles',lead:'From Jesse Cohen to understanding institutions, then to building and creating. Open each stop to see what its evidence establishes and what remains open.',open:'What does the evidence establish?',source:'Original source',more:'Explore the chapter',journey:'Explore the biographical source map',kinds:{testimony:'First-person interview',publication:'Documented release',report:'Press coverage',official:'Official record',opinion:'Published opinion',vision:'Current work and future vision'},rows:[
 ['Where the story began','In May 2022, Igor told mynet about immigrating in 1993 and finding belonging in Jesse Cohen. This is his first-person account; the 2024 recording is later testimony, not childhood footage.'],
 ['From experience to understanding institutions','The Mindset interview connects military service, belonging and the move into entrepreneurship. Redacted public records on the evidence page add documentation of education and service. The archival photograph is undated.'],
 ['A creative voice beyond a job title','Apple Music records the single “Ani Ido” by Ido Vepretski in August 2020. This is a creative release, not proof of audience reach.'],
 ['Returning to build','May 2022 reporting documented the move from policing to a proposed youth center; the article and broadcast establish the decision and intention, not that the center opened.'],
 ['From an idea to a registered organization','The nonprofit registrar certificate establishes StartOn’s registration on 2 October 2022 and its educational and technological training objectives. Registration does not establish funding, a completed pilot or outcomes.'],
 ['Turning experience into a public question','In a Zman Israel opinion column, Igor explored education, social platforms and attention. It is a published viewpoint, not a controlled research conclusion.'],
 ['From a public archive to a future vision','7YA is an existing public archive connecting sources, creative works and tools. Future public action and leadership are aspirations, not a claim of a mandate, office or successful future program.']
 ]},
 ru:{title:'Один жизненный путь, а не список должностей',lead:'От Джесси Коэн к пониманию институтов, затем к созиданию и творчеству. Откройте этап, чтобы увидеть, что подтверждает источник и что ещё не установлено.',open:'Что подтверждает источник?',source:'Первоисточник',more:'Перейти к главе',journey:'Биографическая карта источников',kinds:{testimony:'Интервью от первого лица',publication:'Документированный релиз',report:'Публикация СМИ',official:'Официальный документ',opinion:'Опубликованное мнение',vision:'Текущая работа и видение'},rows:[
 ['Откуда начинается история','В мае 2022 года Игорь рассказал mynet об иммиграции в 1993 году и чувстве принадлежности в Джесси Коэн. Это личное свидетельство; запись 2024 года — позднее воспоминание, а не съёмка детства.'],
 ['От опыта к пониманию институтов','Интервью Mindset связывает военную службу, принадлежность и переход к предпринимательству. Обезличенные документы на странице доказательств дополняют сведения об образовании и службе. Дата архивного снимка неизвестна.'],
 ['Творческий голос за пределами должности','Apple Music указывает релиз сингла «Ани Идо» исполнителя Ido Vepretski в августе 2020 года. Это творческая публикация, а не подтверждение охвата.'],
 ['Вернуться, чтобы строить','В мае 2022 года СМИ описали переход от полиции к идее молодёжного центра. Статья и эфир фиксируют решение и намерение, а не открытие центра.'],
 ['От идеи к зарегистрированной организации','Свидетельство регистратора подтверждает регистрацию StartOn 2 октября 2022 года и цели в сфере образования и технологий. Регистрация не подтверждает финансирование, завершённый пилот или результаты.'],
 ['Личный опыт становится общественным вопросом','В авторской колонке Zman Israel Игорь рассматривал образование, социальные платформы и внимание. Это опубликованная позиция, а не вывод контролируемого исследования.'],
 ['Открытый архив и будущее','7YA — действующий публичный архив, объединяющий источники, творчество и инструменты. Дальнейшая общественная деятельность и лидерство — стремления, а не утверждение о мандате, должности или успехе будущей программы.']
 ]},
 ar:{title:'مسيرة واحدة لا قائمة من المناصب',lead:'من جيسي كوهين إلى فهم المؤسسات، ثم إلى البناء والإبداع. افتح كل محطة لترى ما يثبته المصدر وما لا يزال غير مؤكد.',open:'ماذا يثبت المصدر؟',source:'المصدر الأصلي',more:'استكشف الفصل',journey:'خريطة مصادر السيرة',kinds:{testimony:'شهادة شخصية في مقابلة',publication:'إصدار موثق',report:'تغطية إعلامية',official:'وثيقة رسمية',opinion:'رأي منشور',vision:'عمل حالي ورؤية مستقبلية'},rows:[
 ['من أين بدأت القصة','في مايو 2022 تحدث إيغور إلى mynet عن الهجرة عام 1993 والشعور بالانتماء في جيسي كوهين. هذه شهادة شخصية، أما تسجيل 2024 فهو شهادة لاحقة وليس تصويراً من الطفولة.'],
 ['من الخبرة إلى فهم المؤسسات','تربط مقابلة Mindset بين الخدمة العسكرية والانتماء والانتقال إلى الريادة. وتكمل الوثائق المنقحة في صفحة الأدلة توثيق التعليم والخدمة. تاريخ الصورة الأرشيفية غير معروف.'],
 ['صوت إبداعي يتجاوز المسمى الوظيفي','توثق Apple Music إصدار أغنية «أنا إيدو» للفنان Ido Vepretski في أغسطس 2020. هذا إصدار إبداعي وليس دليلاً على حجم الجمهور.'],
 ['العودة من أجل البناء','وثقت التغطية الإعلامية في مايو 2022 الانتقال من الشرطة إلى فكرة مركز للشباب. يثبت المقال والبث القرار والنية، لا افتتاح المركز.'],
 ['من الفكرة إلى جمعية مسجلة','تثبت شهادة مسجل الجمعيات تسجيل StartOn في 2 أكتوبر 2022 وأهداف التعليم والتدريب التقني. ولا يثبت التسجيل التمويل أو اكتمال مشروع تجريبي أو تحقيق النتائج.'],
 ['من الخبرة إلى سؤال عام','ناقش إيغور في مقال رأي في Zman Israel التعليم والمنصات الاجتماعية والانتباه. هذا رأي منشور، وليس استنتاجاً من دراسة مضبوطة.'],
 ['أرشيف مفتوح ورؤية للمستقبل','7YA أرشيف عام قائم يربط المصادر والأعمال الإبداعية والأدوات. العمل العام والقيادة في المستقبل طموح، وليس ادعاءً بتفويض أو منصب أو نجاح برنامج مستقبلي.']
 ]}
};
const educationCaptions={
 he:['תיעוד מקורי מהשטח','תעודות הוקרה ומשוב מתלמידים','תעודת הוקרה · מחלק הנוער יפו (נובמבר 2022)','הרצאה בנושא נוער בסיכון ורשתות חברתיות · מסמך מקורי','מכתב תודה · ניצוצות ובית ספר הראל לוד','מכתב קבוצתי מתלמידי כיתה י״א · תאריך לא ידוע'],
 en:['Original records from the field','Appreciation records and student feedback','Appreciation certificate · Jaffa Youth Division (November 2022)','Lecture on at-risk youth and social platforms · original document','Thank-you letter · Nitzotzot and Harel School, Lod','Collective letter from 11th-grade students · date unknown'],
 ru:['Оригинальные документы с мест','Благодарности и отзывы учеников','Благодарность · молодёжное подразделение в Яффе (ноябрь 2022)','Лекция о подростках группы риска и соцсетях · оригинальный документ','Благодарственное письмо · Ницоцот и школа Харель, Лод','Коллективное письмо учеников 11 класса · дата неизвестна'],
 ar:['وثائق أصلية من الميدان','شهادات تقدير وآراء الطلاب','شهادة تقدير · قسم الشباب في يافا (نوفمبر 2022)','محاضرة عن الشباب المعرضين للخطر والمنصات الاجتماعية · وثيقة أصلية','رسالة شكر · نيتسوتسوت ومدرسة هارئيل في اللد','رسالة جماعية من طلاب الصف الحادي عشر · التاريخ غير معروف']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=`
.source-life{box-sizing:border-box;max-width:1120px;width:calc(100% - 28px);margin:18px auto 32px!important;padding:clamp(16px,3vw,30px)!important;background:#ece6d9!important;color:#24261e!important;border:1px solid #a49c89;border-radius:12px;scroll-margin-top:100px;min-width:0}.source-life h2{color:#24261e!important;font-size:clamp(1.45rem,3.6vw,2.55rem)!important;line-height:1.2!important;margin:0 0 9px!important}.source-life p{color:#34372d!important;line-height:1.6!important;margin:.5rem 0!important;font-size:1rem}.source-life ol{list-style:none!important;padding:0!important;margin:14px 0 0!important;display:grid;grid-template-columns:minmax(0,1fr);gap:9px}.source-life li{min-width:0;background:#faf7ef;border:1px solid #c2baa7;border-radius:7px;overflow:hidden}.source-life summary{min-height:44px;cursor:pointer;padding:12px!important;color:#22281f!important;display:list-item!important;overflow-wrap:anywhere;line-height:1.4!important}.source-life summary strong{font-size:1rem;display:block;margin-top:4px;color:#22281f!important}.source-life small{color:#445342!important;font-weight:700;font-size:.82rem}.source-life details>div{padding:0 12px 14px;min-width:0;display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}.source-life details>div:has(>img){grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);align-items:center}.source-life-copy{min-width:0}.source-life img{width:100%!important;height:auto!important;max-height:240px!important;object-fit:contain!important;filter:none!important;display:block;border-radius:5px}.source-life a{color:#345038!important;text-decoration:underline!important;display:inline-flex;align-items:center;min-height:44px;margin-inline-end:12px;font-size:.94rem;font-weight:700;overflow-wrap:anywhere;max-width:100%}.source-life :is(a,summary):focus-visible{outline:3px solid #345038;outline-offset:2px}.source-life-route{margin:12px auto!important;max-width:1100px;width:calc(100% - 28px);text-align:start}.source-life-route a{display:inline-flex;min-height:44px;align-items:center;text-decoration:underline;font-weight:700}@media(max-width:640px){.source-life details>div:has(>img){grid-template-columns:minmax(0,1fr)}.source-life{width:calc(100% - 16px);padding:12px!important}}
`;
export async function installSourceLifeDossier(output,root=process.cwd()){
 const registry=JSON.parse(await fs.readFile(path.join(root,'data/public-media.json'),'utf8'));
 const records=new Map();
 for(const s of stages.filter(x=>x.media)){
  const rows=registry.records.filter(r=>r.id===s.media);if(rows.length!==1)throw Error('Source life identity '+s.id);
  const r=rows[0];if(!['owned','external-citation'].includes(r.rights)||!r.src.startsWith('/assets/')||!r.sha256)throw Error('Source life permission '+s.id);
  const bytes=await fs.readFile(path.join(output,r.src.slice(1)));if(createHash('sha256').update(bytes).digest('hex')!==r.sha256)throw Error('Source life integrity '+s.id);records.set(s.id,r);
 }
 await fs.writeFile(path.join(output,'styles/source-life-dossier-20270102.css'),css);
 for(const [locale,t] of Object.entries(content)){
  const prefix=locale==='he'?'':'/'+locale;
  const file=path.join(output,locale==='he'?'':locale,'igor-vepretski','index.html');
  const h=await fs.readFile(file,'utf8');
  const m=h.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);
  if(!m||h.includes('id="source-life-dossier"')||!h.includes('</head>'))throw Error('Source dossier mount '+locale);
  const first=topLevelChildren(m[2])[0];if(!first?.opening.includes('data-matte-plate="igor-vepretski"'))throw Error('Source dossier hero changed '+locale);
  const rows=stages.map((s,i)=>{const r=records.get(s.id);const [title,body]=t.rows[i];return '<li data-source-kind="'+s.kind+'"><details><summary><small>'+esc(s.date)+' · '+esc(t.kinds[s.kind])+'</small><strong>'+esc(title)+'</strong></summary><div>'+(r?'<img src="'+esc(r.src)+'" width="'+r.width+'" height="'+r.height+'" alt="'+esc(r['caption_'+locale])+'" loading="lazy" decoding="async">':'')+'<div class="source-life-copy"><p>'+esc(body)+'</p>'+(s.source?'<a href="'+esc(sources[s.source])+'" target="_blank" rel="noopener noreferrer">'+esc(t.source)+' ↗</a>':'')+'<a href="'+prefix+'/'+s.route+'/">'+esc(t.more)+' ↗</a></div></div></details></li>'}).join('');
  const section='<section id="source-life-dossier" class="source-life" aria-labelledby="source-life-title"><h2 id="source-life-title">'+esc(t.title)+'</h2><p>'+esc(t.lead)+'</p><ol>'+rows+'</ol></section>';
  const out=h.replace(m[0],()=>m[1]+m[2].slice(0,first.end)+section+m[2].slice(first.end)+m[3]).replace('</head>','<link rel="stylesheet" href="/styles/source-life-dossier-20270102.css">\n</head>');
  await fs.writeFile(file,out);
  // The old speaker caption incorrectly attributed the letter to the Grade 8 recording.
  // Correct the existing card, preserve the letter and translate both old caption blocks.
  const sp=path.join(output,locale==='he'?'':locale,'speaker','index.html');
  const sh=await fs.readFile(sp,'utf8');
  const old=sh.match(/<section id="speaker-certificates">[\s\S]*?<\/section>/);
  if(!old||!old[0].includes('סדרת מפגשים והרצאות עם תלמידי ח׳1 · מקור מקורי'))throw Error('Speaker source caption changed '+locale);
  const c=educationCaptions[locale];
  const fixed=old[0].replace('תיעוד מקורי מהשטח',esc(c[0])).replace('תעודות הוקרה והרצאות מאומתות.',esc(c[1])).replace('תעודת הוקרה · מחלק הנוער יפו (נובמבר 2022)',esc(c[2])).replace('הרצאה בנושא נוער בסיכון ורשתות חברתיות · מקור מאומת',esc(c[3])).replace('מכתב תודה · ניצוצות ובית ספר הראל לוד',esc(c[4])).replace('סדרת מפגשים והרצאות עם תלמידי ח׳1 · מקור מקורי',esc(c[5])).replace(/(<img src="[^"]*jaffa-youth-lecture-certificate-2022\.webp" alt=")[^"]*"/,(_,$1)=>$1+esc(c[2])+'"').replace(/(<img src="[^"]*nitzotzot-lod-thank-you\.webp" alt=")[^"]*"/,(_,$1)=>$1+esc(c[4])+ '"');
  await fs.writeFile(sp,sh.replace(old[0],()=>fixed));
  const jp=path.join(output,locale==='he'?'':locale,'journey','index.html');const j=await fs.readFile(jp,'utf8');const jm=j.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);if(!jm||j.includes('data-source-life-route'))throw Error('Journey source map mount '+locale);const hero=topLevelChildren(jm[2])[0];if(!hero)throw Error('Journey hero '+locale);
  const link='<aside class="source-life-route" data-source-life-route><a href="'+prefix+'/igor-vepretski/#source-life-dossier">'+esc(t.journey)+' ↗</a></aside>';
  await fs.writeFile(jp,j.replace(jm[0],()=>jm[1]+jm[2].slice(0,hero.end)+link+jm[2].slice(hero.end)+jm[3]).replace('</head>','<link rel="stylesheet" href="/styles/source-life-dossier-20270102.css">\n</head>'));
 }
 console.log('SOURCE_LIFE_DOSSIER: 7 evidence-aware chapters × 4 locales, 4 journey links; verified media hashes.');
}
