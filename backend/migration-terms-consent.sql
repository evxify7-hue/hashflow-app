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

UPDATE legal_terms
   SET terms_ru = replace(terms_ru, char(92) || 'n', char(10)),
       terms_en = replace(terms_en, char(92) || 'n', char(10)),
       terms_uk = replace(terms_uk, char(92) || 'n', char(10))
 WHERE version = 1
   AND (instr(terms_ru, char(92) || 'n') > 0
     OR instr(terms_en, char(92) || 'n') > 0
     OR instr(terms_uk, char(92) || 'n') > 0);

CREATE TABLE IF NOT EXISTS user_consents (
  telegram_user_id TEXT PRIMARY KEY,
  age_confirmed_at INTEGER NOT NULL,
  terms_version INTEGER NOT NULL,
  accepted_at INTEGER NOT NULL
);
