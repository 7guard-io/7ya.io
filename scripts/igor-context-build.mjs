import fs from 'node:fs/promises';
import path from 'node:path';
import { canonicalRoutes } from './site-contract.mjs';

const langs=['he','en','ru','ar'];
const label=[
 ['איגור ופרצקי · הסיפור מאחורי העמוד','צילום מקורי','תמונה מתוך הקלטה','למקור ↗','להמשך הסיפור ↗'],
 ['Igor Vepretski · the story behind this page','Original portrait','Still from the recording','Open source ↗','Continue the story ↗'],
 ['Игорь Вепрецкий · история за этой страницей','Оригинальный портрет','Кадр из записи','Открыть источник ↗','Продолжить историю ↗'],
 ['إيغور فيبريتسكي · القصة وراء هذه الصفحة','صورة شخصية أصلية','لقطة من التسجيل','فتح المصدر ↗','متابعة القصة ↗'],
];
const playback = {
 he:['צפייה כאן','סגירת הנגן'], en:['Watch here','Close player'],
 ru:['Смотреть здесь','Закрыть плеер'], ar:['شاهد هنا','إغلاق المشغّل']
};
const sources={
 return:['/assets/recordings/O3v309CA4ao.webp',480,360,'https://www.youtube.com/watch?v=O3v309CA4ao','C14 · YouTube'],
 interview:['/assets/recordings/AE5hDzLM5XU.webp',480,360,'https://www.youtube.com/watch?v=AE5hDzLM5XU','Channel 13 · Igor Vepretski / YouTube'],
 researchVoice:['/assets/recordings/qOt4MSs7aOg.jpg',320,180,'https://www.youtube.com/watch?v=qOt4MSs7aOg','Minds in Motion · Igor Vepretski / YouTube'],
 story:['/assets/recordings/fxFAUrb1h0M.webp',480,360,'https://www.youtube.com/watch?v=fxFAUrb1h0M','Igor Vepretski · YouTube'],
 start:['/assets/recordings/hDcKJ46PBJ4.jpg',320,180,'https://www.youtube.com/watch?v=hDcKJ46PBJ4','StartOn interview · YouTube'],
 roots:['/assets/recordings/xyNS6o07uEo.webp',480,360,'https://www.youtube.com/watch?v=xyNS6o07uEo','NDI podcast · YouTube'],
 voice:['/assets/recordings/KFbjQv243x8.webp',480,360,'https://www.youtube.com/watch?v=KFbjQv243x8','103FM · YouTube'],
 music:['/assets/recordings/jRjZjpqAgEw.webp',480,360,'https://www.youtube.com/watch?v=jRjZjpqAgEw','Igor Vepretski feat. NAWAN · YouTube'],
 ngo:['/assets/recordings/SOx8DUXFIEw.webp',480,360,'https://www.youtube.com/watch?v=SOx8DUXFIEw','Igor Vepretski · StartOn · YouTube'],
 portrait:['/assets/igor-home-portrait-20260712.webp',1600,1600,'https://commons.wikimedia.org/w/index.php?title=File:Igor_vepretski-_Israeli_entrepreneur_and_founder_of_Starton_nonprofit_organisation.png&oldid=912124419','Wikimedia Commons · CC0'],
};
// A factual, source-specific scene per page. No portrayed scene is attributed to a different date or activity.
export const contexts = {
 starton:['return','journey/#journey-public-echo',[
  ['בחזרה לג׳סי כהן','בריאיון לערוץ 14 איגור מדבר על החזרה לשכונה שבה גדל ועל המקום שהוא רוצה להקים לבני נוער.'],
  ['Back to Jesse Cohen','In this Channel 14 interview, Igor talks about returning to the neighborhood where he grew up and the space he wants to build for young people.'],
  ['Снова в Джесси Коэн','В интервью 14-му каналу Игорь рассказывает о возвращении в район своего детства и о пространстве, которое он хочет создать для подростков.'],
  ['العودة إلى جيسي كوهين','في مقابلة مع القناة 14 يتحدث إيغور عن عودته إلى حي طفولته وعن المكان الذي يريد إنشاءه للشباب.']]],
 speaker:['interview','media/#recordings',[
  ['כשקשישים נופלים קורבן להונאה','בשיחה עם גאולה אבן־סער בערוץ 13 איגור עוסק במענה שמקבלים נפגעי הונאה. ההקלטה פורסמה בערוץ היוטיוב שלו.'],
  ['When older people are targeted by fraud','Igor speaks with Geula Even-Saar on Channel 13 about the response older fraud victims receive. He shared this recording on his YouTube channel.'],
  ['Когда жертвами мошенников становятся пожилые люди','В эфире 13-го канала Игорь обсуждает с Геулой Эвен-Саар помощь пожилым жертвам мошенничества. Запись опубликована на его YouTube-канале.'],
  ['حين يقع كبار السن ضحية للاحتيال','يتحدث إيغور مع غئولا إيفن ساعر على القناة 13 عن الدعم الذي يتلقاه ضحايا الاحتيال من كبار السن. نشر التسجيل على قناته في يوتيوب.']]],
 history:['story','history/#archive',[
  ['לפני הציר: איגור מספר בקולו','ההקלטה בגוף ראשון היא נקודת כניסה לארכיון: קודם שומעים את האדם, ואז פותחים את המסמכים והפרסומים.'],
  ['Before the timeline: Igor tells his story','Start with the first-person recording, then open the documents and publications it sits alongside.'],
  ['Перед хронологией: Игорь рассказывает сам','Начните с записи от первого лица, а затем откройте документы и публикации.'],
  ['قبل التسلسل الزمني: إيغور يروي قصته','ابدأ بتسجيل بصوته، ثم افتح الوثائق والمنشورات المرتبطة به.']]],
 radar:['start','starton/',[
  ['StartOn, כשהרעיון עוד היה בדרך','בריאיון מ־2022 איגור מציג את המיזם. הריאיון מתעד את הרעיון והשלב שבו היה; הוא לא הוכחה לביצוע של כל מה שתוכנן.'],
  ['StartOn while the idea was taking shape','In a 2022 interview, Igor introduces the project. The recording documents the proposal at that stage, not completion of everything planned.'],
  ['StartOn, когда идея только складывалась','В интервью 2022 года Игорь представляет проект. Запись документирует замысел на том этапе, а не выполнение всего плана.'],
  ['StartOn حين كانت الفكرة تتبلور','في مقابلة عام 2022 يقدّم إيغور المشروع. يوثّق التسجيل الفكرة في تلك المرحلة، لا تنفيذ كل ما خُطّط له.']]],
 research:['researchVoice','research/#academy',[
  ['לפני הטקסט, השיחה','איגור מספר ב״מוחות בתנועה״ על הדרך לקרימינולוגיה וליזמות חברתית. משם אפשר להמשיך למסלולי הקריאה, שכל עבודה בהם מסומנת לפי הסטטוס שלה.'],
  ['Before the writing, a conversation','In Minds in Motion, Igor speaks about his path to criminology and social entrepreneurship. The reading paths below mark each work by its publication status.'],
  ['Прежде чем читать — разговор','В подкасте «Умы в движении» Игорь рассказывает о своём пути к криминологии и социальному предпринимательству. В подборке ниже указан статус каждой работы.'],
  ['قبل القراءة، استمع إلى الحوار','يتحدث إيغور في «عقول في حركة» عن طريقه إلى علم الجريمة وريادة الأعمال الاجتماعية. توضح مسارات القراءة أدناه حالة نشر كل عمل.']]],
 'response-ai':['voice','influence/#public-impact',[
  ['קודם שומעים את הקול, אחר כך בודקים את ההד','זו הקלטה משיחה של איגור עם ברק סרי. בארכיון ההשפעה אפשר לפתוח פרסומים ותגובות שנמדדו, בנפרד מההקלטה עצמה.'],
  ['Hear the voice before reading the metrics','This is a recording of Igor in conversation with Barak Seri. The impact archive shows sourced engagement separately from the recording itself.'],
  ['Сначала голос, потом показатели','Это запись разговора Игоря с Бараком Сери. В архиве отклика показатели приведены отдельно от самой записи.'],
  ['اسمع الصوت قبل قراءة المؤشرات','هذا تسجيل لحوار إيغور مع باراك سيري. يعرض أرشيف الأثر التفاعل الموثق بصورة منفصلة عن التسجيل نفسه.']]],
 verify:['roots','journey/#journey-public-echo',[
  ['נקודת מוצא לבדיקה: סיפור הילדות','איגור מספר בפודקאסט על ההגירה והילדות. ההקלטה היא מקור למה שסיפר בעצמו, לא אימות עצמאי של כל פרט.'],
  ['A starting point for verification: childhood','Igor recounts migration and childhood in a podcast. The recording is a source for what he said, not independent proof of every detail.'],
  ['Откуда начать проверку: история детства','Игорь рассказывает в подкасте о переезде и детстве. Запись подтверждает, что он рассказал, но не служит независимой проверкой всех деталей.'],
  ['نقطة بداية للتحقق: قصة الطفولة','يروي إيغور في بودكاست قصة الهجرة والطفولة. التسجيل مصدر لما قاله، وليس تحققاً مستقلاً من كل تفصيل.']]],
 ledger:['ngo','journey/#journey-public-echo',[
  ['דוגמה לרשומה שאפשר לפתוח','איגור מציג את StartOn בווידאו. משם אפשר להמשיך לעדויות ולפרסומים לאורך הדרך, בלי לערבב בין פרסום עצמי לסיקור חיצוני.'],
  ['An archive entry you can actually open','Igor presents StartOn on video. Follow the story to other documented moments without treating self-published material as independent coverage.'],
  ['Запись, которую можно открыть','Игорь представляет StartOn на видео. По ссылке — другие документированные эпизоды; собственные публикации отделены от внешнего освещения.'],
  ['سجل يمكنك فتحه فعلاً','يقدّم إيغور StartOn في فيديو. يقودك المسار إلى محطات موثقة أخرى من دون الخلط بين النشر الذاتي والتغطية المستقلة.']]],
 '7ya':['music','influence/#music-archive',[
  ['את #7YA רואים גם ביצירה עצמה','בקליפ BIZZI איגור מופיע לצד NAWAN. אפשר להתחיל מהקליפ ולהמשיך להוצאות המוזיקליות, במקום להסתפק בלוגו ובשם.'],
  ['See #7YA in the work itself','Igor appears with NAWAN in BIZZI. Start with the clip and continue to the releases, rather than stopping at the name and logo.'],
  ['Знакомьтесь с #7YA через саму работу','Игорь и NAWAN в клипе BIZZI. Начните с клипа и перейдите к музыкальным релизам, а не только к названию и логотипу.'],
  ['تعرّف إلى #7YA من خلال العمل نفسه','يظهر إيغور مع NAWAN في BIZZI. ابدأ بالمقطع ثم انتقل إلى الإصدارات الموسيقية، لا إلى الشعار والاسم فقط.']]],
 chat:['portrait','igor-vepretski/',[
  ['לפני השיחה: מי האדם שמאחורי 7YA?','זה צילום אמיתי של איגור. העוזר הדיגיטלי בעמוד אינו איגור עצמו; הביוגרפיה מחברת לעבודה ולמקורות שלו.'],
  ['Before the chat: who is behind 7YA?','This is a real portrait of Igor. The digital guide is not Igor himself; his biography links to his work and sources.'],
  ['Перед чатом: кто стоит за 7YA?','Это настоящий портрет Игоря. Цифровой помощник — не сам Игорь; биография ведёт к его работе и источникам.'],
  ['قبل المحادثة: من يقف وراء 7YA؟','هذه صورة حقيقية لإيغور. المساعد الرقمي ليس إيغور نفسه، وتربط سيرته بأعماله ومصادرها.']]],
 control:['story','media/#recordings',[
  ['המערכת כאן כדי שהסיפור יישאר נגיש','הקלטה בגוף ראשון היא מה שהמבקר בא לשמוע. לוח הבקרה נועד לעזור לשמור על הגישה לחומר, לא להחליף אותו.'],
  ['The system keeps the story accessible','The first-person recording is what visitors came to hear. The status dashboard helps keep the material accessible; it doesn’t replace it.'],
  ['Система сохраняет доступ к истории','Посетитель приходит услышать живой рассказ. Панель состояния помогает сохранить доступ к материалу, а не заменить его.'],
  ['وظيفة النظام إبقاء القصة متاحة','يأتي الزائر ليستمع إلى تسجيل بصوت صاحبه. تساعد لوحة الحالة في إبقاء المادة متاحة ولا تحل محلها.']]],
 'delta-audit':['start','influence/#public-impact',[
  ['האנשים והחומר שמאחורי רשימת הבדיקות','ריאיון StartOn הוא דוגמה לחומר אמיתי שהאתר שומר. בארכיון ההשפעה אפשר לראות איך מקור נשאר נגיש גם בלי להסתמך על מונה חשיפה.'],
  ['The people and the material behind the checklist','The StartOn interview is an example of material the site preserves. The impact archive links back to sources without relying on a reach counter.'],
  ['Люди и материалы за списком проверок','Интервью о StartOn — пример материала, который сохраняет сайт. Архив отклика ведёт к источникам, не опираясь на счётчик охвата.'],
  ['الأشخاص والمواد وراء قائمة التحقق','مقابلة StartOn مثال على مادة يحفظها الموقع. يقود أرشيف الأثر إلى المصادر من دون الاعتماد على عداد الوصول.']]],
};
const editionCopy={
 research:[
  ['מחברת העבודה','עטיפת הפרק','למסלולי הקריאה'],
  ['Research notebook','Episode cover','Explore the reading paths'],
  ['Исследовательская тетрадь','Обложка выпуска','К подборке для чтения'],
  ['دفتر البحث','غلاف الحلقة','استكشف مسارات القراءة']
 ],
 history:[
  ['סיפור בקול ראשון','עטיפת ההקלטה','לציר ההיסטוריה'],
  ['First-person archive','Recording cover','Open the timeline'],
  ['Архив от первого лица','Обложка записи','К хронологии'],
  ['الأرشيف بصوته','غلاف التسجيل','افتح التسلسل الزمني']
 ]
};
const escape=x=>String(x).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
export async function installIgorContext(output){
  for(const [route,[key,continuation,content]] of Object.entries(contexts)){
    if(!canonicalRoutes.includes(route))throw new Error('Invalid personal context route '+route);
    const [img,w,h,src,credit]=sources[key];await fs.access(path.join(output,img.slice(1)));
    for(const [i,lang] of langs.entries()){
      const [rubric,portrait,still,original,follow]=label[i]; const [title,body]=content[i];
      const dir=lang==='he'?'':lang;const file=path.join(output,dir,route,'index.html');const prefix=dir?'/'+dir+'/':'/';
      let html=await fs.readFile(file,'utf8');
      const first=/<main\b[^>]*>[\s\S]*?<section\b[^>]*>[\s\S]*?<\/section>/i;
      if(!first.test(html)||html.includes('id="igor-in-context"'))throw new Error('Unexpected personal context mount: '+file);
      const edition=editionCopy[route]?.[i];
      const caption=edition?.[1]??(key==='portrait'?portrait:still);
      const videoId = key === 'portrait' ? null : new URL(src).searchParams.get('v');
      if (key !== 'portrait' && !/^[\w-]{11}$/.test(videoId || '')) throw Error('Invalid recording: '+src);
      const player = videoId ? `data-seven-embed="https://www.youtube-nocookie.com/embed/${videoId}" data-seven-player-title="${escape(title)}"` : '';
      const [play, close] = playback[lang];
      const controls = videoId ? `<button type="button" data-seven-play data-seven-close="${close}" aria-controls="context-player" aria-expanded="false" hidden>${play}</button>` : '';
      const slot = videoId ? '<div class="seven-media-slot" id="context-player" hidden></div>' : '';
      const card = `<aside id="igor-in-context" class="igor-context" lang="${lang}" dir="${['he','ar'].includes(lang)?'rtl':'ltr'}" aria-labelledby="igor-context-title" data-igor-scene="${key}" ${edition?`data-igor-edition="${route}"`: ''} ${player}>
        <figure><div class="context-picture"><img loading="lazy" decoding="async" src="${img}" width="${w}" height="${h}" alt="${key==='portrait'?escape(rubric.split(' · ')[0]):''}">${slot}</div>
        <figcaption>${escape(caption)} · <bdi>${escape(credit)}</bdi></figcaption></figure>
        <div><p class="igor-context-kicker">${escape(edition?.[0]??rubric)}</p><h2 id="igor-context-title">${escape(title)}</h2><p>${escape(body)}</p>
        <div class="igor-context-links">${controls}<a href="${escape(src)}" rel="noopener noreferrer">${escape(original)}</a><a href="${escape(prefix+continuation)}">${escape(edition?.[2]??follow)}</a></div></div></aside>`;
      html=html.replace(first,m=>m+'\n'+card).replace('</head>','<link rel="stylesheet" href="/styles/igor-context-20261205.css?v=3">\n</head>');
      if (videoId && !html.includes('/scripts/media-facades-20261204.js')) {
        html=html.replace('</body>','<script defer src="/scripts/media-facades-20261204.js"></script></body>');
      }
      await fs.writeFile(file,html);
    }
  }
}
