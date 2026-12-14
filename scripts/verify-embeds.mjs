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
 */
import fs from 'node:fs';
import path from 'node:path';
import {canonicalMetaRecords} from './meta-edition.mjs';

const INPUT = 'knowledge/social-corpus-20260918.json';
const TIMEOUT_MS = Number(process.env.MEDIA_VERIFY_TIMEOUT_MS || 10000);
const CONCURRENCY = Math.max(1, Math.min(8, Number(process.env.MEDIA_VERIFY_CONCURRENCY || 4)));
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const outArg = args.find(arg => arg.startsWith('--out='));
const outPath = outArg ? outArg.slice('--out='.length) : null;
const ephemeralHost = /(^|\.)(fbcdn\.net|scontent[^.]*\.cdninstagram\.com|licdn\.com)$/i;
const platformMatchers = [
  ['youtube', /(?:youtube\.com|youtu\.be)/i],
  ['vimeo', /vimeo\.com/i],
  ['spotify', /open\.spotify\.com/i],
  ['soundcloud', /soundcloud\.com/i],
  ['podbean', /podbean\.com/i]
];

function parseHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function classifyPlatform(url) {
  const u=new URL(url);
  if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port){
    if(['instagram.com','www.instagram.com'].includes(u.hostname)&&/^\/(p|reel|tv)\/[\w-]+\/?$/.test(u.pathname))return 'instagram';
    if(['facebook.com','www.facebook.com','m.facebook.com'].includes(u.hostname)){
      if(/^\/(?:reel\/|[\w.-]+\/videos\/(?:[^/]+\/)?)(\d+)\/?$/.test(u.pathname))return 'facebook_video';
      if(/^\/[\w.-]+\/(?:posts|photos)\/(?:[^/]+\/)?(?:\d+|pfbid[A-Za-z0-9]+)\/?$/.test(u.pathname))return 'facebook_post';
    }
  }
  return platformMatchers.find(([, pattern]) => pattern.test(url))?.[0] || null;
}

function embedCheckUrl(platform, sourceUrl) {
  const encoded = encodeURIComponent(sourceUrl);
  if (platform === 'youtube' || platform === 'vimeo') {
    return `https://www.${platform}.com/api/oembed.json?url=${encoded}&format=json`;
  }
  const metaEndpoints={instagram:'instagram_oembed',facebook_post:'oembed_post',facebook_video:'oembed_video'};
  if(Object.hasOwn(metaEndpoints,platform)){
    const source=new URL(sourceUrl);
    source.search='';source.hash='';
    const endpoint=new URL('https://graph.facebook.com/v27.0/'+metaEndpoints[platform]);
    endpoint.searchParams.set('url',source.href);
    return endpoint.href;
  }
  // Spotify, SoundCloud and Podbean require provider-specific embed handling.
  // Preserve them as candidates; do not infer that a playable embed exists.
  return null;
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

// Audit the same reviewed Meta catalog that is published on the site.
for (const record of canonicalMetaRecords()) {
  const source=parseHttpUrl(record.url);
  if(source&&classifyPlatform(source.href))embeds.push({id:record.id,url:source.href});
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
    'YouTube, Vimeo and supported public Meta URLs use oEmbed; other providers remain candidates. A valid oEmbed response is not proof of playback, ownership or permission to republish media.'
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
