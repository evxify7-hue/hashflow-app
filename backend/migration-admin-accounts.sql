CREATE TABLE IF NOT EXISTS admin_accounts (
  login TEXT PRIMARY KEY COLLATE NOCASE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS admin_accounts_created_idx
  ON admin_accounts (created_at DESC);