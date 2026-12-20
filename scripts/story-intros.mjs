// The chapter title and its local actions come before the longer related archives.
// Headings share the same public routes and anchors in all four editions.
const chapters = {
  journey: [
    ['מחרקיב לג׳סי כהן', 'נולדתי בחרקיב וגדלתי בבת ים ובחולון. כאן אפשר לעבור בין המקומות, שנות השירות והדרך חזרה לשכונה.'],
    ['From Kharkiv to Jesse Cohen', 'I was born in Kharkiv and grew up in Bat Yam and Holon. Follow the places I lived, my years in service and the road back to my neighborhood.'],
    ['Из Харькова в Джесси-Коэн', 'Я родился в Харькове и вырос в Бат-Яме и Холоне. Здесь можно пройти мой путь от первых лет в Израиле до службы и возвращения в свой район.'],
    ['من خاركيف إلى جيسي كوهين', 'وُلدت في خاركيف ونشأت في بات يام وحولون. هنا تجدون الأماكن التي عشت فيها وسنوات الخدمة وطريق العودة إلى الحي.']
  ],
  starton: [
    ['StartOn בג׳סי כהן', 'אחרי השירות חזרתי לשכונה שבה גדלתי. עם StartOn אני רוצה לבנות שם מקום שבו צעירים יוכלו להקליט, להתנסות בטכנולוגיה וליצור יחד.'],
    ['StartOn in Jesse Cohen', 'After my service I returned to the neighborhood where I grew up. With StartOn I want to build a place where young people can record, try out technology and create together.'],
    ['StartOn в Джесси-Коэн', 'После службы я вернулся в район, где вырос. Вместе со StartOn я хочу создать здесь место, где подростки смогут записывать музыку, осваивать технологии и работать вместе.'],
    ['StartOn في جيسي كوهين', 'عدت بعد الخدمة إلى الحي الذي نشأت فيه. أريد من خلال StartOn إنشاء مكان يستطيع فيه الشباب التسجيل وتجربة التكنولوجيا والإبداع معًا.']
  ],
  media: [
    ['מהאולפן אל השכונה', 'אפשר להתחיל בראיון טלוויזיה, לעבור אל מאחורי הקלעים של שיר ולהישאר לשיחה ארוכה בפודקאסט.'],
    ['From the studio to the neighborhood', 'Start with a television interview, see how a song came together or settle in for a long conversation on a podcast.'],
    ['Из студии в мой район', 'Посмотрите телеинтервью, загляните за кулисы записи песни или послушайте длинный разговор в подкасте.'],
    ['من الاستوديو إلى الحي', 'ابدؤوا بمقابلة تلفزيونية أو شاهدوا كواليس تسجيل أغنية أو استمعوا إلى حوار مطوّل في بودكاست.']
  ],
  library: [
    ['הספרייה שלי', 'חפשו נושא, שם או שנה. מכל פריט אפשר להמשיך לכתבה, להקלטה או למסמך שעומדים מאחוריו.'],
    ['My library', 'Search by topic, name or year. Follow each entry back to an article, recording or document.'],
    ['Моя библиотека', 'Ищите по теме, имени или году. От каждой записи можно перейти к статье, видео или документу.'],
    ['مكتبتي', 'ابحثوا بالموضوع أو الاسم أو السنة. يمكنكم الانتقال من كل مادة إلى المقال أو التسجيل أو الوثيقة.']
  ],
  influence: [
    ['איך הסיפור עבר הלאה', 'לצד מה שפרסמתי בעצמי תמצאו עמודים ששיתפו, סיקור ותגובות. לכל נתון יש הקשר משלו, וצפיות חוזרות יכולות להיספר כמה פעמים.'],
    ['How my story travelled', 'Explore my posts alongside coverage, reactions and pages that picked them up. Repeat views can count more than once.'],
    ['Как расходились мои публикации', 'Мои публикации, отклики, материалы прессы и страницы, которые делились ими. Повторные просмотры могут учитываться несколько раз.'],
    ['كيف انتشرت قصتي', 'إلى جانب منشوراتي ستجدون التغطية الإعلامية والتعليقات والصفحات التي أعادت النشر. قد تُحتسب المشاهدة المتكررة أكثر من مرة.']
  ],
  talk: [
    ['ניפגש לשיחה', 'מארגנים מפגש, מקליטים פודקאסט או מכינים כתבה? ספרו לי מי הקהל ואיזו שאלה הייתם רוצים שנפתח יחד.'],
    ['Let’s talk', 'Planning an event, a podcast or an interview? Tell me who it’s for and which question you would like us to explore.'],
    ['Давайте поговорим', 'Готовите встречу, подкаст или интервью? Расскажите, кто будет слушать и какой вопрос вы хотели бы обсудить.'],
    ['لنتحدث معًا', 'هل تحضّرون لقاءً أو بودكاست أو مقابلة؟ أخبروني عن الجمهور والسؤال الذي تريدون أن نناقشه معًا.']
  ],
  speaker: [
    ['הרצאות ופאנלים', 'משנות השירות ועד לעבודה על StartOn, אני מדבר על אמון ציבורי, הזדמנויות לנוער ועל המקום של טכנולוגיה בחיים שלנו.'],
    ['Talks and panels', 'Drawing on my years in service and my work on StartOn, I speak about public trust, opportunities for young people and the place of technology in our lives.'],
    ['Лекции и дискуссии', 'Опираясь на опыт службы и работы над StartOn, я говорю об общественном доверии, возможностях для подростков и роли технологий в нашей жизни.'],
    ['محاضرات وندوات', 'انطلاقًا من خبرتي في الخدمة وعملي على StartOn، أتحدث عن الثقة العامة وفرص الشباب ودور التكنولوجيا في حياتنا.']
  ],
  create: [
    ['מה תרצו ליצור?', 'תתחילו עם רעיון, קהל ומשפט אחד שאתם רוצים לומר. הכלים כאן יעזרו לכם לבחור איך להפוך אותו ליצירה.'],
    ['What would you like to make?', 'Start with an idea, an audience and one sentence you want to say. Use the tools here to choose a way to bring it to life.'],
    ['Что вы хотите создать?', 'Сформулируйте идею одним предложением и решите, для кого она. Здесь есть инструменты, которые помогут выбрать формат и начать работу.'],
    ['ماذا تريدون أن تصنعوا؟', 'ابدؤوا بفكرة وجمهور وجملة واحدة تريدون قولها. تساعدكم الأدوات هنا على اختيار الشكل المناسب والبدء بالعمل.']
  ],
  contact: [
    ['דברו איתי', 'אני איגור ופרצקי. אפשר לכתוב לי בטלגרם על הרצאה, ראיון, מוזיקה או רעיון ל־StartOn. ספרו בקצרה מי אתם ומה תרצו לעשות יחד.'],
    ['Contact me', 'I’m Igor Vepretski. For a talk, an interview, a music project or an idea for StartOn, tell me a little about yourself and what you have in mind on Telegram.'],
    ['Напишите мне', 'Я Игорь Вепрецкий. Хотите обсудить лекцию, интервью, музыкальный проект или идею для StartOn? Расскажите в Telegram немного о себе и о том, что хотите сделать вместе.'],
    ['تواصلوا معي', 'أنا إيغور فيبريتسكي. اكتبوا لي على تيليغرام بشأن محاضرة أو مقابلة أو عمل موسيقي أو فكرة لـStartOn. عرّفوني بأنفسكم وبما تريدون أن نعمل عليه معًا.']
  ]
};

export function editIntroduction(hero, route, locale) {
  const index = ['he','en','ru','ar'].indexOf(locale);
  // Keep the complete localized first-person biography and its original subtitle.
  if (route === 'igor-vepretski') {
    const name = ['איגור ופרצקי','Igor Vepretski','Игорь Вепрецкий','إيغور فيبريتسكي'][index];
    const subtitle = hero.match(/<h1[^>]*>[\s\S]*?<br\s*\/?>([^<]+)<\/h1>/)?.[1];
    if (!subtitle) throw Error('Missing biography subtitle '+locale);
    return hero.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => '<h1>'+name+'</h1>')
      .replace(/<p class="eyebrow">[^<]*<\/p>/, () => '<p class="eyebrow">'+subtitle+'</p>');
  }
  const [title, paragraph] = chapters[route][index];
  const lead = /(<h1\b[^>]*>)[\s\S]*?(<\/h1>\s*<p\b[^>]*>)[\s\S]*?(<\/p>)/;
  if (!lead.test(hero)) throw Error('Missing introduction '+route+'/'+locale);
  return hero.replace(lead,(_,opening,middle,end)=>opening+title+middle+paragraph+end)
    .replace(/(<(?:p|span) class="(?:eyebrow|section-number)">)[^<]+(?=<\/(?:span|p)>\s*<h1)/, '$1IGOR VEPRETSKI · 7YA')
    .replace(/<div class="(?:status-rail|principles)"[^>]*>(?:\s*<span[^>]*>[^<]*<\/span>\s*)+<\/div>/,'');
}
