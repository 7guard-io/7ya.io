#!/usr/bin/env node
/**
 * Life Album external-media verifier.
 *
 * Read-only by design: checks existing corpus URLs, writes an optional JSON
 * report, and never downloads/promotes assets or edits the archive.
 *
 * Usage:
 *   npm run verify:embeds
 *   npm run verify:embeds -- --out=artifacts/life-album-media-verification.json
 *   npm run verify:embeds -- --strict
 *   npm run verify:embeds -- --self-test
 */
import fs from 'node:fs';
import path from 'node:path';

const INPUT = 'knowledge/social-corpus-20260918.json';
const TIMEOUT_MS = Number(process.env.MEDIA_VERIFY_TIMEOUT_MS || 10000);
const CONCURRENCY = Math.max(1, Math.min(8, Number(process.env.MEDIA_VERIFY_CONCURRENCY || 4)));
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const outArg = args.find(arg => arg.startsWith('--out='));
const outPath = outArg ? outArg.slice('--out='.length) : null;
const ephemeralHost = /(^|\.)(fbcdn\.net|scontent[^.]*\.cdninstagram\.com|licdn\.com)$/i;
const platformMatchers = [
  ['youtube', ['youtube.com', 'youtu.be', 'youtube-nocookie.com']],
  ['vimeo', ['vimeo.com']],
  ['spotify', ['open.spotify.com', 'spotify.link']],
  ['tiktok', ['tiktok.com']],
  ['soundcloud', ['soundcloud.com']],
  ['podbean', ['podbean.com']],
  ['facebook', ['facebook.com', 'fb.watch']],
  ['instagram', ['instagram.com']],
  ['linkedin', ['linkedin.com']]
];
const providerEndpoints = {
  youtube: 'https://www.youtube.com/oembed',
  vimeo: 'https://vimeo.com/api/oembed.json',
  spotify: 'https://open.spotify.com/oembed',
  tiktok: 'https://www.tiktok.com/oembed'
};

function parseHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function classifyPlatform(value) {
  const url = parseHttpUrl(value);
  if (!url || url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  return platformMatchers.find(([, domains]) =>
    domains.some(domain => host === domain || host.endsWith('.' + domain))
  )?.[0] || null;
}

function embedCheckUrl(platform, sourceUrl) {
  const endpoint = providerEndpoints[platform];
  if (!endpoint || classifyPlatform(sourceUrl) !== platform) return null;
  const url = new URL(endpoint);
  url.searchParams.set('url', sourceUrl);
  url.searchParams.set('format', 'json');
  return url.href;
}

// Deterministic checks without contacting providers or reading the corpus.
if (args.includes('--self-test')) {
  const { default: assert } = await import('node:assert/strict');
  const cases = [
    ['https://www.youtube.com/watch?v=abc123', 'youtube'],
    ['https://youtu.be/abc123', 'youtube'],
    ['https://player.vimeo.com/video/123', 'vimeo'],
    ['https://open.spotify.com/track/abc', 'spotify'],
    ['https://www.tiktok.com/@creator/video/123', 'tiktok'],
    ['https://www.instagram.com/p/abc/', 'instagram'],
    ['https://fb.watch/abc/', 'facebook'],
    ['https://www.linkedin.com/posts/abc', 'linkedin'],
    ['https://youtube.com.example.org/watch?v=x', null],
    ['https://example.org/?url=https://youtube.com', null],
    ['https://youtube.com@example.org/', null]
  ];
  for (const [source, provider] of cases) {
    assert.equal(classifyPlatform(source), provider);
    const endpoint = embedCheckUrl(provider, source);
    if (provider && providerEndpoints[provider]) {
      assert.equal(new URL(endpoint).origin + new URL(endpoint).pathname, providerEndpoints[provider]);
      assert.equal(new URL(endpoint).searchParams.get('url'), source);
    } else assert.equal(endpoint, null);
  }
  assert.equal(embedCheckUrl('youtube', 'https://example.org/'), null);
  console.log('MEDIA_PROVIDER_SELF_TEST: PASS');
  process.exit(0);
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': '7YA-LifeAlbum-MediaVerifier/1.0', ...(options.headers || {}) }
    });
  } finally {
    clearTimeout(timer);
  }
}

async function inspectUrl(rawUrl, kind) {
  const parsed = parseHttpUrl(rawUrl);
  if (!parsed) return {
    url: rawUrl,
    kind,
    status: 'invalid_url',
    verificationStatus: 'invalid',
    reason: 'URL must be an absolute HTTP(S) URL'
  };

  const hostFlag = ephemeralHost.test(parsed.hostname);
  let response;
  let method = 'HEAD';
  let headError = null;
  try {
    response = await fetchWithTimeout(parsed.href, { method: 'HEAD' });
    if ([403, 405, 501].includes(response.status)) {
      method = 'GET_RANGE';
      response = await fetchWithTimeout(parsed.href, {
        method: 'GET',
        headers: { range: 'bytes=0-0' }
      });
    }
  } catch (error) {
    headError = error?.name === 'AbortError' ? 'timeout' : String(error?.message || error);
    // Retry once with a small ranged GET: some CDNs reject HEAD.
    try {
      method = 'GET_RANGE';
      response = await fetchWithTimeout(parsed.href, {
        method: 'GET',
        headers: { range: 'bytes=0-0' }
      });
      headError = null;
    } catch (retryError) {
      return {
        url: rawUrl,
        kind,
        host: parsed.hostname,
        status: 'unreachable',
        verificationStatus: 'unverified',
        reason: retryError?.name === 'AbortError' ? 'timeout' : String(retryError?.message || retryError),
        ephemeralHost: hostFlag
      };
    }
  }

  const contentType = response.headers.get('content-type') || null;
  const finalUrl = response.url || parsed.href;
  const httpOk = response.status >= 200 && response.status < 300;
  const imageMime = /^image\/(avif|gif|jpeg|png|webp|svg\+xml)/i.test(contentType || '');
  const mediaMime = /^(video|audio)\//i.test(contentType || '');
  let status = httpOk ? 'reachable' : 'http_error';
  let verificationStatus = httpOk ? 'reachable_untyped' : 'unverified';

  if (kind === 'image') {
    verificationStatus = httpOk && imageMime ? 'verified_image_response' :
      httpOk ? 'reachable_wrong_or_missing_mime' : 'unverified';
  } else if (kind === 'direct_media') {
    verificationStatus = httpOk && mediaMime ? 'verified_media_response' :
      httpOk ? 'reachable_wrong_or_missing_mime' : 'unverified';
  }

  return {
    url: rawUrl,
    kind,
    method,
    status,
    httpStatus: response.status,
    contentType,
    contentLength: response.headers.get('content-length'),
    finalUrl,
    finalHost: (() => { try { return new URL(finalUrl).hostname; } catch { return null; } })(),
    redirected: finalUrl !== parsed.href,
    verificationStatus,
    ephemeralHost: hostFlag,
    ...(headError ? { headError } : {})
  };
}

async function inspectEmbed(url) {
  const platform = classifyPlatform(url);
  if (!platform) return null;
  const endpoint = embedCheckUrl(platform, url);
  if (!endpoint) return {
    sourceUrl: url,
    platform,
    verificationStatus: 'candidate_only',
    reason: 'Provider-specific embed validation is not implemented; no playable embed is asserted'
  };

  try {
    const response = await fetchWithTimeout(endpoint, { method: 'GET' });
    const contentType = response.headers.get('content-type') || null;
    let payload = null;
    if (response.ok && /application\/json/i.test(contentType)) {
      try { payload = await response.json(); } catch { /* invalid provider response */ }
    }
    const valid = response.ok && payload && typeof payload.html === 'string' && payload.html.length > 0;
    return {
      sourceUrl: url,
      platform,
      httpStatus: response.status,
      verificationStatus: valid ? 'oembed_verified' : 'embed_unverified',
      title: payload?.title || null,
      authorName: payload?.author_name || null,
      providerName: payload?.provider_name || null
    };
  } catch (error) {
    return {
      sourceUrl: url,
      platform,
      verificationStatus: 'embed_unverified',
      reason: error?.name === 'AbortError' ? 'timeout' : String(error?.message || error)
    };
  }
}

async function mapLimit(items, limit, worker) {
  const output = new Array(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      output[index] = await worker(items[index], index);
    }
  }));
  return output;
}

if (!fs.existsSync(INPUT)) {
  console.error(`FAIL missing input corpus: ${INPUT}`);
  process.exit(2);
}

const corpus = JSON.parse(fs.readFileSync(INPUT, 'utf8'));
if (!Array.isArray(corpus.moments)) {
  console.error('FAIL social corpus must contain a moments array');
  process.exit(2);
}

const assets = [];
const embeds = [];
const malformed = [];
for (const record of corpus.moments) {
  for (const field of ['image']) {
    if (!record[field]) continue;
    const url = parseHttpUrl(record[field]);
    if (!url) malformed.push({ id: record.id, field, value: record[field] });
    else assets.push({ id: record.id, field, url: url.href, kind: 'image' });
  }
  for (const field of ['media_url', 'video_url', 'audio_url', 'asset_url']) {
    if (!record[field]) continue;
    const url = parseHttpUrl(record[field]);
    if (!url) malformed.push({ id: record.id, field, value: record[field] });
    else assets.push({ id: record.id, field, url: url.href, kind: 'direct_media' });
  }
  const source = parseHttpUrl(record.url);
  if (source && classifyPlatform(source.href)) embeds.push({ id: record.id, url: source.href });
}

const uniqueAssets = [...new Map(assets.map(item => [item.url, item])).values()];
const uniqueEmbeds = [...new Map(embeds.map(item => [item.url, item])).values()];
const [assetResults, embedResults] = await Promise.all([
  mapLimit(uniqueAssets, CONCURRENCY, item => inspectUrl(item.url, item.kind)),
  mapLimit(uniqueEmbeds, CONCURRENCY, item => inspectEmbed(item.url))
]);

const assetByUrl = new Map(assetResults.map(item => [item.url, item]));
const embedByUrl = new Map(embedResults.map(item => [item.sourceUrl, item]));
const report = {
  generatedAt: new Date().toISOString(),
  input: INPUT,
  policy: {
    readOnly: true,
    downloadsAssets: false,
    mutatesArchive: false,
    sourceLinksAreNotMedia: true,
    externalOwnershipIsNeverInferred: true,
    unreachableDoesNotMeanDeleted: true
  },
  totals: {
    records: corpus.moments.length,
    uniqueImageOrMediaUrls: uniqueAssets.length,
    uniquePlatformCandidates: uniqueEmbeds.length,
    malformedUrls: malformed.length,
    reachableAssets: assetResults.filter(item => item.status === 'reachable').length,
    unreachableOrHttpErrorAssets: assetResults.filter(item => item.status === 'unreachable' || item.status === 'http_error').length,
    ephemeralHostAssets: assetResults.filter(item => item.ephemeralHost).length,
    oembedVerified: embedResults.filter(item => item?.verificationStatus === 'oembed_verified').length,
    candidateOnlyOrUnverifiedEmbeds: embedResults.filter(item => item && item.verificationStatus !== 'oembed_verified').length
  },
  malformed,
  assets: assets.map(item => ({
    recordId: item.id,
    field: item.field,
    ...assetByUrl.get(item.url)
  })),
  embeds: embeds.map(item => ({
    recordId: item.id,
    ...embedByUrl.get(item.url)
  })),
  notes: [
    'HTTP reachability is a point-in-time observation, not proof of ownership or archival durability.',
    'A 403, timeout, or blocked HEAD/GET is unverified, not proof that the asset is deleted.',
    'Ephemeral-host flags request human review; this script does not download or mirror assets.',
    'YouTube, Vimeo, Spotify and TikTok oEmbed responses are checked; other providers remain candidates. oEmbed success is not proof of browser playback.'
  ]
};

console.log(JSON.stringify(report, null, 2));
if (outPath) {
  const absolute = path.resolve(outPath);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(absolute, JSON.stringify(report, null, 2) + '\n');
  console.error(`WROTE ${absolute}`);
}

if (strict && (malformed.length || report.totals.unreachableOrHttpErrorAssets || report.totals.candidateOnlyOrUnverifiedEmbeds)) {
  process.exitCode = 1;
}
