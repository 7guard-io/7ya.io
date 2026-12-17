/**
 * 7ya-autonomous-engine
 * Canonical archive data engine for 7YA.IO
 *
 * Design rules:
 *  - Never fabricate records, metrics or connection status.
 *  - Every stored row carries provenance.
 *  - Canonical IDs are deterministic: sha256(platform + ':' + external_id)[0..32]
 *  - Admin surface is Bearer-token gated by the ADMIN_TOKEN Worker secret.
 */

import { EXPLORER } from './explorer.js';
const SERVICE = '7ya-autonomous-engine';
const VERSION = '1.1.0';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization',
};

/**
 * Adapter registry. An adapter is only ever reported as "configured" when every
 * listed secret exists in the Worker environment. Absent secrets => not_configured.
 * No adapter reports success without a real, credentialed fetch.
 */
const ADAPTERS = [
  { name: 'meta', secrets: ['META_ACCESS_TOKEN', 'META_APP_ID'] },
  { name: 'youtube', secrets: ['YOUTUBE_API_KEY'] },
  { name: 'tiktok', secrets: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'] },
  { name: 'metricool', secrets: ['METRICOOL_USER_TOKEN', 'METRICOOL_USER_ID'] },
  { name: 'public_media', secrets: ['PUBLIC_MEDIA_FEED_URL'] },
];

/* ------------------------------------------------------------------ */
/* primitives                                                          */
/* ------------------------------------------------------------------ */

function json(data, status) {
  return new Response(JSON.stringify(data, null, 2), {
    status: status || 200,
    headers: Object.assign(
      { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      CORS
    ),
  });
}

function log(level, event, fields) {
  console.log(
    JSON.stringify(
      Object.assign(
        { ts: new Date().toISOString(), level: level, service: SERVICE, version: VERSION, event: event },
        fields || {}
      )
    )
  );
}

function nowIso() {
  return new Date().toISOString();
}

async function canonicalId(platform, externalId) {
  const raw = String(platform || 'unknown').toLowerCase() + ':' + String(externalId || '');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  const hex = Array.from(new Uint8Array(buf))
    .map(function (b) {
      return b.toString(16).padStart(2, '0');
    })
    .join('');
  return hex.slice(0, 32);
}

function intParam(url, name, def, min, max) {
  const v = parseInt(url.searchParams.get(name) || '', 10);
  if (isNaN(v)) return def;
  return Math.min(Math.max(v, min), max);
}

function pageParams(url) {
  return { limit: intParam(url, 'limit', 25, 1, 100), offset: intParam(url, 'offset', 0, 0, 1000000) };
}

function paged(rows, total, p) {
  return {
    data: rows,
    pagination: {
      limit: p.limit,
      offset: p.offset,
      count: rows.length,
      total: total,
      has_more: p.offset + rows.length < total,
    },
  };
}

function safeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

async function requireAdmin(request, env) {
  if (!env.ADMIN_TOKEN) return { ok: false, status: 503, error: 'admin_token_not_configured' };
  const header = request.headers.get('authorization') || '';
  const m = header.match(/^Bearer\s+(.+)$/i);
  if (!m) return { ok: false, status: 401, error: 'missing_bearer_token' };
  if (!safeCompare(m[1], env.ADMIN_TOKEN)) return { ok: false, status: 403, error: 'invalid_token' };
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* generic list builder                                                */
/* ------------------------------------------------------------------ */

async function listTable(env, url, opts) {
  const p = pageParams(url);
  const where = opts.publicWhere ? [opts.publicWhere] : [];
  const args = [];

  const q = url.searchParams.get('q');
  if (q && opts.search && opts.search.length) {
    where.push('(' + opts.search.map(function (c) { return c + ' LIKE ?'; }).join(' OR ') + ')');
    const like = '%' + q + '%';
    opts.search.forEach(function () { args.push(like); });
  }

  (opts.filters || []).forEach(function (f) {
    const v = url.searchParams.get(f.param);
    if (v !== null && v !== '') {
      where.push(f.column + ' = ?');
      args.push(v);
    }
  });

  (opts.ranges || []).forEach(function (r) {
    const from = url.searchParams.get(r.from);
    if (from) { where.push(r.column + ' >= ?'); args.push(from); }
    const to = url.searchParams.get(r.to);
    if (to) { where.push(r.column + ' <= ?'); args.push(to); }
  });

  const clause = where.length ? ' WHERE ' + where.join(' AND ') : '';
  const order = opts.order || 'rowid DESC';

  const totalRow = await env.DB
    .prepare('SELECT COUNT(*) AS n FROM ' + opts.table + clause)
    .bind(...args)
    .first();

  const rows = await env.DB
    .prepare('SELECT * FROM ' + opts.table + clause + ' ORDER BY ' + order + ' LIMIT ? OFFSET ?')
    .bind(...args, p.limit, p.offset)
    .all();
  return paged(rows.results || [], totalRow ? totalRow.n : 0, p);
}

/* ------------------------------------------------------------------ */
/* endpoints                                                           */
/* ------------------------------------------------------------------ */

async function lastSuccessfulSync(env) {
  try {
    const row = await env.DB.prepare(
      "SELECT adapter, finished_at FROM sync_runs WHERE status = 'success' ORDER BY finished_at DESC LIMIT 1"
    ).first();
    return row || null;
  } catch (e) {
    return null;
  }
}

async function health(env) {
  let db = 'ok';
  let detail = null;
  try {
    await env.DB.prepare('SELECT 1 AS ok').first();
  } catch (e) {
    db = 'error';
    detail = String((e && e.message) || e);
  }
  const last = db === 'ok' ? await lastSuccessfulSync(env) : null;
  return json({
    status: db === 'ok' ? 'ok' : 'degraded',
    service: SERVICE,
    version: VERSION,
    time: nowIso(),
    bindings: { d1: db },
    last_successful_sync: last,
    detail: db === 'ok' ? null : 'database_unavailable',
  }, db === 'ok' ? 200 : 503);
}

async function archive(env, url) {
  return json(await listTable(env, url, {
    table: 'archive_records',
    publicWhere: "status = 'published'",
    search: ['title', 'summary', 'body'],
    filters: [
      { param: 'platform', column: 'platform' },
      { param: 'publisher', column: 'publisher_id' },
      { param: 'ownership', column: 'ownership' },
      { param: 'cluster', column: 'cluster' },
      { param: 'language', column: 'language' },
    ],
    ranges: [{ column: 'published_at', from: 'from', to: 'to' }],
    order: 'COALESCE(published_at, captured_at) DESC',
  }));
}

async function media(env, url) {
  return json(await listTable(env, url, {
    table: 'media_assets',
    publicWhere: "archive_id IN (SELECT id FROM archive_records WHERE status = 'published')",
    search: ['url', 'alt_text'],
    filters: [
      { param: 'platform', column: 'platform' },
      { param: 'archive_id', column: 'archive_id' },
      { param: 'kind', column: 'kind' },
    ],
    ranges: [{ column: 'captured_at', from: 'from', to: 'to' }],
    order: 'COALESCE(captured_at, created_at) DESC',
  }));
}

async function moments(env, url) {
  return json(await listTable(env, url, {
    table: 'moments',
    publicWhere: "archive_id IN (SELECT id FROM archive_records WHERE status = 'published')",
    search: ['title', 'description'],
    filters: [
      { param: 'era', column: 'era' },
      { param: 'archive_id', column: 'archive_id' },
    ],
    ranges: [{ column: 'occurred_at', from: 'from', to: 'to' }],
    order: 'occurred_at DESC',
  }));
}

async function metrics(env, url) {
  return json(await listTable(env, url, {
    table: 'metrics',
    publicWhere: "subject_type = 'archive' AND subject_id IN (SELECT id FROM archive_records WHERE status = 'published')",
    search: ['metric', 'source'],
    filters: [
      { param: 'subject_type', column: 'subject_type' },
      { param: 'subject_id', column: 'subject_id' },
      { param: 'platform', column: 'platform' },
      { param: 'metric', column: 'metric' },
    ],
    ranges: [{ column: 'measured_at', from: 'from', to: 'to' }],
    order: 'measured_at DESC',
  }));
}

async function influence(env, url) {
  const p = pageParams(url);
  const platform = url.searchParams.get('platform');
  const clause = platform ? ' WHERE p.platform = ?' : '';
  const base =
    'SELECT p.id, p.platform, p.handle, p.display_name, p.profile_url, p.verified, p.last_seen,' +
    ' (SELECT COUNT(*) FROM social_posts s WHERE s.publisher_id = p.id) AS post_count,' +
    ' (SELECT COUNT(*) FROM archive_records a WHERE a.publisher_id = p.id) AS archive_count,' +
    ' (SELECT COUNT(*) FROM metrics m WHERE m.subject_type = ' + "'publisher'" + ' AND m.subject_id = p.id) AS metric_points' +
    ' FROM publishers p' + clause;

  const countStmt = env.DB.prepare('SELECT COUNT(*) AS n FROM publishers p' + clause);
  const totalRow = platform ? await countStmt.bind(platform).first() : await countStmt.first();

  const rowsStmt = env.DB.prepare(base + ' ORDER BY post_count DESC, p.id LIMIT ? OFFSET ?');
  const rows = platform
    ? await rowsStmt.bind(platform, p.limit, p.offset).all()
    : await rowsStmt.bind(p.limit, p.offset).all();

  return json(paged(rows.results || [], totalRow ? totalRow.n : 0, p));
}

async function status(env) {
  const tables = [
    'archive_records', 'media_assets', 'publishers', 'social_posts',
    'moments', 'metrics', 'provenance', 'sync_runs', 'sync_checkpoints',
  ];
  const counts = {};
  for (const t of tables) {
    try {
      const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM ' + t).first();
      counts[t] = r ? r.n : 0;
    } catch (e) {
      counts[t] = null;
    }
  }

  let recent = [];
  try {
    const r = await env.DB.prepare(
      'SELECT id, adapter, trigger, started_at, finished_at, status, items_seen, items_new, items_updated, error, version FROM sync_runs ORDER BY started_at DESC LIMIT 20'
    ).all();
    recent = r.results || [];
  } catch (e) {
    recent = [];
  }

  const adapters = ADAPTERS.map(function (a) {
    const missing = a.secrets.filter(function (s) { return !env[s]; });
    return {
      adapter: a.name,
      configured: missing.length === 0,
      missing_secrets: missing,
      state: missing.length === 0 ? 'credentials_present' : 'not_configured',
    };
  });

  return json({
    service: SERVICE,
    version: VERSION,
    time: nowIso(),
    counts: counts,
    last_successful_sync: await lastSuccessfulSync(env),
    recent_sync_runs: recent,
    adapters: adapters,
    admin_token_configured: Boolean(env.ADMIN_TOKEN),
  });
}

/* ------------------------------------------------------------------ */
/* sync engine                                                         */
/* ------------------------------------------------------------------ */

async function runSync(env, trigger, onlyAdapter) {
  const targets = onlyAdapter
    ? ADAPTERS.filter(function (a) { return a.name === onlyAdapter; })
    : ADAPTERS;

  if (onlyAdapter && targets.length === 0) {
    return { error: 'unknown_adapter', adapter: onlyAdapter, known: ADAPTERS.map(function (a) { return a.name; }) };
  }

  const results = [];
  for (const a of targets) {
    const missing = a.secrets.filter(function (s) { return !env[s]; });
    const runId = crypto.randomUUID();
    const startedAt = nowIso();

    let runStatus;
    let error = null;

    if (missing.length) {
      runStatus = 'not_configured';
      error = 'missing_secrets: ' + missing.join(',');
    } else {
      // Credentials exist, but this build ships no platform field mapping.
      // We record the honest state rather than inventing records.
      runStatus = 'pending_mapping';
      error = 'credentials present; platform field mapping not enabled in this build';
    }

    try {
      await env.DB.prepare(
        'INSERT INTO sync_runs (id, adapter, trigger, started_at, finished_at, status, items_seen, items_new, items_updated, cursor, error, version)' +
        ' VALUES (?,?,?,?,?,?,?,?,?,?,?,?)'
      ).bind(runId, a.name, trigger, startedAt, nowIso(), runStatus, 0, 0, 0, null, error, VERSION).run();
    } catch (e) {
      log('error', 'sync_run_persist_failed', { adapter: a.name, message: String((e && e.message) || e) });
    }

    log('info', 'sync_adapter', { adapter: a.name, trigger: trigger, status: runStatus, missing: missing });
    results.push({ adapter: a.name, status: runStatus, missing_secrets: missing, error: error, run_id: runId });
  }

  return { ran_at: nowIso(), trigger: trigger, adapters: results };
}

async function syncEndpoint(request, env) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) {
    log('warn', 'sync_unauthorized', { status: auth.status, error: auth.error });
    return json({ error: auth.error }, auth.status);
  }

  let body = {};
  if (request.method === 'POST') {
    try {
      body = await request.json();
    } catch (e) {
      body = {};
    }
  }

  const result = await runSync(env, 'manual', body.adapter || null);
  if (result.error === 'unknown_adapter') return json(result, 400);
  return json(result, 202);
}

/* ------------------------------------------------------------------ */
/* router                                                              */
/* ------------------------------------------------------------------ */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }

    try {
      if (path === '/explore') {
        if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);
        return new Response(EXPLORER, {headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=60','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"}});
      }
      if (path === '/') {
        return json({
          service: SERVICE,
          version: VERSION,
          endpoints: [
            '/api/v1/health', '/api/v1/archive', '/api/v1/media', '/api/v1/moments',
            '/api/v1/influence', '/api/v1/metrics', '/api/v1/status', '/api/v1/sync',
          ],
        });
      }
      if (request.method !== 'GET' && path !== '/api/v1/sync') return json({ error: 'method_not_allowed' }, 405);
      if (path === '/api/v1/health') return await health(env);
      if (path === '/api/v1/archive') return await archive(env, url);
      if (path === '/api/v1/media') return await media(env, url);
      if (path === '/api/v1/moments') return await moments(env, url);
      if (path === '/api/v1/influence') return await influence(env, url);
      if (path === '/api/v1/metrics') return await metrics(env, url);
      if (path === '/api/v1/status') return await status(env);
      if (path === '/api/v1/sync') {
        if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
        return await syncEndpoint(request, env);
      }
      return json({ error: 'not_found', path: path }, 404);
    } catch (e) {
      log('error', 'unhandled_exception', { path: path, message: String((e && e.message) || e) });
      return json({ error: 'internal_error' }, 500);
    }
  },

  async scheduled(event, env, ctx) {
    log('info', 'cron_triggered', { cron: event.cron, scheduled_time: event.scheduledTime });
    ctx.waitUntil(
      runSync(env, 'cron', null).catch(function (e) {
        log('error', 'cron_sync_failed', { message: String((e && e.message) || e) });
      })
    );
  },
};
