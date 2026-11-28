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
