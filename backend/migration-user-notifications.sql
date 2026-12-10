CREATE TABLE IF NOT EXISTS user_notification_preferences (
  telegram_user_id TEXT PRIMARY KEY REFERENCES users(telegram_user_id),
  enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)),
  language TEXT NOT NULL DEFAULT 'ru' CHECK (language IN ('ru', 'en', 'uk')),
  timezone TEXT NOT NULL DEFAULT 'UTC',
  last_notification_at INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS telegram_notification_outbox (
  id TEXT PRIMARY KEY,
  telegram_user_id TEXT NOT NULL REFERENCES users(telegram_user_id),
  message_text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS telegram_notification_outbox_due_idx
  ON telegram_notification_outbox (next_attempt_at, created_at);