CREATE TABLE IF NOT EXISTS referrals (
  referred_telegram_user_id TEXT PRIMARY KEY REFERENCES users(telegram_user_id),
  referrer_telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  created_at INTEGER NOT NULL,
  CHECK (referred_telegram_user_id <> referrer_telegram_user_id)
);

CREATE INDEX IF NOT EXISTS referrals_referrer_created_idx
  ON referrals (referrer_telegram_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS withdrawals (
  id TEXT PRIMARY KEY,
  telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  amount_nano TEXT NOT NULL,
  wallet_address TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'paid')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS withdrawals_user_created_idx
  ON withdrawals (telegram_user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS withdrawals_status_created_idx
  ON withdrawals (status, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS withdrawals_one_pending_per_user
  ON withdrawals (telegram_user_id) WHERE status = 'pending';

CREATE TRIGGER IF NOT EXISTS withdrawals_check_balance
BEFORE INSERT ON withdrawals
WHEN CAST((SELECT balance_nano FROM users
            WHERE telegram_user_id = NEW.telegram_user_id) AS INTEGER)
     < CAST(NEW.amount_nano AS INTEGER)
BEGIN
  SELECT RAISE(ABORT, 'Insufficient withdrawal balance');
END;

CREATE TRIGGER IF NOT EXISTS withdrawals_check_weekly_limit
BEFORE INSERT ON withdrawals
WHEN EXISTS (
  SELECT 1 FROM withdrawals
   WHERE telegram_user_id = NEW.telegram_user_id
     AND created_at >= NEW.created_at - 604800
)
BEGIN
  SELECT RAISE(ABORT, 'Withdrawal limit is one request per week');
END;

CREATE TRIGGER IF NOT EXISTS withdrawals_debit_balance
AFTER INSERT ON withdrawals
BEGIN
  UPDATE users
     SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) - CAST(NEW.amount_nano AS INTEGER))
   WHERE telegram_user_id = NEW.telegram_user_id;

  INSERT INTO balance_events (
    id, telegram_user_id, previous_balance_nano, new_balance_nano, created_at
  )
  SELECT 'withdrawal-debit-' || NEW.id, telegram_user_id,
         printf('%d', CAST(balance_nano AS INTEGER) + CAST(NEW.amount_nano AS INTEGER)),
         balance_nano, NEW.created_at
    FROM users WHERE telegram_user_id = NEW.telegram_user_id;
END;

CREATE TRIGGER IF NOT EXISTS withdrawals_refund_rejected
AFTER UPDATE OF status ON withdrawals
WHEN OLD.status = 'pending' AND NEW.status = 'rejected'
BEGIN
  UPDATE users
     SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + CAST(NEW.amount_nano AS INTEGER))
   WHERE telegram_user_id = NEW.telegram_user_id;

  INSERT INTO balance_events (
    id, telegram_user_id, previous_balance_nano, new_balance_nano, created_at
  )
  SELECT 'withdrawal-refund-' || NEW.id, telegram_user_id,
         printf('%d', CAST(balance_nano AS INTEGER) - CAST(NEW.amount_nano AS INTEGER)),
         balance_nano, NEW.updated_at
    FROM users WHERE telegram_user_id = NEW.telegram_user_id;
END;

CREATE TRIGGER IF NOT EXISTS withdrawals_validate_status_transition
BEFORE UPDATE OF status ON withdrawals
WHEN NOT (
  (OLD.status = 'pending' AND NEW.status IN ('approved', 'rejected'))
  OR (OLD.status = 'approved' AND NEW.status = 'paid')
)
BEGIN
  SELECT RAISE(ABORT, 'Invalid withdrawal status transition');
END;
