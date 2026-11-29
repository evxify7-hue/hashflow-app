DROP TRIGGER IF EXISTS referrals_award_bonus;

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

INSERT OR IGNORE INTO referral_bonus_awards (
  referred_telegram_user_id, referrer_telegram_user_id, amount_nano, created_at
)
SELECT referrals.referred_telegram_user_id,
       referrals.referrer_telegram_user_id,
       '100000000',
       MIN(rentals.start_at)
  FROM referrals
  JOIN rentals
    ON rentals.telegram_user_id = referrals.referred_telegram_user_id
 GROUP BY referrals.referred_telegram_user_id, referrals.referrer_telegram_user_id;
