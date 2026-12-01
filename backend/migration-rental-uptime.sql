ALTER TABLE rentals
  ADD COLUMN uptime_tracking_started_at INTEGER NOT NULL DEFAULT 0;

ALTER TABLE rentals
  ADD COLUMN ready_at INTEGER;

UPDATE rentals
   SET uptime_tracking_started_at = CAST(strftime('%s', 'now') AS INTEGER),
       ready_at = CASE
         WHEN provisioning_status = 'ready' THEN CAST(strftime('%s', 'now') AS INTEGER)
         ELSE NULL
       END;
