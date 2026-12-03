import fs from 'node:fs';

const read = name => JSON.parse(fs.readFileSync(name, 'utf8'));
const fail = message => { console.error(`FAIL ${message}`); process.exitCode = 1; };
const pass = message => console.log(`PASS ${message}`);
const warn = message => console.warn(`WARN ${message}`);

const life = read('knowledge/master-public-record-20260918.json');
const social = read('knowledge/social-corpus-20260918.json');
const universe = read('knowledge/public-universe-records-20260715.json');

const collections = [
  ['life archive', life, 'records'],
  ['social corpus', social, 'moments'],
  ['public universe', universe, 'records']
];

for (const [name, data, key] of collections) {
  const records = data[key];
  Array.isArray(records) && records.length
    ? pass(`${name} has ${records.length} records`)
    : fail(`${name} is empty`);
  const ids = (records || []).map(item => item.id).filter(Boolean);
  new Set(ids).size === ids.length
    ? pass(`${name} has unique IDs`)
    : fail(`${name} has duplicate IDs`);
}

life.counts?.projected_records === life.records.length
  ? pass('life archive declared count matches records')
  : fail('life archive declared count does not match records');

const page = fs.readFileSync('library/index.html', 'utf8');
for (const token of [
  'REALITY &amp; MEDIA EXPLORER',
  'data-living-explorer',
  'living-archive-explorer-20261128.js',
  'הפרדה היא חלק מהראיה'
]) {
  page.includes(token) ? pass(`library contains ${token}`) : fail(`library missing ${token}`);
}

// Audit media separately from source links. A social post URL is evidence of a
// publication, not proof that a photograph/video is embedded on the Life Album.
const isHttpUrl = value => {
  try { const parsed = new URL(value); return parsed.protocol === 'https:' || parsed.protocol === 'http:'; }
  catch { return false; }
};
const records = social.moments || [];
const visual = records.filter(item => typeof item.image === 'string' && isHttpUrl(item.image));
const directMedia = records.filter(item =>
  ['media_url', 'video_url', 'audio_url', 'asset_url'].some(key =>
    typeof item[key] === 'string' && isHttpUrl(item[key])
  )
);
const sourceLinks = records.filter(item => typeof item.url === 'string' && isHttpUrl(item.url));
const mediaCandidates = records.filter(item =>
  /youtube\.com|youtu\.be|vimeo\.com|spotify\.com|soundcloud\.com|podbean\.com/i.test(item.url || '')
);
const brokenUrls = records.filter(item =>
  (item.url && !isHttpUrl(item.url)) || (item.image && !isHttpUrl(item.image))
);
const ephemeralImages = visual.filter(item => /fbcdn\.net|scontent[^/]*\.cdninstagram\.com|licdn\.com/i.test(item.image));

const audit = {
  generated_at: new Date().toISOString(),
  source: 'knowledge/social-corpus-20260918.json',
  totals: {
    moments: records.length,
    source_links: sourceLinks.length,
    image_urls: visual.length,
    direct_media_urls: directMedia.length,
    playable_platform_candidates: mediaCandidates.length,
    invalid_urls: brokenUrls.length,
    ephemeral_or_hotlink_images: ephemeralImages.length
  },
  findings: {
    source_only_records: records.filter(item => !item.image && !item.video_url && !item.media_url && !item.audio_url).map(item => item.id),
    ephemeral_or_hotlink_image_records: ephemeralImages.map(item => item.id),
    invalid_url_records: brokenUrls.map(item => item.id),
    playable_platform_candidates: mediaCandidates.map(item => ({ id: item.id, platform: item.platform, url: item.url }))
  },
  interpretation: {
    source_link_is_not_embedded_media: true,
    platform_candidates_require_embed_validation: true,
    no_media_is_invented_or_automatically_promoted: true
  }
};

console.log('\nLIFE ALBUM MEDIA AUDIT');
console.log(JSON.stringify(audit, null, 2));

if (brokenUrls.length) fail(`${brokenUrls.length} social-corpus records contain malformed URLs`);
else pass('all social-corpus source and image URLs are syntactically valid');

if (records.length && visual.length === 0 && directMedia.length === 0) {
  warn('no explicit image/direct-media URLs found; source links alone do not satisfy visual restoration');
}
if (ephemeralImages.length) {
  warn(`${ephemeralImages.length} image URLs use external CDN/hotlink hosts and need durable-asset review`);
}
