/* 7YA · LIFE ALBUM CHAPTER NAVIGATION · 2026-12-03 */
(() => {
  const nav = document.querySelector('[data-life-album-index]');
  if (!nav) return;
  const links = [...nav.querySelectorAll('.life-album-chapters a[href^="#"]')];
  const items = links.map((link) => ({
    link,
    target: document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)))
  })).filter((item) => item.target);
  if (!items.length) return;
  const current = nav.querySelector('[data-life-album-current]');
  const progress = nav.querySelector('[data-life-album-progress]');
  const progressTrack = nav.querySelector('[role="progressbar"]');
  const total = items.length;
  let activeIndex = -1;
  const activate = (index) => {
    const bounded = Math.max(0, Math.min(total - 1, index));
    if (bounded === activeIndex) return;
    activeIndex = bounded;
    items.forEach((item, itemIndex) => {
      if (itemIndex === bounded) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });
    const number = String(bounded + 1).padStart(2, '0');
    const label = items[bounded].link.querySelector('.life-album-chapter-name')?.textContent?.trim() || '';
    if (current) current.textContent = number + ' / ' + String(total).padStart(2, '0') + ' · ' + label;
    if (progress) progress.style.width = (((bounded + 1) / total) * 100) + '%';
    if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(bounded + 1));
  };
  items.forEach((item, index) => item.link.addEventListener('click', () => activate(index)));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      if (!visible.length) return;
      visible.sort((a, b) =>
        Math.abs(a.boundingClientRect.top - window.innerHeight * 0.3) -
        Math.abs(b.boundingClientRect.top - window.innerHeight * 0.3)
      );
      const index = items.findIndex((item) => item.target === visible[0].target);
      if (index >= 0) activate(index);
    }, { rootMargin: '-18% 0px -62% 0px', threshold: 0 });
    items.forEach((item) => observer.observe(item.target));
  } else {
    let ticking = false;
    const updateFromScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const marker = window.innerHeight * 0.3;
        let nearest = 0, distance = Infinity;
        items.forEach((item, index) => {
          const next = Math.abs(item.target.getBoundingClientRect().top - marker);
          if (next < distance) { nearest = index; distance = next; }
        });
        activate(nearest);
        ticking = false;
      });
    };
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    updateFromScroll();
  }
  activate(0);

  // A visitor's path: keep the original documentary intact and offer optional next steps.
  // No account, tracking, personal-data capture, or forced quiz.
  const lang = document.documentElement.lang.split('-')[0];
  const journeyCopy = {
    he: { moments: ['הכרת רגעים מהחיים שלי.','מה חיבר ביניהם?','למסלול שלי'], story: ['אולי משהו בדרך שלי מוכר גם לך.','אפשר לדבר על זה, או להמשיך לראות מה עשיתי עם זה.','לשיחה עם 7YA','לפרק העשייה'], now: ['ומה הפרק הבא שלך?','קח רעיון אחד והפוך אותו לצעד מעשי.','לבנות את הדרך שלי','לחזור לאלבום'] },
    en: { moments: ['You have seen moments from my life.','What connects them?','Explore my journey'], story: ['Maybe something in my story feels familiar.','Talk it through, or see what I did with those experiences.','Talk with 7YA','See the work'], now: ['What is your next chapter?','Take one idea and turn it into a practical step.','Build my own path','Return to the album'] },
    ru: { moments: ['Вы увидели моменты моей жизни.','Что их связывает?','Мой жизненный путь'], story: ['Возможно, что-то в моей истории вам знакомо.','Обсудите это или посмотрите, во что превратился мой опыт.','Поговорить с 7YA','Посмотреть проекты'], now: ['Какой будет ваша следующая глава?','Возьмите одну идею и превратите её в конкретный шаг.','Построить свой путь','Вернуться к альбому'] },
    ar: { moments: ['شاهدتم لحظات من حياتي.','ما الذي يربط بينها؟','استكشفوا مسيرتي'], story: ['ربما تجدون شيئاً مألوفاً في قصتي.','تحدثوا عنه، أو شاهدوا كيف تحولت تجاربي إلى عمل.','تحدثوا مع 7YA','شاهدوا العمل'], now: ['ما فصلكم القادم؟','حوّلوا فكرة واحدة إلى خطوة عملية.','ابنوا مساركم','العودة إلى الألبوم'] }
  };
  const locale = Object.hasOwn(journeyCopy, lang) ? lang : 'en';
  const localized = journeyCopy[locale];
  const prefix = locale === 'he' ? '' : '/' + locale;
  const handoffs = [
    { id: 'personal-moments', copy: localized.moments, destinations: ['#story'] },
    { id: 'story', copy: localized.story, destinations: [prefix + '/talk/', '#work'] },
    { id: 'now', copy: localized.now, destinations: [prefix + '/create/', '#home'] }
  ];
  handoffs.forEach(({id, copy, destinations}) => {
    const section = document.getElementById(id);
    if (!section || section.nextElementSibling?.dataset.journeyHandoff === id) return;
    const handoff = document.createElement('aside');
    handoff.className = 'life-album-handoff';
    handoff.dataset.journeyHandoff = id;
    const heading = document.createElement('h3');
    heading.id = 'life-album-handoff-' + id;
    heading.textContent = copy[0];
    handoff.setAttribute('aria-labelledby', heading.id);
    const description = document.createElement('p');
    description.textContent = copy[1];
    const words = document.createElement('div');
    words.append(heading, description);
    const actions = document.createElement('div');
    actions.className = 'life-album-handoff-actions';
    destinations.forEach((destination, index) => {
      if (destination.startsWith('#') && !document.getElementById(destination.slice(1))) return;
      const link = document.createElement('a');
      link.href = destination;
      link.textContent = copy[index + 2];
      if (index === 0) link.className = 'life-album-handoff-primary';
      actions.append(link);
    });
    if (!actions.childElementCount) return;
    handoff.append(words, actions);
    section.after(handoff);
  });

  // Ported from the period selector in the recovered Living Public Record prototype.
  // Use the current canonical chapter elements rather than the prototype's stale dates,
  // media, or aggregate figures. The unfiltered document is always the default.
  const storyPath = document.querySelector('#story .story-path');
  const chapters = storyPath ? [...storyPath.querySelectorAll(':scope > article.chapter')] : [];
  const periodCopy = {
    he: ['בחרו תקופה','כל המסע','שורשים','שירות','בנייה ויצירה','פרקים מוצגים'],
    en: ['Explore an era','The whole journey','Roots','Service','Building & creating','chapters shown'],
    ru: ['Выберите период','Весь путь','Истоки','Служба','Создание и творчество','глав на экране'],
    ar: ['اختاروا مرحلة','المسيرة كاملة','الجذور','الخدمة','البناء والإبداع','فصول معروضة']
  }[locale];
  if (chapters.length && !document.querySelector('[data-life-period-selector]')) {
    const periods = ['all','origin','service','turning'];
    const control = document.createElement('div');
    control.className = 'life-period-selector';
    control.dataset.lifePeriodSelector = 'true';
    const title = document.createElement('h3');
    title.id = 'life-period-selector-title';
    title.textContent = periodCopy[0];
    const group = document.createElement('div');
    group.className = 'life-period-buttons';
    group.setAttribute('role','group');
    group.setAttribute('aria-labelledby',title.id);
    const status = document.createElement('p');
    status.className = 'life-period-status';
    status.setAttribute('role','status');
    const buttons = periods.map((period,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = periodCopy[index+1];
      button.dataset.lifePeriod = period;
      group.append(button);
      return button;
    });
    const selectPeriod = period => {
      let visible = 0;
      chapters.forEach(chapter => {
        const show = period === 'all' || chapter.classList.contains(period);
        chapter.hidden = !show;
        if(show) visible++;
      });
      buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.lifePeriod === period)));
      status.textContent = visible + ' / ' + chapters.length + ' · ' + periodCopy[5];
    };
    buttons.forEach(button => button.addEventListener('click', () => selectPeriod(button.dataset.lifePeriod)));
    control.append(title,group,status);
    storyPath.before(control);
    selectPeriod('all');

    // Reuse an existing source-matched public poster for the police interview.
    // Never substitute a portrait for a missing historical image.
    const interview = chapters.flatMap(chapter => [...chapter.querySelectorAll('a.source-shot')])
      .find(anchor => anchor.getAttribute('href') === 'https://www.youtube.com/watch?v=kS2CRiqRaXo');
    if (interview && !interview.querySelector('img')) {
      const poster = document.createElement('img');
      poster.src = '/assets/personal-moments-20261204/kS2CRiqRaXo.webp';
      poster.alt = {he:'מתוך הראיון המקורי',en:'Frame from the original interview',ru:'Кадр из оригинального интервью',ar:'لقطة من المقابلة الأصلية'}[locale];
      poster.loading = 'lazy';
      poster.decoding = 'async';
      poster.className = 'life-chapter-source-poster';
      poster.addEventListener('error', () => poster.remove(), {once:true});
      interview.prepend(poster);
    }
  }
})();
