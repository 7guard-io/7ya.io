(() => {
  'use strict';

  const form = document.querySelector('#responseForm');
  const input = document.querySelector('#responseQuery');
  const grid = document.querySelector('#responseGrid');
  const summary = document.querySelector('#responseSummary');
  const status = document.querySelector('#responseStatus');
  const modeButtons = [...document.querySelectorAll('[data-response-mode]')];
  const countSignals = document.querySelector('#signalCount');
  const countRecords = document.querySelector('#publicRecordCount');
  const countComments = document.querySelector('#commentRecordCount');
  let mode = 'strongest';
  let signals = [];
  let records = [];
  let dataReady = false;

  const escapeHtml = value => String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const normalize = value => String(value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const language = ['he','en','ru','ar'].includes(document.documentElement.lang) ? document.documentElement.lang : 'he';
  const copy = {
    he:['טוען את מאגר ההיענות הציבורית…','לא נמצאו מקורות מתאימים','נסו נושא רחב יותר או מצב ניתוח אחר. לא מסיקים עמדה כשאין ראיות.','תוצאות מתועדות','נושאים בולטים','המדדים מוצגים לכל מקור בנפרד ואינם מספר אנשים ייחודיים. תגובה אינה מעידה בהכרח על הסכמה.','מוצגים רק מקורות חיצוניים עם מסגור חיובי או בונה.','פתיחת מקור ציבורי','תוצאות מוצגות','המאגר לא זמין כרגע','הנתונים לא נטענו. אפשר לנסות שוב או לפתוח את ארכיון ההשפעה.','מקור בשפתו המקורית','פתיחת ארכיון ההשפעה','צפיות','לייקים','תגובות־רגש','תגובות כתובות','שיתופים','שמירות','רשומות תגובה','מסגור חיובי חיצוני','מסגור בונה חיצוני','לא ניתן לקבוע עמדה לפי מדדים','נדרשת בדיקה אנושית','עמדה לא ידועה'],
    en:['Loading the public response archive…','No matching sources','Try a broader topic or a different mode. No stance is inferred without evidence.','Documented results','Main topics','Metrics are shown per source, not as unique people. A response does not necessarily mean agreement.','Only external sources with positive or constructive framing are shown.','Open public source','results shown','The archive is unavailable','The data did not load. Try again or open the impact archive.','Source in its original language','Open the impact archive','views','likes','reactions','written comments','shares','saves','comment records','positive external framing','constructive external framing','stance cannot be inferred from metrics','human review required','stance unknown'],
    ru:['Загрузка архива публичных откликов…','Нет подходящих источников','Попробуйте более широкую тему или другой режим. Позиция не определяется без доказательств.','Документированные результаты','Основные темы','Показатели приведены для каждого источника и не равны числу уникальных людей. Отклик не обязательно означает согласие.','Показаны только внешние источники с положительной или конструктивной подачей.','Открыть публичный источник','результатов показано','Архив сейчас недоступен','Данные не загрузились. Повторите попытку или откройте архив отклика.','Источник на языке оригинала','Открыть архив отклика','просмотры','лайки','реакции','текстовые комментарии','репосты','сохранения','записи откликов','положительная подача во внешнем источнике','конструктивная подача во внешнем источнике','позиция не определяется по показателям','нужна проверка человеком','позиция неизвестна'],
    ar:['جارٍ تحميل أرشيف التفاعل العام…','لا توجد مصادر مطابقة','جرّب موضوعاً أوسع أو وضعاً مختلفاً. لا نستنتج المواقف من دون أدلة.','نتائج موثقة','أبرز المواضيع','تظهر المؤشرات لكل مصدر على حدة، ولا تمثل أشخاصاً فريدين. التفاعل لا يعني الموافقة بالضرورة.','تظهر فقط المصادر الخارجية التي تقدم الموضوع بإطار إيجابي أو بنّاء.','فتح المصدر العام','نتائج معروضة','الأرشيف غير متاح حالياً','تعذر تحميل البيانات. جرّب من جديد أو افتح أرشيف الأثر.','المصدر بلغته الأصلية','فتح أرشيف الأثر','مشاهدات','إعجابات','تفاعلات','تعليقات مكتوبة','مشاركات','حفظ','سجلات التعليقات','تقديم إيجابي في مصدر خارجي','تقديم بنّاء في مصدر خارجي','لا يمكن استنتاج الموقف من المؤشرات','يلزم تحقق بشري','الموقف غير معروف'],
  }[language];
  const aliases = [
    [['fatherhood','parenting','father','отцовство','родительство','أبوة','الأبوة','أب','الأب'], ['אבהות','הורות']],
    [['education','learning','school','образование','воспитание','تعليم','التعليم','تربية'], ['חינוך']],
    [['leadership','лидерство','قيادة','القيادة'], ['מנהיגות']],
    [['identity','идентичность','هوية','الهوية'], ['זהות']],
    [['immigration','aliyah','иммиграция','репатриация','هجرة','الهجرة'], ['עלייה','עליה']],
    [['volunteering','волонтерство','волонтёрство','تطوع','التطوع'], ['התנדבות']],
  ];
  const primaryTerms = query => normalize(query).split(' ').filter(term => term.length > 1);
  function expandedTerms(query) {
    const words=primaryTerms(query);
    return [...new Set([...words,...aliases.flatMap(([from,to])=>from.some(x=>words.includes(normalize(x)))?to.map(normalize):[])])];
  }
  const tagFor = value => /[\u0590-\u05ff]/.test(value) ? 'he' : /[\u0400-\u04ff]/.test(value) ? 'ru' : /[\u0600-\u06ff]/.test(value) ? 'ar' : 'en';
  const original = value => '<span lang="'+tagFor(String(value))+'" dir="auto">'+escapeHtml(value)+'</span>';
  const target=(language==='he'?'':'/'+language)+'/influence/#public-impact';

  const compact = value => new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 }).format(value);

  function searchableText(signal) {
    return normalize([
      signal.headline,
      signal.interpretation,
      signal.topic,
      signal.platform,
      signal.signal_type,
      signal.stance_status,
      signal.record?.title,
      signal.record?.summary,
      ...(signal.record?.themes || []),
    ].join(' '));
  }

  function queryMatches(signal, query) {
    const terms = expandedTerms(query);
    if (!terms.length) return true;
    const text = searchableText(signal);
    return terms.some(term => text.includes(term));
  }

  function modeAllows(signal) {
    const metrics = signal.metrics || {};
    if (mode === 'positive') {
      return ['POSITIVE_EXTERNAL_FRAMING', 'CONSTRUCTIVE_EXTERNAL_FRAMING'].includes(signal.stance_status);
    }
    if (mode === 'discussion') return Number(metrics.comments || metrics.comment_records || 0) > 0;
    if (mode === 'external') return signal.evidence_tier === 'TIER_1';
    return true;
  }

  function scoreSignal(signal, query) {
    const text = searchableText(signal);
    const terms = expandedTerms(query);
    const queryScore = terms.reduce((score, term) => score + (text.includes(term) ? 12 : 0), 0);
    const metrics = signal.metrics || {};
    const volume = Object.values(metrics).reduce((sum, value) => sum + (Number(value) || 0), 0);
    const volumeScore = Math.min(40, Math.log10(Math.max(1, volume)) * 9);
    const tierScore = signal.evidence_tier === 'TIER_1' ? 18 : signal.evidence_tier === 'TIER_2' ? 12 : 10;
    const discussionScore = Number(metrics.comments || metrics.comment_records || 0) > 0 ? 8 : 0;
    const modeScore = mode === 'discussion'
      ? Math.min(30, Math.log10(Math.max(1, metrics.comments || metrics.comment_records || 0)) * 10)
      : mode === 'external'
        ? 28
        : mode === 'positive'
          ? 32
          : 14;
    return queryScore + volumeScore + tierScore + discussionScore + modeScore;
  }

  function metricLabel(key) {
    const index=['views','likes','reactions','comments','shares','saves','comment_records'].indexOf(key);
    return index < 0 ? key : copy[index+13];
  }

  function stanceLabel(value) {
    const index=['POSITIVE_EXTERNAL_FRAMING','CONSTRUCTIVE_EXTERNAL_FRAMING','UNDETERMINED_FROM_AGGREGATES','HUMAN_REVIEW_REQUIRED'].indexOf(value);
    return index < 0 ? copy[24] : copy[index+20];
  }

  function renderMetrics(metrics = {}) {
    const entries = Object.entries(metrics).filter(([, value]) => Number(value) > 0);
    if (!entries.length) return '';
    return `<div class="response-metrics">${entries.map(([key, value]) => `<span>${escapeHtml(metricLabel(key))}: ${escapeHtml(compact(Number(value)))}</span>`).join('')}</div>`;
  }

  function renderCard(signal) {
    return `
      <article class="response-card" data-tier="${escapeHtml(signal.evidence_tier)}">
        <span class="signal-kicker">${escapeHtml(signal.platform)} · ${original(signal.topic)}</span>
        <h3>${original(signal.headline)}</h3>
        <p>${original(signal.interpretation)}</p>
        ${renderMetrics(signal.metrics)}
        <div class="response-meta">
          <span>${escapeHtml(signal.evidence_tier)}</span>
          <span>${escapeHtml(stanceLabel(signal.stance_status))}</span>
          <span>${escapeHtml(signal.as_of)}</span>
        </div>
        <a href="${escapeHtml(signal.source_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(copy[7])} ↗</a>
      </article>`;
  }

  function buildSummary(results, query) {
    if (!results.length) {
      summary.innerHTML = '<h3>'+escapeHtml(copy[1])+'</h3><p>'+escapeHtml(copy[2])+'</p>';
      return;
    }
    const topTopics=[...new Set(results.map(item=>item.topic))].slice(0,3).map(original).join(' · ');
    const queryLabel=query?' · <bdi>'+escapeHtml(query)+'</bdi>':'';
    summary.innerHTML='<h3>'+escapeHtml(copy[3])+queryLabel+'</h3><p>'+escapeHtml(copy[4])+': '+topTopics+'</p><p>'+escapeHtml(copy[5])+(mode==='positive'?' '+escapeHtml(copy[6]):'')+'</p>';
  }

  function analyze(query = '') {
    if (!dataReady) return;
    const ranked = signals
      .filter(signal => modeAllows(signal) && queryMatches(signal, query))
      .map(signal => ({ ...signal, score: scoreSignal(signal, query) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
    buildSummary(ranked, query);
    grid.innerHTML = ranked.length ? ranked.map(renderCard).join('') : '<div class="response-empty">'+escapeHtml(copy[2])+'</div>';
    status.textContent = compact(ranked.length)+' '+copy[8];
  }

  async function load() {
    status.textContent = copy[0];
    try {
      const shardUrls = [1, 2, 3, 4, 5].map(part => `/knowledge/history-song-records-${part}.json`);
      const [signalResponse, ...shardResponses] = await Promise.all([
        fetch('/knowledge/public-response-signals-20260715.json', { cache: 'no-store' }),
        ...shardUrls.map(url => fetch(url, { cache: 'no-store' })),
      ]);
      if (!signalResponse.ok || shardResponses.some(response => !response.ok)) throw new Error('response data unavailable');
      const signalData = await signalResponse.json();
      const shards = await Promise.all(shardResponses.map(response => response.json()));
      records = shards.flatMap(shard => Array.isArray(shard.records) ? shard.records : []);
      const byId = new Map(records.map(record => [record.id, record]));
      signals = (signalData.signals || []).map(signal => ({ ...signal, record: byId.get(signal.record_id) || null }));
      if (countSignals) countSignals.textContent = String(signals.length);
      if (countRecords) countRecords.textContent = String(signalData.coverage?.canonical_public_records || records.length);
      if (countComments) countComments.textContent = new Intl.NumberFormat(language).format(signalData.coverage?.validated_tiktok_live_comment_records || 0);
      dataReady = true;
      analyze('');
    } catch (error) {
      console.error(error);
      status.textContent = copy[9];
      summary.innerHTML = '<h3>'+escapeHtml(copy[9])+'</h3><p>'+escapeHtml(copy[10])+'</p>';
      grid.innerHTML = '<div class="response-empty"><a href="'+target+'">'+escapeHtml(copy[12])+' ↗</a></div>';
    }
  }

  modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.responseMode===mode)));
  modeButtons.forEach(button => button.addEventListener('click', () => {
    modeButtons.forEach(item => {item.classList.remove('active');item.setAttribute('aria-pressed','false');});
    button.setAttribute('aria-pressed','true');
    button.classList.add('active');
    mode = button.dataset.responseMode || 'strongest';
    analyze(input?.value || '');
  }));

  form?.addEventListener('submit', event => {
    event.preventDefault();
    analyze(input?.value || '');
  });

  load();
})();
