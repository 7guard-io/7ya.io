const headers = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};
const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers });
const clean = (value, max = 220) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
const HOSTS = new Set(['www.facebook.com', 'facebook.com', 'm.facebook.com', 'web.facebook.com', 'www.instagram.com', 'instagram.com', 'www.tiktok.com', 'tiktok.com', 'www.youtube.com', 'youtube.com', 'youtu.be', 'www.linkedin.com', 'linkedin.com', 'open.spotify.com']);
const MODEL = env => clean(env && env.NVIDIA_MODEL, 160) || 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning';
const KEY = env => clean(env && (env.NVIDIA_NIM_API_KEY || env.NVIDIA_API_KEY), 1200);

const SYNONYMS = {
  מוזיקה: ['music', 'song', 'bizzi', 'שיר', 'נאוון'],
  music: ['מוזיקה', 'שיר', 'bizzi', 'музыка', 'موسيقى'],
  שיר: ['song', 'music', 'מוזיקה', 'bizzi'],
  פייסבוק: ['facebook'],
  facebook: ['פייסבוק'],
  אינסטגרם: ['instagram'],
  instagram: ['אינסטגרם'],
  טיקטוק: ['tiktok'],
  tiktok: ['טיקטוק'],
  יוטיוב: ['youtube'],
  youtube: ['יוטיוב'],
  שכונה: ['starton', 'jesse', 'ג׳סי', 'neighborhood'],
  starton: ['סטארט', 'שכונה', 'נוער'],
  נוער: ['youth', 'starton', 'שכונה'],
  ראיון: ['interview', 'podcast'],
  interview: ['ראיון', 'podcast'],
  אבא: ['father', 'fatherhood', 'אבהות'],
  father: ['אבא', 'אבהות'],
  צינור: ['הצינור'],
  מחקר: ['research', 'supernoah'],
  research: ['מחקר', 'supernoah'],
};

const safeUrl = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && HOSTS.has(url.hostname.toLowerCase()) ? url.href : '';
  } catch { return ''; }
};

const tokensOf = value => [...new Set(clean(value, 160).toLocaleLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || [])].slice(0, 12);

const blocked = record => {
  if (!record || record.private || record.quarantined || record.political || record.archive_only) return true;
  const blob = `${record.relationship || ''} ${record.date || ''} ${record.title || ''}`;
  return /private|digest|native object|native child|profile distribution surface|first-party email/i.test(blob) || /survival|טבח|הישרדות/i.test(record.title || '');
};

export function normalizeRecord(record, source) {
  if (blocked(record)) return null;
  const url = safeUrl(record.url);
  const title = clean(record.title, 180);
  if (!url || !title || /unresolved/i.test(title)) return null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(record.date || '') ? record.date : null;
  return {
    id: clean(record.id, 80) || url,
    title,
    url,
    platform: clean(record.platform, 24),
    date,
    source,
    provenance: record.sourceOnly ? 'source-link' : 'public-catalog',
  };
}

export function collectRecords(bundles) {
  const seen = new Set();
  const rows = [];
  for (const [source, list] of bundles) {
    for (const record of list || []) {
      const row = normalizeRecord(record, source);
      if (!row || seen.has(row.url)) continue;
      seen.add(row.url);
      rows.push(row);
    }
  }
  return rows;
}

const needlesFor = query => {
  const tokens = tokensOf(query);
  const needles = new Set(tokens);
  for (const token of tokens) for (const extra of SYNONYMS[token] || []) needles.add(extra.toLocaleLowerCase());
  return [...needles];
};

export function lexicalRank(records, query, limit = 24) {
  const needles = needlesFor(query);
  if (!needles.length) return [];
  return records.map(record => {
    const hay = `${record.title} ${record.platform} ${record.date || ''}`.toLocaleLowerCase();
    const score = needles.reduce((sum, needle) => sum + (hay.includes(needle) ? (tokensOf(query).includes(needle) ? 5 : 2) : 0), 0);
    return { record, score };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score || String(b.record.date || '').localeCompare(String(a.record.date || ''))).slice(0, limit).map(item => item.record);
}

export function orderFromModel(text, rows) {
  const match = String(text || '').match(/\{[\s\S]*\}/);
  if (!match) return null;
  let parsed;
  try { parsed = JSON.parse(match[0]); } catch { return null; }
  const wanted = Array.isArray(parsed.order) ? parsed.order.map(id => clean(id, 80)) : [];
  if (!wanted.length) return null;
  const byId = new Map(rows.map(row => [row.id, row]));
  const ordered = [];
  for (const id of wanted) {
    const row = byId.get(id);
    if (row && !ordered.includes(row)) ordered.push(row);
  }
  return ordered.length ? ordered : null;
}

async function nvidiaOrder(env, query, rows) {
  const key = KEY(env);
  if (!key || rows.length < 2) return { rows, provider: 'catalog', model: null };
  const model = MODEL(env);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 400,
        ...(model === 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning' ? { reasoning_budget: 128 } : {}),
        messages: [{
          role: 'system',
          content: 'Rank the given public-archive ids by meaning for the visitor query. Reply with JSON only: {"order":["id"]}. Use only supplied ids. Do not invent items, metrics, quotes, or urls.',
        }, {
          role: 'user',
          content: `Query: ${clean(query, 160)}\nItems:\n${rows.map(row => `${row.id} | ${row.platform} | ${row.date || 'undated'} | ${row.title}`).join('\n')}`,
        }],
      }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) return { rows, provider: 'catalog', model, failure: 'nvidia_http_' + response.status };
    const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    const ordered = orderFromModel(text, rows);
    if (!ordered) return { rows, provider: 'catalog', model, failure: 'nvidia_unparsed' };
    const rest = rows.filter(row => !ordered.includes(row));
    return { rows: [...ordered, ...rest], provider: 'nvidia', model };
  } catch (error) {
    return { rows, provider: 'catalog', model, failure: error && error.name === 'AbortError' ? 'nvidia_timeout' : 'nvidia_unavailable' };
  } finally { clearTimeout(timeout); }
}

async function readJson(env, request, path) {
  if (!env?.ASSETS?.fetch) return null;
  const response = await env.ASSETS.fetch(new Request(new URL(path, request.url)));
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

export async function loadPublicCatalog(env, request) {
  const [impact, facebook, social] = await Promise.all([
    readJson(env, request, '/knowledge/impact-archive-20261205.json'),
    readJson(env, request, '/knowledge/facebook-public-index-20261215.json'),
    readJson(env, request, '/knowledge/social-corpus-20260918.json'),
  ]);
  return collectRecords([
    ['impact-archive-20261205', impact && impact.records],
    ['facebook-public-index-20261215', facebook && facebook.records],
    ['social-corpus-20260918', social && social.moments],
  ]);
}

const clients = new Map();
let minuteWindow = -1;
function reserve(request) {
  const minute = Math.floor(Date.now() / 60000);
  if (minute !== minuteWindow) { minuteWindow = minute; clients.clear(); }
  const ip = request.headers.get('cf-connecting-ip') || 'anonymous';
  const current = clients.get(ip) || 0;
  if (current >= 8 || clients.size > 500) return false;
  clients.set(ip, current + 1);
  return true;
}

export async function onRequestGet({ env }) {
  return json({
    status: KEY(env) ? 'configured' : 'catalog-only',
    provider: KEY(env) ? 'nvidia' : 'catalog',
    model: MODEL(env),
    secrets_exposed: false,
    billing: 'existing-nim-key-only',
  });
}

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'invalid request' }, 400); }
  const query = clean(body && (body.q || body.message), 160);
  if (!query || query.length < 2) return json({ error: 'invalid query' }, 422);
  if (!reserve(request)) return json({ error: 'rate_limited', retryable: true }, 429);
  const catalog = await loadPublicCatalog(env, request);
  const shortlist = lexicalRank(catalog, query, 20);
  if (!shortlist.length) return json({ provider: 'catalog', model: null, results: [], count: 0 });
  const ranked = KEY(env) ? await nvidiaOrder(env, query, shortlist) : { rows: shortlist, provider: 'catalog', model: null };
  return json({
    provider: ranked.provider,
    model: ranked.provider === 'nvidia' ? ranked.model : null,
    nvidia_failure: ranked.failure || null,
    count: ranked.rows.length,
    results: ranked.rows.slice(0, 8).map(({ id, title, url, platform, date, source, provenance }) => ({ id, title, url, platform, date, source, provenance })),
    secrets_exposed: false,
  });
}
