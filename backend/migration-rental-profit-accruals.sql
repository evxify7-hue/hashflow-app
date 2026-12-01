CREATE TABLE IF NOT EXISTS rental_profit_accruals (
  rental_id TEXT PRIMARY KEY REFERENCES rentals(id),
  credited_through INTEGER NOT NULL,
  accrued_nano TEXT NOT NULL DEFAULT '0',
  updated_at INTEGER NOT NULL
);
