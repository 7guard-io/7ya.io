import {albumTools, albumPhotos, photoFrames} from './home-album.mjs';
import { installEditorialSourceFeatures } from './editorial-source-features-20261216.mjs';
import { installMustWatch } from './must-watch-20261216.mjs';
import { installArchiveBridge } from './archive-bridge.mjs';
import { installArchiveDiscovery } from './archive-discovery-20261217.mjs';
import { installLocalizedCorkboard } from './corkboard-locales-20261214.mjs';
import {installMetaEdition} from './meta-edition.mjs';
import {installRouteOriginalContext} from './route-original-context.mjs';
import {installEditorialRouteCoherence} from './editorial-route-coherence.mjs';
import { installStoryFilms } from './story-films.mjs';
import { installProfessionalDossier } from './professional-dossier-20261213.mjs';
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
import { installCompactExperience, topLevelChildren } from './compact-personal-experience.mjs';
import { installChapterGalleries } from './chapter-galleries-20261208.mjs';
import { installPersonalEditorial } from './personal-editorial-build.mjs';
import { installPersonalLifeRoute } from './home-journey-reset-20261213.mjs';
import { installLifeMediaRoute } from './life-media-route-20261213.mjs';

const root = process.cwd();
const output = path.join(root, 'dist');
const guideStyleTag = '<link rel="stylesheet" href="/styles/7ya-signal-key-20260715.css?v=20261217-world-ai1" data-7ya-signal-key-assets="20260715">';
const guideScriptTag = '<script src="/scripts/7ya-signal-key-20260715.js?v=20270102-album" data-7ya-signal-key-assets="20260715" defer></script>';
const manifestTag = '<link rel="manifest" href="/site.webmanifest" data-7ya-pwa="20260817">';
const appleTouchIconTag = '<link rel="apple-touch-icon" sizes="180x180" href="/assets/7ya-app-icon-180.png" data-7ya-app-icon="20260817">';
const appleWebAppTitleTag = '<meta name="apple-mobile-web-app-title" content="7YA" data-7ya-app-icon="20260817">';
const appleWebAppCapableTag = '<meta name="apple-mobile-web-app-capable" content="yes" data-7ya-app-icon="20260817">';
const mobileWebAppCapableTag = '<meta name="mobile-web-app-capable" content="yes" data-7ya-app-icon="20260817">';
const controlStyleTag = '<link rel="stylesheet" href="/styles/7ya-control-layer-20260726.css?v=1" data-7ya-control-assets="20260726">';
const controlScriptTag = '<script src="/scripts/7ya-control-layer-20260726.js?v=reader-tools12" data-7ya-control-assets="20260726" defer></script>';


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
  <nav aria-label="החשבונות המקוריים"><a href="https://www.instagram.com/igor.vepretski/" target="_blank" rel="noreferrer me">Instagram ↗</a><a href="https://www.instagram.com/vepretski.igor/" target="_blank" rel="noreferrer me">Instagram · archive ↗</a><a href="https://www.tiktok.com/@igor.vepretski" target="_blank" rel="noreferrer me">TikTok ↗</a><a href="https://www.youtube.com/@IgorVepretski" target="_blank" rel="noreferrer me">YouTube ↗</a><a href="https://www.facebook.com/vepretski7" target="_blank" rel="noreferrer me">Facebook ↗</a><a href="https://www.linkedin.com/in/vepretski/" target="_blank" rel="noreferrer me">LinkedIn ↗</a><a href="https://www.threads.net/@igor.vepretski" target="_blank" rel="noreferrer me">Threads ↗</a><a href="https://x.com/igorvepretski" target="_blank" rel="noreferrer me">X ↗</a><a href="https://t.me/vepretski" target="_blank" rel="noreferrer me">Telegram ↗</a><a href="https://open.spotify.com/artist/7jbbLh0bQ6P7eSZ6v3JQ4Y" target="_blank" rel="noreferrer me">Spotify ↗</a><a href="/influence/#public-channels">כל הרשתות →</a></nav>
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
    .replace(/\/styles\/7ya-signal-key-20260715\.css(?:\?[^"'\\s>]*)?/g, '/styles/7ya-signal-key-20260715.css?v=20261217-world-ai1')
    .replace(/\/scripts\/7ya-signal-key-20260715\.js(?:\?[^"'\\s>]*)?/g, '/scripts/7ya-signal-key-20260715.js?v=20270102-album');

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
  html = html.replace(/\/scripts\/7ya-control-layer-20260726\.js(?:\?[^"'\s>]*)?/g,'/scripts/7ya-control-layer-20260726.js?v=reader-tools12');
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
  return enhanced;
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

async function humanizeHebrewHtml() {
  const files = (await walk(output)).filter(file =>
    file.endsWith('.html') &&
    file !== 'ai/index.html' &&
    file !== '404.html' &&
    !file.startsWith('api/') &&
    !/^(?:en|ru|ar)\//.test(file)
  );
  for (const relative of files) {
    const target = path.join(output, relative);
    const html = await fs.readFile(target, 'utf8');
    const declaredLanguage = html.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i)?.[1];
    if (declaredLanguage && !/^he(?:-|$)/i.test(declaredLanguage)) continue;
    const humanized = humanizePublicHtml(html);
    if (humanized !== html) await fs.writeFile(target, humanized, 'utf8');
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
await humanizeHebrewHtml();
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

await installProfessionalDossier(output);
await installStoryFilms(output);
await installEditorialRouteCoherence(output);
await installMetaEdition(output);
await installRouteOriginalContext(output);
await installLocalizedCorkboard(output);
await (await import('./generative-canon-build-20261214.mjs')).installGenerativeCanon(output);

// Unified documentary editorial system: generated after all route projections.
const editorialDesignCss = "\n/* 7YA Documentary Edition: quiet editorial system, original media remains the focus. */\nhtml[data-seven-editorial]{--ed-paper:#f3f1ec;--ed-ink:#202322;--ed-night:#181d1c;--ed-panel:#222826;--ed-rule:#414a45;--ed-gold:#e0c99d;--ed-muted:#b8c0b8;--ed-max:1240px;--ed-gap:clamp(16px,3vw,42px);--ed-radius:12px;scroll-padding-top:76px}\nhtml[data-seven-editorial] body{font-family:system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;text-rendering:optimizeLegibility}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]{box-sizing:border-box;max-width:100%;padding:10px clamp(12px,3vw,48px);gap:4px 16px;background:#f3f1ec!important;color:#202322!important;border-bottom:1px solid #d8d7d1;box-shadow:none;backdrop-filter:none;align-items:center}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]>a{font-size:.85rem;font-weight:650;color:#202322;min-height:40px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]>a[aria-current=page]{font-weight:800;text-decoration:underline;text-underline-offset:6px}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav] .seven-human-nav-cta{background:#202322!important;color:#f3f1ec!important;border-radius:6px;padding:6px 12px}\nhtml[data-seven-editorial] .seven-language-switch{background:transparent;border-color:#d2d2ca;border-radius:6px;backdrop-filter:none}\nhtml[data-seven-editorial] .seven-language-switch a{border-radius:4px;color:#202322}\nhtml[data-seven-editorial] .seven-language-switch a[aria-current=true]{background:#202322;color:#fff}\nhtml[data-seven-editorial] :is(.yi,.gc-board,.gc-bridge,.meta-edition,.ya-atlas,.living-explorer,.iv-reel,.seven-route-editorial,.seven-chapter-gallery){--ed-local:1;box-sizing:border-box;max-width:var(--ed-max);border-radius:var(--ed-radius);box-shadow:none}\nhtml[data-seven-editorial] :is(.yi,.gc-board,.gc-bridge){background:var(--ed-night);border-color:var(--ed-rule);color:#f3f1ec}\nhtml[data-seven-editorial] :is(.yi,.gc-board,.gc-bridge) :is(h2,h3,h4){color:#f3f1ec;line-height:1.25;letter-spacing:-.025em}\nhtml[data-seven-editorial] :is(.yi,.gc-board,.gc-bridge) h2{font-size:clamp(1.55rem,3.2vw,2.8rem);font-weight:650}\nhtml[data-seven-editorial] :is(.yi,.gc-board,.gc-bridge) h3{font-size:clamp(1.12rem,2vw,1.45rem);font-weight:650}\nhtml[data-seven-editorial] :is(.yi,.gc-board,.gc-bridge) p{line-height:1.65}\nhtml[data-seven-editorial] .yi header>p{max-width:70ch;color:var(--ed-muted)}\nhtml[data-seven-editorial] .yi :is(a,.yi-meta),html[data-seven-editorial] .yi-path a{color:var(--ed-gold)}\nhtml[data-seven-editorial] .yi .yi-meta{font-size:.78rem;color:var(--ed-muted)}\nhtml[data-seven-editorial] .yi-grid{gap:clamp(10px,1.5vw,20px)}\nhtml[data-seven-editorial] .yi-grid article{background:var(--ed-panel);border-color:var(--ed-rule);border-radius:8px;padding:clamp(10px,1.5vw,18px);overflow:hidden}\nhtml[data-seven-editorial] .yi-grid article h4{font-size:clamp(.98rem,1.3vw,1.18rem);font-weight:650;line-height:1.4}\nhtml[data-seven-editorial] .yi-grid article .yi-visual img{border-radius:5px}\nhtml[data-seven-editorial] .yi :is(summary,button,input,select){background:#252c29;border-color:var(--ed-rule);border-radius:6px;color:#f3f1ec}\nhtml[data-seven-editorial] .yi summary{font-weight:650;padding:12px 14px;cursor:pointer}\nhtml[data-seven-editorial] .yi-path{display:flex;flex-wrap:wrap;gap:6px;align-items:center}\nhtml[data-seven-editorial] .yi-path a{border-color:#46504a;background:#252c29;border-radius:6px;text-decoration:none;font-size:.82rem}\nhtml[data-seven-editorial] .yi-path a:hover,html[data-seven-editorial] .yi a:hover{text-decoration:underline;text-underline-offset:3px}\nhtml[data-seven-editorial] .yi-grid article:has(.yi-visual) .yi-visual{margin-bottom:12px}\nhtml[data-seven-editorial] .gc-board{--gc-bg:var(--ed-night);--gc-accent:var(--ed-gold);--gc-fg:#f3f1ec}\nhtml[data-seven-editorial] .gc-card{background:var(--ed-panel);border-color:var(--ed-rule);border-radius:8px}\nhtml[data-seven-editorial] .gc-bridge{--bridge-accent:var(--ed-gold)}\nhtml[data-seven-editorial] :is(.yi,.gc-board,.gc-bridge) :focus-visible{outline:2px solid #e0c99d;outline-offset:3px}\nhtml[data-seven-editorial] #facebook-name-discovery{width:100%;max-width:var(--ed-max);margin:clamp(16px,3vw,40px) auto;padding:clamp(18px,3vw,36px);background:#181d1c;color:#f3f1ec;border:1px solid var(--ed-rule);border-radius:12px}\nhtml[data-seven-editorial] #facebook-name-discovery>header{padding-bottom:16px;border-bottom:1px solid var(--ed-rule);margin-bottom:16px;max-width:none}\nhtml[data-seven-editorial] #facebook-name-discovery>header h2{font-size:clamp(1.65rem,3vw,2.65rem);max-width:23ch}\nhtml[data-seven-editorial] #facebook-name-discovery [data-facebook-metric]{margin:10px 0}\nhtml[data-seven-editorial] #facebook-name-discovery details{margin:8px 0}\nhtml[data-seven-editorial] #facebook-name-discovery details[open]>summary{background:transparent;color:var(--ed-gold);border-color:var(--ed-rule)}\nhtml[data-seven-editorial] #facebook-name-discovery .yi-grid{grid-template-columns:repeat(3,minmax(0,1fr))}\nhtml[data-seven-editorial] #facebook-name-discovery .yi-grid article{grid-column:auto}\nhtml[data-seven-editorial] #facebook-name-discovery .yi-grid article:has(.yi-player:not([hidden])){grid-column:1/-1}\nhtml[data-seven-editorial] #facebook-name-discovery :is([data-facebook-source-index],[data-facebook-references]){padding-block:14px;border-top:1px solid var(--ed-rule);margin-top:20px}\nhtml[data-seven-editorial] #facebook-name-discovery :is([data-facebook-source-index],[data-facebook-references]) ul{padding-inline-start:1.2em;margin:8px 0;line-height:1.65}\nhtml[data-seven-editorial] #facebook-name-discovery :is([data-facebook-source-index],[data-facebook-references]) li{padding:8px 0;border-bottom:1px solid var(--ed-rule);font-size:.9rem}\nhtml[data-seven-editorial] #facebook-name-discovery .yi-path{width:100%;margin:.5rem 0}\nhtml[data-seven-editorial] #public-impact #facebook-name-discovery{background:#1d2320;margin:12px 0 32px;padding:clamp(12px,2vw,26px)}\n/* Rendering containment below the first fold. No deletion or substitution of media. */\n@supports(content-visibility:auto){html[data-seven-editorial] :is(.yi-grid,.ya-atlas) article:not(:focus-within){content-visibility:auto;contain-intrinsic-size:auto 220px}}\n@media(max-width:760px){\nhtml[data-seven-editorial]{scroll-padding-top:16px}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]{gap:2px 5px!important;padding:8px 10px!important}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]>a{font-size:.79rem!important;min-height:40px;padding:6px 8px}\nhtml[data-seven-editorial] .seven-language-switch{padding:1px}\nhtml[data-seven-editorial] :is(.yi,.gc-board,.gc-bridge){margin-inline:10px;width:calc(100% - 20px);padding:16px}\nhtml[data-seven-editorial] .yi .yi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}\nhtml[data-seven-editorial] #facebook-name-discovery{width:calc(100% - 20px);padding:15px}\nhtml[data-seven-editorial] #public-impact #facebook-name-discovery{width:100%;padding:12px;margin-inline:0}\nhtml[data-seven-editorial] #facebook-name-discovery .yi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}\nhtml[data-seven-editorial] .yi-grid article{padding:10px}\nhtml[data-seven-editorial] .yi-grid article h4{font-size:.95rem}\nhtml[data-seven-editorial] .yi-path a{padding:.55rem .7rem}\n}\n@media(max-width:390px){html[data-seven-editorial] #facebook-name-discovery .yi-grid{grid-template-columns:1fr}}\n@media(prefers-reduced-motion:reduce){html[data-seven-editorial]{scroll-behavior:auto}}\n\n/* Visual QA correction: maintain accessible contrast against the actual nav cascade. */\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]{background:#171c1a!important;color:#f4f0e7!important;border-bottom:1px solid #414a45}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]>a{color:#f4f0e7!important;background:transparent!important;border-color:transparent!important;border-radius:6px!important}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]>a[aria-current=page]{color:#181d1c!important;background:#e0c99d!important;border-color:#e0c99d!important;text-decoration:none!important;box-shadow:none!important}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav] .seven-human-nav-cta{background:#e0c99d!important;color:#181d1c!important;border-color:#e0c99d!important}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav] .seven-language-switch{background:transparent!important;border-color:#414a45!important}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav] .seven-language-switch a{color:#f4f0e7!important;background:transparent!important;box-shadow:none!important}\nhtml[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav] .seven-language-switch a[aria-current=true]{background:#e0c99d!important;color:#181d1c!important;border-color:#e0c99d!important}\nhtml[data-seven-editorial] section[data-matte-plate]:not([data-matte-plate=home]){box-shadow:none!important;outline:0!important;border:1px solid #d0d0c8!important;border-radius:10px!important}\nhtml[data-seven-editorial] section[data-matte-plate]:not([data-matte-plate=home]) :is(.hero-media,.hero-portrait,.hero-visual){box-shadow:none!important;border-radius:8px!important}\n@media(max-width:760px){html[data-seven-editorial] nav.seven-human-nav[data-seven-human-nav]>a{min-height:44px;line-height:1.1}}\n\n/* The homepage uses its own responsive navigation, rather than the route shell. */\nhtml[data-seven-editorial] .launch-header{background:#171c1a!important;color:#f4f0e7!important;border-bottom:1px solid #414a45}\nhtml[data-seven-editorial] :is(.launch-nav,.mobile-site-nav) a{color:#f4f0e7!important}\nhtml[data-seven-editorial] :is(.launch-brand,.mobile-site-brand) b,html[data-seven-editorial] .iv-byline{color:#e0c99d!important}\nhtml[data-seven-editorial] .mobile-site-nav details>summary{color:#f4f0e7!important;border-color:#414a45!important}\nhtml[data-seven-editorial] .mobile-site-links{background:#171c1a!important;color:#f4f0e7!important;border-color:#414a45!important}\nhtml[data-seven-editorial] .iv-intro{background:#222826!important;border-color:#414a45!important}\nhtml[data-seven-editorial] .iv-actions a:first-child,html[data-seven-editorial] .launch-nav-cta{background:#e0c99d!important;color:#181d1c!important;border-color:#e0c99d!important}\nhtml[data-seven-editorial] .iv-actions a:not(:first-child),html[data-seven-editorial] .iv-titles>a{color:#e0c99d!important}\nhtml[data-seven-editorial] .iv-feature,html[data-seven-editorial] .iv-frame{border-radius:8px!important;overflow:hidden}\n";
await fs.writeFile(path.join(output,'styles','7ya-editorial-system-20261214.css'),editorialDesignCss,'utf8');
let editorialSurfaces=0, atlasDeferredPages=0;
for(const rel of await walk(output)){
  if(!rel.endsWith('.html')||/^(?:admin|api|control|healthz)\//.test(rel))continue;
  const file=path.join(output,rel);
  let html=await fs.readFile(file,'utf8');
  if(!(html.includes('data-seven-human-nav')||html.includes('data-launch-header'))||!/<html\b/i.test(html)||!html.includes('</head>'))continue;
  html=html.replace(/<html\b/i,'<html data-seven-editorial="20261214"')
    .replace('</head>','<link rel="stylesheet" href="/styles/7ya-editorial-system-20261214.css?v=1">\n</head>');
  html=html.replace(/<img\b[^>]*>/gi,tag=>/\bloading\s*=\s*["']lazy["']/i.test(tag)&&!/\bdecoding\s*=/i.test(tag)?tag.replace(/>$/,' decoding="async">'):tag);
  // Move the approved, localized collection templates out of each initial HTML
  // response. Content is hashed and reused across routes when identical.
  const atlasTemplates=[...html.matchAll(/<template data-ya-collection="[a-z]+">[\s\S]*?<\/template>/g)];
  if(atlasTemplates.length&&html.includes('data-ya-atlas')){
    const markup=atlasTemplates.map(m=>m[0]).join('');
    const digest=crypto.createHash('sha256').update(markup).digest('hex').slice(0,20);
    const name='atlas-collections-'+digest+'.json';
    await fs.writeFile(path.join(output,'knowledge',name),JSON.stringify({version:1,markup}),'utf8');
    html=html.replace(/<template data-ya-collection="[a-z]+">[\s\S]*?<\/template>/g,'')
      .replace(/\bdata-ya-atlas(?=\s|>)/,'data-ya-atlas data-ya-catalog="/knowledge/'+name+'"')
      .replace(/publication-atlas-20261204\.js\?v=[^"'\s>]+/g,'publication-atlas-20261204.js?v=topic-explorer-20261215')
      .replace(/publication-atlas-20261204\.css\?v=[^"'\s>]+/g,'publication-atlas-20261204.css?v=topic-explorer-20261215');
    atlasDeferredPages++;
  }
  await fs.writeFile(file,html,'utf8');editorialSurfaces++;
}
console.log('EDITORIAL_SYSTEM: '+editorialSurfaces+' public pages; deferred atlas: '+atlasDeferredPages);

/* 7YA cinematic edition: presentation only, layered over the existing public artifact. */
const cinematicCss = `
html[data-seven-cinema] {
  --cine-bg:#242b29; --cine-panel:#303a36; --cine-ink:#faf5eb;
  --cine-gold:#e5c9a2; --cine-muted:#e0d9ce; --cine-rule:#62716a;
  --life-canvas:#eeebe3; --life-paper:#fbf8f0; --life-ink:#252b27;
}
html[data-seven-cinema] :is(.launch-header,nav.seven-human-nav[data-seven-human-nav]){
  background:#202824!important; border-bottom-color:#46534a!important;
}
html[data-seven-cinema] .seven-worlds {
  box-sizing:border-box; max-width:1240px; width:calc(100% - 24px);
  margin:12px auto 20px; padding:4px; display:grid;
  grid-template-columns:repeat(7,minmax(0,1fr)); gap:4px;
  background:transparent; border:0; border-radius:0;
  color:var(--cine-ink); font-family:system-ui,Arial,sans-serif;
}
html[data-seven-cinema] .seven-worlds a {
  display:flex; flex-direction:column; justify-content:center; align-items:center;
  gap:3px; min-width:0; min-height:68px; padding:8px 4px; text-align:center;
  color:var(--life-ink)!important; background:var(--life-paper); text-decoration:none!important;
  border:1px solid #d4d0c5; border-radius:3px; line-height:1.35; font-weight:650;
}
html[data-seven-cinema] .seven-worlds a small {color:#655342; font-size:11px; letter-spacing:.08em}
html[data-seven-cinema] .seven-worlds a span {font-size:clamp(.72rem,1.1vw,.95rem);overflow-wrap:normal;word-break:normal}
html[data-seven-cinema] .seven-worlds a[aria-current=page] {background:var(--cine-bg);color:var(--cine-ink)!important;border-color:var(--cine-bg)}
html[data-seven-cinema] .seven-worlds a[aria-current=page] small {color:var(--cine-gold)}
html[data-seven-cinema] .seven-worlds a:hover {border-color:var(--cine-gold)}
/* The first impression is the existing authentic portrait, then the visual chapter index. */
html[data-seven-cinema] .seven-worlds[data-worlds-visual] {padding:6px;gap:6px;margin-block:18px 24px}
html[data-seven-cinema] .seven-worlds[data-worlds-visual] a {padding:5px 5px 10px;justify-content:flex-start;min-height:0;overflow:hidden}
html[data-seven-cinema] .seven-worlds[data-worlds-visual] img {
  width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;object-position:center;
  display:block;border-radius:5px;background:#34312c;margin-bottom:5px
}
html[data-seven-cinema] .seven-worlds[data-worlds-visual] a small {font-size:12px;font-variant-numeric:tabular-nums}
html[data-seven-cinema] .seven-worlds[data-worlds-visual] a[aria-current=page] img {outline:1px solid #634b29}
html[data-seven-cinema] .seven-worlds[data-worlds-visual] a:hover img {outline:1px solid var(--cine-gold)}
@media(max-width:760px){
  html[data-seven-cinema] .seven-worlds[data-worlds-visual]{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-block:12px}
  html[data-seven-cinema] .seven-worlds[data-worlds-visual] a{padding:4px 4px 8px}
}
@media(max-width:360px){html[data-seven-cinema] .seven-worlds[data-worlds-visual]{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* Respect the real, more-specific public-home cinematic cut cascade. */
html[data-seven-cinema][data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] {background:var(--cine-bg)!important;border-color:var(--cine-rule)!important}
html[data-seven-cinema][data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] :is(.hero-copy,.portrait,.human-reel) {background:var(--cine-bg)!important}
html[data-seven-cinema][data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .hero-copy .eyebrow {color:var(--cine-gold)!important}
html[data-seven-cinema][data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .hero-copy .actions .btn.primary {background:var(--cine-gold)!important;color:#171411!important}
html[data-seven-cinema] .seven-worlds[data-worlds-visual] img {object-fit:contain}
html[data-seven-cinema] :is(.media-density-head,.story-head,.section-head,.personal-moments-head) h2 {text-wrap:balance}
html[data-seven-cinema] :is(.media-density-card,.personal-moment,.story-card,.shelf,.paper-card) {outline-offset:3px}
html[data-seven-cinema] :is(.media-density-card,.personal-moment,.story-card,.shelf,.paper-card):focus-visible {outline:3px solid #b68b4e}
html[data-seven-cinema] :is(.media-density-card,.personal-moment,.story-card,.shelf,.paper-card) img {max-width:100%}
html[data-seven-cinema] .seven-worlds a:focus-visible {outline:3px solid #fff;outline-offset:2px}
html[data-seven-cinema] section[data-matte-plate] {
  --cine-hero-bg:none;
  border:0!important; border-radius:3px!important; box-shadow:none!important;
  color:var(--cine-ink)!important; background-color:var(--cine-bg)!important;
  background-image:var(--cine-hero-bg)!important; color-scheme:dark;
}
html[data-seven-cinema] section[data-matte-plate][data-documentary-atmosphere] {
  background-image:none!important;
}
html[data-seven-cinema] section[data-matte-plate] :is(h1,h1 em,h1 strong) {
  color:var(--cine-ink)!important; line-height:1.1!important; letter-spacing:normal!important;
  text-wrap:balance;
}
html[data-seven-cinema] section[data-matte-plate] :is(h1 em,h1 strong,.eyebrow,.section-number) {color:var(--cine-gold)!important}
html[data-seven-cinema] section[data-matte-plate] :is(.lead,.hero-lead,.hero-note,.source-note,.influence-contract) {color:var(--cine-muted)!important}
html[data-seven-cinema] section[data-matte-plate]>p:not(.eyebrow) {color:var(--cine-muted)!important}
html[data-seven-cinema] body.home-page #home .hero-copy h1 {font-size:clamp(2.6rem,6.8vw,6.8rem)!important;line-height:1.08!important;letter-spacing:normal!important}
html[data-seven-cinema] section[data-matte-plate] :is(.btn,.button) {background:var(--cine-panel)!important;border-color:var(--cine-rule)!important;color:var(--cine-ink)!important}
html[data-seven-cinema] section[data-matte-plate] :is(.btn.primary,.button.primary) {background:var(--cine-gold)!important;color:#171411!important;border-color:var(--cine-gold)!important}
html[data-seven-cinema] section[data-matte-plate] :is(.portrait,.hero-media,.hero-portrait,.influence-portrait,.hero-visual) {border-radius:10px!important;outline:1px solid var(--cine-rule)!important}
html[data-seven-cinema] :is(.media-density-card,.personal-moment,.dc-pin,.paper-card,.shelf,.story-card) {border-radius:10px!important}
html[data-seven-cinema] :is(.media-density-card,.personal-moment,.shelf,.story-card) img {border-radius:8px}
html[data-seven-cinema] .index-grid>a {border-radius:9px;border-color:#8b785c}
@media(max-width:760px){
  html[data-seven-cinema] .seven-worlds{grid-template-columns:repeat(4,minmax(0,1fr));margin:8px auto 12px}
  html[data-seven-cinema] .seven-worlds a{min-height:52px}
  html[data-seven-cinema] section[data-matte-plate] h1{font-size:clamp(2rem,8vw,3.5rem)!important}
  html[data-seven-cinema] body.home-page #home .hero-copy h1{font-size:clamp(2.25rem,10vw,4.2rem)!important}
}
@media(max-width:360px){html[data-seven-cinema] .seven-worlds{grid-template-columns:repeat(3,minmax(0,1fr))}}

/* Life chapters: one matte material system, different atmospheres drawn from the
   existing documentary story. Original media remains foreground content. */
html[data-seven-world="home"]{--cine-bg:#252d29;--cine-panel:#364139;--cine-rule:#758174;--cine-gold:#ead0a7;--life-canvas:#ece8de}
html[data-seven-world="journey"]{--cine-bg:#493b30;--cine-panel:#58493c;--cine-rule:#947e64;--cine-gold:#f0d4a5;--life-canvas:#eee6d9}
html[data-seven-world="media"]{--cine-bg:#272d37;--cine-panel:#394353;--cine-rule:#77879b;--cine-gold:#ead1a8;--life-canvas:#e8eaed}
html[data-seven-world="influence"]{--cine-bg:#40323a;--cine-panel:#51404b;--cine-rule:#957c88;--cine-gold:#f2d3bb;--life-canvas:#eee8e5}
html[data-seven-world="starton"]{--cine-bg:#304439;--cine-panel:#415a48;--cine-rule:#86a08a;--cine-gold:#f1d8a9;--life-canvas:#e8eee2}
html[data-seven-world="research"]{--cine-bg:#263b43;--cine-panel:#354e58;--cine-rule:#79959d;--cine-gold:#d7e5d9;--life-canvas:#e6eceb}
html[data-seven-world="library"]{--cine-bg:#423d34;--cine-panel:#554d3f;--cine-rule:#928570;--cine-gold:#f1d7a9;--life-canvas:#eee9de}
html[data-seven-cinema],html[data-seven-cinema] body{background:var(--life-canvas)!important}
html[data-seven-cinema] body{color:var(--life-ink)}
html[data-seven-cinema] section[data-matte-plate] {background:var(--cine-bg)!important;outline:0!important}
html[data-seven-cinema] section[data-matte-plate]::before{background:none!important}
html[data-seven-cinema] section[data-matte-plate] :is(.hero-media,.hero-portrait,.hero-visual,.portrait){box-shadow:none!important}
html[data-seven-cinema] .seven-worlds[data-worlds-visual] a{border-radius:3px;box-shadow:none}
html[data-seven-cinema] .seven-worlds[data-worlds-visual] img{border-radius:0;background:var(--cine-bg)}
html[data-seven-cinema] .seven-worlds a:focus-visible{outline:3px solid #405c47;outline-offset:3px}
html[data-seven-cinema] .dc-board{background:var(--cine-bg)!important;border:0!important;border-radius:3px!important;box-shadow:none!important;color:var(--cine-ink)!important}
html[data-seven-cinema] .dc-pin,html[data-seven-cinema] .dc-pin:hover,html[data-seven-cinema] .dc-pin:focus-within{transform:none;box-shadow:none;border-radius:3px}
html[data-seven-cinema] .dc-pin::before,html[data-seven-cinema] .dc-threads{display:none}
html[data-seven-cinema] .dc-photo img{background:var(--cine-panel);border-radius:0}
html[data-seven-cinema] .dc-stats a{background:var(--cine-panel);border-color:var(--cine-rule);border-radius:3px}
html[data-seven-cinema] .dc-stats b,html[data-seven-cinema] .dc-kicker{color:var(--cine-gold)}
html[data-seven-cinema][data-seven-editorial] .iv-intro{background:var(--cine-bg)!important;border-color:var(--cine-rule)!important;box-shadow:none!important}
html[data-seven-cinema][data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut]{background:var(--cine-bg)!important;box-shadow:none!important;border-radius:3px!important;border:0!important}
html[data-seven-cinema][data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition{background:var(--cine-panel)!important;border-color:var(--cine-rule)!important}
html[data-seven-cinema][data-7ya-locale] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li a{box-shadow:none!important;border-radius:3px!important}
html[data-seven-cinema] :is(.life-visitor-routes,.life-album-index,.seven-compact-fold,.seven-compose-more){box-shadow:none!important}
html[data-seven-cinema] :is(.section-intro,.media-density-head,.story-head,.section-head,.personal-moments-head) h2{line-height:1.2;letter-spacing:normal}
html[data-seven-cinema] :is(.media-density-card,.story-card,.shelf,.paper-card){box-shadow:none!important;border-radius:4px!important}
html[data-seven-cinema][dir="rtl"] :is(h1,h2,h3){letter-spacing:normal!important}
@media(prefers-reduced-motion:reduce){
 html[data-seven-cinema] .dc-pin{transition:none}
}

@media(forced-colors:active){
  html[data-seven-cinema] section[data-matte-plate],html[data-seven-cinema] section[data-matte-plate][data-documentary-atmosphere]{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}
  html[data-seven-cinema] section[data-matte-plate] :is(h1,h1 em,h1 strong,p,.eyebrow,.section-number,.lead,.hero-lead,.hero-note,.source-note,.influence-contract){color:CanvasText!important}
  html[data-seven-cinema] .seven-worlds a[aria-current=page]{outline:2px solid Highlight}
}
`;
await fs.writeFile(path.join(output,'styles','7ya-cinematic-seven-worlds-20261215.css'),cinematicCss,'utf8');
const worldRoutes=['','media','journey','influence','starton','research','library','create'];
// Seven visitor worlds, separate from home and the archive index.
const visitorWorlds=['journey','media','music','research','starton','influence','create'];
// Only reuse local, already published images from the corresponding public archive.
const worldCovers=[
  '/assets/service-archive-20261208/police-archive.webp',
  '/assets/legacy-original-20261211/legacy-radio-studio-conversation.webp',
  '/assets/recordings/jRjZjpqAgEw.webp',
  '/assets/research-original-20261210/supernoah-carousel-01-ark.jpg',
  '/assets/starton-original-20261211/starton-president-hall.webp',
  '/assets/legacy-public-events-20261211/legacy-holon-newspaper-cover.webp',
  '/assets/legacy-original-20261211/legacy-creative-collaboration.webp'
];
const availableWorldCovers=await Promise.all(worldCovers.map(async src=>{
  try { const stat=await fs.stat(path.join(output,src.slice(1)));return stat.isFile()&&stat.size>0?src:null; }
  catch { return null; }
}));
if(availableWorldCovers.some(src=>!src)) console.warn('CINEMATIC_WORLD_COVERS: unavailable cover omitted, original content unchanged');
// Find the end of the first hero, accounting for nested section tags.
function afterFirstFold(html){
  const start=html.search(/<section\b[^>]*\bdata-first-fold-life(?:\s|=|>)/i);
  if(start<0)return -1;
  const tags=/<\/?section\b[^>]*>/gi;tags.lastIndex=start;
  let depth=0,match;
  while((match=tags.exec(html))){
    depth+=/^<\//.test(match[0])?-1:1;
    if(depth===0)return tags.lastIndex;
  }
  return -1;
}
// The existing visitor portal has a strict adjacency contract with the hero.
// Keep it untouched, and place the new index immediately after that portal.
function afterVisitorPortal(html){
  const heroEnd=afterFirstFold(html);
  if(heroEnd<0)return -1;
  const tail=html.slice(heroEnd);
  const portal=tail.match(/^\s*<nav class="life-visitor-routes"[^>]*>[\s\S]*?<\/nav>/i);
  return portal?heroEnd+portal[0].length:-1;
}
const worldLabels={
  he:['אלבום החיים','עולם המדיה','מוזיקה ותרבות','מחקר וידע','StartOn','העולם הוויראלי','7YA Create'],
  en:['Life Album','Media Universe','Music & Culture','Research','StartOn','Viral Universe','7YA Create'],
  ru:['Альбом жизни','Мир медиа','Музыка и культура','Исследования и знания','StartOn','Вирусные публикации','7YA Create'],
  ar:['ألبوم الحياة','عالم الوسائط','الموسيقى والثقافة','البحث والمعرفة','StartOn','المحتوى واسع الانتشار','7YA Create']
};
const worldNavLabels={he:'שבעת העולמות של 7YA',en:'Seven worlds of 7YA',ru:'Семь миров 7YA',ar:'عوالم 7YA السبعة'};
let cinematicPages=0;
for(const locale of ['he','en','ru','ar']){
  for(const active of worldRoutes){
    const prefix=locale==='he'?'':locale+'/';
    const rel=prefix+(active?active+'/':'')+'index.html';
    const file=path.join(output,rel);
    const original=await fs.readFile(file,'utf8');
    // Only add a style link, a document marker and a separate navigation rail.
    // Existing HTML, links, source media, data attributes and scripts remain byte-for-byte intact.
    if(!/<main(?:\s|>)/i.test(original)||!original.includes('</head>')||!/<html\b/i.test(original))throw Error('Missing cinematic route shell: '+rel);
    const isHome=active==='';
    const nav='<nav class="seven-worlds"'+(isHome?' data-worlds-visual':'')+' aria-label="'+worldNavLabels[locale]+'">'+visitorWorlds.map((route,i)=>{
      const href='/'+prefix+(route.includes('#')?route:route+'/');
      const cover=isHome&&availableWorldCovers[i]?'<img src="'+availableWorldCovers[i]+'" width="160" height="100" alt="" loading="lazy" decoding="async">':'';
      return '<a href="'+href+'"'+(route===active?' aria-current="page"':'')+'>'+cover+'<small dir="ltr">'+String(i+1).padStart(2,'0')+'</small><span>'+worldLabels[locale][i]+'</span></a>';
    }).join('')+'</nav>';
    const styleTag='<link rel="stylesheet" href="/styles/7ya-cinematic-seven-worlds-20261215.css?v=3">';
    const attr=' data-seven-cinema="20261215" data-seven-world="'+(active||'home')+'"';
    const marked=original.replace(/<html\b/i,match=>match+attr).replace('</head>',styleTag+'\n</head>');
    const portalEnd=isHome?afterVisitorPortal(marked):-1;
    if(isHome&&portalEnd<0)throw Error('Cinematic: existing hero/visitor portal contract missing: '+rel);
    const next=isHome?marked.slice(0,portalEnd)+'\n'+nav+'\n'+marked.slice(portalEnd):marked.replace(/<main(?=\s|>)/i,match=>nav+'\n'+match);
    // Enforce exact preservation rather than just comparing record counts.
    if(next.replace(attr,'').replace(styleTag+'\n','').replace((isHome?'\n':'')+nav+'\n','')!==original)throw Error('Cinematic content integrity failed: '+rel);
    await fs.writeFile(file,next,'utf8');cinematicPages++;
  }
}
console.log('CINEMATIC_SEVEN_WORLDS: '+cinematicPages+' routes; original HTML preserved');



/* Page composition: keep the primary visitor story visible and collect secondary
   archives under one native disclosure. Preserve all original section markup. */
const composeCss="\nhtml[data-seven-composed]{--compose-width:1180px;--compose-edge:clamp(14px,3vw,40px);--compose-space:clamp(24px,5vw,60px);--compose-bg:var(--cine-bg,#252d29);--compose-panel:var(--cine-panel,#364139);--compose-ink:var(--cine-ink,#faf5eb);--compose-muted:var(--cine-muted,#e0d9ce);--compose-gold:var(--cine-gold,#ead0a7);--compose-rule:var(--cine-rule,#758174)}\nhtml[data-seven-composed] main{min-width:0}\nhtml[data-seven-composed] main>:is(.yi,.ya-atlas,.gc-board,.iv-reel,.seven-route-editorial,.seven-chapter-gallery,.original-screening-room,.meta-edition,.achievement-exhibit,.research-library,.life-media-route,.original-chapter-index,.recording-edition,.living-explorer,.mixed-life-mosaic,.seven-route-depth,.seven-compose-more){box-sizing:border-box;width:min(var(--compose-width),calc(100% - 2 * var(--compose-edge)));max-width:var(--compose-width);margin:var(--compose-space) auto;padding:clamp(14px,3vw,32px);border-radius:10px;box-shadow:none}\nhtml[data-seven-composed] main>:is(.yi,.ya-atlas,.gc-board,.iv-reel,.seven-chapter-gallery,.original-screening-room,.meta-edition,.life-media-route,.original-chapter-index,.mixed-life-mosaic,.seven-compose-more){background:var(--compose-bg);color:var(--compose-ink);border:1px solid var(--compose-rule)}\nhtml[data-seven-composed] :is(.yi,.ya-atlas,.gc-board,.iv-reel,.seven-chapter-gallery,.original-screening-room,.meta-edition,.life-media-route,.original-chapter-index) :is(h2,h3){text-wrap:balance;line-height:1.25;letter-spacing:normal}\nhtml[data-seven-composed] .yi-grid article,html[data-seven-composed] .ya-card{border-radius:6px;box-shadow:none;background:var(--compose-panel);border-color:var(--compose-rule)}\nhtml[data-seven-composed] .yi-grid .yi-visual img{aspect-ratio:16/10;object-fit:contain;background:#111314}\nhtml[data-seven-composed] .yi-grid .yi-meta{font-size:.76rem;line-height:1.45}\nhtml[data-seven-composed] .yi-grid article>a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none;font-weight:600}\nhtml[data-seven-composed] .iv-route-guide{box-sizing:border-box;width:min(var(--compose-width),calc(100% - 2 * var(--compose-edge)));margin:12px auto 24px;box-shadow:none;border-radius:8px}\nhtml[data-seven-composed] .iv-route-guide>div{gap:6px}\nhtml[data-seven-composed] .iv-route-guide a{border-radius:5px;min-height:40px}\nhtml[data-seven-composed] .seven-compose-more{padding:0;overflow:visible}\nhtml[data-seven-composed] .seven-compose-more>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;min-height:60px;padding:18px 22px;color:var(--compose-ink);font-size:clamp(1rem,2vw,1.3rem);font-weight:650;list-style:none}\nhtml[data-seven-composed] .seven-compose-more>summary::-webkit-details-marker{display:none}\nhtml[data-seven-composed] .seven-compose-more>summary::after{content:'+';font-size:1.6rem;font-weight:400;color:var(--compose-gold)}\nhtml[data-seven-composed] .seven-compose-more[open]>summary::after{content:'−'}\nhtml[data-seven-composed] .seven-compose-more[open]>summary{border-bottom:1px solid var(--compose-rule)}\nhtml[data-seven-composed] .seven-compose-content{min-width:0;padding:clamp(8px,2vw,20px)}\nhtml[data-seven-composed] .seven-compose-content>*{max-width:100%;box-sizing:border-box}\nhtml[data-seven-composed] .seven-compose-more :focus-visible{outline:2px solid var(--compose-gold);outline-offset:4px}\nhtml[data-seven-composed] .seven-worlds:not([data-worlds-visual]){border:0;background:transparent;gap:5px}\nhtml[data-seven-composed] .seven-worlds:not([data-worlds-visual]) a{min-height:44px;padding:5px;border-radius:5px}\nhtml[data-seven-composed] .seven-worlds:not([data-worlds-visual]) a small{font-size:10px}\nhtml[data-seven-composed] .ya-topic-bar>div{gap:5px}\nhtml[data-seven-composed] .yi-metric-panel>summary{background:#272b2b;color:var(--compose-gold)}\n@media(max-width:600px){\n html[data-seven-composed]{--compose-edge:10px;--compose-space:24px}\n html[data-seven-composed] main>:is(.yi,.ya-atlas,.gc-board,.iv-reel,.seven-chapter-gallery,.original-screening-room,.meta-edition,.life-media-route,.original-chapter-index,.mixed-life-mosaic){padding:14px}\n html[data-seven-composed] .yi-grid{grid-template-columns:1fr!important}\n html[data-seven-composed] .yi-grid article{grid-column:auto!important;padding:12px}\n html[data-seven-composed] .seven-compose-more>summary{padding:15px}\n html[data-seven-composed] .seven-compose-content{padding:5px}\n}\n";
const composeJs="(()=>{function reveal(){if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}const el=document.getElementById(id);if(!el)return;let p=el.parentElement,changed=false;while(p){if(p.tagName==='DETAILS'&&!p.open){p.open=true;changed=true}p=p.parentElement}if(changed)requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))}window.addEventListener('hashchange',reveal);document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^=\"#\"]');if(a&&a.hash===location.hash)reveal()});reveal()})();";
await fs.writeFile(path.join(output,'styles','7ya-page-composition-20261215.css'),composeCss+"\n/* Round 3: editorial layout, not a new content system. All original media and\n   source drawers remain in document order; no images are cropped. */\nhtml[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual]{\n  width:min(1320px,calc(100% - 2 * var(--compose-edge)));max-width:none;\n  grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(6px,1vw,14px);padding:0\n}\nhtml[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] a{\n  grid-column:span 3;align-items:start;text-align:start;padding:0 0 .7rem;\n  border:0;border-block-end:1px solid var(--compose-rule);background:var(--life-paper)\n}\nhtml[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] a:nth-child(-n+3){grid-column:span 4}\nhtml[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] a[aria-current=\"page\"]{background:var(--cine-bg);color:var(--cine-ink)!important}\nhtml[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] :is(small,span){padding-inline:.7rem}\nhtml[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] img{aspect-ratio:16/10;object-fit:contain}\nhtml[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] a:nth-child(-n+3) img{aspect-ratio:4/3}\nhtml[data-seven-composed][data-seven-world=\"home\"] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition ul{\n  grid-template-columns:repeat(12,minmax(0,1fr))!important;align-items:start\n}\nhtml[data-seven-composed][data-seven-world=\"home\"] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:has(img){grid-column:span 4}\nhtml[data-seven-composed][data-seven-world=\"home\"] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:first-child:has(img){grid-column:span 8}\nhtml[data-seven-composed][data-seven-world=\"home\"] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:not(:has(img)){grid-column:1/-1}\nhtml[data-seven-composed][data-seven-world=\"home\"] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:has(img) a{\n  border:0!important;border-block-end:1px solid var(--compose-rule)!important;\n  border-radius:0!important;background:transparent!important\n}\nhtml[data-seven-composed] .life-media-route .life-media-lane{\n  padding-block:clamp(1.4rem,4vw,4rem);border-block-start:1px solid var(--compose-rule)\n}\nhtml[data-seven-composed] .life-media-route .life-media-lane-head{\n  margin-block-end:clamp(1rem,2vw,2rem);align-items:start\n}\nhtml[data-seven-composed] .life-media-route .life-media-lane-head h3{\n  font-size:clamp(1.65rem,3.5vw,3.8rem);line-height:1.15;text-wrap:balance\n}\nhtml[data-seven-composed] .life-media-route .life-media-grid{\n  display:grid!important;grid-auto-flow:row!important;grid-auto-columns:auto!important;\n  grid-template-columns:repeat(12,minmax(0,1fr))!important;\n  gap:clamp(.65rem,1.8vw,1.5rem)!important;overflow:visible!important;scroll-snap-type:none!important;\n  align-items:start;padding:0\n}\nhtml[data-seven-composed] .life-media-route .life-media-grid>.life-media-scene{\n  grid-column:span 4;min-width:0;width:100%!important;max-width:none!important\n}\nhtml[data-seven-composed] .life-media-route .life-media-grid>.life-media-scene:first-child{grid-column:span 8}\nhtml[data-seven-composed] .life-media-route .life-media-grid>.life-media-scene:only-child{grid-column:1/-1}\nhtml[data-seven-composed] .life-media-route .life-media-grid>.life-media-scene[data-life-document]{grid-column:span 4}\nhtml[data-seven-composed] .life-media-route .life-media-grid>.life-media-scene[data-life-document]:only-child{grid-column:1/-1}\nhtml[data-seven-composed] .life-media-route .life-media-card{\n  border-radius:0!important;box-shadow:none!important;min-width:0;max-width:none!important\n}\nhtml[data-seven-composed] .life-media-route .life-media-card-media img{\n  display:block;width:100%;height:auto!important;aspect-ratio:4/3;object-fit:contain!important;filter:none!important\n}\nhtml[data-seven-composed] .life-media-route .life-media-card-body{overflow-wrap:anywhere}\nhtml[data-seven-composed] .life-media-route .life-media-scene:first-child .life-media-card-body strong{font-size:clamp(1.15rem,2.3vw,2rem);line-height:1.25}\nhtml[data-seven-composed] .original-screening-room .old-film-grid{\n  display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;align-items:start\n}\nhtml[data-seven-composed] .original-screening-room .old-film-grid>.old-film-card{grid-column:span 4;min-width:0;border-radius:0!important;box-shadow:none!important}\nhtml[data-seven-composed] .original-screening-room .old-film-grid>.old-film-card:first-child{grid-column:span 8}\nhtml[data-seven-composed] .original-screening-room .old-film-grid>.old-film-card:only-child{grid-column:1/-1}\nhtml[data-seven-composed] .original-screening-room .old-film-grid>.old-film-card:has(.seven-media-slot:not([hidden])){grid-column:1/-1}\nhtml[data-seven-composed] .original-screening-room .old-film-picture img{object-fit:contain!important}\nhtml[data-seven-composed] :is(.life-media-grid,.old-film-grid,.seven-worlds) a:focus-visible{outline:3px solid var(--compose-gold);outline-offset:3px}\n@media(max-width:760px){\n html[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual]{grid-template-columns:repeat(2,minmax(0,1fr))}\n html[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] a:nth-child(n){grid-column:span 1}\n html[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] a:first-child{grid-column:1/-1}\n html[data-seven-composed][data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] a:nth-child(n) img{aspect-ratio:16/10}\n html[data-seven-composed][data-seven-world=\"home\"] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition ul{grid-template-columns:repeat(2,minmax(0,1fr))!important}\n html[data-seven-composed][data-seven-world=\"home\"] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:has(img){grid-column:span 1}\n html[data-seven-composed][data-seven-world=\"home\"] body.home-page #home.hero[data-first-fold-life][data-human-cut] .human-recognition li:first-child:has(img){grid-column:1/-1}\n html[data-seven-composed] .life-media-route .life-media-grid,html[data-seven-composed] .original-screening-room .old-film-grid{grid-template-columns:minmax(0,1fr)!important}\n html[data-seven-composed] .life-media-route .life-media-grid>.life-media-scene:nth-child(n),html[data-seven-composed] .original-screening-room .old-film-grid>.old-film-card:nth-child(n){grid-column:1/-1}\n}\n@media(prefers-reduced-motion:no-preference){\n html[data-seven-composed] :is(.life-media-card,.old-film-card,.seven-worlds a){transition:border-color .18s ease}\n}\n@media(prefers-reduced-motion:reduce){\n html[data-seven-composed] :is(.life-media-card,.old-film-card,.seven-worlds a){transition:none!important;animation:none!important}\n}\n",'utf8');
await fs.writeFile(path.join(output,'scripts','7ya-page-composition-20261215.js'),composeJs,'utf8');
const composeLabels={he:'עוד סיפורים, מדיה ומקורות',en:'More stories, media and sources',ru:'Другие истории, медиа и источники',ar:'المزيد من القصص والوسائط والمصادر'};
const composeSecondary={
 media:['impact-context-media'],
 influence:['master-public-record','impact-context-media'],
 library:['impact-context-media'],
 journey:['snapshot','impact-context-media'],
 history:['history-public-network','impact-context-media'],
 'igor-vepretski':['impact-context-media'],
 articles:['recordings','articles-public-writing','impact-context-media'],
 starton:['impact-context-media'],
 create:['impact-context-media'],
 contact:['impact-context-media']
};
let composedPages=0,composedSections=0;
for(const rel of await walk(output)){
 if(!rel.endsWith('.html')||/^(?:admin|api|control|healthz)\//.test(rel))continue;
 const file=path.join(output,rel);let html=await fs.readFile(file,'utf8');
 if(!html.includes('data-seven-editorial=')||!html.includes('</head>'))continue;
 const parts=rel.split('/');const locale=['en','ru','ar'].includes(parts[0])?parts.shift():'he';
 const route=parts.length>1?parts[0]:'';
 const selected=composeSecondary[route];
 if(selected){
  const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if(main){
   const body=main[1],children=topLevelChildren(body),secondary=children.filter(e=>selected.some(id=>e.opening.includes('id="'+id+'"')));
   if(secondary.length){
    let revised='',cursor=0;const content=[];
    for(const e of secondary){revised+=body.slice(cursor,e.start);content.push(body.slice(e.start,e.end));cursor=e.end}
    revised+=body.slice(cursor);
    revised+='<details class="seven-compose-more" data-seven-compose-more><summary>'+composeLabels[locale]+'</summary><div class="seven-compose-content">'+content.join('\n')+'</div></details>';
    // Ensure all relocated original blocks remain exact and occur once.
    for(const block of content)if(revised.split(block).length!==2)throw Error('Composition content integrity: '+rel);
    html=html.replace(main[0],()=>main[0].replace(body,()=>revised));composedSections+=secondary.length;
   }
  }
 }
 html=html.replace(/<html\b/i,'<html data-seven-composed="20261215"').replace('</head>','<link rel="stylesheet" href="/styles/7ya-page-composition-20261215.css?v=2">\n</head>').replace('</body>','<script src="/scripts/7ya-page-composition-20261215.js?v=1" defer></script>\n</body>');
 await fs.writeFile(file,html,'utf8');composedPages++;
}
console.log('PAGE_COMPOSITION: '+composedPages+' pages; '+composedSections+' secondary sections retained in disclosure');

// Gemini handoff: reviewed public music metadata, no private media export.
await (await import('./gemini-music-catalog.mjs')).installGeminiCatalog(output);

// 7YA Life in Motion: localized editorial composition, using the existing canonical homepage.
// Preserve the interview, every existing media card, source link, and archive.
const lifeMotionCss = "html[data-ya-motion] body.home-page{background:#F2F2EE!important;color:#0B0B0B}\nhtml[data-ya-motion] body.home-page #home{background:#0B0B0B!important;color:#F2F2EE!important;border:0!important;border-radius:12px!important;overflow:hidden}\nhtml[data-ya-motion] body.home-page #home .iv-lead{background:#0B0B0B!important;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)!important;gap:0!important}\nhtml[data-ya-motion] body.home-page #home .iv-intro{background:#0B0B0B!important;padding:clamp(22px,4vw,60px)!important;border:0!important;justify-content:center!important;gap:12px!important}\nhtml[data-ya-motion] body.home-page #home .iv-intro h1{font-family:system-ui,Arial,sans-serif!important;font-size:clamp(2rem,4.3vw,4.4rem)!important;color:#F2F2EE!important;line-height:1.06!important;margin:0!important}\nhtml[data-ya-motion] .motion-tagline{font:900 clamp(2.3rem,4.5vw,4.8rem)/1.02 system-ui,Arial,sans-serif!important;color:#FF5A1F!important;letter-spacing:-.035em!important;margin:0!important;text-wrap:balance}\nhtml[data-ya-motion] #home .iv-intro p:not(.motion-tagline){color:#dfdfe4!important;font-size:clamp(1rem,1.4vw,1.22rem)!important;line-height:1.65!important}\nhtml[data-ya-motion] #home .iv-byline{color:#FF5A1F!important}\nhtml[data-ya-motion] #home .iv-actions a{border-radius:100px!important;min-height:44px!important}\nhtml[data-ya-motion] #home .iv-actions a:first-child{background:#FF5A1F!important;border-color:#FF5A1F!important;color:#0B0B0B!important}\nhtml[data-ya-motion] #home .iv-feature{background:#242630!important;display:flex!important;flex-direction:column!important;justify-content:center!important;min-width:0!important;border-radius:0!important}\nhtml[data-ya-motion] #home .iv-feature img{object-fit:contain!important;aspect-ratio:4/3!important;width:100%!important;height:auto!important;position:static!important}\nhtml[data-ya-motion] #home .iv-feature>span{position:static!important;background:#242630!important;color:#F2F2EE!important;padding:16px!important}\nhtml[data-ya-motion] #home .motion-portrait{display:flex;align-items:center;gap:12px;color:#FF5A1F!important;font-size:.85rem;text-decoration:none;max-width:100%}\nhtml[data-ya-motion] #home .motion-portrait img{width:68px;height:68px;object-fit:contain;background:#242630;border-radius:8px}\nhtml[data-ya-motion] #home .iv-titles{padding:20px 22px 0!important;background:#0B0B0B!important}\nhtml[data-ya-motion] #home .iv-titles h2{color:#F2F2EE!important;font-family:system-ui,Arial,sans-serif!important}\nhtml[data-ya-motion] #home .iv-frames{padding:12px 22px 18px!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important;background:#0B0B0B!important}\nhtml[data-ya-motion] #home .iv-frames>a:first-child{grid-column:span 2;grid-row:span 2}\nhtml[data-ya-motion] #home .iv-frames>a{min-width:0!important;min-height:130px!important;border-radius:8px!important;background:#242630!important}\nhtml[data-ya-motion] #home .iv-frames>a img{object-fit:contain!important}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual]{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important;background:#0B0B0B!important;padding:14px!important;border-radius:12px!important}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a{background:#252632!important;color:#fff!important;border:0!important;border-top:4px solid var(--motion-accent,#FF5A1F)!important;border-radius:8px!important;padding:10px!important}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a:nth-child(1){grid-column:span 2;--motion-accent:#efb05f}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a:nth-child(2){--motion-accent:#d7c99b}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a:nth-child(3){--motion-accent:#ed7d62}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a:nth-child(4){--motion-accent:#fd666e}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a:nth-child(5){--motion-accent:#58c9af}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a:nth-child(6){--motion-accent:#b6a1ff}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a:nth-child(7){--motion-accent:#7bb9ff}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] a :is(span,small){color:#fff!important}\nhtml[data-ya-motion] .seven-worlds[data-worlds-visual] img{background:#111218!important;object-fit:contain!important}\nhtml[data-ya-motion] :is(.press-archive-edition,.viral-front,.life-media-route){border-radius:12px!important}\n@media(max-width:760px){html[data-ya-motion] body.home-page #home .iv-lead{grid-template-columns:minmax(0,1fr)!important}html[data-ya-motion] #home .iv-intro{padding:22px!important}html[data-ya-motion] #home .iv-frames{grid-template-columns:repeat(2,minmax(0,1fr))!important;padding:10px!important}html[data-ya-motion] #home .iv-frames>a:first-child{grid-row:auto}html[data-ya-motion] .seven-worlds[data-worlds-visual]{grid-template-columns:repeat(2,minmax(0,1fr))!important}}\n@media(prefers-reduced-motion:no-preference){html[data-ya-motion] .seven-worlds[data-worlds-visual] a,html[data-ya-motion] #home .iv-actions a{transition:filter .2s ease}html[data-ya-motion] .seven-worlds[data-worlds-visual] a:hover,html[data-ya-motion] #home .iv-actions a:hover{filter:brightness(1.12)}}\n/* Compact premiere: retain authentic media, make the contact sheet visible early. */\nhtml[data-ya-motion] body.home-page #home.hero .iv-lead{align-items:start!important}\nhtml[data-ya-motion] body.home-page #home .iv-intro{padding:clamp(16px,2.5vw,36px)!important;gap:8px!important}\nhtml[data-ya-motion] body.home-page #home .iv-intro h1{font-size:clamp(2rem,3.6vw,3.6rem)!important}\nhtml[data-ya-motion] #home .motion-tagline{font-size:clamp(1.25rem,2.4vw,2.45rem)!important;line-height:1.12!important}\nhtml[data-ya-motion] #home .iv-feature{min-height:0!important;aspect-ratio:auto!important;justify-content:flex-start!important}\nhtml[data-ya-motion] #home .iv-feature img{aspect-ratio:16/9!important;max-height:clamp(190px,30vw,405px)!important;object-fit:contain!important}\nhtml[data-ya-motion] #home .iv-feature>span{padding:10px 16px!important;min-height:0!important}\nhtml[data-ya-motion] #home .iv-feature b{width:42px;height:42px}\nhtml[data-ya-motion] #home .iv-titles{padding:12px 18px 0!important}\nhtml[data-ya-motion] #home .iv-frames{grid-template-columns:repeat(5,minmax(0,1fr))!important;padding:8px 18px 14px!important;gap:8px!important}\nhtml[data-ya-motion] #home .iv-frames>a:nth-child(n){grid-column:span 1!important;grid-row:auto!important;min-height:0!important;aspect-ratio:auto!important}\nhtml[data-ya-motion] #home .iv-frames>a img{aspect-ratio:16/10!important;object-fit:contain!important}\nhtml[data-ya-motion] #home .iv-frames>a>span{padding:7px 9px!important;min-height:0!important;font-size:clamp(.8rem,1.1vw,1rem)!important;line-height:1.25!important}\nhtml[data-ya-motion] #home .motion-portrait img{width:44px;height:44px}\n@media(max-width:850px){\n html[data-ya-motion] body.home-page #home .iv-intro{padding:14px!important;gap:6px!important}\n html[data-ya-motion] #home .iv-feature img{max-height:none!important}\n html[data-ya-motion] #home .iv-frames{grid-template-columns:repeat(6,minmax(0,1fr))!important;padding:7px!important}\n html[data-ya-motion] #home .iv-frames>a:nth-child(n){grid-column:span 2!important}\n html[data-ya-motion] #home .iv-frames>a:nth-child(-n+2){grid-column:span 3!important}\n html[data-ya-motion] #home .iv-frames>a>span{padding:6px!important}\n html[data-ya-motion] #home .motion-portrait img{width:36px;height:36px}\n}\n";
await fs.writeFile(path.join(output,'styles','7ya-life-motion-20261215.css'),lifeMotionCss+'\n'+"/* Life in Motion: localized contrast, verified credentials strip, and compact first-fold rhythm. */\nhtml[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page .mobile-site-nav :is(.mobile-site-brand,.iv-films-link,summary){color:#F2F2EE!important}\nhtml[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page .mobile-site-nav .mobile-site-brand b{color:#F2F2EE!important}\nhtml[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page #home .iv-titles h2{color:#F2F2EE!important}\nhtml[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page #home .iv-titles>a{color:#F2F2EE!important}\nhtml[data-ya-motion] #home .motion-portrait{color:#FAF5EB!important;font-size:.9rem;font-weight:600;padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);width:fit-content}\nhtml[data-ya-motion] #home .motion-portrait img{width:56px;height:56px;object-fit:cover;object-position:center top;border-radius:8px;border:1px solid rgba(255,255,255,.2)}\nhtml[data-ya-motion] #home .motion-portrait span{color:#FAF5EB!important}\nhtml[data-ya-motion] #home .motion-portrait:hover{border-color:#FF8C5A!important}\nhtml[data-ya-motion] #home .motion-credentials{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px;padding:0;list-style:none}\nhtml[data-ya-motion] #home .motion-credentials li{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#EFECE6;font:600 .78rem/1.3 system-ui,Arial,sans-serif}\nhtml[data-ya-motion] #home .motion-credentials a{color:#FFB580;text-decoration:none}\nhtml[data-ya-motion] #home .motion-credentials a:hover{text-decoration:underline}\nhtml[data-ya-motion] #home .iv-feature img{max-height:clamp(180px,26vw,345px)!important}\nhtml[data-ya-motion] .seven-worlds a span{overflow-wrap:normal!important;word-break:normal!important}\nhtml[data-ya-motion] footer{padding-bottom:84px!important}\n@media(max-width:480px){html[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page #home .iv-intro h1{font-size:clamp(1.8rem,7.5vw,2.25rem)!important;overflow-wrap:anywhere}\nhtml[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page #home .iv-intro p:not(.motion-tagline){font-size:1rem!important;line-height:1.5!important}\nhtml[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page #home .iv-titles h2{font-size:1rem!important;line-height:1.2!important}\nhtml[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page #home .iv-actions{gap:6px!important}\nhtml[data-ya-motion][data-seven-cinema][data-7ya-locale] body.home-page #home .iv-actions a{font-size:.85rem!important;padding-inline:10px!important}\nhtml[data-ya-motion] #home .motion-portrait img{width:44px;height:44px}\nhtml[data-ya-motion] #home .motion-credentials li{font-size:.72rem;padding:3px 8px}\n}",'utf8');
const lifeMotionCopy = {
 he:['החיים שמעבר לכותרות.','דיוקן מקורי מהארכיון','דיוקן האולפן · עליי והמקורות',['האוניברסיטה העברית · ממוצע 91.03','יוצא משטרת ישראל','מנהל אגף ביטחון לשעבר בהרצליה','מייסד StartOn'],'למסמכים ↗'],
 en:['Life beyond the headlines.','Original archive portrait','Studio portrait · about me and sources',['Hebrew Univ. · 91.03 GPA','Former Israel Police Officer','Former Herzliya Security Dept. Head','StartOn Founder'],'Records ↗'],
 ru:['Жизнь за пределами заголовков.','Оригинальный архивный портрет','Студийный портрет · обо мне и источниках',['Еврейский ун-т · 91.03','Экс-офицер полиции Израиля','Экс-глава отдела безопасности Герцлии','Основатель StartOn'],'Документы ↗'],
 ar:['الحياة وراء العناوين.','صورة شخصية أصلية من الأرشيف','صورة من الاستوديو · عني والمصادر',['الجامعة العبرية · 91.03','ضابط شرطة سابق','مدير أمن سابق في هرتسليا','مؤسّس StartOn'],'الوثائق ↗']
};
for (const [locale,copy] of Object.entries(lifeMotionCopy)) {
 const prefix=locale==='he'?'':'/'+locale;
 const file=path.join(output,locale==='he'?'':locale,'index.html');
 let html=await fs.readFile(file,'utf8');
 const intro=/<div class="album-copy">[\s\S]*?<\/h1>/i;
 if(!intro.test(html)||!html.includes('</head>')){console.warn('LIFE_MOTION: existing localized homepage unavailable: '+locale);continue;}
 const tools=albumTools(locale);
 const creds='<ul class="album-records" aria-label="'+tools.records+'">'+copy[3].map(item=>'<li>'+item+'</li>').join('')+'<li><a href="'+prefix+'/evidence/#achievement-exhibit">'+copy[4].replace(' ↗','')+'</a></li></ul>';
 html=html.replace(intro,m=>m+'<p class="album-tagline">'+copy[0]+'</p>')
   .replace(/<a class="album-profile"/,m=>m+' aria-label="'+copy[2]+'"')
   .replace(/(<div class="album-strip"[^>]*>[\s\S]*?<\/div>)/,m=>m+creds)
   .replace(/<a class="iv-films-link"/g,m=>tools.search+m)
   .replace('</body>',tools.dialog+'\n</body>');
 html=html.replace(/<html\b/i,'<html data-ya-motion="20261215"').replace('</head>','<link rel="stylesheet" href="/styles/7ya-life-motion-20261215.css?v=3">\n</head>');
 await fs.writeFile(file,html,'utf8');
}


// Human Experience: route-specific editorial composition over original records.
// Keep the full media and research sections visible; evidence-only depth remains optional.
const humanWorldCss = `
html[data-seven-world=journey]{--experience-accent:#a86a3e;--experience-paper:#fbf3e5}
html[data-seven-world=media]{--experience-accent:#ff7849;--experience-paper:#e9eaf0}
html[data-seven-world=influence]{--experience-accent:#a9436d;--experience-paper:#f8e8ee}
html[data-seven-world=starton]{--experience-accent:#267d65;--experience-paper:#edf7ee}
html[data-seven-world=research]{--experience-accent:#1d677d;--experience-paper:#e9f3f4}
html[data-seven-world=library]{--experience-accent:#8d6b39;--experience-paper:#f6efdf}
html[data-seven-world=create]{--experience-accent:#5e49b6;--experience-paper:#f2efff}
html[data-seven-world]:not([data-seven-world=home]) body{background:var(--experience-paper,#f2f2ee)}
html[data-seven-world]:not([data-seven-world=home]) main>section{border-block-start:3px solid var(--experience-accent,#ff5a1f)}
html[data-seven-world]:not([data-seven-world=home]) main>section>header h2{font-size:clamp(1.65rem,3.4vw,3.2rem);line-height:1.14;text-wrap:balance}
html[data-seven-world=journey] .life-media-grid>.life-media-scene:nth-child(3n+1){grid-column:span 8}
html[data-seven-world=media] .original-screening-room,html[data-seven-world=media] .gemini-music-catalog{background:#101217;color:#f2f2ee;border-color:#454852}
html[data-seven-world=media] .old-film-grid>.old-film-card:first-child{grid-column:1/-1}
html[data-seven-world=media] .gemini-catalog-grid article{border-block-start:3px solid #ff7849}
html[data-seven-world=influence] .life-media-card{border-inline-start:4px solid var(--experience-accent)}
html[data-seven-world=starton] .life-media-lane{border-block-start-color:#267d65}
html[data-seven-world=research] main>section,html[data-seven-world=library] main>section{scroll-margin-top:5rem}
html[data-seven-world=create] .life-media-card{border-block-start:4px solid var(--experience-accent)}
html[data-seven-world=home] .seven-worlds[data-worlds-visual] a span{font-size:clamp(.9rem,1.55vw,1.3rem);font-weight:750}
@media(max-width:760px){html[data-seven-world=journey] .life-media-grid>.life-media-scene:nth-child(n),html[data-seven-world=media] .old-film-grid>.old-film-card:nth-child(n){grid-column:1/-1}}
`;
await fs.writeFile(path.join(output,'styles','7ya-human-experience-20261215.css'),humanWorldCss,'utf8');
for(const locale of ['he','en','ru','ar']){
 for(const route of worldRoutes){
  const file=path.join(output,locale==='he'?'':locale,route,'index.html');
  const page=await fs.readFile(file,'utf8');
  await fs.writeFile(file,page.replace('</head>','<link rel="stylesheet" href="/styles/7ya-human-experience-20261215.css?v=1">\n</head>'),'utf8');
 }
}


 // Visitor-first discovery: use existing destinations and canonical archive search.
const visitorActionCopy={
he:{heading:'מה תרצו לגלות?',archive:'חיפוש בכל הפרסומים',media:['חדר הקרנה','גלריית מדיה','ראיונות וכתבות','מוזיקה ותרבות'],influence:['השפעה ציבורית','פרסומים ותגובות','ציר זמן'],create:['סדנת יצירה','כלים מעשיים','קהילה'],journey:['פרקי חיים','תקופת השירות','ארה״ב']},
en:{heading:'What would you like to explore?',archive:'Search all public records',media:['Screening room','Media gallery','Press and interviews','Music & Culture'],influence:['Public impact','Posts and discussion','Impact timeline'],create:['Creator workshop','Practical tools','Community'],journey:['Life chapters','Service archive','US chapter']},
ru:{heading:'Что вы хотите открыть?',archive:'Поиск по публикациям',media:['Кинозал','Медиагалерея','Пресса и интервью','Музыка и культура'],influence:['Общественное влияние','Публикации и обсуждения','Хронология'],create:['Мастерская','Инструменты','Сообщество'],journey:['Главы жизни','Служба','США']},
ar:{heading:'ماذا تريد أن تكتشف؟',archive:'البحث في المنشورات',media:['قاعة العرض','معرض الوسائط','الصحافة والمقابلات','الموسيقى والثقافة'],influence:['التأثير العام','المنشورات والنقاشات','التسلسل الزمني'],create:['ورشة الإبداع','أدوات عملية','المجتمع'],journey:['فصول الحياة','أرشيف الخدمة','الولايات المتحدة']}
};
const visitorSectionIds={media:['original-screening-room','original-media-gallery','press','gemini-music-catalog'],influence:['public-impact','discussion-archive','social-impact-timeline'],create:['creator-workshop','tools-for-good','community-tools'],journey:['original-chapters','service-archive','us-archive']};
await fs.writeFile(path.join(output,'styles','7ya-visitor-discovery-20261215.css'),"\n.visitor-action-nav{box-sizing:border-box;max-width:1180px;width:calc(100% - 24px);margin:12px auto 20px;padding:12px;background:#F2F2EE;color:#0B0B0B;border:1px solid #A5A5A0;border-radius:8px}\n.visitor-action-nav strong{display:block;font:700 1rem/1.4 system-ui,Arial,sans-serif;color:inherit;margin-block-end:8px}\n.visitor-action-nav>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:6px}\n.visitor-action-nav a{display:flex;align-items:center;justify-content:center;min-height:44px;padding:7px 8px;text-align:center;color:#0B0B0B!important;background:#fff;border:1px solid #8A8A8A;border-radius:5px;font:650 .86rem/1.3 system-ui,Arial,sans-serif;text-decoration:none;overflow-wrap:anywhere}\n.visitor-action-nav a:last-child{background:#FF5A1F;border-color:#FF5A1F;color:#0B0B0B!important}\n.visitor-action-nav a:focus-visible,.visitor-page-controls button:focus-visible{outline:3px solid #FF5A1F;outline-offset:3px}\n#home .visitor-action-nav{background:#0B0B0B;color:#F2F2EE;border-color:#555;width:calc(100% - 20px);margin:8px auto}\n#home .visitor-action-nav a:not(:last-child){background:#242424;color:#F2F2EE!important;border-color:#666}\n[data-visitor-page-hidden]{display:none!important}\n.visitor-page-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:12px 0 22px;padding:12px;background:#F2F2EE;color:#0B0B0B;border:1px solid #8A8A8A;border-radius:6px}\n.visitor-page-controls button{min-height:44px;padding:8px 14px;border:1px solid #0B0B0B;border-radius:5px;background:#0B0B0B;color:#F2F2EE;font:600 .9rem system-ui,Arial,sans-serif;cursor:pointer}\n.visitor-page-controls button:disabled{opacity:.5;cursor:default}\n.visitor-page-controls [role=status]{flex-basis:100%;text-align:center;color:#0B0B0B;font:.85rem/1.4 system-ui,Arial,sans-serif}\n@media(max-width:600px){.visitor-action-nav>div{grid-template-columns:repeat(2,minmax(0,1fr))}.visitor-action-nav a{font-size:.79rem;min-height:44px}}\n@media print{[data-visitor-page-hidden]{display:revert!important}.visitor-page-controls{display:none!important}}\n\n/* Editorial contact sheets: original media and source controls remain intact. */\n.visitor-page-controls{grid-column:1/-1}\n@media(max-width:600px){\nhtml[data-seven-world=media] :is(#original-media-gallery,#original-facebook-gallery) .seven-chapter-grid,html[data-seven-world=influence] #original-facebook-gallery .seven-chapter-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}\nhtml[data-seven-world] :is(#original-media-gallery,#original-facebook-gallery) .seven-gallery-section{grid-column:1/-1!important}\nhtml[data-seven-world] :is(#original-media-gallery,#original-facebook-gallery) .seven-chapter-card{grid-column:auto!important;min-width:0!important;max-width:none!important;width:auto!important}\nhtml[data-seven-world] :is(#original-media-gallery,#original-facebook-gallery) .seven-chapter-card:has(.seven-media-slot:not([hidden])){grid-column:1/-1!important}\nhtml[data-seven-world] :is(#original-media-gallery,#original-facebook-gallery) .seven-chapter-card img{width:100%!important;height:auto!important;aspect-ratio:4/3;object-fit:contain!important}\nhtml[data-seven-world] :is(#original-media-gallery,#original-facebook-gallery) .seven-chapter-copy{padding:8px!important;overflow-wrap:anywhere}\nhtml[data-seven-world] :is(#original-media-gallery,#original-facebook-gallery) .seven-chapter-copy h3{font-size:1rem!important;line-height:1.3!important}\nhtml[data-seven-world] :is(#original-media-gallery,#original-facebook-gallery) .seven-chapter-actions{display:flex!important;flex-direction:column;align-items:stretch!important;gap:5px}\nhtml[data-seven-world] :is(#original-media-gallery,#original-facebook-gallery) .seven-chapter-actions :is(button,a){min-height:44px;white-space:normal!important;text-align:center;justify-content:center;font-size:.8rem!important}\n}\n",'utf8');
await fs.writeFile(path.join(output,'scripts','7ya-visitor-discovery-20261215.js'),"(()=>{const lang=document.documentElement.lang.slice(0,2),copy={he:['עוד פריטים','הצגת הכול','מוצגים','הצגת פחות'],en:['More items','Show all','Showing','Show fewer'],ru:['Ещё материалы','Показать всё','Показано','Показать меньше'],ar:['المزيد','عرض الكل','معروض','عرض أقل']}[lang]||['More items','Show all','Showing','Show fewer'];const groups=[];let n=0;const selector='#original-media-gallery .seven-chapter-grid,#original-facebook-gallery .seven-chapter-grid,#discussion-archive .yi-grid,#external-publisher-media .yi-grid,#screening-album .yi-grid,#recordings .recording-grid,#press .grid,#video .grid,#igor-youtube-archive .embed-grid,#longform .embed-grid,#original-chapters .chapter-grid,#journey-public-echo .journey-sources-grid,#work .work-grid';for(const grid of document.querySelectorAll(selector)){if(grid.closest('section')?.querySelector('input[type=search],input[type=text],select'))continue;const batches=[];let cards=[],heading=null;for(const child of Array.from(grid.children)){if(/^H[2-6]$/.test(child.tagName)){if(cards.length)batches.push({cards,heading});cards=[];heading=child}else if(['ARTICLE','A','FIGURE','LI'].includes(child.tagName))cards.push(child)}if(cards.length)batches.push({cards,heading});for(const batch of batches){const cards=batch.cards;if(cards.length<=6)continue;const size=6;let shown=6;grid.id||=('visitor-collection-'+(++n));const controls=document.createElement('div');controls.className='visitor-page-controls';controls.style.gridColumn='1 / -1';const status=document.createElement('span');status.setAttribute('role','status');const more=document.createElement('button'),all=document.createElement('button'),less=document.createElement('button');for(const b of [more,all,less]){b.type='button';b.setAttribute('aria-controls',grid.id)}more.textContent=copy[0];all.textContent=copy[1];less.textContent=copy[3];controls.append(status,more,all,less);cards.at(-1).after(controls);function render(){cards.forEach((c,i)=>c.toggleAttribute('data-visitor-page-hidden',i>=shown));status.textContent=copy[2]+' '+Math.min(shown,cards.length)+' / '+cards.length;more.disabled=shown>=cards.length;all.disabled=shown>=cards.length;less.disabled=shown<=size}function reveal(target){const i=cards.findIndex(c=>c===target||c.contains(target));if(i>=shown){shown=Math.min(cards.length,Math.ceil((i+1)/size)*size);render();return true}return false}more.addEventListener('click',()=>{const hadFocus=document.activeElement===more;shown=Math.min(cards.length,shown+size);render();if(more.disabled&&hadFocus)less.focus()});all.addEventListener('click',()=>{const hadFocus=document.activeElement===all;shown=cards.length;render();if(hadFocus)less.focus()});less.addEventListener('click',()=>{const hadFocus=document.activeElement===less;const activeIndex=cards.reduce((last,c,i)=>c.contains(document.activeElement)||c.querySelector('.seven-media-slot:not([hidden]) iframe')||Array.from(c.querySelectorAll('video,audio')).some(m=>!m.paused)?i:last,-1);const before=shown;shown=Math.min(shown,Math.max(size,Math.ceil((activeIndex+1)/size)*size));render();if(less.disabled&&hadFocus)more.focus();if(shown<before)requestAnimationFrame(()=>controls.scrollIntoView({block:'nearest'}))});groups.push(reveal);render()}}function hash(){if(!location.hash)return;try{const e=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(e&&groups.map(fn=>fn(e)).some(Boolean))requestAnimationFrame(()=>e.scrollIntoView({block:'start'}))}catch{}}window.addEventListener('hashchange',hash);document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^=\"#\"]');if(a&&a.hash===location.hash)hash()});hash()})();",'utf8');
for(const locale of ['he','en','ru','ar']){
 const prefix=locale==='he'?'':locale+'/';const c=visitorActionCopy[locale];
 const archivePage=await fs.readFile(path.join(output,prefix,'influence','index.html'),'utf8');
 if(!archivePage.includes('id="masterPublicSearch"'))throw Error('Visitor archive search anchor missing: '+locale);
 for(const route of ['',...Object.keys(visitorSectionIds)]){
  const file=path.join(output,prefix,route,'index.html');let html=await fs.readFile(file,'utf8');
  let links=[];
  if(!route)links=visitorWorlds.map((r,i)=>['/'+prefix+(r.includes('#')?r:r+'/'),worldLabels[locale][i]]);
  else links=visitorSectionIds[route].map((id,i)=>{if(!html.includes('id="'+id+'"'))throw Error('Visitor section anchor missing: '+locale+'/'+route+'#'+id);return ['#'+id,c[route][i]]});
  links.push(['/'+prefix+'influence/#masterPublicSearch',c.archive]);
  // Media-first entrances: reuse already published original covers, never generated artwork.
  const exhibitCovers=!route?availableWorldCovers:route==='media'?['/assets/recordings/XmJOj1vzBlQ.jpg','/assets/recordings/cRdXv2txHwA-reviewed.jpg','/assets/recordings/AE5hDzLM5XU.webp','/assets/recordings/jRjZjpqAgEw.webp']:[];
  const coverChecks=await Promise.all(exhibitCovers.map(async src=>{if(!src)return null;try{return (await fs.stat(pathModuleForExhibit(src))).isFile()?src:null}catch{return null}}));
  function pathModuleForExhibit(src){return path.join(output,src.slice(1))}
  const exhibit=coverChecks.length>0&&coverChecks.every(Boolean);
  const nav='<nav class="visitor-action-nav'+(exhibit?' exhibit':'')+'" aria-label="'+c.heading+'"><strong>'+c.heading+'</strong><div>'+links.map(([href,label],i)=>'<a href="'+href+'">'+(exhibit&&coverChecks[i]?'<img src="'+coverChecks[i]+'" width="320" height="200" alt="" loading="lazy" decoding="async"><span>'+label+'</span>':label)+'</a>').join('')+'</div></nav>';
  if(!route){const anchor='<div class="album-heading">';if(!html.includes(anchor))throw Error('Visitor home action anchor missing: '+locale);html=html.replace(anchor,nav+anchor)}
  else{const intro=/(<main\b[^>]*>\s*<section data-iv-intro\b[\s\S]*?<\/h1>)/i;if(!intro.test(html))throw Error('Visitor intro missing: '+locale+'/'+route);html=html.replace(intro,m=>m+nav)}
  html=html.replace('</head>','<link rel="stylesheet" href="/styles/7ya-visitor-discovery-20261215.css?v=2">\n</head>').replace('</body>','<script src="/scripts/7ya-visitor-discovery-20261215.js?v=2" defer></script>\n</body>');
  await fs.writeFile(file,html,'utf8');
 }
}
await fs.appendFile(path.join(output,'styles','7ya-visitor-discovery-20261215.css'),"\n.visitor-action-nav.exhibit{background:#121316!important;border:0!important;padding:14px!important;color:#fff!important;max-width:1180px}.visitor-action-nav.exhibit>div{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important}.visitor-action-nav.exhibit a{display:flex!important;flex-direction:column!important;justify-content:flex-start!important;padding:0!important;overflow:hidden!important;background:#22262c!important;color:#fff!important;border:1px solid #494b50!important;border-radius:10px!important;min-width:0!important}.visitor-action-nav.exhibit a img{display:block!important;width:100%!important;aspect-ratio:16/10!important;object-fit:contain!important;background:#101113!important}.visitor-action-nav.exhibit a span{padding:10px 4px;text-align:center;display:block;width:100%;box-sizing:border-box}.visitor-action-nav.exhibit a:last-child{grid-column:1/-1;min-height:44px;background:#ff5a1f!important;color:#0b0b0b!important;justify-content:center!important}.visitor-action-nav.exhibit strong{font-size:1.25rem!important;margin:0 0 12px!important}.visitor-action-nav.exhibit a:focus-visible{outline:3px solid #ff9a60!important}@media(max-width:600px){.visitor-action-nav.exhibit>div{grid-template-columns:repeat(2,minmax(0,1fr))!important}.visitor-action-nav.exhibit a span{padding:8px 3px}.visitor-action-nav.exhibit{padding:10px!important}}\n",'utf8');
console.log('VISITOR_DISCOVERY: 20 localized entry/collection routes; existing records retained');

// Media Universe exhibition mode: keep every original section and provide direct collection access.
// With JavaScript disabled, the full original archive remains visible.
await fs.writeFile(path.join(output,'styles','7ya-media-collection-mode-20261215.css'),"[data-collection-hidden]{display:none!important}.media-collection-toggle{width:100%;min-height:44px;background:#292b30;color:#fff;border:1px solid #71747c;border-radius:8px;margin-top:8px;padding:10px;font:650 .9rem system-ui,sans-serif;cursor:pointer}.visitor-action-nav a[aria-current=true]{outline:2px solid #ff7849;outline-offset:2px}.media-collection-toggle:focus-visible{outline:3px solid #ff7849;outline-offset:2px}@media print{[data-collection-hidden]{display:revert!important}.media-collection-toggle{display:none!important}}.visitor-action-nav.exhibit a img{height:auto!important;aspect-ratio:16/10!important;max-height:140px!important}.visitor-action-nav.exhibit>div{grid-template-columns:repeat(3,minmax(0,1fr))!important}@media(max-width:600px){.visitor-action-nav.exhibit>div{grid-template-columns:repeat(2,minmax(0,1fr))!important}.visitor-action-nav.exhibit a img{max-height:112px!important}}",'utf8');
await fs.writeFile(path.join(output,'scripts','7ya-media-collection-mode-20261215.js'),"(()=>{const nav=document.querySelector('main .visitor-action-nav'),main=document.querySelector('main');if(!nav||!main)return;const sections=[...main.querySelectorAll(':scope > section, :scope > aside')],hero=sections[0];if(!hero||!hero.contains(nav))return;const locale=document.documentElement.lang.slice(0,2);const labels={he:['כל האוספים','חזרה לאוסף הנבחר','תוכן ויראלי','ספריית הצפייה'],en:['All collections','Back to selected collection','Viral media','Watch library'],ru:['Все коллекции','К выбранной коллекции','Популярные видео','Видеотека'],ar:['جميع المجموعات','العودة للمجموعة المختارة','محتوى واسع الانتشار','مكتبة المشاهدة']}[locale]||['All collections','Back to selected collection','Viral media','Watch library'];const groups={'original-screening-room':['original-screening-room','story-films','recordings','culture-social-showcase','facebook-stories','meta-edition','original-facebook-gallery'],'original-media-gallery':['original-media-gallery','original-facebook-gallery','meta-edition','facebook-stories','culture-social-showcase'],'press':['press','external-publisher-media','external','starton','writing'],'gemini-music-catalog':['gemini-music-catalog','music'],'original-standouts-gallery':['original-standouts-gallery','facebook-name-discovery','propagation','social-impact','culture-social-showcase'],'media-watch-library':['media-watch-library','publication-atlas','youtube-live','igor-youtube-archive','video','longform','screening-album']};const controls=nav.querySelector('div');if(!controls)return;for(const [id,label] of [['original-standouts-gallery',labels[2]],['media-watch-library',labels[3]]]){const section=document.getElementById(id);if(!section)continue;const a=document.createElement('a');a.href='#'+id;const source=section.querySelector('img')||document.querySelector('#publication-atlas img');if(source){const img=document.createElement('img');img.src=source.getAttribute('src');img.alt='';img.loading='lazy';img.decoding='async';a.append(img)}const span=document.createElement('span');span.textContent=label;a.append(span);controls.insertBefore(a,controls.lastElementChild)}const toggle=document.createElement('button');toggle.type='button';toggle.className='media-collection-toggle';nav.append(toggle);const links=[...nav.querySelectorAll('a[href^=\"#\"]')];let active='original-screening-room',all=false;function playing(s){return [...s.querySelectorAll('video,audio')].some(m=>!m.paused)||!!s.querySelector('.seven-media-slot:not([hidden]) iframe')}function render(){for(const s of sections){const keep=s===hero||s.classList.contains('visual-editorial')||s.classList.contains('cta')||playing(s)||s.contains(document.activeElement);s.toggleAttribute('data-collection-hidden',!all&&!keep&&!groups[active]?.includes(s.id))}toggle.textContent=all?labels[1]:labels[0];toggle.setAttribute('aria-expanded',String(all));for(const a of links){if(!all&&a.hash.slice(1)===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}}function revealHash(){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}if(!id){active='original-screening-room';all=false;render();return}const target=document.getElementById(id);if(!target)return;const section=sections.find(s=>s===target||s.contains(target));if(!section)return;const group=Object.keys(groups).find(k=>groups[k].includes(section.id));if(group){active=group;all=false}else if(section!==hero){all=true}render();for(let p=target.parentElement;p&&p!==main;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))}toggle.addEventListener('click',()=>{all=!all;render()});window.addEventListener('hashchange',revealHash);document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^=\"#\"]');if(a&&a.hash===location.hash)revealHash()});render();if(location.hash)revealHash()})();",'utf8');
for(const locale of ['he','en','ru','ar']){
 const prefix=locale==='he'?'':locale+'/';
 const file=path.join(output,prefix,'media','index.html');
 let html=await fs.readFile(file,'utf8');
 for(const id of ['original-screening-room','original-media-gallery','press','gemini-music-catalog','original-standouts-gallery','media-watch-library']){
  if(!html.includes('id="'+id+'"'))throw Error('Missing media collection: '+locale+'/'+id);
 }
 html=html.replace('</head>','<link rel="stylesheet" href="/styles/7ya-media-collection-mode-20261215.css?v=1">\n</head>').replace('</body>','<script src="/scripts/7ya-media-collection-mode-20261215.js?v=1" defer></script>\n</body>');
 await fs.writeFile(file,html,'utf8');
}
console.log('MEDIA_COLLECTION_MODE: six curated collections, four locales, full archive retained');

await installMustWatch(output);
const { installJourneyVisitorFirst } = await import('./journey-visitor-first-20261216.mjs');
await installJourneyVisitorFirst(output);

// Homepage discovery: progressive disclosure, original media and deep links retained.
await fs.copyFile(path.join(root,'styles','7ya-home-discovery-20261216.css'),path.join(output,'styles','7ya-home-discovery-20261216.css'));
await fs.copyFile(path.join(root,'scripts','7ya-home-discovery-20261216.js'),path.join(output,'scripts','7ya-home-discovery-20261216.js'));
for(const locale of ['he','en','ru','ar']){
 const file=path.join(output,locale==='he'?'':locale,'index.html');
 const html=await fs.readFile(file,'utf8');
 if(!html.includes('class="iv-premiere"'))throw Error('Homepage discovery missing premiere: '+locale);
 await fs.writeFile(file,html.replace('</head>','<link rel="stylesheet" href="/styles/7ya-home-discovery-20261216.css?v=1">\n</head>').replace('</body>','<script src="/scripts/7ya-home-discovery-20261216.js?v=1" defer></script>\n</body>'),'utf8');
}
console.log('HOME_DISCOVERY: four locales, original archive retained');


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

await installArchiveBridge(output);
await installArchiveDiscovery(output);
await installEditorialSourceFeatures(output);
const {installFacebookArchive}=await import('./facebook-archive-20261216.mjs');
await installFacebookArchive(output,JSON.parse(await fs.readFile(path.join(root,'knowledge','master-public-record-20260918.json'),'utf8')).records);
// Music has a dedicated shell; attach the same contextual guide, not a second AI runtime.
for(const locale of ['','en','ru','ar']){
 const file=path.join(output,locale,'music','index.html');
 let html=await fs.readFile(file,'utf8');
 if(!html.includes('7ya-signal-key-20260715.js')){
  html=html.replace('</head>',guideStyleTag+'\n</head>').replace('</body>',guideScriptTag+'\n</body>');
  await fs.writeFile(file,html,'utf8');
 }
}



// Visual-first: original public archive only; no new media copies or claims.
const visualCovers=["chicago-downtown-balustrade-2011","studio-podcast-conversation-2024","studio-headphones-laugh-purple","legacy-lecture-presentation","starton-3space-hub-vision-card","creator-visibility-95-days-milestone","7ya-official-catalog-concept"];
const visualWorlds={"journey":["us-years-candid-portrait","holon-park-lagoon-twilight","jerusalem-police-heritage-museum","chicago-downtown-balustrade-2011","israel-coastal-trail-horizon"],"media":["legacy-radio-studio-conversation","legacy-dfine-studio-conversation","studio-podcast-conversation-2024","legacy-studio-behind-scenes"],"music":["studio-headphones-laugh-purple","black-infinity-studio-daw","igor-studio-blue-glow-night","studio-headphones-portrait"],"research":["legacy-lecture-presentation","igor-thoughtful-dark-portrait"],"starton":["starton-3space-hub-vision-card","legacy-starton-working-portrait","microsoft-for-startups-tel-aviv"],"influence":["creator-visibility-95-days-milestone","creator-visibility-161-days-milestone","igor-studio-blazer-portrait-20261001"],"create":["7ya-official-catalog-concept","studio-daw-arrangement-night","legacy-creative-collaboration","igor-stairs-monochrome-documentary"]};
const visualTitles={"he":["תחנות בדרך","מאחורי המיקרופון","מתוך האולפן","ידע במפגש עם אנשים","מהחזון לעבודה","תיעוד נוכחות ציבורית","מתוך תהליך היצירה","מהארכיון האישי","פתיחת תמונת הארכיון"],"en":["Moments along the way","Behind the microphone","Inside the studio","Knowledge in conversation","From vision to work","Documented public visibility","Inside the creative process","From the personal archive","Open archive image"],"ru":["Моменты пути","За микрофоном","В студии","Знания в диалоге","От замысла к работе","Документированная публичная активность","В процессе творчества","Из личного архива","Открыть архивное фото"],"ar":["محطات على الطريق","خلف الميكروفون","من داخل الاستوديو","المعرفة في الحوار","من الرؤية إلى العمل","توثيق الحضور العام","من داخل عملية الإبداع","من الأرشيف الشخصي","فتح صورة الأرشيف"]};
const visualCss="\n/* Visual-first presentation of the existing public archive. */\nhtml[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual]{display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;gap:clamp(9px,1.5vw,20px)!important;width:min(1320px,calc(100% - 24px))!important;max-width:none!important;margin:clamp(16px,3vw,40px) auto!important;padding:0!important;border:0!important;background:transparent!important}\nhtml[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a:nth-child(n){grid-column:span 3;display:flex!important;align-items:start!important;min-width:0;padding:0 0 14px!important;border:1px solid #57524e!important;border-radius:8px!important;background:#19191b!important;color:#f6f1e8!important;overflow:hidden}\nhtml[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a:first-child{grid-column:span 6}\nhtml[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a:nth-child(n) img{display:block;width:100%!important;height:auto!important;aspect-ratio:4/3!important;max-height:none!important;object-fit:contain!important;background:#101012!important}\nhtml[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a:first-child img{aspect-ratio:16/9!important}\nhtml[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a small{color:#ebba79!important;padding:10px 12px 0!important}\nhtml[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a span{color:#f6f1e8!important;font-size:clamp(1rem,1.75vw,1.55rem)!important;line-height:1.25!important;padding:4px 12px!important;overflow-wrap:anywhere}\nhtml[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a:focus-visible,.visual-editorial-frame a:focus-visible{outline:3px solid #d69c59!important;outline-offset:3px}\n.visual-editorial{--visual-accent:#e1b582;--visual-paper:#191817;--visual-ink:#fff4e4;box-sizing:border-box!important;width:min(1180px,calc(100% - 28px))!important;max-width:1180px!important;margin:clamp(20px,4vw,50px) auto!important;padding:clamp(16px,3.5vw,40px)!important;border:1px solid var(--visual-accent);border-radius:10px;background:var(--visual-paper)!important;color:var(--visual-ink)!important;min-width:0}\n.visual-editorial[data-visual-world=\"media\"]{--visual-accent:#ffb18d;--visual-paper:#181922}\n.visual-editorial[data-visual-world=\"music\"]{--visual-accent:#d2b1ff;--visual-paper:#21182c}\n.visual-editorial[data-visual-world=\"research\"]{--visual-accent:#a3d9e0;--visual-paper:#14282d}\n.visual-editorial[data-visual-world=\"starton\"]{--visual-accent:#b6dfbc;--visual-paper:#142c25}\n.visual-editorial[data-visual-world=\"influence\"]{--visual-accent:#ffb7d3;--visual-paper:#2f1925}\n.visual-editorial[data-visual-world=\"create\"]{--visual-accent:#c4b6ff;--visual-paper:#211d3b}\n.visual-editorial>header{margin:0 0 20px!important;padding:0!important;min-width:0}\n.visual-editorial>header p{margin:0 0 8px!important;color:var(--visual-accent)!important;font:650 .85rem/1.4 system-ui,sans-serif}\n.visual-editorial>header h2{margin:0!important;color:var(--visual-ink)!important;font:750 clamp(1.65rem,4vw,3.3rem)/1.14 system-ui,sans-serif!important;letter-spacing:normal!important}\n.visual-editorial-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(10px,2vw,24px);align-items:start;min-width:0}\n.visual-editorial-grid[data-frame-count=\"3\"]{grid-template-columns:repeat(3,minmax(0,1fr))}\n.visual-editorial-grid[data-frame-count=\"1\"]{grid-template-columns:minmax(0,1fr)}\n.visual-editorial-frame{margin:0!important;min-width:0;max-width:none!important;border-block-end:1px solid var(--visual-accent)}\n.visual-editorial-frame a{display:block;min-width:0;background:#101012;border-radius:5px;overflow:hidden}\n.visual-editorial-frame img{display:block!important;width:100%!important;height:auto!important;max-height:420px!important;aspect-ratio:4/3;object-fit:contain!important;filter:none!important}\n.visual-editorial-frame figcaption{padding:12px 2px 16px;color:var(--visual-ink)!important;font:500 clamp(.9rem,1.2vw,1.07rem)/1.5 system-ui,sans-serif;overflow-wrap:anywhere}\n@media(max-width:680px){html[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual]{grid-template-columns:repeat(2,minmax(0,1fr))!important}html[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a:nth-child(n){grid-column:span 1}html[data-seven-world=\"home\"] body.home-page .seven-worlds[data-worlds-visual] a:first-child{grid-column:1/-1}.visual-editorial-grid[data-frame-count=\"3\"]{grid-template-columns:repeat(2,minmax(0,1fr))}.visual-editorial-grid[data-frame-count=\"3\"] .visual-editorial-frame:first-child{grid-column:1/-1}.visual-editorial{padding:14px!important}.visual-editorial-frame figcaption{font-size:.86rem}}\n@media(prefers-reduced-motion:reduce){.visual-editorial *,html[data-seven-world=\"home\"] .seven-worlds[data-worlds-visual] *{animation:none!important;transition:none!important}}\n";

const visualRegistry=JSON.parse(await fs.readFile(path.join(root,'data','public-media.json'),'utf8')).records;
const visualById=new Map(visualRegistry.map(row=>[row.id,row]));
const visualPremiereId='igor-studio-blazer-portrait-20261001';
const visualVerified=new Map();
const visualEsc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
for(const id of new Set([visualPremiereId,...albumPhotos,...visualCovers,...Object.values(visualWorlds).flat()])){
 const row=visualById.get(id);
 if(!row||row.rights!=='owned'||row.kind!=='photo'||!['original-photo','original-archive-photograph'].includes(row.representation)||!/^[a-f0-9]{64}$/i.test(row.sha256||'')||!/^\/assets\/[a-zA-Z0-9_./-]+\.(?:webp|jpg|jpeg|png)$/i.test(row.src||'')||row.src.split('/').includes('..')||!Number.isInteger(row.width)||row.width<1||!Number.isInteger(row.height)||row.height<1||!['he','en','ru','ar'].every(l=>typeof row['caption_'+l]==='string'&&row['caption_'+l].trim()))throw Error('Visual editorial registry gate: '+id);
 const bytes=await fs.readFile(path.join(output,row.src.slice(1)));
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==row.sha256.toLowerCase())throw Error('Visual editorial hash mismatch: '+id);
 visualVerified.set(id,row);
}
await fs.writeFile(path.join(output,'styles','7ya-visual-editorial-20261220.css'),visualCss+"\n/* Put an authentic portrait and the broadcast in the opening, before navigation. */\nhtml[data-ya-motion] body.home-page #home .visual-premiere-pair{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-content:center;align-items:stretch;gap:10px;padding:clamp(10px,2vw,24px);background:#131316;min-width:0}\nhtml[data-ya-motion] body.home-page #home .visual-premiere-pair>a{position:relative!important;display:flex!important;flex-direction:column!important;min-width:0!important;max-width:none!important;width:100%!important;margin:0!important;border:1px solid #626068!important;border-radius:8px!important;overflow:hidden!important;text-decoration:none;background:#212126!important;color:#faf4ea!important}\nhtml[data-ya-motion] body.home-page #home .visual-premiere-pair>a>img{display:block!important;position:static!important;width:100%!important;height:auto!important;aspect-ratio:4/3!important;object-fit:contain!important;max-height:none!important;background:#111114!important}\nhtml[data-ya-motion] body.home-page #home .visual-premiere-pair>a>span{display:flex!important;flex:1;flex-direction:column;justify-content:center;gap:3px;position:static!important;min-width:0;padding:12px!important;background:#212126!important;color:#faf4ea!important;font-size:clamp(.85rem,1.25vw,1.15rem)!important;overflow-wrap:anywhere}\nhtml[data-ya-motion] body.home-page #home .visual-premiere-portrait small{display:block;color:#e9bb8b!important;font-size:.78rem;font-weight:500;line-height:1.45}\nhtml[data-ya-motion] body.home-page #home .visual-premiere-pair>a:focus-visible{outline:3px solid #ffad70!important;outline-offset:3px}\nhtml[data-ya-motion] body.home-page #home .iv-frames{margin-block-end:12px!important}\nhtml[data-ya-motion] body.home-page #home .visitor-action-nav.exhibit a:nth-child(n) img{object-fit:contain!important}\n@media(max-width:760px){html[data-ya-motion] body.home-page #home .visual-premiere-pair{padding:10px;gap:8px}html[data-ya-motion] body.home-page #home .visual-premiere-pair>a>span{padding:9px!important;font-size:.87rem!important}html[data-ya-motion] body.home-page #home .iv-intro{padding:16px!important;gap:8px!important}html[data-ya-motion] body.home-page #home .motion-tagline{font-size:clamp(1.65rem,7vw,2.6rem)!important}html[data-ya-motion] body.home-page #home .motion-credentials{gap:4px!important}}\n",'utf8');

const visualDocIds=["huji-ba-diploma-2021","jaffa-youth-lecture-certificate-2022"];
const visualFilmIds={"journey":"rmKd9fREL1c","media":"F6K9R8HwNxk","music":"MoCZ9TlT1rA","research":"P-Y1Tt6jarE","starton":"zEWmGuqr4zg","influence":"FpKirRP6uvI","create":"2aINrinQ1LI"};
const visualCredentialLabels={"he":["לימודים ועשייה · תיעוד מקורי","תואר ראשון, האוניברסיטה העברית · 2021","תעודת הערכה על הרצאה, מחלק נוער יפו · 2022","לתיעוד ולמקורות","סרטון מקורי · לצפייה ביוטיוב","סרטון מקורי · להקרנה ולמקור בעמוד"],"en":["Education and action · original records","Bachelor's degree, Hebrew University · 2021","Jaffa Youth Department lecture appreciation · 2022","Records and sources","Original video · watch on YouTube","Original video · watch & source below"],"ru":["Образование и работа · оригинальные документы","Бакалавриат, Еврейский университет · 2021","Благодарность за лекцию, отдел по делам молодёжи Яффо · 2022","Документы и источники","Оригинальное видео · смотреть на YouTube","Оригинальное видео · плеер и источник ниже"],"ar":["التعليم والعمل · وثائق أصلية","البكالوريوس، الجامعة العبرية · 2021","شهادة تقدير لمحاضرة، قسم الشباب في يافا · 2022","الوثائق والمصادر","الفيديو الأصلي · المشاهدة على يوتيوب","الفيديو الأصلي · المشاهدة والمصدر بالأسفل"]};

const visualDocs=JSON.parse(await fs.readFile(path.join(root,'data','achievement-evidence-20261210.json'),'utf8'));
if(visualDocs.classification!=='PUBLIC_REDACTED_EXCERPTS')throw Error('Credential public excerpt gate');
const visualCredentialRows=await Promise.all(visualDocIds.map(async id=>{
 const row=visualDocs.records.find(r=>r.id===id);
 if(!row||row.status!=='DOCUMENTED'||!/^\/assets\/achievement-evidence-20261210\/[a-z0-9-]+\.webp$/.test(row.sourceLink)||!/^[a-f0-9]{64}$/.test(row.sha256))throw Error('Credential source gate: '+id);
 const bytes=await fs.readFile(path.join(output,row.sourceLink.slice(1)));
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('Credential hash mismatch: '+id);
 return row;
}));
const visualFilmCatalog=JSON.parse(await fs.readFile(path.join(output,'knowledge','impact-archive-20261205.json'),'utf8'));
const visualFilmSelection=JSON.parse(await fs.readFile(path.join(root,'data','reviewed-story-films.json'),'utf8'));
const {reviewedFilms:validateVisualFilms}=await import('./story-films.mjs');
const visualFilmRows=new Map(validateVisualFilms(visualFilmCatalog.records,visualFilmSelection.records).map(row=>[row.id,row]));
for(const id of Object.values(visualFilmIds))if(!visualFilmRows.has(id))throw Error('Original film gate: '+id);
await fs.appendFile(path.join(output,'styles','7ya-visual-editorial-20261220.css'),"\n/* Documentary credentials and film source cards: no autoplay, no new files. */\nhtml[data-ya-motion] body.home-page #home .visual-credentials{margin:12px clamp(10px,2vw,24px);padding:12px;border:1px solid #8d7759;border-radius:8px;background:#19191c;color:#f7f1e7;box-sizing:border-box;min-width:0}\nhtml[data-ya-motion] body.home-page #home .visual-credentials h2{font:700 clamp(1rem,2vw,1.5rem)/1.35 system-ui,sans-serif!important;color:#f7f1e7!important;margin:0 0 10px!important}\n.visual-credentials-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;min-width:0}\nhtml[data-ya-motion] body.home-page #home .visual-credentials-grid a{display:flex;align-items:center;gap:12px;min-width:0;min-height:64px;padding:8px;background:#29282b;border-radius:6px;color:#fff!important;text-decoration:none;box-sizing:border-box}\n.visual-credentials-grid img{display:block;width:clamp(72px,12vw,132px)!important;height:clamp(78px,12vw,106px)!important;object-fit:contain!important;flex:none;background:#111114}\n.visual-credentials-grid strong{display:block;font:650 .95rem/1.35 system-ui,sans-serif;overflow-wrap:anywhere}\n.visual-credentials-grid small{display:block;margin-top:5px;color:#e9bb8b!important;font-size:.78rem;line-height:1.3}\n.visual-original-film{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:clamp(12px,3vw,30px);align-items:center;background:#101012;color:#f7f1e7!important;border:1px solid var(--visual-accent);border-radius:8px;text-decoration:none;padding:10px;margin:20px 0 0;min-width:0}\n.visual-original-film img{display:block;width:100%!important;height:auto!important;aspect-ratio:4/3;max-height:250px;object-fit:contain;background:#08080a}\n.visual-original-film>span{display:block;min-width:0;padding:8px;overflow-wrap:anywhere}\n.visual-original-film strong{display:block;color:#fff!important;font:700 clamp(1.05rem,2.6vw,1.8rem)/1.25 system-ui,sans-serif}\n.visual-original-film small{display:block;color:var(--visual-accent)!important;margin-block-start:8px;font:600 .85rem/1.4 system-ui,sans-serif}\n.visual-original-film:focus-visible,.visual-credentials-grid a:focus-visible{outline:3px solid #e9bb8b!important;outline-offset:3px}\n@media(max-width:600px){html[data-ya-motion] body.home-page #home .visual-credentials-grid a{flex-direction:column;align-items:stretch;gap:7px}.visual-credentials-grid img{width:100%!important;height:94px!important}.visual-credentials-grid strong{font-size:.82rem}.visual-original-film{grid-template-columns:1fr}.visual-original-film img{max-height:220px}}\n@media(max-width:480px){html[data-seven-cinema] .seven-worlds:not([data-worlds-visual]){grid-template-columns:repeat(3,minmax(0,1fr))}html[data-seven-cinema] .seven-worlds:not([data-worlds-visual]) a span{font-size:.76rem;line-height:1.25;overflow-wrap:break-word}}\n",'utf8');

let visualPlacements=0;
for(const locale of ['he','en','ru','ar']){
 const prefix=locale==='he'?'':locale+'/';
 const t=visualTitles[locale];
 for(const world of ['',...Object.keys(visualWorlds)]){
  const file=path.join(output,prefix,world,'index.html');
  let html=await fs.readFile(file,'utf8');
  if(!world){
   const nav=html.match(/<nav class="seven-worlds"[^>]*data-worlds-visual[^>]*>[\s\S]*?<\/nav>/);
   if(!nav)throw Error('Visual editorial homepage index missing: '+locale);
   let i=0;
   const next=nav[0].replace(/<img\b[^>]*>/g,()=>{
    const row=visualVerified.get(visualCovers[i++]);
    if(!row)throw Error('Unexpected editorial cover count: '+locale);
    return '<img src="'+visualEsc(row.src)+'" width="'+row.width+'" height="'+row.height+'" alt="" loading="lazy" decoding="async">';
   });
   if(i!==7)throw Error('Expected seven editorial covers: '+locale);
   html=html.replace(nav[0],()=>next);visualPlacements+=i;
   // The hero discovery exhibit is the visible world index. The secondary index
   // can be grouped by the existing discovery runtime; update both consistently.
   const exhibit=html.match(/<nav class="visitor-action-nav exhibit"[^>]*>[\s\S]*?<\/nav>/);
   const frames=html.match(/<div class="album-strip"[^>]*>[\s\S]*?<\/div>/);
   const feature=html.match(/<a class="album-interview"[^>]*>[\s\S]*?<\/a>/);
   if(!exhibit||!frames||!feature)throw Error('Original first-fold anchors missing: '+locale);
   let exhibitIndex=0;
   const revisedExhibit=exhibit[0].replace(/<img\b[^>]*>/g,()=>{
    const row=visualVerified.get(visualCovers[exhibitIndex++]);
    if(!row)throw Error('Unexpected primary exhibit cover: '+locale);
    return '<img src="'+visualEsc(row.src)+'" width="'+row.width+'" height="'+row.height+'" alt="" loading="lazy" decoding="async">';
   });
   if(exhibitIndex!==7)throw Error('Expected seven primary exhibit covers: '+locale);
   html=html.replace(exhibit[0],'').replace(/<ul class="album-records"[^>]*>[\s\S]*?<\/ul>/,m=>m+'\n'+revisedExhibit);
   const portrait=visualVerified.get(visualPremiereId);
   if(portrait.source!=='https://www.instagram.com/p/Dd89AvxDCD2/')throw Error('Portrait source changed');
   const portraitLabels={he:['דיוקן מהארכיון','לפרסום המקורי באינסטגרם'],en:['Archive portrait','Original Instagram post'],ru:['Архивный портрет','Оригинальная публикация в Instagram'],ar:['صورة من الأرشيف','المنشور الأصلي على إنستغرام']}[locale];
   const portraitCard='<a class="album-frame-link" data-visual-record="'+visualEsc(portrait.id)+'" href="'+visualEsc(portrait.source)+'" target="_blank" rel="noopener noreferrer"><img src="'+visualEsc(portrait.src)+'" width="'+portrait.width+'" height="'+portrait.height+'" alt="'+visualEsc(portrait['caption_'+locale])+'" decoding="async" loading="lazy"><span><strong>'+visualEsc(portraitLabels[0])+'</strong><small>'+visualEsc(portraitLabels[1])+' ↗</small></span></a>';
   const photos=photoFrames(locale, visualVerified, visualEsc).join('');
   html=html.replace(frames[0],()=>frames[0].replace('</div>',photos+portraitCard+'</div>'));
   visualPlacements+=exhibitIndex+1+albumPhotos.length;
   const credentialsCopy=visualCredentialLabels[locale];
   const credentialCards=visualCredentialRows.map((row,index)=>'<a data-visual-credential="'+row.id+'" href="/'+prefix+'evidence/#achievement-exhibit"><img src="'+row.sourceLink+'" alt="'+visualEsc(credentialsCopy[index+1])+'" loading="lazy" decoding="async"><span><strong>'+visualEsc(credentialsCopy[index+1])+'</strong><small>'+visualEsc(credentialsCopy[3])+' ↗</small></span></a>').join('');
   const credentialPanel='<aside class="visual-credentials" aria-labelledby="visual-credentials-title"><h2 id="visual-credentials-title">'+visualEsc(credentialsCopy[0])+'</h2><div class="visual-credentials-grid">'+credentialCards+'</div></aside>';
   const credentialAnchor='<ul class="album-records"';
   if(html.split(credentialAnchor).length!==2)throw Error('Credential first fold anchor: '+locale);
   html=html.replace(credentialAnchor,()=>credentialPanel+'\n'+credentialAnchor);visualPlacements+=visualCredentialRows.length;


  }else{
   const rows=visualWorlds[world].map(id=>visualVerified.get(id));
   const cards=rows.map(row=>'<figure class="visual-editorial-frame" data-visual-record="'+visualEsc(row.id)+'"><a href="'+visualEsc(row.src)+'" aria-label="'+visualEsc(t[8]+': '+row['caption_'+locale])+'"><img src="'+visualEsc(row.src)+'" width="'+row.width+'" height="'+row.height+'" alt="'+visualEsc(row['caption_'+locale])+'" loading="lazy" decoding="async"></a><figcaption>'+visualEsc(row['caption_'+locale])+'</figcaption></figure>').join('');
   const film=visualFilmRows.get(visualFilmIds[world]);
   const inPageFilm=html.includes('id="film-'+film.id+'"');
   const filmAttrs=inPageFilm?'href="#film-'+visualEsc(film.id)+'"':'href="'+visualEsc(film.url)+'" target="_blank" rel="noopener noreferrer"';
   const filmCta=inPageFilm?visualCredentialLabels[locale][5]+' · <bdi dir="ltr">'+visualEsc(film.published.slice(0,10))+'</bdi> ↓':visualCredentialLabels[locale][4]+' · <bdi dir="ltr">'+visualEsc(film.published.slice(0,10))+'</bdi> ↗';
   const filmCard='<a class="visual-original-film" data-visual-film="'+film.id+'" '+filmAttrs+'><img src="'+visualEsc(film.image)+'" width="480" height="360" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span><strong>'+visualEsc(film.titles[locale])+'</strong><small>▶ '+filmCta+'</small></span></a>';
   const panel='<aside class="visual-editorial" data-visual-world="'+world+'" aria-labelledby="visual-editorial-title"><header><p>'+visualEsc(t[7])+'</p><h2 id="visual-editorial-title">'+visualEsc(t[Object.keys(visualWorlds).indexOf(world)])+'</h2></header><div class="visual-editorial-grid" data-frame-count="'+rows.length+'">'+cards+'</div>'+filmCard+'</aside>';
   const main=html.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);
   if(!main||html.includes('id="visual-editorial-title"'))throw Error('Visual editorial route shell: '+locale+'/'+world);
   const body=main[2],hero=topLevelChildren(body).find(x=>/^<(?:section|header|div|article)\b/i.test(x.opening));
   if(!hero)throw Error('Visual editorial first section missing: '+locale+'/'+world);
   const revised=body.slice(0,hero.end)+'\n'+panel+'\n'+body.slice(hero.end);
   html=html.replace(main[0],()=>main[1]+revised+main[3]);visualPlacements+=rows.length+1;
  }
  if(!html.includes('</head>'))throw Error('Visual editorial head missing: '+locale+'/'+world);
  html=html.replace('</head>','<link rel="stylesheet" href="/styles/7ya-visual-editorial-20261220.css?v=2">\n</head>');
  await fs.writeFile(file,html,'utf8');
 }
}
console.log('VISIBLE_EDITORIAL: '+visualVerified.size+' canonical owned assets + 2 public document excerpts + 7 reviewed video sources; '+visualPlacements+' localized placements. No new archive records.');

const { installWorldsGate } = await import('./worlds-gate-20261220.mjs');
await installWorldsGate(output);
console.log('WORLDS_GATE: PASS (4 static locales: /worlds/, /en/worlds/, /ru/worlds/, /ar/worlds/)');

// Media wall: link the approved subset into the existing media collection navigation.
const wallLabels={he:['קיר המדיה מהערוץ','חזרה לעולם המדיה'],en:['Channel media wall','Back to the media universe'],ru:['Медиаархив канала','Назад в медиамир'],ar:['معرض وسائط القناة','العودة إلى عالم الوسائط']};
const wallLedger=JSON.parse(await fs.readFile(path.join(root,'media','wall','ledger.json'),'utf8'));
const wallCover=wallLedger.items.find(row=>row.video_id==='8G1xZJyXOME'&&row.publication_status==='APPROVED'&&row.privacy_review==='CLEAR_SELF_ONLY'&&row.rights_status==='OWNER_CHANNEL');
if(!wallCover||crypto.createHash('sha256').update(await fs.readFile(path.join(output,wallCover.thumbnail_local.slice(1)))).digest('hex')!==wallCover.sha256_served)throw Error('Media wall cover gate');
for(const locale of ['he','en','ru','ar']){
 const prefix=locale==='he'?'':locale+'/';const name=locale==='he'?'index.html':locale+'.html';
 const wallHref='/media/wall/'+(locale==='he'?'':name);
 const mediaFile=path.join(output,prefix,'media','index.html');
 const wallFile=path.join(output,'media','wall',name);
 let mediaHtml=await fs.readFile(mediaFile,'utf8');
 const nav=mediaHtml.match(/<nav class="visitor-action-nav exhibit"[^>]*>[\s\S]*?<\/nav>/);
 if(!nav||nav[0].includes('data-media-wall-entry'))throw Error('Media wall navigation contract: '+locale);
 const search=nav[0].match(/<a href="[^"]*#masterPublicSearch"[^>]*>[\s\S]*?<\/a>/);
 if(!search)throw Error('Media wall search anchor: '+locale);
 const entry='<a data-media-wall-entry href="'+wallHref+'"><img src="'+wallCover.thumbnail_local+'" width="320" height="180" alt="" loading="lazy" decoding="async"><span>'+wallLabels[locale][0]+'</span></a>';
 mediaHtml=mediaHtml.replace(nav[0],()=>nav[0].replace(search[0],()=>entry+search[0]));
 await fs.writeFile(mediaFile,mediaHtml,'utf8');
 let wallHtml=await fs.readFile(wallFile,'utf8');
 if(!wallHtml.includes('<main id="main" class="wrap">'))throw Error('Media wall return link anchor: '+locale);
 wallHtml=wallHtml.replace('<main id="main" class="wrap">','<main id="main" class="wrap"><p style="margin-bottom:1rem"><a href="/'+prefix+'media/">'+wallLabels[locale][1]+'</a></p>');
 await fs.writeFile(wallFile,wallHtml,'utf8');
}
console.log('MEDIA_WALL_DISCOVERY: approved source-linked cover and return navigation in four locales');

const { installCultureSocialShowcase } = await import('./culture-social-showcase-20261223.mjs');
await installCultureSocialShowcase(output);

// Inject unified site-wide visual & navigation polish across all public HTML pages.
const visualPolishTag = '<link rel="stylesheet" href="/styles/7ya-sitewide-visual-polish-20261223.css?v=1" data-7ya-visual-polish="20261223">';
let visualPolishCount = 0;
for (const file of await walk(output)) {
  if (!file.endsWith('.html') || file.startsWith('api/') || file.endsWith('/worlds/index.html') || file === 'worlds/index.html') continue;
  const fullPath = path.join(output, file);
  const html = await fs.readFile(fullPath, 'utf8');
  if (html.includes('data-7ya-visual-polish="20261223"') || !html.includes('</head>')) continue;
  await fs.writeFile(fullPath, html.replace('</head>', visualPolishTag + '\n</head>'), 'utf8');
  visualPolishCount += 1;
}
await copyFile('styles/home-album.css');
await copyFile('scripts/home-album.js');
for (const locale of ['', 'en', 'ru', 'ar']) {
  const file = path.join(output, locale, 'index.html');
  const html = await fs.readFile(file, 'utf8');
  // Put the work overview before long publication feeds, even without JS.
  const ordered = html.replace(/(<main\b[^>]*>)([\s\S]*?)<\/main>/, (_, start, body) => {
    const sections = topLevelChildren(body);
    const portal = sections.find(x => x.opening.includes('class="seven-worlds"'));
    const work = sections.find(x => x.opening.includes('id="work"'));
    if (!portal || !work || work.start < portal.end) throw Error('Unexpected home/work order: '+locale);
    return start + body.slice(0,portal.end) + body.slice(work.start,work.end)
      + body.slice(portal.end,work.start) + body.slice(work.end) + '</main>';
  });
  await fs.writeFile(file, ordered
    .replace('</head>', '<link rel="stylesheet" href="/styles/home-album.css?v=1">\n</head>')
    .replace('</body>', '<script src="/scripts/home-album.js?v=1" defer></script>\n</body>'));
}
const { installVisitorDepth } = await import('./visitor-depth-20270102.mjs');
await installVisitorDepth(output);
const { installJoltMoment } = await import('./jolt-moment-20270102.mjs');
await installJoltMoment(output);
console.log('SITEWIDE_VISUAL_POLISH: PASS (' + visualPolishCount + ' HTML pages unified)');

const { installSourceLifeDossier } = await import('./source-life-dossier-20270102.mjs');
await installSourceLifeDossier(output);

const { installStreetCultureArchive } = await import('./street-culture-archive-20270102.mjs');
await installStreetCultureArchive(output);

const { installWorkAndLifeFrames } = await import('./work-and-life-frames-20270102.mjs');
await installWorkAndLifeFrames(output);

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