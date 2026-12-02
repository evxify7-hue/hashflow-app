ALTER TABLE orders ADD COLUMN duration_months INTEGER NOT NULL DEFAULT 1;
ALTER TABLE orders ADD COLUMN original_amount_nano TEXT;
ALTER TABLE orders ADD COLUMN discount_amount_nano TEXT NOT NULL DEFAULT '0';
ALTER TABLE orders ADD COLUMN promo_code TEXT;

ALTER TABLE rentals ADD COLUMN duration_months INTEGER NOT NULL DEFAULT 1;
ALTER TABLE rentals ADD COLUMN renewal_count INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS promo_codes (
  code TEXT PRIMARY KEY,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  discount_value TEXT NOT NULL,
  bonus_nano TEXT NOT NULL DEFAULT '0',
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  starts_at INTEGER,
  expires_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS promo_codes_active_expires_idx
  ON promo_codes (active, expires_at);

CREATE TABLE IF NOT EXISTS promo_redemptions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  telegram_user_id TEXT NOT NULL,
  order_id TEXT,
  discount_amount_nano TEXT NOT NULL DEFAULT '0',
  bonus_nano TEXT NOT NULL DEFAULT '0',
  created_at INTEGER NOT NULL,
  UNIQUE(code, telegram_user_id)
);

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

CREATE INDEX IF NOT EXISTS promo_redemptions_user_idx
  ON promo_redemptions (telegram_user_id, created_at DESC);
