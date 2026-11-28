CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  telegram_user_id TEXT NOT NULL,
  telegram_username TEXT,
  computer_id TEXT NOT NULL,
  amount_nano TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'expired')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  paid_at INTEGER,
  transaction_hash TEXT UNIQUE
);

CREATE INDEX IF NOT EXISTS orders_user_status_idx
  ON orders (telegram_user_id, status, expires_at);

CREATE TABLE IF NOT EXISTS rentals (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id),
  telegram_user_id TEXT NOT NULL,
  telegram_username TEXT,
  computer_id TEXT NOT NULL,
  start_at INTEGER NOT NULL,
  end_at INTEGER NOT NULL,
  provisioning_status TEXT NOT NULL CHECK (
    provisioning_status IN ('waiting_admin', 'ready')
  )
);

CREATE INDEX IF NOT EXISTS rentals_user_end_idx
  ON rentals (telegram_user_id, end_at);

CREATE INDEX IF NOT EXISTS rentals_admin_status_idx
  ON rentals (provisioning_status, start_at);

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
  daily_profit_ton TEXT NOT NULL DEFAULT '0',
  color TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS custom_computers_active_idx
  ON custom_computers (active, created_at DESC);

CREATE TABLE IF NOT EXISTS computer_overrides (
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
  daily_profit_ton TEXT NOT NULL DEFAULT '0',
  color TEXT NOT NULL
);
