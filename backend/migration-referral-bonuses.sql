CREATE TABLE IF NOT EXISTS referral_bonus_awards (
  referred_telegram_user_id TEXT PRIMARY KEY REFERENCES referrals(referred_telegram_user_id),
  referrer_telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  amount_nano TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS referral_bonus_awards_referrer_idx
  ON referral_bonus_awards (referrer_telegram_user_id, created_at DESC);

CREATE TRIGGER IF NOT EXISTS referral_bonus_awards_credit_balance
AFTER INSERT ON referral_bonus_awards
BEGIN
  UPDATE users
     SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + CAST(NEW.amount_nano AS INTEGER))
   WHERE telegram_user_id = NEW.referrer_telegram_user_id;

  INSERT INTO balance_events (
    id, telegram_user_id, previous_balance_nano, new_balance_nano, created_at
  )
  SELECT 'referral-bonus-' || NEW.referred_telegram_user_id,
         telegram_user_id,
         printf('%d', CAST(balance_nano AS INTEGER) - CAST(NEW.amount_nano AS INTEGER)),
         balance_nano, NEW.created_at
    FROM users WHERE telegram_user_id = NEW.referrer_telegram_user_id;
END;

CREATE TRIGGER IF NOT EXISTS referrals_award_bonus
AFTER INSERT ON referrals
BEGIN
  INSERT INTO referral_bonus_awards (
    referred_telegram_user_id, referrer_telegram_user_id, amount_nano, created_at
  ) VALUES (
    NEW.referred_telegram_user_id, NEW.referrer_telegram_user_id, '100000000', NEW.created_at
  );
END;

INSERT OR IGNORE INTO referral_bonus_awards (
  referred_telegram_user_id, referrer_telegram_user_id, amount_nano, created_at
)
SELECT referred_telegram_user_id, referrer_telegram_user_id, '100000000', created_at
  FROM referrals;
