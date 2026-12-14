-- 7ya-autonomous-engine — canonical archive schema
-- Additive only. Safe to re-run (IF NOT EXISTS everywhere).

PRAGMA foreign_keys = ON;

-- Provenance: every record points at where it came from.
CREATE TABLE IF NOT EXISTS provenance (
  id           TEXT PRIMARY KEY,
  source_type  TEXT NOT NULL,              -- platform | publisher | manual | import
  source_name  TEXT NOT NULL,              -- meta | youtube | tiktok | metricool | public_media
  source_url   TEXT,
  adapter      TEXT,
  fetched_at   TEXT NOT NULL,
  http_status  INTEGER,
  checksum     TEXT,
  notes        TEXT,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_provenance_source ON provenance(source_name, fetched_at);

-- External publishers / accounts.
CREATE TABLE IF NOT EXISTS publishers (
  id            TEXT PRIMARY KEY,          -- canonical id
  platform      TEXT NOT NULL,
  external_id   TEXT NOT NULL,
  handle        TEXT,
  display_name  TEXT,
  profile_url   TEXT,
  verified      INTEGER NOT NULL DEFAULT 0,
  first_seen    TEXT,
  last_seen     TEXT,
  provenance_id TEXT REFERENCES provenance(id),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_publishers_platform_external ON publishers(platform, external_id);

-- Canonical archive records.
CREATE TABLE IF NOT EXISTS archive_records (
  id            TEXT PRIMARY KEY,          -- canonical id
  platform      TEXT NOT NULL,
  external_id   TEXT NOT NULL,
  publisher_id  TEXT REFERENCES publishers(id),
  title         TEXT,
  slug          TEXT,
  summary       TEXT,
  body          TEXT,
  language      TEXT,
  status        TEXT NOT NULL DEFAULT 'published',
  ownership     TEXT NOT NULL DEFAULT 'unknown',
  cluster       TEXT,
  source_url    TEXT,
  published_at  TEXT,
  captured_at   TEXT,
  provenance_id TEXT REFERENCES provenance(id),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_archive_platform_external ON archive_records(platform, external_id);
CREATE INDEX IF NOT EXISTS idx_archive_published ON archive_records(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_archive_publisher ON archive_records(publisher_id);
CREATE INDEX IF NOT EXISTS idx_archive_slug ON archive_records(slug);

-- Original media assets.
CREATE TABLE IF NOT EXISTS media_assets (
  id            TEXT PRIMARY KEY,
  archive_id    TEXT REFERENCES archive_records(id),
  platform      TEXT,
  external_id   TEXT,
  kind          TEXT,                      -- image | video | audio | document
  url           TEXT NOT NULL,
  alt_text      TEXT,
  mime          TEXT,
  width         INTEGER,
  height        INTEGER,
  duration_s    REAL,
  bytes         INTEGER,
  checksum      TEXT,
  captured_at   TEXT,
  source_url    TEXT,
  provenance_id TEXT REFERENCES provenance(id),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_media_platform_external ON media_assets(platform, external_id);
CREATE INDEX IF NOT EXISTS idx_media_archive ON media_assets(archive_id);

-- Social media posts.
CREATE TABLE IF NOT EXISTS social_posts (
  id            TEXT PRIMARY KEY,
  platform      TEXT NOT NULL,
  external_id   TEXT NOT NULL,
  publisher_id  TEXT REFERENCES publishers(id),
  archive_id    TEXT REFERENCES archive_records(id),
  posted_at     TEXT,
  text          TEXT,
  permalink     TEXT,
  media_count   INTEGER NOT NULL DEFAULT 0,
  provenance_id TEXT REFERENCES provenance(id),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_posts_platform_external ON social_posts(platform, external_id);
CREATE INDEX IF NOT EXISTS idx_posts_publisher ON social_posts(publisher_id);
CREATE INDEX IF NOT EXISTS idx_posts_posted ON social_posts(posted_at DESC);

-- Historical moments.
CREATE TABLE IF NOT EXISTS moments (
  id            TEXT PRIMARY KEY,
  slug          TEXT UNIQUE,
  title         TEXT NOT NULL,
  description   TEXT,
  era           TEXT,
  occurred_at   TEXT,
  archive_id    TEXT REFERENCES archive_records(id),
  provenance_id TEXT REFERENCES provenance(id),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_moments_occurred ON moments(occurred_at DESC);

-- Verified engagement metrics. One row per observation, never overwritten.
CREATE TABLE IF NOT EXISTS metrics (
  id            TEXT PRIMARY KEY,
  subject_type  TEXT NOT NULL,             -- archive | post | publisher | moment
  subject_id    TEXT NOT NULL,
  platform      TEXT,
  metric        TEXT NOT NULL,             -- views | likes | comments | shares | followers
  value         INTEGER NOT NULL,
  unit          TEXT,
  measured_at   TEXT NOT NULL,
  source        TEXT,
  provenance_id TEXT REFERENCES provenance(id),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_metrics_observation
  ON metrics(subject_type, subject_id, metric, measured_at, source);
CREATE INDEX IF NOT EXISTS idx_metrics_subject ON metrics(subject_type, subject_id);

-- Synchronization history.
CREATE TABLE IF NOT EXISTS sync_runs (
  id            TEXT PRIMARY KEY,
  adapter       TEXT NOT NULL,
  trigger       TEXT NOT NULL,             -- cron | manual
  started_at    TEXT NOT NULL,
  finished_at   TEXT,
  status        TEXT NOT NULL,             -- success | partial | failed | not_configured | pending_mapping
  items_seen    INTEGER NOT NULL DEFAULT 0,
  items_new     INTEGER NOT NULL DEFAULT 0,
  items_updated INTEGER NOT NULL DEFAULT 0,
  cursor        TEXT,
  error         TEXT,
  version       TEXT,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_sync_runs_adapter ON sync_runs(adapter, started_at DESC);

-- Incremental checkpoints.
CREATE TABLE IF NOT EXISTS sync_checkpoints (
  adapter    TEXT PRIMARY KEY,
  cursor     TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
