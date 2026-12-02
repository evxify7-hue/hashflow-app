CREATE TABLE IF NOT EXISTS deposits (
  id TEXT PRIMARY KEY,
  telegram_user_id TEXT NOT NULL,
  amount_nano TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'expired')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  paid_at INTEGER,
  transaction_hash TEXT UNIQUE
);

CREATE INDEX IF NOT EXISTS deposits_user_created_idx
  ON deposits (telegram_user_id, created_at DESC);
