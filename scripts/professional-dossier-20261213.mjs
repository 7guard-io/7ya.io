import fs from 'node:fs/promises';
import path from 'node:path';

// Public editorial projection of the owner-approved professional dossier, 2026-12-13.
// Never copy the application PDF, correspondence, personal identifiers or private evidence.
const locales=['he','en','ru','ar'];
const routes={
 '': ['overview'],
 'igor-vepretski':['service','academic','innovation'],
 'journey':['service','education','community'],
 'research':['academic','methods'],
 'starton':['community','innovation','proposal'],
 'speaker':['education','methods'],
 'articles':['methods','writing'],
 'media':['writing','education']
};
const entries={
 overview:{date:'2011–2026',image:'/assets/personal-hero-20260716/igor-executive.webp',links:[['journey','journey'],['research','research'],['starton','starton']],copy:[
 ['שירות, לימוד ובנייה','הדרך שלי מחברת פיקוד ושירות ביטחוני, ניהול ציבורי, לימודי קרימינולוגיה ויזמות חברתית. היום אני מבקש להפוך ניסיון בשטח לכלים של ידע, חינוך והזדמנות.'],
 ['Service, learning and building','My path connects security service and leadership, public management, criminology and social entrepreneurship. Today I work to turn practical experience into tools for knowledge, education and opportunity.'],
 ['Служба, учёба и созидание','Мой путь объединяет службу и руководство в сфере безопасности, муниципальное управление, криминологию и социальное предпринимательство. Сегодня я стремлюсь превращать практический опыт в инструменты знаний, образования и возможностей.'],
 ['الخدمة والتعلم والبناء','تجمع مسيرتي بين الخدمة والقيادة الأمنية والإدارة العامة وعلم الجريمة والريادة الاجتماعية. أسعى اليوم إلى تحويل الخبرة الميدانية إلى أدوات للمعرفة والتعليم والفرص.']]},
 service:{date:'2011–2026',image:'/assets/service-archive-20261208/police-archive.webp',links:[['journey','journey'],['https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html','source']],copy:[
 ['מהפיקוד לשירות הציבורי','שירות קרבי ופיקודי עד 2011; ביטחון דיפלומטי בקונסוליה הישראלית במיאמי; משטרת ישראל בשנים 2015–2021, סיום קורס שיטור בסיסי בהצטיינות והכשרת קצינים ב־2020–2021. בהמשך, ניהול ביטחון ופיקוח חופים בעיריית הרצליה בשנים 2023–2026.'],
 ['From command to public service','Combat and command service through 2011; diplomatic security at the Israeli consulate in Miami; Israel Police service in 2015–2021, basic policing course completed with distinction and officer training in 2020–2021. Later, security and beach supervision management in Herzliya municipality, 2023–2026.'],
 ['От командования к общественной службе','Боевая служба и командование до 2011 года; дипломатическая безопасность в консульстве Израиля в Майами; служба в полиции Израиля в 2015–2021 годах, базовый курс с отличием и подготовка офицеров в 2020–2021 годах. Затем руководство безопасностью и надзором за пляжами в Герцлии, 2023–2026.'],
 ['من القيادة إلى الخدمة العامة','خدمة قتالية وقيادية حتى 2011؛ أمن دبلوماسي في القنصلية الإسرائيلية في ميامي؛ خدمة في شرطة إسرائيل 2015–2021، وإتمام دورة الشرطة الأساسية بامتياز والتأهيل للضباط 2020–2021. ثم إدارة الأمن والإشراف على الشواطئ في بلدية هرتسليا 2023–2026.']]},
 academic:{date:'2021',facts:[['91.03',['ציון גמר לתואר','Degree final grade','Итоговая оценка','المعدل النهائي']],['93.68',['מדעי הרוח','Humanities','Гуманитарные науки','العلوم الإنسانية']],['86.77',['קרימינולוגיה','Criminology','Криминология','علم الجريمة']]],links:[['research','research']],copy:[
 ['מהשטח לאוניברסיטה העברית','תואר ראשון בקרימינולוגיה ובתוכנית הרב־תחומית במדעי הרוח. ציונים נבחרים: דמוקרטיה בישראל 100, התנהגות ארגונית ומנהיגות 99, תקשורת פוליטית וניהול משא ומתן 96, הסכסוך בראי הרשתות החברתיות 95, שיטור מבוסס ראיות 92. אלה ציוני גיליון הלימודים, לא טענה לתואר בהצטיינות.'],
 ['From the field to the Hebrew University','BA in criminology and the multidisciplinary humanities program. Selected grades: Israeli democracy 100, organizational behavior and leadership 99, political communication and negotiation 96, conflict through social networks 95, evidence-based policing 92. These are transcript grades, not a claim of an honors degree.'],
 ['От практики к Еврейскому университету','Бакалавриат по криминологии и междисциплинарной гуманитарной программе. Оценки: демократия в Израиле 100, организационное поведение и лидерство 99, политическая коммуникация и переговоры 96, конфликт в социальных сетях 95, доказательная полицейская практика 92. Это оценки из ведомости, а не диплом с отличием.'],
 ['من الميدان إلى الجامعة العبرية','بكالوريوس في علم الجريمة والبرنامج متعدد التخصصات في العلوم الإنسانية. درجات مختارة: الديمقراطية في إسرائيل 100، السلوك التنظيمي والقيادة 99، الاتصال السياسي والتفاوض 96، الصراع عبر الشبكات الاجتماعية 95، العمل الشرطي المبني على الأدلة 92. هذه درجات كشف العلامات وليست ادعاء الحصول على شهادة بامتياز.']]},
 methods:{date:'2019–2020',links:[['https://independentresearcher.academia.edu/vepretski','source']],copy:[
 ['לחקור אמון, מדיה ומוסדות','במחקר סמינריוני מ־2020 בחנתי ויראליות, קיטוב, מידע מטעה ורגולציה באמצעות שלושה ראיונות עומק וניתוח טקסטים. זהו מחקר איכותני קטן, לא מייצג ולא סיבתי. עבודות נוספות עסקו באמון במשטרה ובמדיה (2020) ובניתוח אינטרסים והקצאת משאבים במסגרת עבודה משותפת (2019).'],
 ['Studying trust, media and institutions','A 2020 seminar explored virality, polarization, misleading information and regulation through three in-depth interviews and text analysis. It was a small qualitative study, neither representative nor causal. Other coursework addressed trust in police and media (2020) and interests and resource allocation in a co-authored assignment (2019).'],
 ['Исследование доверия, медиа и институтов','Семинарская работа 2020 года изучала вирусность, поляризацию, недостоверную информацию и регулирование на основе трёх глубинных интервью и анализа текстов. Это небольшое качественное, нерепрезентативное и не причинное исследование. Другие работы касались доверия к полиции и медиа (2020), интересов и распределения ресурсов в совместной работе (2019).'],
 ['دراسة الثقة والإعلام والمؤسسات','تناول بحث جامعي عام 2020 الانتشار الفيروسي والاستقطاب والمعلومات المضللة والتنظيم عبر ثلاث مقابلات معمقة وتحليل النصوص. وهو بحث نوعي صغير غير تمثيلي ولا يثبت السببية. وتناولت أعمال أخرى الثقة بالشرطة والإعلام (2020) وتحليل المصالح وتوزيع الموارد في عمل مشترك (2019).']]},
 education:{date:'2011–2025',facts:[['2',['מחזורי התנדבות','Volunteer cycles','Цикла волонтёрства','دورتا تطوع']],['6',['מפגשים','Sessions','Встреч','لقاءات']],['≈40',['תלמידים','Students','Учеников','طالباً']]],links:[['https://www.youtube.com/watch?v=ByBQX5K9z6U','watch'],['https://www.podomatic.com/podcasts/learningc2023/episodes/2024-01-22T23_00_00-08_00','listen']],copy:[
 ['מהניסיון האישי אל הכיתה','מכתב תודה ממחנה Henry Horner בארה״ב (2011), תעודת הערכה ממחלק הנוער ביפו (2022), ושני מחזורי התנדבות בתוכנית ניצוצות ב־2023 וב־2025. לפי האישור מ־30.9.2026 התקיימו שישה מפגשים לכ־40 תלמידים. המספרים מתארים השתתפות ולא מדידת השפעה.'],
 ['From personal experience to the classroom','A thank-you letter from Camp Henry Horner in the US (2011), a youth division appreciation certificate in Jaffa (2022), and two Nitzotzot volunteering cycles in 2023 and 2025. The confirmation dated 30 September 2026 records six sessions with around 40 students. These are participation figures, not impact measurements.'],
 ['От личного опыта к классу','Благодарственное письмо лагеря Henry Horner в США (2011), благодарность молодёжного подразделения в Яффо (2022), два волонтёрских цикла Nitzotzot в 2023 и 2025 годах. Справка от 30.09.2026 фиксирует шесть встреч примерно с 40 учениками. Это показатели участия, а не оценки воздействия.'],
 ['من الخبرة الشخصية إلى الصف','رسالة شكر من مخيم Henry Horner في الولايات المتحدة (2011)، وشهادة تقدير من قسم الشباب في يافا (2022)، ودورتا تطوع في برنامج Nitzotzot في 2023 و2025. يوثق التأكيد المؤرخ 30.9.2026 ستة لقاءات مع نحو 40 طالباً. هذه أرقام مشاركة وليست قياساً للأثر.']]},
 community:{date:'2022–',image:'/assets/personal-moments-20261204/SOx8DUXFIEw.webp',links:[['https://starton.org.il/','source'],['https://www.guidestar.org.il/organization/580752814/contact','registry'],['https://www.youtube.com/watch?v=SOpAglwkJ8I','watch']],copy:[
 ['לחזור לג׳סי כהן עם כלים','StartOn נולד מתוך הרצון להרחיב הזדמנויות לנוער בסיכון. העמותה נרשמה ב־2.10.2022; המודל החברתי־טכנולוגי נמצא בפיתוח, עם גיבוש מתווה ושותפים.'],
 ['Returning to Jesse Cohen with tools','StartOn grew from the desire to expand opportunities for youth at risk. The nonprofit was registered on 2 October 2022; its social-technology model is in development, including program design and prospective partnerships.'],
 ['Возвращение в Джесси Коэн с инструментами','StartOn возник из стремления расширить возможности подростков группы риска. Некоммерческая организация зарегистрирована 2.10.2022; социально-технологическая модель разрабатывается, включая программу и поиск партнёров.'],
 ['العودة إلى جيسي كوهين بأدوات جديدة','نشأت StartOn من الرغبة في توسيع الفرص للشباب المعرضين للخطر. سُجلت الجمعية في 2.10.2022؛ ولا يزال النموذج الاجتماعي التقني قيد التطوير، بما فيه تصميم البرنامج وبحث الشراكات.']]},
 innovation:{date:'2022–2026',links:[['https://starton.org.il/','source'],['research','research']],copy:[
 ['מיזמות לכלי עבודה דיגיטליים','קבלה ל־Microsoft for Startups Founders Hub בנובמבר 2022; ניסיון שיווק ב־SensoGuard והכשרת Digital Marketing Manager ב־Jolt ב־2023; הצטרפות ל־NVIDIA Developer Program ביוני 2026. ב־7YA אני מחבר תוכן, ניהול ידע וכלי AI. חברות בתוכניות אינה עדות למימון, חסות או שותפות מסחרית.'],
 ['From entrepreneurship to digital tools','Acceptance into Microsoft for Startups Founders Hub in November 2022; marketing experience at SensoGuard and Jolt Digital Marketing Manager training in 2023; joining NVIDIA Developer Program in June 2026. In 7YA I connect content, knowledge management and AI tools. Program membership does not establish funding, sponsorship or commercial partnership.'],
 ['От предпринимательства к цифровым инструментам','Принятие в Microsoft for Startups Founders Hub в ноябре 2022 года; опыт маркетинга в SensoGuard и обучение Digital Marketing Manager в Jolt в 2023 году; вступление в NVIDIA Developer Program в июне 2026 года. В 7YA я объединяю контент, управление знаниями и ИИ. Участие в программах не подтверждает финансирование, спонсорство или коммерческое партнёрство.'],
 ['من الريادة إلى الأدوات الرقمية','القبول في Microsoft for Startups Founders Hub في نوفمبر 2022؛ خبرة التسويق في SensoGuard والتدريب في Jolt عام 2023؛ والانضمام إلى NVIDIA Developer Program في يونيو 2026. في 7YA أربط المحتوى وإدارة المعرفة وأدوات الذكاء الاصطناعي. المشاركة في البرامج لا تثبت التمويل أو الرعاية أو الشراكة التجارية.']]},
 proposal:{date:'StartOn',links:[['https://starton.org.il/','source']],copy:[
 ['איך בונים מרחב הזדמנות?','המודל המוצע מחבר משחק, יצירה דיגיטלית, אוריינות AI, פודקאסטים ומנטורינג. תחילה מיפוי צרכים; אחר כך תכנון התנסות עם הגנת קטינים; ולבסוף הערכת התמדה, מיומנויות ושייכות. זהו מתווה מוצע, לא פיילוט שהושלם.'],
 ['How do we build a space for opportunity?','The proposed model combines play, digital creation, AI literacy, podcasts and mentoring. First map needs; then plan a trial with safeguards for minors; finally assess persistence, skills and belonging. This is a proposed framework, not a completed pilot.'],
 ['Как создать пространство возможностей?','Предлагаемая модель объединяет игру, цифровое творчество, грамотность в сфере ИИ, подкасты и наставничество. Сначала анализ потребностей, затем планирование апробации с защитой несовершеннолетних, наконец оценка устойчивости участия, навыков и принадлежности. Это предложение, а не завершённый пилот.'],
 ['كيف نبني مساحة للفرص؟','يجمع النموذج المقترح بين اللعب والإبداع الرقمي ومحو أمية الذكاء الاصطناعي والبودكاست والإرشاد. يبدأ بحصر الاحتياجات، ثم تصميم تجربة مع حماية القاصرين، وأخيراً تقييم الاستمرار والمهارات والانتماء. هذا تصور مقترح وليس مشروعاً تجريبياً مكتملاً.']]},
 writing:{date:'2022',links:[['https://www.zman.co.il/352289/','article1'],['https://www.zman.co.il/350569/','article2'],['https://www.youtube.com/watch?v=U2d_hulZAC0','watch']],copy:[
 ['חינוך בעידן הרשתות','בשני טורים שפרסמתי בזמן ישראל בנובמבר 2022 עסקתי בחינוך בעידן המודרני ובמקומן של רשתות חברתיות בחיי צעירים. אלו טורי דעה ציבוריים, לא מחקרים שעברו שיפוט עמיתים.'],
 ['Education in the networked age','Two columns I published in Zman Israel in November 2022 addressed education in the modern era and the role of social networks in young lives. They are public opinion columns, not peer-reviewed studies.'],
 ['Образование в эпоху социальных сетей','Две мои колонки в Zman Israel в ноябре 2022 года посвящены современному образованию и роли социальных сетей в жизни молодёжи. Это публицистика, а не рецензируемые исследования.'],
 ['التعليم في عصر الشبكات','تناول مقالان نشرتهما في زمان إسرائيل في نوفمبر 2022 التعليم في العصر الحديث ودور الشبكات الاجتماعية في حياة الشباب. وهما مقالا رأي عام وليسا بحثين محكمين.']]}
};
const labels=[
 {title:'מהדרך שלי',journey:'מסע החיים',research:'מחקר והשכלה',starton:'StartOn',source:'למקור',registry:'רישום העמותה',watch:'לצפייה',listen:'להאזנה',article1:'כללי המשחק השתנו',article2:'לבן שלי אין טיקטוק!',note:'מתוך התיעוד המקצועי והארכיון האישי. מסמכי המקור הפרטיים אינם מוצגים.'},
 {title:'From my journey',journey:'Life journey',research:'Research and education',starton:'StartOn',source:'Original source',registry:'Nonprofit registry',watch:'Watch',listen:'Listen',article1:'The rules of the game have changed',article2:'My son does not have TikTok!',note:'From the professional record and personal archive. Private originals are not displayed.'},
 {title:'Из моего жизненного пути',journey:'Жизненный путь',research:'Исследования и образование',starton:'StartOn',source:'Первоисточник',registry:'Реестр НКО',watch:'Смотреть',listen:'Слушать',article1:'Правила игры изменились',article2:'У моего сына нет TikTok!',note:'Из профессионального и личного архива. Частные оригиналы не публикуются.'},
 {title:'من مسيرتي',journey:'مسيرة الحياة',research:'البحث والتعليم',starton:'StartOn',source:'المصدر الأصلي',registry:'سجل الجمعية',watch:'شاهد',listen:'استمع',article1:'تغيرت قواعد اللعبة',article2:'ابني لا يستخدم تيك توك!',note:'من السجل المهني والأرشيف الشخصي. لا تُعرض الوثائق الخاصة الأصلية.'}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css='<style data-dossier-style>.dossier-life{box-sizing:border-box;width:min(100% - 2rem,70rem);margin:2rem auto;padding:clamp(1rem,3vw,2.25rem);border:1px solid #c9c4b7;border-radius:16px;background:#f4f1e9;color:#232822;scroll-margin-top:5rem}.dossier-life *{box-sizing:border-box}.dossier-life h2,.dossier-life h3{color:#232822!important;line-height:1.2;letter-spacing:normal;margin:.25rem 0 .8rem}.dossier-life h2{font-size:clamp(1.5rem,3vw,2.4rem)}.dossier-life article{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;padding:1.25rem 0;border-top:1px solid #d0ccbf}.dossier-life article[data-image]{grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);align-items:center}.dossier-life img{display:block;width:100%;max-height:22rem;object-fit:contain;border-radius:8px;opacity:1!important;filter:none!important}.dossier-life p,.dossier-life small{color:#444c40!important;line-height:1.7;overflow-wrap:anywhere}.dossier-life .dossier-facts{display:flex;flex-wrap:wrap;gap:1rem;margin:.8rem 0}.dossier-facts div{flex:1 1 7rem}.dossier-facts b{display:block;font-size:1.6rem;color:#293f2c}.dossier-life nav{display:flex;flex-wrap:wrap;gap:.6rem}.dossier-life nav a{display:inline-flex;align-items:center;min-height:44px;padding:.3rem .7rem;color:#294c34!important;text-decoration:underline}.dossier-life a:focus-visible{outline:3px solid #294c34;outline-offset:3px}@media(max-width:640px){.dossier-life article[data-image]{grid-template-columns:1fr}}</style>';
export function renderDossier(locale,route){
 const i=locales.indexOf(locale),l=labels[i],prefix=locale==='he'?'/':'/'+locale+'/';
 if(i<0||!routes[route])throw Error('Invalid dossier projection');
 const rows=routes[route].map(key=>{
  const e=entries[key], [title,body]=e.copy[i];
  const facts=e.facts?'<div class="dossier-facts">'+e.facts.map(([v,t])=>'<div><b>'+esc(v)+'</b><small>'+esc(t[i])+'</small></div>').join('')+'</div>':'';
  const links=e.links.map(([url,label])=>{const external=url.startsWith('https://');const href=external?url:prefix+url+'/';return '<a href="'+esc(href)+'"'+(external?' rel="noopener noreferrer" target="_blank"':'')+'>'+esc(l[label])+'</a>'}).join('');
  return '<article data-dossier-entry="'+key+'"'+(e.image?' data-image':'')+'>'+(e.image?'<img src="'+e.image+'" alt="'+esc(title)+'" loading="lazy" decoding="async">':'')+'<div><small>'+esc(e.date)+'</small><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p>'+facts+'<nav aria-label="'+esc(title)+'">'+links+'</nav></div></article>';
 }).join('');
 return '<section class="dossier-life" data-dossier-life aria-labelledby="dossier-life-title" dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'"><h2 id="dossier-life-title">'+esc(l.title)+'</h2>'+rows+'<small>'+esc(l.note)+'</small></section>';
}
export async function installProfessionalDossier(output){
 let count=0;
 for(const locale of locales)for(const route of Object.keys(routes)){
  const file=path.join(output,locale==='he'?'':locale,route,'index.html');
  let html=await fs.readFile(file,'utf8');
  if(html.includes('data-dossier-life'))throw Error('Duplicate dossier section: '+file);
  for(const key of routes[route])if(entries[key].image)await fs.access(path.join(output,entries[key].image.slice(1)));
  const section=renderDossier(locale,route);
  // Keep the compact homepage intact; place the story immediately before the opt-in deep archive.
  const anchor=route===''?/<details\b[^>]*data-home-deep-archive[^>]*>/:/<\/main>/i;
  if(!anchor.test(html)||!html.includes('</head>'))throw Error('Missing dossier placement: '+file);
  html=html.replace(anchor,m=>section+'\n'+m).replace('</head>',css+'\n</head>');
  await fs.writeFile(file,html,'utf8');count++;
 }
 console.log('Professional dossier: '+count+' localized surfaces');
}
