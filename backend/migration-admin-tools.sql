CREATE TABLE IF NOT EXISTS users (
  telegram_user_id TEXT PRIMARY KEY,
  telegram_username TEXT,
  first_name TEXT,
  last_name TEXT,
  balance_nano TEXT NOT NULL DEFAULT '0',
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS users_last_seen_idx
  ON users (last_seen_at DESC);

CREATE TABLE IF NOT EXISTS balance_events (
  id TEXT PRIMARY KEY,
  telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  previous_balance_nano TEXT NOT NULL,
  new_balance_nano TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS balance_events_user_created_idx
  ON balance_events (telegram_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS custom_computers (
  id TEXT PRIMARY KEY,
  model TEXT NOT NULL,
  filter TEXT NOT NULL CHECK (filter IN ('budget', 'advanced')),
  description_ru TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_uk TEXT NOT NULL,
  gpu TEXT NOT NULL,
  cpu TEXT NOT NULL,
  ram TEXT NOT NULL,
  storage TEXT NOT NULL,
  power TEXT NOT NULL,
  price_ton TEXT NOT NULL,
  color TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS custom_computers_active_idx
  ON custom_computers (active, created_at DESC);
