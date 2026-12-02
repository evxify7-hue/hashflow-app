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
  transaction_hash TEXT UNIQUE,
  payment_method TEXT NOT NULL DEFAULT 'ton' CHECK (payment_method IN ('ton', 'balance'))
  , duration_months INTEGER NOT NULL DEFAULT 1
  , original_amount_nano TEXT
  , discount_amount_nano TEXT NOT NULL DEFAULT '0'
  , promo_code TEXT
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
  uptime_tracking_started_at INTEGER NOT NULL,
  ready_at INTEGER,
  provisioning_status TEXT NOT NULL CHECK (
    provisioning_status IN ('waiting_admin', 'ready')
  )
  , duration_months INTEGER NOT NULL DEFAULT 1
  , renewal_count INTEGER NOT NULL DEFAULT 0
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

CREATE TABLE IF NOT EXISTS rental_profit_accruals (
  rental_id TEXT PRIMARY KEY REFERENCES rentals(id),
  credited_through INTEGER NOT NULL,
  accrued_nano TEXT NOT NULL DEFAULT '0',
  updated_at INTEGER NOT NULL
);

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

CREATE TABLE IF NOT EXISTS referrals (
  referred_telegram_user_id TEXT PRIMARY KEY REFERENCES users(telegram_user_id),
  referrer_telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  created_at INTEGER NOT NULL,
  CHECK (referred_telegram_user_id <> referrer_telegram_user_id)
);

CREATE INDEX IF NOT EXISTS referrals_referrer_created_idx
  ON referrals (referrer_telegram_user_id, created_at DESC);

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

CREATE TRIGGER IF NOT EXISTS rentals_award_referral_bonus
AFTER INSERT ON rentals
BEGIN
  INSERT OR IGNORE INTO referral_bonus_awards (
    referred_telegram_user_id, referrer_telegram_user_id, amount_nano, created_at
  )
  SELECT referrals.referred_telegram_user_id,
         referrals.referrer_telegram_user_id,
         '100000000',
         NEW.start_at
    FROM referrals
   WHERE referrals.referred_telegram_user_id = NEW.telegram_user_id;
END;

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

CREATE INDEX IF NOT EXISTS promo_redemptions_user_idx
  ON promo_redemptions (telegram_user_id, created_at DESC);

CREATE TRIGGER IF NOT EXISTS withdrawals_validate_status_transition
BEFORE UPDATE OF status ON withdrawals
WHEN NOT (
  (OLD.status = 'pending' AND NEW.status IN ('approved', 'rejected'))
  OR (OLD.status = 'approved' AND NEW.status = 'paid')
)
BEGIN
  SELECT RAISE(ABORT, 'Invalid withdrawal status transition');
END;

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

CREATE TABLE IF NOT EXISTS archived_computers (
  computer_id TEXT PRIMARY KEY,
  archived_at INTEGER NOT NULL
);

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

CREATE TABLE IF NOT EXISTS legal_terms (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL,
  terms_ru TEXT NOT NULL,
  terms_en TEXT NOT NULL,
  terms_uk TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO legal_terms (
  id, version, terms_ru, terms_en, terms_uk, updated_at
) VALUES (
  1,
  1,
  'Пользовательское соглашение — черновик

1. Для использования сервиса пользователь должен быть не младше 18 лет и иметь право принимать это соглашение.

2. Сервис предоставляет каталог конфигураций компьютеров для аренды. Условия и стоимость аренды показываются в приложении перед оплатой. Срок аренды составляет 30 дней с момента подтверждения платежа.

3. Оплата производится в TON. Переводы в блокчейне обычно необратимы; перед подтверждением пользователь обязан проверить сумму и адрес получателя.

4. Сервис не обещает и не гарантирует прибыль, доходность, доступность конкретного оборудования или результат использования аренды.

5. Пользователь обязуется соблюдать применимое к нему законодательство и не использовать сервис для незаконной деятельности.

Этот пример необходимо проверить и при необходимости изменить в панели администратора до использования сервиса.',
  'User Agreement — draft

1. Users must be at least 18 years old and legally able to accept this agreement.

2. The service provides a catalog of computer configurations for rent. Rental conditions and price are shown in the app before payment. The rental period is 30 days from payment confirmation.

3. Payments are made in TON. Blockchain transfers are generally irreversible; users must check the amount and recipient address before confirming.

4. The service does not promise or guarantee profit, returns, availability of specific equipment, or results from a rental.

5. Users must comply with applicable laws and must not use the service for unlawful activity.

Review and edit this sample in the administrator panel before using the service.',
  'Угода користувача — чернетка

1. Користувачеві має бути не менше 18 років, і він має бути юридично спроможним прийняти цю угоду.

2. Сервіс надає каталог конфігурацій комп’ютерів для оренди. Умови та вартість оренди показуються в застосунку до оплати. Строк оренди становить 30 днів від моменту підтвердження платежу.

3. Оплата здійснюється в TON. Перекази в блокчейні зазвичай незворотні; перед підтвердженням користувач має перевірити суму та адресу отримувача.

4. Сервіс не обіцяє та не гарантує прибуток, дохідність, наявність конкретного обладнання чи результат оренди.

5. Користувач зобов’язується дотримуватися застосовного законодавства та не використовувати сервіс для незаконної діяльності.

Перевірте та за потреби змініть цей приклад у панелі адміністратора до використання сервісу.',
  0
);

CREATE TABLE IF NOT EXISTS user_consents (
  telegram_user_id TEXT PRIMARY KEY,
  age_confirmed_at INTEGER NOT NULL,
  terms_version INTEGER NOT NULL,
  accepted_at INTEGER NOT NULL
);
