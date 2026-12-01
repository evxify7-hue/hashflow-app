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
  color TEXT NOT NULL
);
