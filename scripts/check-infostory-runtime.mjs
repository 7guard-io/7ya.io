import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
let failures = 0;

const fail = message => {
  failures += 1;
  console.error(`FAIL ${message}`);
};
const pass = message => console.log(`PASS ${message}`);

function read(file) {
  const resolved = path.join(root, file);
  if (!fs.existsSync(resolved)) {
    fail(`${file} missing`);
    return '';
  }
  return fs.readFileSync(resolved, 'utf8');
}

function requireText(body, text, label) {
  body.includes(text) ? pass(`${label} includes ${text}`) : fail(`${label} missing ${text}`);
}

function excludeText(body, text, label) {
  body.includes(text) ? fail(`${label} contains ${text}`) : pass(`${label} excludes ${text}`);
}

const home = read('index.html');
const runtime = read('scripts/social-first-home-20260916.js');
const wall = read('scripts/public-voices-wall-20261127.js');
const style = read('styles/forever-runtime-20260913.css');

const sectionIds = ['home', 'story', 'work', 'topics', 'media'];
for (const id of sectionIds) {
  requireText(home, `id="${id}"`, 'Personal homepage');
}

const moments = home.match(/<section class="personal-moments"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';
const imagePaths = body => [...body.matchAll(/<img\s[^>]*\bsrc="([^"]+)"/gi)].map(match => match[1]);
const verifiedHero = '/assets/igor-home-portrait-20260712.webp';
const verifiedMoments = [
  '/assets/personal-hero-20260716/igor-closeup.webp',
  '/assets/personal-moments-20261204/fxFAUrb1h0M.webp',
  '/assets/personal-moments-20261204/kS2CRiqRaXo.webp',
  '/assets/personal-hero-20260716/igor-speaker.webp',
  '/assets/personal-moments-20261204/SOx8DUXFIEw.webp',
  '/assets/personal-moments-20261204/jRjZjpqAgEw.webp',
  '/assets/personal-hero-20260716/igor-executive.webp',
];
// The original seven moments remain mandatory. Additional reviewed media is explicit.
const recognized = [
  '/assets/recordings/AE5hDzLM5XU.webp',
  '/assets/recordings/3h-oEuW8GJI.webp',
  '/assets/recordings/EsaD-lVsKHc.jpg',
];
const approvedOther = [
  verifiedHero,
  '/assets/achievement-evidence-20261210/academic-results.png',
  '/assets/achievement-evidence-20261210/professional-recommendation.webp',
  '/assets/achievement-evidence-20261210/municipal-role.webp',
  '/assets/achievement-evidence-20261210/academic-reference.webp',
  '/assets/achievement-evidence-20261210/jolt-dm.webp',
  '/assets/achievement-evidence-20261210/jolt-meta.webp',
  '/assets/achievement-evidence-20261210/jolt-google.webp',
  '/assets/recordings/k9haTADKG3M.jpg',
  '/assets/recordings/k9haTADKG3M.jpg',
  '/assets/recordings/2HGMUN2jDwQ.webp',
  '/assets/recordings/0O3tpLwJg4Y.jpg',
];
const rest = home.replace(moments, '');
const images = imagePaths(moments);
imagePaths(rest).join() === approvedOther.join() && images.join() === [...verifiedMoments,...recognized].join() &&
  [...approvedOther,...verifiedMoments,...recognized].every(src => {const f=path.join(root,src.slice(1));return fs.existsSync(f)&&fs.statSync(f).isFile()&&fs.statSync(f).size>0;})
  ? pass('Personal homepage uses explicitly reviewed local original media and document previews')
  : fail('Unexpected or missing personal homepage image');
for(const [id,src] of [['AE5hDzLM5XU',recognized[0]],['3h-oEuW8GJI',recognized[1]],['EsaD-lVsKHc',recognized[2]]]){
 for(const locale of ['', 'en/', 'ru/', 'ar/']){
  const page=read(locale+'index.html');
  const card=[...page.matchAll(/<a\b[^>]*data-recognition-source="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)].find(m=>m[1]===id)?.[0]||'';
  requireText(card,'href="https://www.youtube.com/watch?v='+id+'"',locale+'original recognition '+id);
  requireText(card,'src="'+src+'"',locale+'local exact-source poster '+id);
 }
}

for (const forbiddenImageHost of ['scontent.fbcdn.net', 'i.ytimg.com', 'media.licdn.com', 'storage.hidabroot.org', 'pic1.yitweb.co.il']) {
  excludeText(home, forbiddenImageHost, 'Personal homepage image sources');
}

for (const marker of [
  "fetch('/knowledge/social-corpus-20260918.json'",
  'replaceChildren', 'textContent', 'section.dataset.socialCorpusLoaded'
]) requireText(runtime, marker, 'Personal homepage runtime');

for (const forbidden of ['innerHTML','localStorage','OPENAI_API_KEY','NVIDIA_API_KEY','img.src=sourceMedia','media?.thumbnail']) excludeText(runtime, forbidden, 'Personal homepage runtime');
for (const marker of ['const fallbackRecords = grid ?','!withheldRecordIds.has(item.id)','let records = fallbackRecords;','records = remoteRecords.length ? remoteRecords : fallbackRecords;','if (fallbackRecords.length) render();']) requireText(wall, marker, 'Public voices fallback runtime');

for (const marker of [
  '.hero', '.story-path', '.work-grid', '.topics', '.contact',
  '@media(max-width:620px)', '@media(prefers-reduced-motion:reduce)'
]) requireText(style, marker, 'Personal homepage style');

if (failures) {
  console.error(`\nINFOSTORY_RUNTIME_GATE: FAIL (${failures})`);
  process.exit(1);
}

console.log('\nPERSONAL_HOMEPAGE_RUNTIME_GATE: PASS');
