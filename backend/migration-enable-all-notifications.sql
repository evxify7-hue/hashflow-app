UPDATE user_notification_preferences
   SET enabled = 1,
       updated_at = strftime('%s', 'now')
 WHERE enabled <> 1;

INSERT OR IGNORE INTO user_notification_preferences (
  telegram_user_id, enabled, language, timezone, last_notification_at, updated_at
)
SELECT telegram_user_id, 1, 'en', 'UTC', 0, strftime('%s', 'now')
  FROM users;
