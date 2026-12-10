-- Trestify — initial D1 schema
-- Privacy note: this schema intentionally contains no raw IP addresses,
-- no cookies, and no personally identifying customer records.

CREATE TABLE IF NOT EXISTS products_cache (
  product_id    TEXT PRIMARY KEY,
  slug          TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  category      TEXT NOT NULL,
  payload       TEXT NOT NULL,
  content_hash  TEXT NOT NULL,
  published     INTEGER NOT NULL DEFAULT 0,
  updated_at    TEXT NOT NULL,
  synced_at     TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products_cache(category);
CREATE INDEX IF NOT EXISTS idx_products_published ON products_cache(published);

CREATE TABLE IF NOT EXISTS sync_runs (
  id            TEXT PRIMARY KEY,
  started_at    TEXT NOT NULL,
  finished_at   TEXT,
  status        TEXT NOT NULL,
  source        TEXT NOT NULL,
  fetched       INTEGER NOT NULL DEFAULT 0,
  created       INTEGER NOT NULL DEFAULT 0,
  updated       INTEGER NOT NULL DEFAULT 0,
  unpublished   INTEGER NOT NULL DEFAULT 0,
  skipped       INTEGER NOT NULL DEFAULT 0,
  errors        TEXT NOT NULL DEFAULT '[]',
  diagnostics   TEXT NOT NULL DEFAULT '[]'
);

CREATE INDEX IF NOT EXISTS idx_sync_runs_started ON sync_runs(started_at);

CREATE TABLE IF NOT EXISTS click_events (
  id             TEXT PRIMARY KEY,
  product_id     TEXT NOT NULL,
  slug           TEXT NOT NULL,
  category       TEXT NOT NULL,
  created_at     TEXT NOT NULL,
  country        TEXT,
  region         TEXT,
  city           TEXT,
  device_type    TEXT,
  referrer_domain TEXT,
  session_hash   TEXT,
  is_demo        INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_clicks_created ON click_events(created_at);
CREATE INDEX IF NOT EXISTS idx_clicks_slug ON click_events(slug);
CREATE INDEX IF NOT EXISTS idx_clicks_country ON click_events(country);

CREATE TABLE IF NOT EXISTS view_events (
  id           TEXT PRIMARY KEY,
  product_id   TEXT NOT NULL,
  slug         TEXT NOT NULL,
  category     TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  country      TEXT,
  device_type  TEXT,
  session_hash TEXT,
  is_demo      INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_views_created ON view_events(created_at);
CREATE INDEX IF NOT EXISTS idx_views_slug ON view_events(slug);

CREATE TABLE IF NOT EXISTS admin_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS compliance_checklist (
  item_id    TEXT PRIMARY KEY,
  completed  INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
