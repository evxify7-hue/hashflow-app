ALTER TABLE orders
  ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'ton'
  CHECK (payment_method IN ('ton', 'balance'));

CREATE TRIGGER IF NOT EXISTS orders_balance_check
BEFORE INSERT ON orders
WHEN NEW.payment_method = 'balance'
 AND CAST(COALESCE((
   SELECT balance_nano FROM users WHERE telegram_user_id = NEW.telegram_user_id
 ), '0') AS INTEGER) < CAST(NEW.amount_nano AS INTEGER)
BEGIN
  SELECT RAISE(ABORT, 'Insufficient app balance');
END;

CREATE TRIGGER IF NOT EXISTS orders_balance_debit
AFTER INSERT ON orders
WHEN NEW.payment_method = 'balance'
BEGIN
  UPDATE users
     SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) - CAST(NEW.amount_nano AS INTEGER))
   WHERE telegram_user_id = NEW.telegram_user_id;

  INSERT INTO balance_events (
    id, telegram_user_id, previous_balance_nano, new_balance_nano, created_at
  )
  SELECT 'rental-payment-' || NEW.id,
         telegram_user_id,
         printf('%d', CAST(balance_nano AS INTEGER) + CAST(NEW.amount_nano AS INTEGER)),
         balance_nano, NEW.created_at
    FROM users WHERE telegram_user_id = NEW.telegram_user_id;
END;
