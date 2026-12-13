import { installPublicConversation } from './public-conversation-pilot.mjs';
import { installOriginalChapterIndex } from './original-chapter-index-20261209.mjs';
import { installUsArchive } from './us-archive-exhibit-20261209.mjs';
import { installPublicRegistries, shouldCopyPublicSource } from './public-registry-output.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  publicDataDirectories,
  publicRootFiles,
  publicRouteDirectories,
  publicScriptFiles,
  publicStyleFiles,
} from './site-contract.mjs';
import { localizeStaticSite } from './localize-static-site.mjs';
import { installPublicFeedSubscription } from './public-feed-subscription.mjs';
import { projectLegacyTikTokCard } from './metricool-public-refresh-20261206.mjs';
import { installLocaleSectionContinuity } from './locale-section-continuity.mjs';
import { aiProfileTitles, translateAiProfile } from './ai-profile-translations.mjs';
import { addChapterSources } from './chapter-sources.mjs';
import { installSocialImpactTimeline } from './social-impact-timeline.mjs';
import { installJourneyPublicStories } from './journey-public-stories.mjs';
import { installVisualHistory } from './visual-history.mjs';
import { installStaticMediaFacades } from './static-media-facades.mjs';
import { installResearchLibrary } from './research-library.mjs';
import { addSocialPostsEdition } from './social-posts-edition.mjs';
import { installPublicProfileDirectory } from './public-profile-directory.mjs';
import { installMusicArchive } from './music-archive.mjs';
import { installImpactVoices } from './impact-voices-edition.mjs';
import { installImpactLibrary } from './impact-library-build.mjs';
import { installOriginalScreeningRoom } from './original-screening-room.mjs';
import { installIgorContext } from './igor-context-build.mjs';
import { installSpeakerRecording } from './speaker-leadership-edition.mjs';
import { installPublicationAtlas } from './publication-atlas-build.mjs';
import { installCompactExperience } from './compact-personal-experience.mjs';
import { installChapterGalleries } from './chapter-galleries-20261208.mjs';
import { installPersonalEditorial } from './personal-editorial-build.mjs';
import { installPersonalLifeRoute } from './home-journey-reset-20261213.mjs';
import { installLifeMediaRoute } from './life-media-route-20261213.mjs';

const root = process.cwd();
const output = path.join(root, 'dist');
const guideStyleTag = '<link rel="stylesheet" href="/styles/7ya-signal-key-20260715.css?v=20261213-growth11" data-7ya-signal-key-assets="20260715">';
const guideScriptTag = '<script src="/scripts/7ya-signal-key-20260715.js?v=20261213-growth11" data-7ya-signal-key-assets="20260715" defer></script>';
const manifestTag = '<link rel="manifest" href="/site.webmanifest" data-7ya-pwa="20260817">';
const appleTouchIconTag = '<link rel="apple-touch-icon" sizes="180x180" href="/assets/7ya-app-icon-180.png" data-7ya-app-icon="20260817">';
const appleWebAppTitleTag = '<meta name="apple-mobile-web-app-title" content="7YA" data-7ya-app-icon="20260817">';
const appleWebAppCapableTag = '<meta name="apple-mobile-web-app-capable" content="yes" data-7ya-app-icon="20260817">';
const mobileWebAppCapableTag = '<meta name="mobile-web-app-capable" content="yes" data-7ya-app-icon="20260817">';
const controlStyleTag = '<link rel="stylesheet" href="/styles/7ya-control-layer-20260726.css?v=1" data-7ya-control-assets="20260726">';
const controlScriptTag = '<script src="/scripts/7ya-control-layer-20260726.js" data-7ya-control-assets="20260726" defer></script>';


const personalMediaStyleTag = '<link rel="stylesheet" href="/styles/personal-media-runtime-20260921.css?v=1" data-7ya-personal-media="20260921">';
const personalMediaScriptTag = '<script src="/scripts/personal-media-runtime-20260921.js?v=2" data-7ya-personal-media="20260921" defer></script>';
const siteImpactStyleTag = '<link rel="stylesheet" href="/styles/site-impact-layer-20260918.css?v=5" data-7ya-impact-layer="20260918">';
const siteImpactScriptTag = '<script src="/scripts/site-impact-layer-20260918.js?v=3" data-7ya-impact-layer="20260918" defer></script>';
const siteHumanNavMarkup = `<nav class="seven-human-nav" data-seven-human-nav aria-label="ניווט אחיד ב־7YA">
  <a href="/">ראשי</a><a href="/igor-vepretski/">הסיפור</a><a href="/influence/">הפיד</a><a href="/library/">מקור</a><a href="/evidence/">ראיות</a><a href="/journey/">המסע</a><a class="seven-human-nav-cta" href="/contact/">דברו איתי</a>
</nav>`;
const siteImpactEligible = new Set([
  'entity/index.html','evidence/index.html','verify/index.html','ledger/index.html','delta-audit/index.html'
]);
const sitePersonalAnchorEligible = new Set([
  '7ya/index.html','museum/index.html','create/index.html','history/index.html','igor-vepretski/index.html',
  'journey/index.html','starton/index.html','radar/index.html','influence/index.html','research/index.html',
  'response-ai/index.html','speaker/index.html','talk/index.html','media/index.html','library/index.html',
  'articles/index.html','contact/index.html','legacy/index.html'
]);
const sitePersonalAnchorMarkup = `<aside class="seven-person-anchor" data-seven-person-anchor aria-label="איגור ופרצקי — האדם מאחורי האתר">
  <a class="seven-person-anchor-main" href="/igor-vepretski/"><img src="/assets/igor-home-portrait-20260712.webp" alt="איגור ופרצקי" loading="eager" decoding="async"><span><small>IGOR VEPRETSKI · 7YA</small><strong>איגור ופרצקי</strong><em>החיים · העשייה · התוכן המקורי</em></span></a>
  <nav aria-label="החשבונות המקוריים"><a href="https://www.instagram.com/igor.vepretski/" target="_blank" rel="noreferrer me">Instagram ↗</a><a href="https://www.instagram.com/vepretski.igor/" target="_blank" rel="noreferrer me">Instagram · archive ↗</a><a href="https://www.tiktok.com/@igor.vepretski" target="_blank" rel="noreferrer me">TikTok ↗</a><a href="https://www.youtube.com/@IgorVepretski" target="_blank" rel="noreferrer me">YouTube ↗</a><a href="https://www.facebook.com/vepretski7" target="_blank" rel="noreferrer me">Facebook ↗</a><a href="https://www.linkedin.com/in/vepretski/" target="_blank" rel="noreferrer me">LinkedIn ↗</a><a href="https://www.threads.net/@igor.vepretski" target="_blank" rel="noreferrer me">Threads ↗</a><a href="https://x.com/igorvepretski" target="_blank" rel="noreferrer me">X ↗</a><a href="https://t.me/vepretski" target="_blank" rel="noreferrer me">Telegram ↗</a><a href="/influence/#public-channels">כל הרשתות →</a></nav>
</aside>`;
const siteImpactMarkup = `<section class="seven-proof-layer" data-seven-proof-layer aria-label="שכבת השפעה ציבורית">
  <div class="seven-proof-head">
    <div><div class="seven-proof-kicker">#7YA · אלבום החיים · 2026</div><h2>העמוד הזה הוא רק שכבה אחת.<br><em>הרשומה גדולה יותר.</em></h2></div>
    <p>פרסומים, וידאו, עיתונות, מוזיקה, פודקאסטים, Facebook, Instagram ותגובות ציבוריות נשמרים באותה מערכת — עם מקור, תאריך והקשר.</p>
  </div>
  <div class="seven-proof-metrics">
    <a href="/influence/#master-public-record"><b data-seven-proof-master-count>434</b><span>רשומות במאגר החיים המלא</span><small>למאגר המלא ↗</small></a>
    <a href="/influence/#live-social-corpus"><b data-seven-proof-count>59</b><span>רשומות בקורפוס החברתי האוצר</span><small>לפיד הנבחר ↗</small></a>
    <a href="/influence/#master-public-record"><b>248,155</b><span>חשיפה ב־Instagram · אוגוסט 2023</span><small>דוח רשמי של החשבון</small></a>
    <a href="https://www.instagram.com/igor.vepretski/" target="_blank" rel="noreferrer"><b>213K</b><span>views · The special ingredient #israel</span><small>נתוני החשבון שלי</small></a>
    <a href="https://www.facebook.com/lan2lan.sta2sim/posts/pfbid0icaS4EV3EFHPbtTaexx3X4Lo9UGQD22Nvm8xzkpJRqiJSLro9D3zNp1PX6SJ26iPl" target="_blank" rel="noreferrer"><b>4,124</b><span>תגובות־רגש ב־Facebook · אבא מושלם</span><small>צילום מצב ציבורי</small></a>
    <a href="https://www.instagram.com/p/Co4HKRLoack/" target="_blank" rel="noreferrer"><b>2,329</b><span>לייקים ב־Instagram · אבא מושלם</span><small>פוסט ציבורי</small></a>
  </div>
  <div class="seven-proof-visuals">
    <a class="seven-proof-visual" href="/igor-vepretski/"><img src="/assets/igor-home-portrait-20260712.webp" alt="איגור ופרצקי" loading="lazy"><span>האדם מאחורי הרשומה</span></a>
    <a class="seven-proof-visual" href="https://www.youtube.com/watch?v=SOx8DUXFIEw" target="_blank" rel="noreferrer"><img src="https://i.ytimg.com/vi/SOx8DUXFIEw/hqdefault.jpg" alt="StartOn בווידאו" loading="lazy"><span>StartOn · YouTube ↗</span></a>
    <a class="seven-proof-visual" href="https://www.youtube.com/watch?v=jRjZjpqAgEw" target="_blank" rel="noreferrer"><img src="https://i.ytimg.com/vi/jRjZjpqAgEw/maxresdefault.jpg" alt="BIZZI feat Vepretski" loading="lazy"><span>BIZZI · MUSIC ↗</span></a>
    <a class="seven-proof-visual" href="https://holon.mynet.co.il/local_news/article/hjxqegkiq" target="_blank" rel="noreferrer"><img src="https://pic1.yitweb.co.il/cdn-cgi/image/f%3Dauto%2Cw%3D740%2Cq%3D75/picserver/mynet/crop_images/2022/05/11/r1F0NeKU9/r1F0NeKU9_0_0_640_360_0_large.jpg" alt="StartOn ב-mynet חולון" loading="lazy"><span>mynet · חזרה לג׳סי כהן ↗</span></a>
  </div>
  <div class="seven-proof-context" data-seven-proof-context><a class="seven-proof-card" href="/influence/"><small>אלבום חיים</small><h3>טוען רשומות רלוונטיות לעמוד…</h3><p>הקורפוס נטען מהמקור של 7YA.</p><b>למפת ההשפעה ↗</b></a></div>
  <nav class="seven-proof-links" data-seven-proof-links aria-label="כל חלקי 7YA והמקורות הקנוניים">
    <a href="/igor-vepretski/">החיים והזהות <span>↗</span></a>
    <a href="/starton/">StartOn <span>↗</span></a>
    <a href="/media/">מדיה <span>↗</span></a>
    <a href="/research/">מחקר <span>↗</span></a>
    <a href="https://igorvepretski.academia.edu/" target="_blank" rel="noreferrer">Academia <span>↗</span></a>
    <a href="/articles/">כתיבה <span>↗</span></a>
    <a href="/influence/">השפעה <span>↗</span></a>
    <a href="/evidence/">ראיות <span>↗</span></a>
  </nav>
  <p class="seven-proof-integrity">מדדים מוצגים כצילומי מצב מתוארכים או נתונים ממקור ראשון/ציבורי. הפצה חיצונית מסומנת בנפרד. רשומות פוליטיות נשמרות בארכיון ואינן מקודמות אוטומטית בשכבה זו.</p>
</section>`;


const visitorLabelTranslations = [
  ['OWNED PUBLIC MEMORY · WEB VERIFIED','זיכרון אישי · מקור מאומת'],
  ['OWNED PUBLIC VIDEO · VERIFIED','וידאו אישי · מקור מאומת'],
  ['OWNED PUBLIC POST · WEB VERIFIED','פוסט אישי · מקור מאומת'],
  ['OWNED POLITICAL POST · WEB VERIFIED','פוסט ציבורי · מקור מאומת'],
  ['ARCHIVE PUBLISHER RECORD · PERIOD SOURCE · PHOTO CREDIT IDF SPOKESPERSON','מקור מהתקופה · קרדיט צילום: דובר צה״ל'],
  ['OFFICIAL U.S. GOVERNMENT RECORD · PERIOD DOCUMENT · DUTIES NOT INFERRED','מסמך ממשלתי אמריקאי מהתקופה · ללא פרשנות על התפקידים'],
  ['PUBLISHER PAGE · VERIFIED · METRIC DISPUTED','מקור עיתונאי מאומת · המספרים שנויים במחלוקת'],
  ['THIRD-PARTY PODCAST · ORIGINAL SOURCE · VERIFIED','פודקאסט חיצוני · המקור המקורי'],
  ['OFFICIAL PUBLIC VIDEO · CO-CREATION · VERIFIED','קליפ רשמי · שיתוף פעולה'],
  ['OWNER INSIGHTS · CANONICAL REEL · 01.08.2026','נתוני החשבון שלי · הריל הקנוני · 01.08.2026'],
  ['EXTERNAL CREATOR SOURCE · VERIFIED · NOT OWNED REACH','מקור של יוצר חיצוני · לא בבעלותי'],
  ['FACEBOOK · LIVE GRAPH API · ARCHIVE FALLBACK','Facebook · נתונים חיים · גיבוי ארכיון'],
  ['FACEBOOK · PARTY DISTRIBUTION · INDEXED','Facebook · הפצה מפלגתית · באינדקס'],
  ['FACEBOOK · DISTRIBUTION INSTANCE','Facebook · מופע הפצה'],
  ['FACEBOOK · VIRAL VIDEO · INDEXED','Facebook · וידאו ויראלי · באינדקס'],
  ['FACEBOOK · EXTERNAL REPOST','Facebook · שיתוף חיצוני'],
  ['POST / SOURCE · ARCHIVE VERIFIED_CROSS_PLATFORM','פוסט / מקור · אומת דרך כמה פלטפורמות'],
  ['IDENTITY → IMMIGRATION → REPOSTS → PROFESSIONAL MIRROR','זהות → עלייה → שיתופים → ראי מקצועי'],
  ['LIFE DECISION → COMMENTS → PRESS → BROADCAST → BUILD','החלטה → תגובות → עיתונות → שידור → בנייה'],
  ['FATHERHOOD → FACEBOOK → LINKEDIN → MEDIA','אבהות → Facebook → LinkedIn → מדיה'],
  ['TREND → CREATOR CROSSOVER → SONG → VIDEO','טרנד → מעבר בין יוצרים → שיר → וידאו'],
  ['LIFE → POST → PEOPLE → CONSEQUENCE','חיים → פוסט → אנשים → מה נשאר'],
  ['POSTS AS MEMORY / VIRAL UNIVERSE','פוסטים כזיכרון · היקום הוויראלי'],
  ['BROADCAST / LIVE UNIVERSE','שידור · היקום החי'],
  ['VERIFIED_MULTI_NODE','אומת מכמה מקורות'],['VERIFIED_MIXED_EXTERNAL','אומת חלקית · מקורות חיצוניים'],
  ['PUBLISHER PAGE · VERIFIED','מקור עיתונאי מאומת'],['TV INTERVIEW · VERIFIED','ראיון טלוויזיה מאומת'],
  ['THIRD-PARTY ARTICLE · VERIFIED','כתבה חיצונית מאומתת'],['BROADCAST RECORD · VERIFIED','שידור מאומת'],
  ['LONG FORM VIDEO · VERIFIED','שיחה ארוכה · מקור מאומת'],['CANON · SOURCE','המאגר · המקור'],
  ['MEDIA MASTER LIBRARY','ספריית המדיה המלאה'],['MASTER PUBLIC RECORD','מאגר החיים המלא'],
  ['Master Public Record','מאגר החיים המלא'],['CURATED SOCIAL CORPUS','הפיד החברתי הנבחר'],
  ['CURATED SOCIAL','הפיד הנבחר'],['FULL LEDGER','המאגר המלא'],
  ['OFFICIAL BUSINESS REPORT','דוח רשמי של החשבון'],['OWNER INSIGHTS','נתוני החשבון שלי'],
  ['PUBLIC COMMENTS','תגובות מהציבור'],['PUBLIC SNAPSHOT','צילום מצב ציבורי'],['PUBLIC POST','פוסט ציבורי'],
  ['EXTERNAL DISTRIBUTION','הפצה חיצונית'],['EXTERNAL REPOST','שיתוף חיצוני'],
  ['PUBLIC RECORD','אלבום חיים'],['PUBLIC SOURCE','מקור ציבורי'],['PUBLIC ASSET','נכס ציבורי'],
  ['PUBLIC MEMORY','זיכרון ציבורי'],['PUBLIC SURFACES','החלונות הציבוריים'],['PUBLIC SERVICE','שירות ציבורי'],
  ['PUBLIC ISSUE','סוגיה ציבורית'],['OPEN THE SOURCE','פותחים את המקור'],['SOCIAL MISSION','שליחות חברתית'],
  ['WORKING IDEAS','רעיונות בעבודה'],['LIFE / IDENTITY','החיים והזהות'],['IDENTITY ANCHOR','עוגן זהות'],
  ['EVIDENCE WALL · SOURCE · CONTEXT · STATUS','מקורות וראיות · מקור · הקשר · מצב'],
  ['Evidence Claims · Cryptographic View','טענות וראיות · תצוגה קריפטוגרפית'],
  ['CORRECTION IS PART OF THE RECORD','תיקון הוא חלק מהתיעוד'],['EPISTEMIC CONTRACT','כללי האמון'],
  ['PUBLIC LEDGER','מאגר ציבורי'],['SOURCE SURFACES','פתיחת המקורות'],['PRIVACY BOUNDARY','גבול הפרטיות'],
  ['PRESS SOURCE','מקור עיתונאי'],['VIDEO SOURCE','מקור וידאו'],['PROVENANCE','שרשרת המקור'],
  ['SOURCE PENDING','ממתין למקור'],['DOCUMENTED','מתועד'],['VERIFIED','מקור מאומת'],
  ['SNAPSHOT','צילום מצב'],['OWNED','שלי'],['EXTERNAL','חיצוני'],['IDENTITY','זהות'],
  ['ARCHIVE','ארכיון'],['PRIVATE','פרטי'],['BUILT','נבנה'],['MY STORY','הסיפור שלי'],
  ['FATHERHOOD','אבהות'],['PUBLIC STORY','סיפור ציבורי'],['DATE UNRESOLVED','תאריך לא הושלם'],
  ['MASTER RECORD','רשומה מהמאגר'],
  ['PUBLIC RECORD / SCALE','אלבום החיים · היקף'],
  ['IGOR VEPRETSKI · SEVEN CHAPTERS · ONE PUBLIC RECORD','IGOR VEPRETSKI · שבעה פרקים · אלבום חיים אחד'],
  ['THE SEVEN CHAPTERS','שבעת הפרקים'],['THE THROUGH-LINE','הקו שמחבר'],
  ['PERSON BEFORE SYSTEM','האדם לפני המערכת'],['HUMAN FIRST','האדם קודם'],
  ['PERSONAL NARRATIVE','סיפור אישי'],['SYSTEM BLIND SPOT','הנקודה שהמערכת מפספסת'],
  ['LIVED EXPERIENCE','ניסיון חיים'],['PUBLICLY DOCUMENTED · CONSERVATIVE WORDING','מתועד בפומבי · ניסוח זהיר'],
  ['METRICS REQUIRE DATED SOURCE','מדדים דורשים מקור מתוארך'],['BUILDER POSTURE','גישה של בנייה'],
  ['PUBLIC PATH','הדרך הציבורית'],['NOT A CAMPAIGN BIO','לא ביוגרפיית קמפיין'],
  ['THE NEXT CHAPTER IS ACTIVE','הפרק הבא כבר בתנועה'],['WORK THAT EXISTS','עשייה שאפשר לפתוח'],
  ['ORIGIN RECORD','רשומת התחלה'],['TV INTERVIEW','ראיון טלוויזיה'],['LONGFORM VOICE','שיחה ארוכה'],
  ['PUBLIC WRITING AUTHOR PAGE','עמוד הכתיבה הציבורית'],['PUBLIC ADVOCACY VIDEO','וידאו ציבורי'],
  ['MUSIC PUBLIC TRACK','קטע מוזיקלי ציבורי'],['7YA PROOF SYSTEM','7YA · מערכת הראיות'],
  ['PUBLIC FOOTPRINT V2','מפת הנוכחות הציבורית V2'],['Public Footprint Index V2','אינדקס הנוכחות הציבורית V2'],
  ['PUBLIC VOICES','קולות מהציבור'],['IDENTITY ARCHITECTURE','מבנה הזהות'],
  ['PUBLIC SYSTEM','מערכת ציבורית'],['THE NEXT CHAPTER','הפרק הבא'],
  ['Evidence mode','מצב ראיות'],['PUBLIC INFLUENCE WALL','קיר ההשפעה הציבורית'],
  ['Public archive','ארכיון ציבורי'],['DIGITAL INFLUENCE','השפעה דיגיטלית'],
  ['Verified · Documented · Self-reported · In review.','מאומת · מתועד · דיווח עצמי · בבדיקה.'],
  ['Source · Context · Status · Correction · Privacy','מקור · הקשר · מצב · תיקון · פרטיות'],
  ['canonical records','רשומות קנוניות'],['Owner-exported Reel Insights.','נתוני Reel שיוצאו מהחשבון.'],
  ['Curated social','פיד נבחר'],['public projection','תצוגה ציבורית'],['OWN WORK','יצירה שלי'],
  ['PROPAGATION','הפצה'],['HIGH CONFIDENCE','בביטחון גבוה'],['SOURCE-LINKED','מחובר למקור'],
  ['Sitemap','מפת האתר'],['Contact','יצירת קשר'],['VIDEO','וידאו'],['WRITING','כתיבה'],
  ['CREATIVE','יצירה'],['MEDIA','מדיה'],['REACTIONS','תגובות'],['STATUS','מצב'],
  ['CONTEXT','הקשר'],['SOURCE','מקור'],['INFLUENCE','השפעה'],['INFRASTRUCTURE','תשתית'],
  ['SERVICE','שירות'],['BUILD','בנייה'],['ORIGIN','התחלה'],['PERSON','האדם'],['MUSIC','מוזיקה'],
  [' likes/reactions',' לייקים/תגובות־רגש'],[' impressions',' חשיפות'],[' reactions',' תגובות־רגש'],
  [' comments',' תגובות'],[' shares',' שיתופים'],[' views',' צפיות'],[' likes',' לייקים'],
  [' saves',' שמירות'],[' reach',' חשיפה'],[' interactions',' אינטראקציות'],
  ['Evidence Wall','קיר המקורות והראיות'],['EVIDENCE WALL','קיר המקורות והראיות'],
  ['Evidence','ראיות'],['EVIDENCE','ראיות']
].sort((a,b)=>b[0].length-a[0].length);
function humanizeVisitorText(text){
  let next=text;
  for(const [from,to] of visitorLabelTranslations){
    next=/^[A-Za-z]+$/.test(from)
      ? next.replace(new RegExp(`\\b${from}\\b`,'g'),to)
      : next.split(from).join(to);
  }
  return next;
}
function humanizePublicHtml(html){
  const protectedBlocks=[];
  let masked=html.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,block=>{const token=`__7YA_PROTECTED_${protectedBlocks.length}__`;protectedBlocks.push(block);return token;});
  masked=masked.replace(/>([^<]+)</g,(match,text)=>`>${humanizeVisitorText(text)}<`);
  masked=masked.replace(/<([a-z][\w:-]*)([^>]*?)\sdir=(["'])ltr\3([^>]*)>([\s\S]*?)<\/\1>/gi,(match,tag,before,_quote,after,inner)=>/[\u0590-\u05ff]/u.test(inner.replace(/<[^>]+>/g,' '))?`<${tag}${before}${after}>${inner}</${tag}>`:match);
  return masked.replace(/__7YA_PROTECTED_(\d+)__/g,(_match,index)=>protectedBlocks[Number(index)]||'');
}
async function requireRegularSource(relative) {
  const source = path.join(root, relative);
  const stat = await fs.lstat(source);
  if (stat.isSymbolicLink()) throw new Error(`Refusing symlink in public artifact: ${relative}`);
  return source;
}

async function copyFile(relative, destination = relative) {
  const source = await requireRegularSource(relative);
  const target = path.join(output, destination);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.copyFile(source, target);
}

async function copyDirectory(relative) {
  const source = await requireRegularSource(relative);
  await fs.cp(source, path.join(output, relative), {
    recursive: true,
    filter: source => shouldCopyPublicSource(root,source),
    dereference: false,
    errorOnExist: false,
  });
}

async function walk(directory, prefix = '') {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = path.join(directory, entry.name);
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await walk(absolute, relative));
    else if (entry.isFile()) files.push(relative);
    else throw new Error(`Unsupported artifact entry: ${relative}`);
  }
  return files;
}

function injectSharedAssets(html, relative) {
  if (relative === '404.html' || relative.startsWith('api/')) return html;
  if (!html.includes('</head>') || !html.includes('</body>')) {
    throw new Error(`Cannot inject shared assets into malformed HTML: ${relative}`);
  }

  html = html
    .replace(/\/styles\/7ya-signal-key-20260715\.css(?:\?[^"'\\s>]*)?/g, '/styles/7ya-signal-key-20260715.css?v=20261213-growth11')
    .replace(/\/scripts\/7ya-signal-key-20260715\.js(?:\?[^"'\\s>]*)?/g, '/scripts/7ya-signal-key-20260715.js?v=20261213-growth11');

  const headTags = [];
  const bodyTags = [];
  if (!html.includes('data-7ya-signal-key-assets="20260715"')) {
    headTags.push(guideStyleTag);
    bodyTags.push(guideScriptTag);
  }
  if (!html.includes('rel="manifest"')) headTags.push(manifestTag);
  if (!html.includes('rel="apple-touch-icon"')) headTags.push(appleTouchIconTag);
  if (!html.includes('apple-mobile-web-app-title')) headTags.push(appleWebAppTitleTag);
  if (!html.includes('apple-mobile-web-app-capable')) headTags.push(appleWebAppCapableTag);
  if (!html.includes('mobile-web-app-capable')) headTags.push(mobileWebAppCapableTag);
  if (!html.includes('7ya-control-layer-20260726.css')) headTags.push(controlStyleTag);
  if (!html.includes('data-7ya-personal-media="20260921"')) headTags.push(personalMediaStyleTag);
  if ((siteImpactEligible.has(relative) || sitePersonalAnchorEligible.has(relative)) && !html.includes('data-7ya-impact-layer="20260918"')) headTags.push(siteImpactStyleTag);
  if (!html.includes('personal-media-runtime-20260921.js')) bodyTags.unshift(personalMediaScriptTag);
  if (!html.includes('7ya-control-layer-20260726.js')) bodyTags.push(controlScriptTag);
  if (siteImpactEligible.has(relative) && !html.includes('data-seven-proof-layer')) bodyTags.unshift(siteImpactMarkup);
  if (siteImpactEligible.has(relative) && !html.includes('site-impact-layer-20260918.js')) bodyTags.push(siteImpactScriptTag);

  let enhanced = html;
  if (headTags.length) enhanced = enhanced.replace('</head>', `  ${headTags.join('\n  ')}\n</head>`);
  if (bodyTags.length) enhanced = enhanced.replace('</body>', `  ${bodyTags.join('\n  ')}\n</body>`);
  if ((siteImpactEligible.has(relative) || sitePersonalAnchorEligible.has(relative)) && !enhanced.includes('data-seven-human-nav')) {
    const skipLink=/<a\b[^>]*class=["'][^"']*\bskip\b[^"']*["'][^>]*>[\s\S]*?<\/a>/i;
    enhanced=skipLink.test(enhanced)?enhanced.replace(skipLink,match=>`${match}\n${siteHumanNavMarkup}`):enhanced.replace(/<body\b[^>]*>/i,match=>`${match}\n${siteHumanNavMarkup}`);
  }
  if (sitePersonalAnchorEligible.has(relative) && !enhanced.includes('data-seven-person-anchor')) {
    const humanNav=/<nav\b[^>]*data-seven-human-nav[^>]*>[\s\S]*?<\/nav>/i;
    enhanced=humanNav.test(enhanced)?enhanced.replace(humanNav,match=>`${match}\n${sitePersonalAnchorMarkup}`):enhanced.replace(/<body\b[^>]*>/i,match=>`${match}\n${sitePersonalAnchorMarkup}`);
  }
  return relative === 'ai/index.html' ? enhanced : humanizePublicHtml(enhanced);
}

async function enhancePublicHtml() {
  const files = (await walk(output)).filter(file => file.endsWith('.html'));
  for (const relative of files) {
    const target = path.join(output, relative);
    const html = await fs.readFile(target, 'utf8');
    const enhanced = injectSharedAssets(html, relative);
    if (enhanced !== html) await fs.writeFile(target, enhanced, 'utf8');
  }
}

await fs.rm(output, { recursive: true, force: true });
await fs.mkdir(output, { recursive: true });

for (const file of publicRootFiles) await copyFile(file);
for (const directory of [...publicDataDirectories, ...publicRouteDirectories]) await copyDirectory(directory);
for (const file of publicStyleFiles) await copyFile(`styles/${file}`);
for (const file of publicScriptFiles) await copyFile(`scripts/${file}`);
await installPublicRegistries(output);
await enhancePublicHtml();
await localizeStaticSite(output);
for (const locale of ['he','en','ru','ar']) {
  for (const route of ['','media']) {
    const file=path.join(output,locale==='he'?'':locale,route,'index.html');
    await fs.writeFile(file,projectLegacyTikTokCard(await fs.readFile(file,'utf8'),locale,route),'utf8');
  }
}
for (const locale of ['', 'en', 'ru', 'ar']) {
  const file = path.join(output, locale, 'ai/index.html');
  const html = await fs.readFile(file, 'utf8');
  const template = /<template id="ai-profile-he">([\s\S]*?)<\/template>/;
  const hebrew = html.match(template);
  if (!hebrew) throw new Error('Missing Hebrew AI profile');
  let page = html.replace(template, '');
  const title = aiProfileTitles[locale || 'he'];
  if (title) {
    const profile = translateAiProfile(hebrew[1].trim(), locale);
    page = page.replace(/<header class="shell top"[\s\S]*?<\/footer>/, () => profile);
    page = page.replace(/<title>[^<]*<\/title>/, () => '<title>'+title+'</title>');
    page = page.replace(/(<meta property="og:title" content="|<meta name="twitter:title" content=")[^"]*"/g, (_, prefix) => prefix+title+'"');
  }
  await fs.writeFile(file, page, 'utf8');
}

for (const locale of ['he', 'en', 'ru', 'ar']) {
  const file = path.join(output, locale === 'he' ? '' : locale, 'index.html');
  await fs.writeFile(file, addChapterSources(await fs.readFile(file, 'utf8'), locale, ''), 'utf8');
}
await installPublicationAtlas(output);
await installImpactLibrary(output);
await installSocialImpactTimeline(output);
await installVisualHistory(output);
await addSocialPostsEdition(output);
await installJourneyPublicStories(output);
await installStaticMediaFacades(output);
await installResearchLibrary(output);
await installPublicProfileDirectory(output);
await installMusicArchive(output);

// The mobile paint repair must not be paired with a cached visibility script.
for (const locale of ['', 'en', 'ru', 'ar']) {
  const home = path.join(output, locale, 'index.html');
  const html = await fs.readFile(home,'utf8');
  const next = html.replace(/(igor-experience-20261123\.(?:css|js))\?v=\d+/g, '$1?v=2')
    .replace(/(<img\b[^>]*\bsrc=["']\/assets\/igor-home-portrait-20260712\.webp["'][^>]*\bdecoding=)["']async["']/i, '$1"sync"');
  if (next !== html) await fs.writeFile(home,next,'utf8');
}

await installIgorContext(output);
await installSpeakerRecording(output);
await installOriginalScreeningRoom(output);
await installImpactVoices(output);
await installPersonalEditorial(output);
await installLocaleSectionContinuity(output);
await installCompactExperience(output);
await installChapterGalleries(output);
await installOriginalChapterIndex(output);
await installUsArchive(output);
await installPublicFeedSubscription(output);
await installPublicConversation(output);
// Keep the public homepage personal and progressive: deep archive remains available on demand.
await installPersonalLifeRoute(output);
await installLifeMediaRoute(output);

// Research is a documentary entry, not a generic archive teaser. The late shared
// archive installer prepends its feature to <main>; keep those sources intact
// but place them after the research-specific narrative.
for(const locale of ['he','en','ru','ar']){
  const file=path.join(output,locale==='he'?'':locale,'research','index.html');
  let page=await fs.readFile(file,'utf8');
  const teaser=page.match(/<section\b[^>]*data-seven-route-editorial[^>]*>[\s\S]*?<\/section>/i)?.[0];
  const interview=page.match(/<aside\b[^>]*id="igor-in-context"[^>]*>[\s\S]*?<\/aside>/i)?.[0];
  const legacy=/<details class="research-legacy-sources">/;
  if(!teaser||!interview||!legacy.test(page))throw Error('Research source placement incomplete: '+locale);
  page=page.replace(teaser,'').replace(interview,'').replace(legacy,m=>interview+'\n'+teaser+'\n'+m);
  const cinematic=/<main\b[^>]*>\s*<section\b[^>]*data-research-cinema=/i;
  if(!cinematic.test(page))throw Error('Research first scene is not the personal opening: '+locale);
  await fs.writeFile(file,page,'utf8');
}


// Reapply the already-authored localized context exhibit after Hebrew-source projections.
for (const locale of ['en','ru','ar']) {
  for (const route of ['contact','influence','talk','journey','starton']) {
    const rel=path.join(locale,route,'index.html');
    const pattern=/<section class="im-context"[^>]*>[\s\S]*?<\/section>/;
    const authored=(await fs.readFile(path.join(process.cwd(),rel),'utf8')).match(pattern)?.[0];
    const file=path.join(output,rel);
    let page=await fs.readFile(file,'utf8');
    if(!authored||!pattern.test(page)) throw Error('Missing localized media context: '+rel);
    page=page.replace(pattern,()=>authored);
    await fs.writeFile(file,page,'utf8');
  }
}


// Trust to action: reuse existing localized destinations and original archive stills.
// Keep the documentary opening and all existing archive sections intact.
const actionBridgeCopy = {
  he: {heading:'מה תרצו לבנות עכשיו?', intro:'הסיפור שלי הוא נקודת פתיחה. בחרו את הצעד הבא שמתאים לכם.', source:'למקור', cards:[['הרצאה או סדנה','לתאם שיחה על הקהל, המטרה והפורמט.','לגלות את ההרצאות'],['StartOn','לבחון פיילוט לנוער או שותפות קהילתית.','להכיר את המיזם'],['יצירה משלכם','לגלות כלים לפיתוח רעיון, תוכן ופרויקט.','להתחיל ליצור'],['שיחה עם AI','לחקור את הידע הציבורי ולחשוב על צעד מעשי.','לפתוח שיחה']]},
  en: {heading:'What would you like to build next?',intro:'My story is a starting point. Choose a practical next step for yours.',source:'Original source',cards:[['Talk or workshop','Discuss your audience, goal and format.','Explore talks'],['StartOn','Explore a youth pilot or community partnership.','Explore StartOn'],['Create your own','Discover tools for ideas, content and projects.','Start creating'],['Talk with AI','Explore public knowledge and consider a practical next step.','Open AI chat']]},
  ru: {heading:'Что вы хотите создать дальше?',intro:'Моя история — отправная точка. Выберите свой следующий практический шаг.',source:'Первоисточник',cards:[['Лекция или семинар','Обсудим аудиторию, цель и формат.','Узнать о выступлениях'],['StartOn','Изучите возможность пилота для молодёжи или партнёрства.','Узнать о StartOn'],['Создавайте своё','Инструменты для идей, контента и проектов.','Начать создавать'],['Разговор с ИИ','Изучите открытые материалы и найдите практический шаг.','Открыть чат']]},
  ar: {heading:'ماذا تريد أن تبني الآن؟',intro:'قصتي نقطة بداية. اختر الخطوة العملية التالية التي تناسبك.',source:'المصدر الأصلي',cards:[['محاضرة أو ورشة','ناقش الجمهور والهدف وصيغة اللقاء.','استكشف المحاضرات'],['StartOn','استكشف مشروعاً تجريبياً للشباب أو شراكة مجتمعية.','تعرّف على StartOn'],['اصنع مشروعك','اكتشف أدوات لتطوير الأفكار والمحتوى والمشاريع.','ابدأ الإبداع'],['حوار مع الذكاء الاصطناعي','استكشف المعرفة العامة وفكّر في خطوة عملية.','افتح المحادثة']]}
};
const actionBridgeMedia = [
  {route:'talk',image:'NX5NHRfDNUQ.webp',video:'NX5NHRfDNUQ'},
  {route:'starton',image:'SOx8DUXFIEw.webp',video:'SOx8DUXFIEw'},
  {route:'create',image:'qj6HcVSw8_Q-reviewed.jpg',video:'qj6HcVSw8_Q'},
  {route:'chat',image:'D8E876SaWpI.webp',video:'D8E876SaWpI'}
];
const actionBridgeStyle = '<style data-trust-to-action-style>.trust-action{max-width:1280px;margin:clamp(1.5rem,4vw,4rem) auto;padding:clamp(1rem,3vw,2rem);color:inherit;scroll-margin-top:6rem}.trust-action header{max-width:65ch;margin-block-end:1.25rem}.trust-action h2{font-size:clamp(1.65rem,4vw,3rem);line-height:1.15;margin:.45rem 0}.trust-action p{line-height:1.55;margin:.6rem 0}.trust-action-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:1rem}.trust-action-card{display:flex;flex-direction:column;min-width:0;border:1px solid #48544f;border-radius:1rem;overflow:hidden;background:#101a17;color:#f6faf8}.trust-action-card img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.trust-action-body{display:flex;flex:1;flex-direction:column;padding:1rem}.trust-action-body h3{font-size:1.15rem;margin:.2rem 0}.trust-action-body p{color:#d0ddd7}.trust-action-link{margin-block-start:auto;display:block;padding:.75rem;border-radius:.5rem;background:#ccebd8;color:#12221b;text-decoration:none;font-weight:700;text-align:center;min-height:44px}.trust-action-source{display:inline-block;color:#c3ded2;font-size:.85rem;padding:.65rem 0}.trust-action a:focus-visible{outline:3px solid #f9dc91;outline-offset:-3px}</style>';
for (const locale of ['he','en','ru','ar']) {
  const prefix = locale === 'he' ? '/' : '/'+locale+'/';
  const home = path.join(output,locale === 'he' ? '' : locale,'index.html');
  const copy = actionBridgeCopy[locale];
  let html = await fs.readFile(home,'utf8');
  const hero = /<section\b[^>]*\bid="home"[^>]*>[\s\S]*?<\/section>/i;
  if (!hero.test(html) || html.includes('id="trust-to-action"')) throw Error('Action bridge home anchor: '+locale);
  const cards = copy.cards.map(([title,description,cta],i)=>{
    const item=actionBridgeMedia[i];
    return '<article class="trust-action-card"><img src="/assets/recordings/'+item.image+'" alt="" loading="lazy" decoding="async"><div class="trust-action-body"><h3>'+title+'</h3><p>'+description+'</p><a class="trust-action-link" href="'+prefix+item.route+'/">'+cta+' ↗</a><a class="trust-action-source" href="https://www.youtube.com/watch?v='+item.video+'">'+copy.source+' ↗</a></div></article>';
  }).join('');
  const markup='<section class="trust-action" id="trust-to-action" lang="'+locale+'" dir="'+(['he','ar'].includes(locale)?'rtl':'ltr')+'" aria-labelledby="trust-action-title"><header><small>7YA · FROM TRUST TO ACTION</small><h2 id="trust-action-title">'+copy.heading+'</h2><p>'+copy.intro+'</p></header><div class="trust-action-grid">'+cards+'</div></section>';
  for (const item of actionBridgeMedia) {
    await fs.access(path.join(output,'assets','recordings',item.image));
    await fs.access(path.join(output,locale==='he'?'':locale,item.route,'index.html'));
  }
  html=html.replace(hero,m=>m+'\n'+markup).replace('</head>',actionBridgeStyle+'\n</head>');
  if (!html.includes('data-trust-to-action-style')) throw Error('Missing action bridge style: '+locale);
  await fs.writeFile(home,html,'utf8');
}

const deploymentMeta = {
  schema_version: 1,
  artifact: '7ya-static-site',
  provider: process.env.CF_PAGES ? 'cloudflare-pages' : (process.env.VERCEL ? 'vercel' : (process.env.GITHUB_ACTIONS ? 'github-actions' : 'local')),
  source_commit: process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || process.env.VERCEL_GIT_COMMIT_SHA || null,
  source_branch: process.env.CF_PAGES_BRANCH || process.env.GITHUB_REF_NAME || process.env.VERCEL_GIT_COMMIT_REF || null,
  build_date_jerusalem: new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date()),
};
await fs.writeFile(
  path.join(output, 'deploy-meta.json'),
  `${JSON.stringify(deploymentMeta, null, 2)}\n`,
  'utf8',
);

// release.json is a build receipt, not an assertion of successful production deployment.
// Preserve the source contract's existing data fields; derive identity from the same
// environment as deploy-meta.json and never label a preview as verified production.
const releasePath = path.join(output, 'release.json');
const releaseContract = JSON.parse(await fs.readFile(releasePath, 'utf8'));
const releaseSha = deploymentMeta.source_commit;
const hasReleaseSha = /^[a-f0-9]{40}$/i.test(releaseSha || '');
const cloudflareProductionBuild = deploymentMeta.provider === 'cloudflare-pages' && deploymentMeta.source_branch === 'main';
await fs.writeFile(releasePath, JSON.stringify({
  ...releaseContract,
  provider: deploymentMeta.provider,
  status: 'ARTIFACT_BUILT',
  environment: cloudflareProductionBuild ? 'production-candidate' : 'preview-or-local',
  source_repository: '7guard-io/7ya.io',
  source_ref: deploymentMeta.source_branch,
  source_sha: hasReleaseSha ? releaseSha : null,
  source_commit: hasReleaseSha ? releaseSha : null,
  source_branch: deploymentMeta.source_branch,
  build_date_jerusalem: deploymentMeta.build_date_jerusalem,
  deployment_verification: 'external-production-check-required',
  release: hasReleaseSha ? '7ya-' + releaseSha.slice(0,12) : '7ya-local-unpinned',
  build_marker: hasReleaseSha ? '7ya-' + releaseSha.slice(0,12) : '7ya-local-unpinned'
}, null, 2) + '\n', 'utf8');

await fs.mkdir(path.join(output, 'api', 'health'), { recursive: true });
await fs.writeFile(
  path.join(output, 'api', 'health', 'index.html'),
  JSON.stringify({
    status: 'ok',
    service: '7ya-frontend',
    mode: 'canonical-static',
    provider: 'cloudflare-pages',
    source: '7guard-io/7ya.io@main',
    updated: deploymentMeta.build_date_jerusalem,
  }),
  'utf8',
);

const artifactFiles = await walk(output);
const hashes = {};
for (const file of artifactFiles) {
  const body = await fs.readFile(path.join(output, file));
  hashes[file] = crypto.createHash('sha256').update(body).digest('hex');
}

const manifest = {
  schema_version: 1,
  artifact: '7ya-static-site',
  file_count: artifactFiles.length,
  files: hashes,
};

await fs.writeFile(
  path.join(output, 'artifact-manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
);

console.log(`STATIC_ARTIFACT_BUILD: PASS (${artifactFiles.length} files + manifest)`);