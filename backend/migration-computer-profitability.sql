ALTER TABLE custom_computers
  ADD COLUMN daily_profit_ton TEXT NOT NULL DEFAULT '0';

ALTER TABLE computer_overrides
  ADD COLUMN daily_profit_ton TEXT NOT NULL DEFAULT '0';
