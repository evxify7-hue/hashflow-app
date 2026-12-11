-- HashFlow_Tap tap mining, missions, gifts and coin settings
CREATE TABLE IF NOT EXISTS mining_accounts (
  telegram_user_id TEXT PRIMARY KEY REFERENCES users(telegram_user_id),
  balance_nano TEXT NOT NULL DEFAULT '0',
  taps_total INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS coin_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO coin_settings (key, value, updated_at)
VALUES ('tap_reward_nano', '10000000', 0);
UPDATE coin_settings SET value = '10000000', updated_at = strftime('%s', 'now')
WHERE key = 'tap_reward_nano';
INSERT OR IGNORE INTO coin_settings (key, value, updated_at)
VALUES ('withdrawal_deadline', '0', 0);
INSERT OR IGNORE INTO coin_settings (key, value, updated_at)
VALUES ('subscription_channel', '', 0);
INSERT OR IGNORE INTO coin_settings (key, value, updated_at)
VALUES ('withdrawal_enabled', '1', 0);
INSERT OR IGNORE INTO coin_settings (key, value, updated_at)
VALUES ('withdrawal_starts_at', '0', 0);
INSERT OR IGNORE INTO coin_settings (key, value, updated_at)
VALUES ('referral_reward_nano', '100000000', 0);

CREATE TABLE IF NOT EXISTS referrals (
  referred_telegram_user_id TEXT PRIMARY KEY,
  referrer_telegram_user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

DROP TRIGGER IF EXISTS referrals_award_bonus;
DROP TRIGGER IF EXISTS rentals_award_referral_bonus;

CREATE TABLE IF NOT EXISTS hfc_referral_awards (
  referred_telegram_user_id TEXT PRIMARY KEY REFERENCES users(telegram_user_id),
  referrer_telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  amount_nano TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TRIGGER IF NOT EXISTS hfc_referrals_award_bonus
AFTER INSERT ON referrals
BEGIN
  INSERT OR IGNORE INTO hfc_referral_awards (
    referred_telegram_user_id, referrer_telegram_user_id, amount_nano, created_at
  )
  SELECT NEW.referred_telegram_user_id,
         NEW.referrer_telegram_user_id,
         COALESCE((SELECT value FROM coin_settings WHERE key = 'referral_reward_nano'), '100000000'),
         NEW.created_at;

  INSERT INTO mining_accounts (telegram_user_id, balance_nano, taps_total, updated_at)
  SELECT NEW.referrer_telegram_user_id,
         COALESCE((SELECT value FROM coin_settings WHERE key = 'referral_reward_nano'), '100000000'),
         0,
         NEW.created_at
  ON CONFLICT(telegram_user_id) DO UPDATE SET
    balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + CAST(
      COALESCE((SELECT value FROM coin_settings WHERE key = 'referral_reward_nano'), '100000000') AS INTEGER)),
    updated_at = NEW.created_at;
END;

CREATE TABLE IF NOT EXISTS mining_missions (
  id TEXT PRIMARY KEY,
  title_ru TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  title_uk TEXT NOT NULL DEFAULT '',
  description_ru TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_uk TEXT NOT NULL DEFAULT '',
  subscription_url TEXT NOT NULL DEFAULT '',
  condition_type TEXT NOT NULL CHECK (condition_type IN ('taps', 'referrals', 'subscription')),
  target INTEGER NOT NULL DEFAULT 1,
  reward_nano TEXT NOT NULL DEFAULT '0',
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS mission_progress (
  telegram_user_id TEXT NOT NULL,
  mission_id TEXT NOT NULL REFERENCES mining_missions(id),
  claimed_at INTEGER,
  PRIMARY KEY (telegram_user_id, mission_id)
);

CREATE TABLE IF NOT EXISTS telegram_gifts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '🎁',
  price_nano TEXT NOT NULL,
  image_url TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS gift_orders (
  id TEXT PRIMARY KEY,
  telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  gift_id TEXT NOT NULL REFERENCES telegram_gifts(id),
  price_nano TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'fulfilled')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS hfc_balance_history (
  telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  balance_nano TEXT NOT NULL,
  recorded_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS hfc_history_user_idx
  ON hfc_balance_history (telegram_user_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS hashflow_news (
  id TEXT PRIMARY KEY,
  title_ru TEXT NOT NULL,
  text_ru TEXT NOT NULL,
  title_en TEXT NOT NULL DEFAULT '',
  text_en TEXT NOT NULL DEFAULT '',
  title_uk TEXT NOT NULL DEFAULT '',
  text_uk TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  published_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS mining_missions_active_idx ON mining_missions(active, sort_order);
CREATE INDEX IF NOT EXISTS gift_orders_status_idx ON gift_orders(status, created_at DESC);
