UPDATE legal_terms
   SET terms_ru = terms_en
 WHERE id = 1;

UPDATE mining_missions
   SET title_ru = COALESCE(NULLIF(title_en, ''), NULLIF(title_uk, ''), ''),
       description_ru = COALESCE(NULLIF(description_en, ''), NULLIF(description_uk, ''), '');

UPDATE hashflow_news
   SET title_ru = COALESCE(NULLIF(title_en, ''), NULLIF(title_uk, ''), ''),
       text_ru = COALESCE(NULLIF(text_en, ''), NULLIF(text_uk, ''), '');

UPDATE custom_computers
   SET description_ru = COALESCE(NULLIF(description_en, ''), NULLIF(description_uk, ''), '');

UPDATE computer_overrides
   SET description_ru = COALESCE(NULLIF(description_en, ''), NULLIF(description_uk, ''), '');

UPDATE user_notification_preferences
   SET language = 'en'
 WHERE language NOT IN ('en', 'uk');

DELETE FROM telegram_notification_outbox;
