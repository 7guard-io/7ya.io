(() => {
  'use strict';

  const form = document.querySelector('#creatorForm');
  const input = document.querySelector('#creatorInput');
  const log = document.querySelector('#chatLog');
  const send = form?.querySelector('.send');
  const promptButtons = [...document.querySelectorAll('[data-prompt]')];
  const modeButtons = [...document.querySelectorAll('[data-mode]')];
  const journeyGroups = [...document.querySelectorAll('[data-journey-key]')];
  const journeyButton = document.querySelector('#buildJourney');
  const journeyStatus = document.querySelector('#journeyStatus');
  const journeySelections = {};
  let mode = 'clarify';
  const locale = ['he','en','ru','ar'].includes(document.documentElement.lang) ? document.documentElement.lang : 'he';
  const language = {
    he:{you:'אתם',wait:'מכין צעד מעשי…',ready:'הבחירות נשמרו. אפשר לבנות טיוטה שאפשר לערוך.',progress:(n,t)=>'נבחרו '+n+' מתוך '+t+' שלבים.',done:'הטיוטה מוכנה לעריכה. היא לא נשלחה.',draft:(a,b,c)=>'נקודת ההתחלה שלי: '+a+'. דרך הביטוי שלי: '+b+'. הזמן שיש לי: '+c+'. עזרו לי לבחור קהל, מטרה וצעד ראשון שאפשר לבצע.',prompt:s=>s,labels:['המטרה','עכשיו','היום','השבוע','זרע לתוכן','בדיקת אמת','זווית','פתיח'],local:'טיוטה מקומית',reflection:'הכוונה ברורה. עכשיו הופכים אותה לצעד.',next:'כתבו משפט אחד שמסביר מה אתם רוצים שהקהל יבין או יעשה.'},
    en:{you:'You',wait:'Preparing a practical next step…',ready:'All choices are set. Build an editable draft.',progress:(n,t)=>n+' of '+t+' steps selected.',done:'The draft is ready to edit. It has not been sent.',draft:(a,b,c)=>'My starting point: '+a+'. My preferred format: '+b+'. Time available: '+c+'. Help me choose an audience, a goal and a practical first step.',prompt:s=>'Help me with this: '+s+'. Suggest a concrete first step I can try.',labels:['Goal','Now','Today','This week','Content starter','Evidence check','Angle','Hook'],local:'Local draft',reflection:'The online service is unavailable. Here is a starter you can use without it.',next:'Name one person you want to reach, one idea you want them to understand, and one action you can take today.'},
    ru:{you:'Вы',wait:'Готовим следующий шаг…',ready:'Все варианты выбраны. Можно составить редактируемый черновик.',progress:(n,t)=>'Выбрано шагов: '+n+' из '+t+'.',done:'Черновик готов к редактированию. Он не отправлен.',draft:(a,b,c)=>'Моя отправная точка: '+a+'. Предпочитаемый формат: '+b+'. Сколько у меня времени: '+c+'. Помогите выбрать аудиторию, цель и первый выполнимый шаг.',prompt:s=>'Помогите мне с задачей: '+s+'. Предложите первый шаг, который я могу сделать.',labels:['Цель','Сейчас','Сегодня','На этой неделе','Заготовка','Проверка источников','Ракурс','Зачин'],local:'Локальный черновик',reflection:'Сетевой сервис недоступен. Вот заготовка, с которой можно начать без него.',next:'Назовите одного человека, к которому хотите обратиться, одну мысль и один шаг, доступный сегодня.'},
    ar:{you:'أنت',wait:'جارٍ إعداد خطوة عملية…',ready:'اكتملت الاختيارات. يمكنك إنشاء مسودة قابلة للتعديل.',progress:(n,t)=>'الخطوات المختارة: '+n+' من '+t+'.',done:'المسودة جاهزة للتعديل ولم تُرسل.',draft:(a,b,c)=>'نقطة بدايتي: '+a+'. طريقة التعبير التي أفضلها: '+b+'. الوقت المتاح: '+c+'. ساعدني في اختيار الجمهور والهدف وخطوة أولى قابلة للتنفيذ.',prompt:s=>'ساعدني في هذه المهمة: '+s+'. اقترح خطوة أولى يمكنني تجربتها.',labels:['الهدف','الآن','اليوم','هذا الأسبوع','بداية المحتوى','التحقق من الأدلة','زاوية الطرح','الافتتاحية'],local:'مسودة محلية',reflection:'الخدمة غير متاحة حالياً. يمكنك البدء بهذه المسودة من دونها.',next:'حدّد شخصاً تريد الوصول إليه، وفكرة واحدة تريد إيصالها، وخطوة يمكنك اتخاذها اليوم.'},
  }[locale];
  const format = new Intl.NumberFormat(locale);
  function selectMode(next) {
    mode = next;
    modeButtons.forEach(item => {
      const active = item.dataset.mode === next;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  }
  function localizedHref(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value, location.origin);
      if (url.username || url.password || !['http:','https:'].includes(url.protocol)) return '';
      if (url.origin !== location.origin) return url.protocol === 'https:' ? url.href : '';
      const path = url.pathname.replace(/^\/(?:he|en|ru|ar)(?=\/|$)/, '') || '/';
      return (locale==='he'?'':'/'+locale)+path+url.search+url.hash;
    } catch { return ''; }
  }


  const escapeHtml = value => String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const normalize = value => String(value ?? '').trim();

  const links = {
    history: { label: 'שיר ההיסטוריה', href: '/history/' },
    evidence: { label: 'בדיקת ראיות', href: '/evidence/' },
    influence: { label: 'מפת ההשפעה', href: '/influence/' },
    talk: { label: 'שיחה אנושית', href: '/talk/' },
    starton: { label: 'StartOn', href: '/starton/' },
  };

  function appendUser(text) {
    if (!log) return;
    const article = document.createElement('article');
    article.className = 'message user';
    article.innerHTML = `<span>${escapeHtml(language.you)}</span><p dir="auto">${escapeHtml(text)}</p>`;
    log.append(article);
    log.scrollTop = log.scrollHeight;
  }

  function appendWaiting() {
    if (!log) return null;
    const article = document.createElement('article');
    article.className = 'message assistant';
    article.innerHTML = '<span>7YA · WITH IGOR VEPRETSKI</span><p>'+escapeHtml(language.wait)+'</p>';
    log.append(article);
    log.scrollTop = log.scrollHeight;
    return article;
  }

  function renderAnswer(data) {
    if (!log) return;
    const article = document.createElement('article');
    article.className = 'message assistant';
    const outline = Array.isArray(data?.content_seed?.outline)
      ? `<ul>${data.content_seed.outline.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
      : '';
    const evidence = Array.isArray(data?.evidence_notes) && data.evidence_notes.length
      ? `<section><b>${escapeHtml(language.labels[5])}</b><ul>${data.evidence_notes.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>`
      : '';
    const answerLinks = Array.isArray(data?.links)
      ? `<div class="answer-links">${data.links.slice(0, 3).flatMap(item => { const href=localizedHref(item?.href);return href?[`<a href="${escapeHtml(href)}">${escapeHtml(item.label)}</a>`]:[]; }).join('')}</div>`
      : '';
    const seed = data?.content_seed && (data.content_seed.hook || data.content_seed.angle || outline)
      ? `<section><b>${escapeHtml(language.labels[4])}</b>${data.content_seed.hook ? `<p><strong>${escapeHtml(language.labels[7])}:</strong> ${escapeHtml(data.content_seed.hook)}</p>` : ''}${data.content_seed.angle ? `<p><strong>${escapeHtml(language.labels[6])}:</strong> ${escapeHtml(data.content_seed.angle)}</p>` : ''}${outline}</section>`
      : '';

    article.innerHTML = `
      <span>7YA · WITH IGOR VEPRETSKI · ${escapeHtml(data.mode || 'local-coach')}</span>
      <p>${escapeHtml(data.reflection || language.reflection)}</p>
      <div class="answer-grid">
        <section><b>${escapeHtml(language.labels[0])}</b><p>${escapeHtml(data.goal || language.next)}</p></section>
        <section><b>${escapeHtml(language.labels[1])}</b><p>${escapeHtml(data.next_step || language.next)}</p></section>
        ${data.today ? `<section><b>${escapeHtml(language.labels[2])}</b><p>${escapeHtml(data.today)}</p></section>` : ''}
        ${data.this_week ? `<section><b>${escapeHtml(language.labels[3])}</b><p>${escapeHtml(data.this_week)}</p></section>` : ''}
        ${seed}
        ${evidence}
      </div>
      ${answerLinks}`;
    log.append(article);
    log.scrollTop = log.scrollHeight;
  }

  function inferGoal(text) {
    const first = text.split(/[.!?\n]/).find(Boolean)?.trim();
    return first || 'להפוך כוונה לתוכן ברור ולצעד מעשי.';
  }

  function localCoach(message, selectedMode) {
    const text = normalize(message);
    if (locale !== 'he') return {reflection:language.reflection, goal:inferGoal(text), next_step:language.next, mode:language.local};
    const lower = text.toLowerCase();
    const isVideo = /וידאו|סרטון|reel|tiktok|ריל/.test(lower);
    const isPost = /פוסט|מאמר|טקסט|linkedin|facebook/.test(lower);
    const isBlocked = /מפחד|פחד|חושש|תקוע|מחסום|ביקורת|לא יודע|לא מצליח/.test(lower);
    const isDistribution = /הפצה|פלטפורמ|אינסטגרם|טיקטוק|פייסבוק|לינקדאין|telegram|newsletter/.test(lower);
    const isPersonal = /סיפור אישי|עברתי|ילדות|משפחה|חוויה|שינוי/.test(lower);
    const isImpact = /לעזור|עשיית טוב|קהיל|נוער|חברתי|השפעה|עולם|בעיה ציבורית|התנדב|מיזם/.test(lower);
    const isTech = /nvidia|מיקרוסופט|microsoft|azure|openai|github|ai|בינה|טכנולוג|כלי דיגיטלי/.test(lower);
    const hasNumbers = /\d/.test(text);

    let reflection = 'יש כאן כוונה אמיתית, אבל היא עדיין רחבה. נצמצם אותה לתוצאה אחת שאפשר ליצור.';
    let nextStep = 'כתבו משפט אחד: “אחרי שהתוכן הזה יסתיים, אני רוצה שהאדם שמולו יחשוב, ירגיש או יעשה ___”.';
    let today = 'הקליטו לעצמכם דקה קולית חופשית. אל תערכו. הוציאו ממנה את המשפט החזק ביותר.';
    let thisWeek = 'פרסמו גרסה אחת, אספו תגובה איכותית אחת ושפרו רק את הפתיחה.';
    let hook = 'יש רגע שבו מפסיקים לחכות לאישור ומתחילים לבנות.';
    let angle = 'סיפור אישי קצר שמוביל לבחירה מעשית בהווה.';
    let outline = ['פתיחה חדה', 'רגע קונקרטי', 'מה השתנה', 'מה הקהל יכול לעשות עכשיו'];
    const evidenceNotes = [];
    const selectedLinks = [links.influence, links.evidence, links.talk];

    if (isBlocked) {
      reflection = 'הבעיה אינה שאין לכם מה לומר; הבעיה היא שהביקורת קיבלה זכות וטו לפני שהיצירה בכלל נולדה.';
      nextStep = 'כתבו גרסה פרטית של 120 מילים שאסור לפרסם. המטרה היא להוציא אמת, לא להרשים.';
      today = 'בחרו רק משפט אחד מהגרסה הפרטית והפכו אותו לפתיחה ניטרלית ובטוחה.';
      thisWeek = 'פרסמו ניסוי קטן לקהל מוגבל או בפורמט קצר, בלי להעמיס עליו את כל הסיפור.';
      hook = 'כמעט לא פרסמתי את זה, לא כי אין לי מה לומר — אלא כי ידעתי שתהיה ביקורת.';
      angle = 'להפוך פחד מהתגובה לבחירה מודעת בגבולות ובדיוק.';
    }

    if (isVideo) {
      nextStep = 'צלמו עכשיו 20 שניות: משפט פתיחה אחד, דוגמה אחת וסיום עם פעולה אחת.';
      hook = 'אם הייתי צריך להתחיל מחדש היום, זה הדבר הראשון שלא הייתי עושה.';
      angle = 'וידאו קצר עם קונפליקט מיידי, סיפור בגוף ראשון ולקח שימושי.';
      outline = ['0–3 שניות: משפט עוצר', '3–12: מה קרה', '12–18: מה הבנתם', '18–25: פעולה לקהל'];
    } else if (isPost) {
      nextStep = 'פתחו את הפוסט ברגע אחד, לא בהסבר. תנו לקורא לראות סצנה לפני שאתם מסבירים אותה.';
      hook = 'הטלפון הגיע בדיוק ברגע שבו חשבתי שהכול סוף־סוף הסתדר.';
      angle = 'פוסט סצנה → מתח → בחירה → מסקנה.';
    }

    if (isDistribution) {
      reflection = 'אותו רעיון לא צריך להעתיק בין פלטפורמות; הוא צריך להחליף צורה בלי לאבד אמת.';
      nextStep = 'בחרו מקור אחד מאושר והגדירו משפט ליבה שאסור לשנות בין הפלטפורמות.';
      today = 'הכינו ארבע נגזרות: Hook ל־TikTok, Caption ל־Instagram, פוסט עומק ל־Facebook ופסקת תובנה ל־LinkedIn.';
      thisWeek = 'פרסמו בסדר מדורג, תעדו תאריך ותוצאה, ואל תשנו את העובדות כדי “לעבוד טוב יותר”.';
      angle = 'מקור אחד, ארבעה קצבים, משמעות אחת.';
      selectedLinks.splice(0, selectedLinks.length, links.history, links.influence, links.evidence);
    }

    if (isImpact) {
      reflection = 'יש כאן רצון לעשות טוב. כדי שלא יישאר כסיסמה, נגדיר אדם אחד, צורך אחד וניסוי קטן שאפשר לבדוק בבטחה.';
      nextStep = 'כתבו במשפט אחד: “אני רוצה לעזור ל___ שמתמודד/ת עם ___ באמצעות ___”. אל תתחילו מהכלי; התחילו מהאדם.';
      today = 'שוחחו עם אדם אחד מקהל היעד או עם איש מקצוע שמכיר אותו. שאלו מה באמת קשה, בלי להבטיח פתרון.';
      thisWeek = 'הריצו ניסוי מצומצם עם הסכמה, גבולות פרטיות ומדד אנושי אחד: האם הפעולה חסכה זמן, פתחה קול או יצרה צעד חדש.';
      hook = 'טכנולוגיה לא עושה טוב מעצמה. אנשים בוחרים איזו בעיה היא תשרת.';
      angle = 'מתחילים מאדם וצורך, בוחרים כלי רק אחר כך ומפרסמים רק תוצאה שאפשר להוכיח.';
      outline = ['למי רוצים לעזור', 'מה שמענו ממנו או מאיש מקצוע', 'הניסוי הקטן', 'גבולות בטיחות ופרטיות', 'מה נמדוד ומה נשנה'];
      selectedLinks.splice(0, selectedLinks.length, links.starton, links.evidence, links.talk);
      evidenceNotes.push('רצון טוב אינו הוכחת השפעה. הגדירו מראש מה ייחשב אות מועיל ותעדו גם תוצאה שלא הצליחה.');
    }

    if (isTech) {
      evidenceNotes.push('גישה לתוכנית, כלי או תשתית אינה שותפות רשמית. ציינו תוכנית, סטטוס ותאריך רק אם יש תיעוד מתאים.');
      evidenceNotes.push('אל תזינו לשירות חיצוני מידע של קטינים, פרטים רגישים או חומר שלא ניתנה רשות לעבד.');
    }

    if (isPersonal) {
      evidenceNotes.push('הפרידו בין זיכרון אישי לבין עובדה שניתנת לאימות. זיכרון יכול להיות אמיתי גם בלי להציגו כראיה חיצונית.');
      evidenceNotes.push('אל תחשפו פרטים מזהים של ילדים, בני משפחה או אנשים שלא נתנו הסכמה.');
    }
    if (hasNumbers) evidenceNotes.push('כל מספר ציבורי צריך מקור ותאריך observation. אין להציג snapshot כמספר נצחי.');
    if (/שותף|מיקרוסופט|ממשלה|עירייה|תפקיד|מועמד|רשמי/.test(lower)) evidenceNotes.push('בדקו אם מדובר בשותפות, חברות בתוכנית, תמיכה, פגישה או כוונה. אלה אינם אותו דבר.');

    if (selectedMode === 'create') {
      reflection = isBlocked ? reflection : 'יש מספיק חומר כדי ליצור. עכשיו מפסיקים להסביר את הרעיון ומתחילים לבנות את החוויה.';
    }
    if (selectedMode === 'momentum') {
      reflection = 'המטרה כרגע אינה יצירת המופת. המטרה היא רצף שמייצר ביטחון, חומר ולמידה.';
      nextStep = 'הגדירו משימה של 15 דקות בלבד וסיימו אותה לפני שאתם משפרים.';
      today = 'צרו טיוטה אחת ושמרו אותה בשם ברור עם תאריך.';
      thisWeek = 'השלימו שלושה ניסויים קטנים במקום פרויקט אחד ענק שלא יוצא לאור.';
    }
    if (selectedMode === 'impact') {
      reflection = isImpact ? reflection : 'השפעה מתחילה לא במסר גדול אלא בהבנה מדויקת של אדם, צורך והפעולה הקטנה ביותר שיכולה להועיל.';
      nextStep = isImpact ? nextStep : 'בחרו אדם או קהילה אחת וכתבו מה הייתם רוצים שיהיה עבורם קל, בטוח או אפשרי יותר.';
      today = isImpact ? today : 'אמתו את הצורך בשיחה אחת לפני בחירת כלי או פתרון.';
      thisWeek = isImpact ? thisWeek : 'בנו ניסוי של שבעה ימים, עם הסכמה, גבול פרטיות ומדד אנושי אחד.';
    }

    return {
      reflection,
      goal: inferGoal(text),
      next_step: nextStep,
      today,
      this_week: thisWeek,
      content_seed: { hook, angle, outline },
      evidence_notes: evidenceNotes,
      links: selectedLinks,
      mode: 'local-coach',
    };
  }

  async function askApi(message, selectedMode) {
    const response = await fetch('/api/guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, path: location.pathname, mode: 'creator', creator_mode: selectedMode, locale }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data || typeof data !== 'object') throw new Error('Invalid response');
    return data;
  }

  promptButtons.forEach(button => {
    button.addEventListener('click', () => {
      if (!input) return;
      const experiment = button.closest('.tools-good article')?.querySelector('h3')?.textContent?.trim();
      input.value = locale==='he' ? (button.dataset.prompt || '') : language.prompt(experiment || button.textContent.trim());
      input.focus();
    });
  });

  function updateJourneyState() {
    const selectedCount = Object.keys(journeySelections).length;
    if (journeyButton) journeyButton.disabled = selectedCount !== journeyGroups.length;
    if (journeyStatus) journeyStatus.textContent = selectedCount === journeyGroups.length
      ? language.ready : language.progress(format.format(selectedCount),format.format(journeyGroups.length));
  }

  journeyGroups.forEach(group => {
    const key = group.dataset.journeyKey;
    group.querySelectorAll('button[data-value]').forEach(button => {
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click', () => {
        group.querySelectorAll('button[data-value]').forEach(item => {
          item.classList.remove('selected');
          item.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('selected');
        button.setAttribute('aria-pressed', 'true');
        journeySelections[key] = locale==='he' ? (button.dataset.value || '') : button.textContent.trim();
        if (key==='starting_point' && /לעזור|מיזם|קהילה/.test(button.dataset.value || '')) selectMode('impact');
        updateJourneyState();
      });
    });
  });

  journeyButton?.addEventListener('click', () => {
    if (!input || Object.keys(journeySelections).length !== journeyGroups.length) return;
    input.value = language.draft(journeySelections.starting_point, journeySelections.expression, journeySelections.horizon);
    input.focus();
    input.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});
    if (journeyStatus) journeyStatus.textContent = language.done;
  });

  selectMode(mode);
  modeButtons.forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode || 'clarify')));

  const requestedPrompt = new URLSearchParams(window.location.search).get('prompt');
  if (requestedPrompt && input) {
    const prompts = {
      'public-good': 'יש לי גישה לכלים טכנולוגיים ואני רוצה להפוך אותם לפעולה טובה עבור אנשים. עזור לי לבחור אדם או קהילה, צורך וניסוי בטוח לשבעה ימים.',
      youth: 'אני רוצה לבנות ניסוי בטוח לביטוי ויצירה עבור בני נוער, בלי לאסוף מידע רגיש ובלי להציג תכנון כתוצאה שכבר קרתה.',
      evidence: 'אני רוצה לבנות כלי קהילתי פשוט שמלמד להפריד בין עובדה, זיכרון, דעה ושאיפה לפני פרסום.',
    };
    if (Object.hasOwn(prompts,requestedPrompt)) {
      const shortcuts={en:{'public-good':'technology that helps a community',youth:'a safe creative pilot for young people',evidence:'a community tool for checking evidence'},ru:{'public-good':'технология, которая помогает сообществу',youth:'безопасный творческий пилот для подростков',evidence:'инструмент для проверки источников'},ar:{'public-good':'تقنية تساعد المجتمع',youth:'تجربة إبداعية آمنة للشباب',evidence:'أداة مجتمعية للتحقق من الأدلة'}};
      input.value = locale==='he'?prompts[requestedPrompt]:language.prompt(shortcuts[locale][requestedPrompt]);
      selectMode('impact');
      requestAnimationFrame(() => input.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    }
  }

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const message = normalize(input?.value);
    if (!message || !input || !send) return;

    appendUser(message);
    input.value = '';
    input.disabled = true;
    send.disabled = true;
    const waiting = appendWaiting();

    try {
      const data = await askApi(message, mode);
      waiting?.remove();
      renderAnswer(data);
    } catch (error) {
      console.warn('7YA Create local fallback', error);
      waiting?.remove();
      renderAnswer(localCoach(message, mode));
    } finally {
      input.disabled = false;
      send.disabled = false;
      input.focus();
    }
  });
})();
