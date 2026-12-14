/** Deterministic acceptance checks for QA #426's four public home routes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const homes = [
  ['he', 'index.html', '/', 'איגור ופרצקי'],
  ['en', 'en/index.html', '/en/', 'Igor Vepretski'],
  ['ru', 'ru/index.html', '/ru/', 'Игорь Вепрецкий'],
  ['ar', 'ar/index.html', '/ar/', 'إيغور فيبريتسكي']
];
const routes = {he:'/', en:'/en/', ru:'/ru/', ar:'/ar/'};
for (const [locale, file, ownPath, name] of homes) {
  const html = fs.readFileSync(file, 'utf8');
  assert.match(html, new RegExp(`<h1[^>]*>${name}</h1>`), `${locale}: person name must be the H1`);
  assert.match(html, /class="first-person-video[^"]*"[\s\S]*?youtube\.com\/watch\?v=fxFAUrb1h0M/, `${locale}: first-person video must directly link to YouTube`);
  assert.match(html, /class="corpus-clarification"[\s\S]*?(?:September 2026|сентябрь 2026|ספטמבר 2026|سبتمبر 2026)/, `${locale}: corpus must be dated`);
  const switcher = html.match(/data-seven-languages[\s\S]*?<\/span>/)?.[0] || '';
  for (const [language, path] of Object.entries(routes)) {
    assert.match(switcher, new RegExp(`href="${path}"[^>]*lang="${language}"`), `${locale}: ${language} link must target ${path}`);
  }
  const hrefs = [...switcher.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(hrefs).size, 4, `${locale}: language destinations must be distinct`);
  assert.equal(routes[locale], ownPath);
  const chapterNavStart = html.indexOf('<nav class="life-album-index"');
  const chapterNavEnd = chapterNavStart >= 0 ? html.indexOf('</nav>', chapterNavStart) : -1;
  const chapterNav = chapterNavStart >= 0 && chapterNavEnd >= 0 ? html.slice(chapterNavStart, chapterNavEnd + 6) : '';
  assert.ok(chapterNav, `${locale}: Life Album chapter index must be present in static HTML`);
  assert.ok(chapterNav.includes('role="progressbar"'), `${locale}: chapter progress must be accessible`);
  for (const id of ['home','personal-moments','audience-pulse','story','work','originals','media','now']) {
    assert.ok(chapterNav.includes(`href="#${id}"`), `${locale}: chapter index must link to #${id}`);
    assert.ok(html.includes(`id="${id}"`), `${locale}: chapter target #${id} must exist`);
  }
  assert.ok(html.includes('href="/styles/life-album-navigation-20261203.css?v=2"'), `${locale}: chapter index stylesheet must load`);
  assert.ok(html.includes('src="/scripts/life-album-navigation-20261203.js?v=1"'), `${locale}: chapter navigation behavior must load`);
  const storyStart = html.indexOf('<section class="story" id="story"');
  const storyEnd = storyStart >= 0 ? html.indexOf('</section>', storyStart) : -1;
  assert.ok(storyStart >= 0 && storyEnd > storyStart, `${locale}: chronological life story must be present`);
  const lifeStory = html.slice(storyStart, storyEnd);
  const milestones = ['1993', '2008–2011', '2012–2013', '2015–2021', '2022'];
  let previous = -1;
  for (const milestone of milestones) {
    const position = lifeStory.indexOf(milestone);
    assert.ok(position > previous, `${locale}: life milestones must be present and chronologically ordered: ${milestone}`);
    previous = position;
  }
  assert.ok(lifeStory.includes('Palsar 401') || lifeStory.includes('PALSAR 401') || lifeStory.includes('פלס״ר 401'), `${locale}: military chapter must identify Palsar 401`);
  assert.ok(lifeStory.includes('Elem') || lifeStory.includes('עלם'), `${locale}: childhood chapter must retain the Elem turning point`);
  assert.ok(!lifeStory.includes('1990 → 2011'), `${locale}: obsolete compressed childhood timeline must be removed`);
  assert.ok(!lifeStory.includes('2012 → 2021'), `${locale}: obsolete compressed service timeline must be removed`);
  const featureVideo = html.slice(html.indexOf('<section class="first-person-video'), html.indexOf('</section>', html.indexOf('<section class="first-person-video')));
  assert.ok(featureVideo.includes('youtube-nocookie.com/embed/fxFAUrb1h0M'), `${locale}: first-person video must be embedded in the page`);
  const mediaStart = html.indexOf('<section class="journey-media" id="journey-media"');
  const mediaEnd = mediaStart >= 0 ? html.indexOf('</section>', mediaStart) : -1;
  assert.ok(mediaStart >= 0 && mediaEnd > mediaStart, `${locale}: documentary video archive must be present`);
  const journeyMedia = html.slice(mediaStart, mediaEnd);
  const videoIds = ['kS2CRiqRaXo','AE5hDzLM5XU','SOpAglwkJ8I','jRjZjpqAgEw','3XxoBtSL2pg'];
  for (const id of videoIds) {
    assert.ok(journeyMedia.includes(`youtube-nocookie.com/embed/${id}`), `${locale}: original video ${id} must be embedded`);
    assert.ok(journeyMedia.includes(`youtube.com/watch?v=${id}`), `${locale}: original video ${id} must link to its source`);
  }
  assert.equal((journeyMedia.match(/<iframe\b/g) || []).length, videoIds.length, `${locale}: exactly five source videos must be embedded in the archive`);
  if (locale !== 'he') {
    const localizedSentinels = locale === 'en'
      ? ['The audience is part of the story.','A real life, in sequence.','434 records. Not three cards.']
      : locale === 'ru'
        ? ['Аудитория — часть этой истории.','Настоящий жизненный путь.','434 записи. Не три карточки.']
        : ['الجمهور جزء من هذه القصة.','إنها رحلة حياة حقيقية.','434 سجلاً. وليس ثلاث بطاقات.'];
    for (const phrase of localizedSentinels) {
      assert.ok(html.includes(phrase), `${locale}: expected localized Life Album copy: ${phrase}`);
    }
    for (const sourceTitle of ['סבתא שלי נפלה קורבן להונאה','מנער בסיכון ליזם חברתי','אבא מושלם — זה אבא ששם','מיינדסט עם שלומי חסטר','StartOn: תשתית של שייכות']) {
      assert.ok(html.includes(sourceTitle), `${locale}: original source title must remain intact: ${sourceTitle}`);
    }
    for (const leakedPhrase of ['כשאותו רגע חי גם מחוץ לערוץ Owned','לא כל השפעה צריכה להיות ויראלית','ה־One Pager הSourcesי של StartOn','סבתא Owned נפלה קורבן להונאה','מיאל — כשStory עובר עמוד','כשהילד Owned מותקף בבית הספר','קולות מהתגובות']) {
      assert.ok(!html.includes(leakedPhrase), `${locale}: mixed-language editorial copy must be localized: ${leakedPhrase}`);
    }
    assert.ok(html.includes('<body class="home-page">'), `${locale}: localized homepage must use the Life Album page scope`);
    assert.ok(html.includes('href="/styles/life-album-20261203.css?v=4"'), `${locale}: localized homepage must load the Life Album stylesheet`);
  }
}
const homepage = fs.readFileSync('index.html', 'utf8');
assert.ok(homepage.includes('href="/styles/life-album-20261203.css?v=4"'), 'Hebrew homepage must load the Life Album stylesheet');
const lifeAlbumStyle = fs.readFileSync('styles/life-album-20261203.css', 'utf8');
assert.ok(lifeAlbumStyle.includes('body.home-page .launch-hero'), 'Life Album stylesheet must contain the homepage hero layer');
assert.ok(lifeAlbumStyle.includes('body.home-page .hero:not(.launch-hero)'), 'Life Album stylesheet must support legacy localized hero markup');
assert.ok(lifeAlbumStyle.includes('body.home-page .topbar'), 'Life Album stylesheet must support legacy localized navigation');
const chapterStyle = fs.readFileSync('styles/life-album-navigation-20261203.css', 'utf8');
assert.ok(chapterStyle.includes('.life-album-chapters'), 'Chapter index stylesheet must define the chapter rail');
assert.ok(chapterStyle.includes('@media(max-width:620px)'), 'Chapter index must define a mobile layout');
const chapterScript = fs.readFileSync('scripts/life-album-navigation-20261203.js', 'utf8');
assert.ok(chapterScript.includes('IntersectionObserver'), 'Chapter index must track the active chapter');
assert.ok(chapterScript.includes('aria-current'), 'Chapter index must expose its active state accessibly');
const siteContract = fs.readFileSync('scripts/site-contract.mjs', 'utf8');
assert.ok(siteContract.includes("'life-album-20261203.css'"), 'Life Album stylesheet must be included in the static style allowlist');
assert.ok(siteContract.includes("'styles/life-album-20261203.css'"), 'Life Album stylesheet must be required by the artifact contract');
assert.ok(siteContract.includes("'life-album-navigation-20261203.css'"), 'Chapter index stylesheet must be in the static style allowlist');
assert.ok(siteContract.includes("'life-album-navigation-20261203.js'"), 'Chapter navigation script must be in the static script allowlist');
assert.ok(siteContract.includes("'styles/life-album-navigation-20261203.css'"), 'Chapter index stylesheet must be required by the artifact contract');
assert.ok(siteContract.includes("'scripts/life-album-navigation-20261203.js'"), 'Chapter navigation script must be required by the artifact contract');

const voices = fs.readFileSync('scripts/public-voices-wall-20261127.js', 'utf8');
assert.match(voices, /let records = fallbackRecords/);
assert.match(voices, /remoteRecords\.length \? remoteRecords : fallbackRecords/);
assert.match(voices, /fallbackRecords\.length\) render\(\)/);
console.log('QA_426_HOME: PASS (four locale switchers, Life Album chapter map, person-first hero, dated corpus, static response fallback)');

// The four homepage editions share the visual system and preserve original media links.
for (const file of ['index.html', 'en/index.html', 'ru/index.html', 'ar/index.html']) {
  const html = fs.readFileSync(file, 'utf8');
  assert.match(html, /data-first-fold-life/, file + ': original portrait section');
  assert.match(html, /life-album-20261203\.css\?v=4/, file + ': shared editorial styles');
}
assert.match(lifeAlbumStyle, /\.hero\[data-first-fold-life\][\s\S]*--edition-paper/);
assert.match(lifeAlbumStyle, /\.ya-feature>\.ya-card:first-child:not\(\.ya-source-only\)/);
assert.match(lifeAlbumStyle, /\.recording-edition \.recording-cover/);


// P1 editorial staging: exercised by the existing ci:local QA gate.
const { renderP1Life } = await import('./personal-editorial-build.mjs');
const p1Fixture = '<!doctype html><html><head></head><body><main><section class="hero" id="home"><h1>Igor</h1></section><section id="story">Existing story</section></main></body></html>';
for (const locale of ['he','en','ru']) {
  const out = renderP1Life(p1Fixture, locale);
  assert.deepEqual([...out.matchAll(/data-p1-chapter="([^"]+)"/g)].map(m => m[1]), ['origins','between-worlds','proof','living-story']);
  assert.equal((out.match(/<details>/g) || []).length, 4);
  assert.equal((out.match(/<summary>/g) || []).length, 4);
  assert.equal((out.match(/data-p1-canonical-note/g) || []).length, 1, locale + ': transparent age correction');
  assert.equal((out.match(/data-p1-scoped-governance/g) || []).length, 1, locale + ': historical institutional claims');
  assert.match(out, /2022[\s\S]*2023/);
  assert.match(out, /Founders Hub/);
  assert.match(out, /Azure/);
  assert.match(out, /21[\s\S]*20/);
  assert.doesNotMatch(out, /content-1759282459625|v-sapplebaum|@president\.gov\.il/i);
  assert.ok(out.includes('lang="'+locale+'" dir="'+(locale==='he'?'rtl':'ltr')+'"'));
  assert.ok(out.includes('id="story">Existing story'));
  assert.ok(out.includes('https://www.makorrishon.co.il/nrg/online/54/ART2/235/169.html'));
  assert.doesNotMatch(out, /drive\.google\.com|mail\.google\.com|scontent[^"]*fbcdn\.net|sha256|S04_TEMPLE|S07_NOVA|IMG_6585/i);
  assert.throws(() => renderP1Life(out, locale), /duplicate homepage anchor/);
  assert.throws(() => renderP1Life('<html><head></head></html>', locale), /homepage anchor/);
}
assert.equal(renderP1Life(p1Fixture,'ar'), p1Fixture);
console.log('P1_EDITORIAL: trilingual chapters, source drawers, privacy exclusions and AR preservation passed');


// V3 primitive ownership and real intrinsic image size, not a synthetic fixture.
const tokens = fs.readFileSync('styles/7ya-tokens.css','utf8');
const primitive = name => {
  const m = tokens.match(new RegExp('--7ya-'+name+':\\s*(#[0-9a-f]{6});','i'));
  assert.ok(m, name);
  return m[1];
};
const luminance = hex => hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255)
  .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  .reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
const contrast = (a,b) => { const x=luminance(primitive(a)),y=luminance(primitive(b)); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
for(const [a,b,min] of [['human','obsidian',4.5],['gold','obsidian',4.5],['signal','obsidian',3],['olive','human',4.5],['editorial-rust','human',4.5],['cinema-olive-ink','obsidian',4.5]]) assert.ok(contrast(a,b)>=min,a+'/'+b);
assert.doesNotMatch(lifeAlbumStyle,/--7ya-(?:obsidian|elevated|olive|signal|gold|human|muted)\s*:\s*#/i);
const portraitBytes=fs.readFileSync('assets/igor-home-portrait-20260712.webp');
assert.equal(portraitBytes.toString('ascii',12,16),'VP8 ');
assert.deepEqual([...portraitBytes.subarray(23,26)],[157,1,42]);
const w=portraitBytes.readUInt16LE(26)&0x3fff,h=portraitBytes.readUInt16LE(28)&0x3fff;
assert.deepEqual([w,h],[1600,1600]);
for(const [,file] of homes){
  const html=fs.readFileSync(file,'utf8');
  assert.ok(html.indexOf('href="/styles/7ya-tokens.css?v=1"')>=0);
  assert.ok(html.indexOf('href="/styles/7ya-tokens.css?v=1"')<html.indexOf('href="/styles/life-album-20261203.css?v=4"'));
  const hero=html.match(/<section\b[^>]*\bid="home"[^>]*>[\s\S]*?<\/section>/i)?.[0]||'';
  assert.match(hero,/data-surface="cinema"/);
  const img=hero.match(/<img\b[^>]*>/)?.[0]||'';
  assert.match(img,new RegExp('width="'+w+'"'));
  assert.match(img,new RegExp('height="'+h+'"'));
  assert.match(img,/fetchpriority="high"/);
  assert.doesNotMatch(img,/loading="lazy"/);
}
console.log('V3_TOKENS_HERO: primitive ownership, opaque contrast and intrinsic dimensions passed');

/* Recovered Life Album interactions: verify the real runtime with a small DOM fixture. */
{
  const navigation = fs.readFileSync('scripts/life-album-navigation-20261203.js','utf8');
  class Element {
    constructor(classes=[]) {
      this.dataset={};this.attrs={};this.children=[];this.hidden=false;this.events={};this.style={};
      this.classList={contains:value=>classes.includes(value)};
    }
    append(...items){this.children.push(...items)}
    prepend(item){this.children.unshift(item)}
    setAttribute(key,value){this.attrs[key]=value}
    getAttribute(key){return this.attrs[key]??null}
    removeAttribute(key){delete this.attrs[key]}
    addEventListener(key,fn){this.events[key]=fn}
    get childElementCount(){return this.children.length}
    querySelectorAll(key){return this.select?.[key]||[]}
    querySelector(key){return this.querySelectorAll(key)[0]||null}
    before(element){this.beforeEl=element}
    after(element){this.nextElementSibling=element}
    getBoundingClientRect(){return {top:0}}
  }
  const ids=['home','personal-moments','audience-pulse','story','work','originals','media','now'];
  for(const [locale,file] of homes){
    const html=fs.readFileSync(file,'utf8');
    const storyHtml=html.match(/<section class="story" id="story"[\s\S]*?<\/section>/)?.[0]||'';
    const chapterTypes=[...storyHtml.matchAll(/class="chapter (origin|service|turning)"/g)].map(match=>match[1]);
    assert.deepEqual(chapterTypes,['origin','service','service','service','turning','turning']);
    assert.ok(storyHtml.includes('class="source-shot" href="https://www.youtube.com/watch?v=kS2CRiqRaXo"'));
    const sections=Object.fromEntries(ids.map(id=>[id,new Element()]));
    const nav=new Element();
    nav.select={'.life-album-chapters a[href^="#"]':ids.map(id=>{const link=new Element();link.setAttribute('href','#'+id);return link;})};
    const path=new Element(),chapters=chapterTypes.map(type=>new Element(['chapter',type]));
    const interview=new Element();interview.setAttribute('href','https://www.youtube.com/watch?v=kS2CRiqRaXo');
    chapters[3].select={'a.source-shot':[interview]};
    path.select={':scope > article.chapter':chapters};
    const document={documentElement:{lang:locale},getElementById:id=>sections[id],createElement:()=>new Element(),
      querySelector:key=>key==='[data-life-album-index]'?nav:key==='#story .story-path'?path:key==='[data-life-period-selector]'?path.beforeEl:null};
    const window={addEventListener(){},requestAnimationFrame(fn){fn()},innerHeight:800};
    new Function('document','window',navigation)(document,window);
    const buttons=path.beforeEl.children[1].children;
    assert.equal(buttons.length,4);
    const visible=[];
    for(const button of buttons){
      button.events.click();
      visible.push(chapters.filter(chapter=>!chapter.hidden).length);
      assert.equal(button.attrs['aria-pressed'],'true');
      assert.equal(buttons.filter(b=>b.attrs['aria-pressed']==='true').length,1);
    }
    assert.deepEqual(visible,[6,1,3,2]);
    buttons[0].events.click();
    assert.ok(chapters.every(chapter=>!chapter.hidden));
    assert.equal(interview.children[0].src,'/assets/personal-moments-20261204/kS2CRiqRaXo.webp');
    assert.ok(fs.existsSync('assets/personal-moments-20261204/kS2CRiqRaXo.webp'));
    assert.equal(ids.filter(id=>sections[id].nextElementSibling).length,3);
  }
  console.log('RECOVERED_LIFE_JOURNEY: four locales, era filter, reset, handoffs and source poster passed');
}

/* Protect the thematic publication expansion: reviewed exact objects only. */
{
  const {selectAdditionalPublications,selectPublicDistribution,selectFurtherVideos,renderAdditionalPublications}=await import('./life-media-route-20261213.mjs');
  const rows=name=>JSON.parse(fs.readFileSync(name,'utf8')).records;
  const seen=new Set(rows('data/public-media.json').map(r=>r.source));
  const reviewed=[...rows('knowledge/reviewed-media-chapters-20261208.json'),...rows('knowledge/reviewed-public-media-expansion-20261208.json')];
  const initial=selectAdditionalPublications(reviewed,seen);
  const ledger=rows('knowledge/master-public-record-20260918.json');
  const verified=rows('knowledge/verified-public-media-20261204.json');
  const prior=new Set([...seen,...initial.map(r=>r.href)]);
  const distribution=selectPublicDistribution(ledger,verified,prior);
  const further=selectFurtherVideos(rows('knowledge/impact-public-posts-20261205.json'),new Set([...prior,...distribution.map(r=>r.href)]));
  assert.ok(further.length>=17,'Additional verified channel metadata coverage must not regress');
  // Test exact newly reviewed source objects in isolation; the album pipeline still deduplicates against earlier lanes.
  const newReleaseIds=["DUtryxIDLQ2","DZxDp1UAO0k","4LjSps93LnMe1c1uYIfb2L","6Lay9tA6tw7YeCAuighg9L","1724569427"];
  const newVideoIds=["2Z0dnj9eWa4","1Ml7kPWNU7w","c6ueWxKXNg0"];
  const newReleases=selectAdditionalPublications(reviewed.filter(r=>newReleaseIds.includes(r.id)),new Set());
  const newVideos=selectFurtherVideos(rows('knowledge/impact-public-posts-20261205.json').filter(r=>newVideoIds.includes(r.id)),new Set());
  assert.deepEqual(newReleases.map(r=>r.id).sort(),newReleaseIds.slice().sort());
  assert.deepEqual(newVideos.map(r=>r.id).sort(),newVideoIds.slice().sort());
  assert.ok(newVideos.every(r=>r.chapter==='starton'&&!r.image&&r.player));
  assert.ok(newReleases.filter(r=>r.platform==='YouTube').every(r=>r.image&&r.player==='https://www.youtube-nocookie.com/embed/'+r.id),'Reviewed YouTube covers must also have opt-in original playback');
  assert.ok(newReleases.filter(r=>r.platform==='Spotify').every(r=>r.image.startsWith('https://image-cdn-fa.spotifycdn.com/image/')&&!r.player));
  const malformed=reviewed.filter(r=>r.platform==='Spotify').map(r=>({...r,image:'https://example.invalid/image/ab67616d00001e021f87fa0a36a8eccd9640cc82'}));
  assert.equal(selectAdditionalPublications(malformed,new Set()).length,0);
  assert.equal(selectAdditionalPublications(reviewed,new Set(newReleases.map(r=>r.href))).filter(r=>newReleaseIds.includes(r.id)).length,0);
  for(const locale of ['he','en','ru','ar']){
    const rendered=renderAdditionalPublications(locale,[...newReleases,...newVideos]);
    for(const id of [...newReleaseIds,...newVideoIds])assert.ok(rendered.includes('data-life-publication="'+id+'"'),locale+' '+id);
    assert.doesNotMatch(rendered,/<iframe\b/);
  }
  const promotedFilmIds=new Set(['weuWv0tBt1U','ZRrVRuSF4cA','s2cFUpNkVkI','RNWrGvipAqY','M25mWyG7TLg']);
  assert.ok(further.every(r=>r.player==='https://www.youtube-nocookie.com/embed/'+r.id && (promotedFilmIds.has(r.id)?r.image==='https://i.ytimg.com/vi/'+r.id+'/hqdefault.jpg':!r.image)), 'Only explicitly reviewed thematic films may have source-matched provider thumbnails');
  const all=[...initial,...distribution,...further];
  assert.ok(initial.length>=13,'Reviewed release coverage must not regress');
  assert.ok(distribution.filter(r=>r.platform==='Facebook').length>=7,'Facebook expansion must not regress');
  assert.ok(distribution.filter(r=>r.platform==='TikTok').length>=19,'Verified TikTok expansion must not regress');
  assert.equal(new Set(all.map(r=>r.href)).size,all.length);
  assert.equal(selectPublicDistribution(ledger.map(r=>({...r,archive_only:true})),verified.map(r=>({...r,owned:false})),prior).length,0);
  for(const locale of ['he','en','ru','ar']){
    const html=renderAdditionalPublications(locale,all);
    assert.equal((html.match(/data-life-publication="/g)||[]).length,all.length);
    assert.doesNotMatch(html,/<iframe\b/,'No external player may load before visitor action');
  }
  console.log('LIFE_MEDIA_PUBLICATIONS: verified source eligibility, deduplication and four-language rendering');
}

/* Media-first regression: the build must not put the album in closed details. */
{
  const {placeVisibleLifeMediaRoute}=await import('./life-media-route-20261213.mjs');
  const fixture='<main><section id="personal-moments"></section><section class="igor-home-reset"></section><details class="home-deep-archive"><summary>More</summary><section class="story" id="story"></section></details></main>';
  for(const locale of ['he','en','ru','ar']){
    const result=placeVisibleLifeMediaRoute(fixture,'<section id="life-media-route">Original media</section>',locale);
    assert.ok(result.indexOf('id="personal-moments"')<result.indexOf('id="life-media-route"'),locale);
    assert.ok(result.indexOf('id="life-media-route"')<result.indexOf('<details class="home-deep-archive"'),locale+': media must be visible without opening details');
    assert.ok(result.indexOf('id="life-media-route"')<result.indexOf('<section class="igor-home-reset"'),locale+': media precedes navigation summary');
  }
  console.log('LIFE_MEDIA_VISIBILITY: album stays outside collapsed archive');
}

/* Source parity: a translation must never erase or substitute documentary media. */
{
  const mosaicEntries = file => {
    const html = fs.readFileSync(file,'utf8');
    const section=html.match(/<section class="personal-moments"[\s\S]*?<\/section>/)?.[0]||'';
    const cards=[...section.matchAll(/<a\b[^>]*class="personal-moment(?:\s[^"]*)?"[^>]*>[\s\S]*?<\/a>/g)].map(m=>m[0]);
    assert.ok(cards.length>=10,file+': preserve the original ten moments');
    return cards.map(card=>{
      const href=card.match(/href="([^"]+)"/)?.[1];
      const src=card.match(/<img[^>]*src="([^"]+)"/)?.[1];
      assert.ok(href&&src,file+': every moment must have a visible preview and destination');
      assert.ok(src.startsWith('/assets/'),file+': use the local original preview');
      assert.ok(fs.existsSync(src.slice(1)),file+': missing media '+src);
      return {href,src};
    });
  };
  const original=mosaicEntries('index.html');
  for(const file of ['en/index.html','ru/index.html','ar/index.html'])assert.deepEqual(mosaicEntries(file),original,file+': documentary source parity');
  console.log('RECOVERED_EDITORIAL_MOSAIC: source-linked local previews preserved across all four locales');
}
