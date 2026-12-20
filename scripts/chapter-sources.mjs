// Existing public releases and their exact local thumbnails. A thumbnail is
// a preview of the linked release, never an illustration of a life event.
const chapters = [
  ['childhood','xyNS6o07uEo','/assets/recordings/xyNS6o07uEo.webp',['איך זה לגדול כילד עולה','Growing up as an immigrant','Каково расти ребёнком-репатриантом','كيف يعيش الطفل تجربة الهجرة'],['פודקאסט · עדות אישית','Podcast · personal account','Подкаст · личный рассказ','بودكاست · شهادة شخصية']],
  ['service','https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html',null,['כתבת הפרופיל מ־2011','The 2011 profile','Публикация 2011 года','التقرير الصحفي من 2011'],['NRG / מקור ראשון','NRG / Makor Rishon','NRG / Makor Rishon','NRG / ماكور ريشون']],
  ['miami',null,null,[],[]],
  ['police','kS2CRiqRaXo','/assets/personal-moments-20261204/kS2CRiqRaXo.webp',['למה עזבתי את המשטרה','Why I left the police','Почему я ушёл из полиции','لماذا غادرت الشرطة'],['וידאו · עדות אישית','Video · personal account','Видео · личный рассказ','فيديو · شهادة شخصية']],
  ['starton','SOx8DUXFIEw','/assets/recordings/SOx8DUXFIEw.webp',['StartOn מהרעיון למרחב','StartOn from idea to space','StartOn: от идеи к пространству','StartOn من الفكرة إلى المكان'],['וידאו · StartOn','Video · StartOn','Видео · StartOn','فيديو · StartOn']],
  ['music','jRjZjpqAgEw','/assets/recordings/jRjZjpqAgEw.webp',['BIZZI · הקליפ המקורי','BIZZI · original music video','BIZZI · оригинальный клип','BIZZI · الفيديو الموسيقي الأصلي'],['מוזיקה · NAWAN × Vepretski','Music · NAWAN × Vepretski','Музыка · NAWAN × Vepretski','موسيقى · NAWAN × Vepretski']]
];

const translations = {
  ru: {
    intro:['01 / Моя история','Мой путь','От Харькова и Холона до StartOn, исследований и музыки.'],
    items:[
      ['1990–2007 · Харьков → Израиль → Холон','Детство между мирами','Я родился в Харькове 7 июля 1990 года, в три года переехал в Израиль. Бат-Ям, район Джесси Коэн, бабушка и дедушка, школа Шевах-Мофет и встреча с волонтёрами «Элем» повлияли на то, как я понимаю поддержку молодёжи.','Личный рассказ, а не официальная запись.'],
      ['2008–2011 · Армия · 401-я бригада','Командование и ответственность','Я служил командиром в разведывательном подразделении бронетанковой бригады 401. Там ответственность за людей стала частью каждого дня.'],
      ['2012–2013 · Майами · МИД','Безопасность в дипломатической среде','До возвращения в Израиль я работал в команде безопасности израильского консульства в Майами.','Личный рассказ; открытого документа учреждения здесь нет.'],
      ['2015–2021 · Полиция Израиля','Семь лет в разведке и расследованиях','В полиции я увидел, как решения системы отражаются на людях в уязвимом положении.'],
      ['2022 · StartOn','Возвращение в Джесси Коэн','2 октября 2022 года я основал StartOn, чтобы создать для молодёжи место для технологий, обучения и творчества.'],
      ['С 2022 · исследования, музыка и 7YA','От личного опыта к новым проектам','Я продолжил учиться, исследовать и выпускать музыку. В 7YA я собираю эти части пути, не теряя связи с первоисточниками.']
    ],
    links:['Исследования','Медиа и музыка','Источники']
  },
  ar: {
    intro:['01 / قصتي','مسار حياتي','من خاركيف وحولون إلى StartOn والأبحاث والموسيقى.'],
    items:[
      ['1990–2007 · خاركيف ← إسرائيل ← حولون','طفولة بين عالمين','ولدت في خاركيف في 7 يوليو 1990 وانتقلت إلى إسرائيل في سن الثالثة. تركت بات يام وحي جيسي كوهين وجدّاي ومدرسة شيفاح موفيت ولقائي بمتطوعي «إليم» أثرها في نظرتي إلى دعم الشباب.','رواية شخصية وليست سجلًا رسميًا.'],
      ['2008–2011 · الجيش · اللواء 401','القيادة والمسؤولية','خدمت قائدًا في وحدة الاستطلاع التابعة للواء المدرع 401، وتعلمت هناك معنى المسؤولية اليومية عن الآخرين.'],
      ['2012–2013 · ميامي · وزارة الخارجية','الأمن في بيئة دبلوماسية','قبل عودتي إلى إسرائيل عملت ضمن فريق أمن القنصلية الإسرائيلية في ميامي.','رواية شخصية؛ لا تُعرض هنا وثيقة مؤسسية علنية.'],
      ['2015–2021 · شرطة إسرائيل','سبع سنوات في الاستخبارات والتحقيقات','في الشرطة رأيت عن قرب كيف تؤثر قرارات المؤسسات في أشخاص يعيشون ظروفًا صعبة.'],
      ['2022 · StartOn','العودة إلى جيسي كوهين','أسست StartOn في 2 أكتوبر 2022 لإيجاد مساحة للشباب تجمع التقنية والتعلم والإبداع.'],
      ['منذ 2022 · الأبحاث والموسيقى و7YA','من الخبرة الشخصية إلى مشاريع جديدة','واصلت التعلم والبحث وإنتاج الموسيقى. في 7YA أجمع هذه الأجزاء من مسيرتي مع الحفاظ على صلتها بالمصادر الأصلية.']
    ],
    links:['الأبحاث','الميديا والموسيقى','المصادر']
  }
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function tile([key, source, poster, titles, credits], i) {
  if (!source) return '';
  const href=source.startsWith('https://') ? source : 'https://www.youtube.com/watch?v='+source;
  return `<a class="chapter-source${poster?'':' chapter-source--text'}" data-chapter-source="${key}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${poster?`<img src="${poster}" alt="" width="160" height="90" loading="lazy" decoding="async">`:''}<span><small>${esc(credits[i])}</small><strong>${esc(titles[i])} <span aria-hidden="true">↗</span></strong></span></a>`;
}
export function addChapterSources(html, locale, route) {
  if (route !== '') return html;
  const index=['he','en','ru','ar'].indexOf(locale);
  const copy=translations[locale];
  let replaced=0;
  const next=html.replace(/<section class="story" id="story"[^>]*>[\s\S]*?<\/section>/i, section=>{
    const withIntro=copy?section.replace(/<header class="section-intro">[\s\S]*?<\/header>/i,`<header class="section-intro"><p class="eyebrow">${copy.intro[0]}</p><h2 id="story-title">${copy.intro[1]}</h2><p>${copy.intro[2]}</p></header>`):section;
    return withIntro.replace(/<article class="chapter[^"]*"[^>]*>[\s\S]*?<\/article>/gi, article=>{
      const pos=replaced++, row=chapters[pos];
      if(!row)throw new Error('Unexpected story chapter count');
      const card=tile(row,index);
      if(copy){
        const [dates,title,body,note]=copy.items[pos];
        const linkPaths=['research','media','evidence'];
        const extra=pos===5?`<div class="story-actions">${copy.links.map((x,i)=>`<a href="/${locale}/${linkPaths[i]}/">${x} ↗</a>`).join('')}</div>`:'';
        const related=pos===4?`<a href="https://holon.mynet.co.il/local_news/article/hjxqegkiq" target="_blank" rel="noopener noreferrer">mynet ↗</a>`:'';
        return article.slice(0,article.indexOf('>')+1)+`<div class="chapter-no">${String(pos+1).padStart(2,'0')}</div><div class="chapter-copy"><small>${dates}</small><h3>${title}</h3><p>${body}</p>${note?`<small>${note}</small>`:''}${extra}${related}</div>${card}</article>`;
      }
      return article.replace(/(?:<figure\b[\s\S]*?<\/figure>|<(?:a|div) class="source-shot[^"]*"[\s\S]*?<\/(?:a|div)>)\s*(?=<\/article>)/i,'').replace('</article>',card+'</article>');
    });
  });
  if (replaced!==chapters.length) throw new Error('Missing chapter material: '+locale);
  return next.replace('</head>','<link rel="stylesheet" href="/styles/chapter-sources.css"></head>');
}
