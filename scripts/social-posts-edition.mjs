import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {refreshPublicSocialMetric} from './metricool-public-refresh-20261206.mjs';

// Public-source picks, not a popularity ranking. Quotes must match the existing
// public corpus exactly, and are attributed to their original publication.
const picks = [
  {id:'instagram-pinned-20251024', platform:'Instagram',
    title:['ריל מ־24 באוקטובר 2025','Reel from October 24, 2025','Рилс от 24 октября 2025','ريل من 24 أكتوبر 2025']},
  {id:'tiktok-public-7704679704673996053', platform:'TikTok',
    title:['#7YA · עברית וקווקזית','#7YA · Hebrew and Caucasian','#7YA · Иврит и кавказский язык','#7YA · العبرية والقوقازية']},
  {id:'instagram-road-remembers-20251227', platform:'Instagram', quotes:['אגדה של בן אדם'],
    title:['הדרך זוכרת','The road remembers','Дорога помнит','الطريق يتذكّر']},
  {id:'facebook-fatherhood-statusim', platform:'Facebook', quotes:['פוסט מעולה. חזק','מהמם ומדויק!','מילים יפות ופוסטים בפייסבוק לא יחליפו את המעשים.'],
    title:['אבא מושלם: זה אבא ששם','A good dad is a dad who shows up','Хороший отец — тот, кто рядом','الأب الذي يكون حاضراً']},
  {id:'linkedin-7ya-20260912', platform:'LinkedIn',
    title:['כשהאינטרנט הופך לתיעוד חיים','When the internet becomes a life record','Когда интернет становится летописью жизни','حين يصبح الإنترنت سجلاً للحياة']},
  {id:'tiktok-public-7700106827287022869', platform:'TikTok',
    title:['#7YA · 24 באוקטובר 2026','#7YA · October 24, 2026','#7YA · 24 октября 2026','#7YA · 24 أكتوبر 2026']},
  {id:'youtube-verified-UfvyxFbILHc', platform:'YouTube',
    title:['איך כוכב TikTok משנה את העולם? הרצאה בלוד','How can a TikTok creator change the world? A talk in Lod','Как автор TikTok меняет мир? Выступление в Лоде','كيف يغيّر صانع محتوى على تيك توك العالم؟ محاضرة في اللد']},
  {id:'spotify-mindset-mirror-20240102', platform:'Spotify',
    title:['שיחה עם שלומי חסטר במיינדסט','A conversation with Shlomi Haster on Mindset','Разговор со Шломи Хастером в Mindset','حوار مع شلومي هاستر في Mindset']},
  {id:'instagram-russian-identity-statusim', platform:'Instagram', quotes:['אוהבים אותך','גישה מדהימה','למה להיות מלשין'],
    title:['על ילדות בין שפות וזהויות','Growing up between languages and identities','Детство между языками и культурами','طفولة بين لغات وهويّات']},
  {id:'DMG-330', platform:'X',
    title:['BIZZI: הפרסום המקורי ב־X','BIZZI: the original post on X','BIZZI: оригинальная публикация в X','BIZZI: المنشور الأصلي على X']}
];
const locales = ['he','en','ru','ar'];
const copy = {
  he:['עוד מהפידים שלי','פוסטים, יצירה ותגובות מתוך השרשורים המקוריים — כולל תמיכה וביקורת.','פרסום שלי','פרסום חיצוני','לכל קולות הקהל'],
  en:['Across my feeds','Posts, creative work, and original audience responses, including support and criticism.','My post','External publication','More voices from the audience'],
  ru:['Из моих лент','Публикации, творчество и реакции из исходных обсуждений, включая поддержку и критику.','Моя публикация','Внешняя публикация','Другие голоса аудитории'],
  ar:['من منصّاتي','منشورات وأعمال إبداعية وردود من النقاشات الأصلية، بما فيها الدعم والنقد.','منشوري','نشر خارجي','المزيد من أصوات الجمهور']
};
const metricCopy={
 he:['צפיות','הפעלות','לייקים','תגובות־רגש','תגובות','שיתופים','חשיפות','צילום מצב','מקור הנתונים','המספרים אינם מייצגים קהל ייחודי ואינם מצטברים בין פלטפורמות.'],
 en:['Views','Plays','Likes','Reactions','Comments','Shares','Impressions','Snapshot','Data source','Counts do not represent unique audience and are not summed across platforms.'],
 ru:['Просмотры','Воспроизведения','Отметки «нравится»','Реакции','Комментарии','Репосты','Показы','Снимок данных','Источник данных','Числа не отражают уникальную аудиторию и не суммируются между платформами.'],
 ar:['مشاهدات','مرات التشغيل','إعجابات','تفاعلات','تعليقات','مشاركات','مرات الظهور','لقطة بيانات','مصدر البيانات','الأرقام لا تمثل جمهوراً فريداً ولا تُجمع بين المنصات.']
};
const metricKeys=['views','plays','likes','reactions','comments','shares','impressions'];
const host = {
  Instagram:new Set(['www.instagram.com']), Facebook:new Set(['www.facebook.com']),
  LinkedIn:new Set(['www.linkedin.com']), TikTok:new Set(['www.tiktok.com']), YouTube:new Set(['www.youtube.com']),
  Spotify:new Set(['open.spotify.com']), X:new Set(['x.com'])
};
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isOwner = item => item.owned === true || /^(own|owner|owned)(\b|_)/i.test(String(item.relationship || item.ownership || ''));

// Exact public Instagram embed was checked for both accounts. The 102.8K
// value is rounded by the external service, while the likes count was seen
// directly on the Instagram embed. No follower identities or unverified shares.
const freshPosts=[
 {id:'igor-audience-reply-20261007',code:'DeL--xJsIom',date:'2026-10-07',views:'102.8K',likes:2110,comments:88,quote:'Hhhhhh'},
 {id:'igor-life-story-20270102',code:'Dhr1sqVo2NR',date:'2027-01-02',plays:101,likes:2}
];
const freshCopy={
 he:['מהשיחה אל הסיפור שלי','שני פרסומים מקוריים משני חשבונותיי, עם תמונות המקור.','תגובה קצרה לשיחה עם הקהל','הפרסום החדש על הדרך שבניתי','צפיות בקירוב','הפעלות','לייקים','תגובות','תמונה מקורית חתוכה לשמירת פרטיות','תצוגת הפרסום המקורי, ללא השוליים','לצפייה בפרסום המקורי','דוגמה אנונימית מתגובות המקור','תצפית 02.01.2027: Instagram (לייקים) ו־vidIQ (צפיות והתגובות). לא אנשים ייחודיים ולא מדגם מייצג.'],
 en:['From a conversation to my story','Two original posts shared by my two accounts, with the actual source previews.','Replying to an audience comment','A new post about the path I built','approx. views','plays','likes','comments','Original preview cropped for privacy','Original publication preview, black margins cropped','View original publication','Anonymous example from source comments','Snapshot 2027-01-02: Instagram (likes) and vidIQ (views, plays, comments). Not unique people or a representative sample.'],
 ru:['От разговора к моей истории','Две оригинальные публикации из моих двух аккаунтов, с исходными превью.','Ответ на комментарий зрителя','Новая публикация о моём пути','просмотров, приблизительно','воспроизведений','лайков','комментариев','Исходное превью обрезано для конфиденциальности','Исходное превью без чёрных полей','Открыть оригинальную публикацию','Анонимный пример комментария','Снимок 02.01.2027: Instagram (лайки) и vidIQ (просмотры, комментарии). Не уникальная аудитория и не репрезентативная выборка.'],
 ar:['من الحوار إلى قصتي','منشوران أصليان من حسابيّ، مع معاينتي المصدر.','ردّ على تعليق أحد المشاهدين','منشور جديد عن المسار الذي بنيته','مشاهدة تقريباً','مرة تشغيل','إعجاب','تعليق','معاينة أصلية مقتصة لحماية الخصوصية','معاينة المنشور الأصلي بعد قص الهوامش السوداء','شاهد المنشور الأصلي','مثال مجهول من تعليقات المصدر','رصد 02.01.2027: Instagram (الإعجابات) وvidIQ (المشاهدات والتعليقات). ليست أعداد أشخاص فريدين أو عينة تمثيلية.']
};
async function sourceStories(output){
 const media=JSON.parse(await fs.readFile(path.join(process.cwd(),'data','public-media.json'),'utf8')).records;
 const cards=[];
 for(const item of freshPosts){
  const r=media.find(x=>x.id===item.id);
  if(!r||r.source!=='https://www.instagram.com/reel/'+item.code+'/'||r.rights!=='external-citation'||r.representation!=='original-publication-poster')throw Error('Unreviewed Instagram source '+item.id);
  const b=await fs.readFile(path.join(output,r.src.slice(1)));if(createHash('sha256').update(b).digest('hex')!==r.sha256)throw Error('Instagram source preview hash '+item.id);
  cards.push({...item,record:r});
 }
 const stylesheet='/styles/7ya-fresh-source-stories-20270102.css';
 await fs.writeFile(path.join(output,stylesheet.slice(1)),'.fresh-source-stories{margin:24px 0 30px;padding:clamp(12px,2vw,24px);border:1px solid #a99a87;border-radius:12px;background:#f3efe6;color:#1a1917}.fresh-source-stories h3,.fresh-source-stories h4,.fresh-source-stories p{color:#1a1917!important;margin:0 0 10px}.fresh-source-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.fresh-source-card{min-width:0;display:flex;flex-direction:column;background:#fff;border:1px solid #b9ac96;border-radius:10px;overflow:hidden}.fresh-source-image{display:block;width:100%;aspect-ratio:4/3;background:#e6dfd1;object-fit:contain}.fresh-source-body{padding:14px}.fresh-source-body h4{font-size:1.2rem;line-height:1.3}.fresh-source-body a{display:inline-flex;min-height:44px;align-items:center;color:#633014!important;font-weight:700}.fresh-source-metrics{display:flex;flex-wrap:wrap;gap:5px 13px;margin:10px 0}.fresh-source-metrics bdi{font-weight:800;font-size:1.2rem}.fresh-source-card small{color:#544d43!important;display:block;overflow-wrap:anywhere}.fresh-source-card blockquote{border-inline-start:2px solid #ad7446;padding-inline-start:10px;margin:10px 0}.fresh-source-figure{margin:0}.fresh-source-figure figcaption{padding:6px 10px;font-size:.76rem;color:#544d43;overflow-wrap:anywhere}@media(max-width:620px){.fresh-source-grid{grid-template-columns:minmax(0,1fr)}}','utf8');
 const render=(locale,i)=>{
  const c=freshCopy[locale],fmt=new Intl.NumberFormat(locale);
  return '<div class="fresh-source-stories" id="latest-original-posts" aria-labelledby="latest-original-posts-title"><h3 id="latest-original-posts-title">'+escape(c[0])+'</h3><p>'+escape(c[1])+'</p><div class="fresh-source-grid">'+cards.map((x,n)=>{
   const r=x.record,metrics=[x.views?['≈102,800',c[4]]:null,Number.isInteger(x.plays)?[fmt.format(x.plays),c[5]]:null,[fmt.format(x.likes),c[6]],Number.isInteger(x.comments)?[fmt.format(x.comments),c[7]]:null].filter(Boolean);
   return '<article class="fresh-source-card" data-original-ig="'+escape(x.code)+'"><figure class="fresh-source-figure"><a href="'+escape(r.source)+'" target="_blank" rel="noopener noreferrer"><img class="fresh-source-image" src="'+escape(r.src)+'" width="'+r.width+'" height="'+r.height+'" loading="lazy" decoding="async" alt="'+escape(r['caption_'+locale])+'"></a><figcaption>'+escape(c[n===0?8:9])+'</figcaption></figure><div class="fresh-source-body"><small>Instagram · @vepretski.igor · @igor.vepretski · <time datetime="'+x.date+'">'+x.date+'</time></small><h4>'+escape(r['caption_'+locale])+'</h4><div class="fresh-source-metrics">'+metrics.map(([v,label])=>'<span><bdi dir="ltr">'+escape(v)+'</bdi> '+escape(label)+'</span>').join('')+'</div>'+(x.quote?'<small>'+escape(c[11])+'</small><blockquote lang="en" dir="ltr">'+escape(x.quote)+'</blockquote>':'')+'<a href="'+escape(r.source)+'" target="_blank" rel="noopener noreferrer">'+escape(c[10])+' ↗</a></div></article>';
  }).join('')+'</div><p style="font-size:.84rem;margin-top:12px">'+escape(c[12])+'</p></div>';
 };
 for(const [i,l] of locales.entries())for(const route of ['','influence']){
  const f=path.join(output,l==='he'?'':l,route,'index.html');let html=await fs.readFile(f,'utf8');const block=render(l,i);
  if(route==='influence'){
    const target=/(<section id="public-impact"[^>]*><header>[\s\S]*?<\/header>)/;
    if(!target.test(html))throw Error('Missing impact editorial '+l);
    html=html.replace(target,(_,head)=>head+block);
  }else{
    const target=/(<div class="social-post-edition" id="public-post-edition" data-social-post-edition><h2>[^<]*<\/h2><p>[\s\S]*?<\/p>)/;
    if(!target.test(html))throw Error('Missing social opening '+l);
    html=html.replace(target,(_,head)=>head+block);
  }
  html=html.replace('</head>','<link rel="stylesheet" href="'+stylesheet+'"></head>');
  await fs.writeFile(f,html,'utf8');
 }
}

export async function addSocialPostsEdition(output) {
  const read = async name => JSON.parse(await fs.readFile(path.join(output,'knowledge',name),'utf8'));
  const [social, media, ledger] = await Promise.all([
    read('social-corpus-20260918.json'), read('verified-public-media-20261204.json'), read('master-public-record-20260918.json')
  ]);
  const records = new Map([...ledger.records, ...media.records, ...social.moments].map(record => [record.id, record]));
  const urls = new Set();
  const items = picks.map(pick => {
    const item = records.get(pick.id);
    if (!item || item.platform !== pick.platform) throw new Error('Missing social edition source: '+pick.id);
    const url = new URL(item.url);
    const hasPostPath = pick.platform === 'YouTube'
      ? url.pathname === '/watch' && /^[A-Za-z0-9_-]{11}$/.test(url.searchParams.get('v') || '')
      : url.pathname.split('/').filter(Boolean).length >= 2;
    if (url.protocol !== 'https:' || url.username || url.password || !host[pick.platform].has(url.hostname) ||
      !hasPostPath || urls.has(url.href)) throw new Error('Invalid social edition source: '+pick.id);
    urls.add(url.href);
    for (const quote of pick.quotes || []) {
      if (!item.audience_reactions?.includes(quote)) throw new Error('Missing public quote: '+pick.id);
    }
    return {pick, url:url.href, owned:isOwner(item), item:refreshPublicSocialMetric(item)};
  });
  for (const [i, locale] of locales.entries()) {
    const filename = path.join(output,locale === 'he' ? '' : locale,'index.html');
    const html = await fs.readFile(filename,'utf8');
    const [title,intro,owned,external,voices] = copy[locale];
    const labels=metricCopy[locale],format=new Intl.NumberFormat(locale);
    const cards = items.map(({pick,url,owned:mine,item}) => {
      const date=item.metric_as_of, source=item.metric_source;
      const stats=typeof date==='string' && /^\d{4}-\d{2}(?:-\d{2})?$/.test(date) && typeof source==='string' && source.trim()
        ? metricKeys.flatMap((key,j)=>Number.isFinite(item.metrics?.[key]) && item.metrics[key]>=0 ? [`<span><bdi><strong>${format.format(item.metrics[key])}</strong></bdi> ${escape(labels[j])}</span>`] : []) : [];
      const snapshot=stats.length?`<div class="seven-post-metrics" style="display:flex;flex-wrap:wrap;gap:.35rem .9rem;margin:.5rem 0;font-size:.88rem">${stats.join('')}</div><details style="font-size:.8rem"><summary style="cursor:pointer">${escape(labels[7])} · <bdi>${escape(date)}</bdi></summary><p>${escape(labels[8])}: <span dir="auto">${escape(source)}</span></p></details>`:'';
      return `<li><a href="${escape(url)}"><small>${escape(pick.platform)} · ${escape(mine ? owned : external)}</small><strong>${escape(pick.title[i])}</strong><span class="social-post-arrow" aria-hidden="true">↗</span></a>${snapshot}${(pick.quotes || []).map(quote => `<blockquote dir="auto" lang="he">${escape(quote)}</blockquote>`).join('')}</li>`;
    }).join('');
    const audienceAnchor = html.includes('id="audience-voices"') ? "audience-voices" : "audience-pulse";
    const section = `<div class="social-post-edition" id="public-post-edition" data-social-post-edition><h2>${escape(title)}</h2><p>${escape(intro)}</p><ul>${cards}</ul><p>${escape(labels[9])}</p><a class="social-post-more" href="#${audienceAnchor}">${escape(voices)} ↓</a></div>`;
    const target = /(<section class="recording-edition[^"]*" id="recordings">[\s\S]*?)(<\/section>)/;
    if (!target.test(html) || !html.includes(`id="${audienceAnchor}"`)) throw new Error('Missing existing editorial or audience section: '+locale);
    const next = html.replace(target,(_all,before,after)=>before+section+after)
      .replace(/(href="\/styles\/public-voices-wall-20261127\.css\?v=)3"/g,(_all,prefix)=>prefix+'4"');
    await fs.writeFile(filename,next,'utf8');
  }
  await sourceStories(output);
  console.log('SOCIAL_POST_EDITION: '+items.length+' public posts across '+new Set(picks.map(pick => pick.platform)).size+' platforms, four localized homepages');
}
