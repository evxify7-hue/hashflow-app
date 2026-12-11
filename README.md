# HashFlow_Tap — Telegram Mini App

HashFlow_Tap is a Telegram tap-mining game. Users press the animated main button to earn 0.1 in-app HFC by default. HFC is an internal game unit, not a standalone blockchain token. The administrator can change the reward, deadlines, missions, gifts and prices.

## Concept

- Animated tap-mining on the main screen
- HFC in-app balance with 8-decimal precision
- Missions with tap, referral and subscription conditions
- Telegram gift exchange for HFC
- Gift exchange approval or rejection by the administrator
- TON withdrawal requests with admin approval and manual payout
- Admin-configurable withdrawal deadline
- Russian, English and Ukrainian agreement support

## BotFather copy

Short descriptions (set the matching language in BotFather):

- RU: `HashFlow_Tap — Telegram-игра с заданиями, внутренними HFC и подарками.`
- EN: `HashFlow_Tap — a Telegram game with missions, in-app HFC points and gifts.`
- UK: `HashFlow_Tap — гра в Telegram із завданнями, внутрішніми HFC та подарунками.`

Welcome messages:

- RU: `Добро пожаловать в HashFlow_Tap! Выполняйте задания, приглашайте друзей и используйте внутренние HFC в доступных функциях приложения. Условия подарков и вывода показаны в приложении.`
- EN: `Welcome to HashFlow_Tap! Complete missions, invite friends, and use in-app HFC in available features. Gift and withdrawal terms are shown in the app.`
- UK: `Ласкаво просимо до HashFlow_Tap! Виконуйте завдання, запрошуйте друзів і використовуйте внутрішні HFC у доступних функціях застосунку. Умови подарунків і виведення наведені в застосунку.`

## Deploy D1 migrations

Apply all existing base migrations required by your database, then apply the new HashFlow_Tap mining migration:

```sh
cd backend
npx wrangler d1 execute hashflow-db --remote --file=./migration-hashflow-mining.sql
npx wrangler d1 execute hashflow-db --remote --file=./migration-admin-accounts.sql
npx wrangler d1 execute hashflow-db --remote --file=./migration-user-notifications.sql
npx wrangler d1 execute hashflow-db --remote --file=./migration-terms-consent.sql
npx wrangler d1 execute hashflow-db --remote --file=./migration-terms-hashflow-tap.sql
npx wrangler deploy
```

For an existing database created before per-mission subscription links, apply `migration-mission-subscription-url.sql` once before deploying.

## Admin access

Keep the existing `ADMIN_SECRET` Cloudflare Worker secret. The owner enters that same secret to create admin accounts; owner and admin sessions receive different HMAC-signed role tokens derived from it. Admin accounts are stored in D1 with salted PBKDF2 password hashes.

Telegram notifications are disabled by default. Users can opt in from Settings; gift status, referral milestones, and newly activated missions are queued in D1 and delivered by the five-minute Worker cron. Delivery observes the user's local quiet hours (22:00–08:00) and sends at most one message per 15 minutes. Run the admin-account, notification, and terms migrations before deploying the Worker. `migration-terms-hashflow-tap.sql` updates agreement text to version 6 and prompts users to accept the current terms again. The agreement is a product draft, not legal advice; have local counsel review it before relying on it.

## Main API routes

- `GET /api/mining` — balance, mission progress, gifts and exchange history
- `POST /api/mining/tap` — add the configured tap reward
- `POST /api/missions/:id/claim` — claim a completed mission
- `POST /api/gifts/:id/exchange` — reserve HFC and create a gift request
- `GET /api/admin/missions` and `POST /api/admin/missions` — manage missions
- `GET /api/admin/gifts` and `POST /api/admin/gifts` — manage gift catalog and prices
- `GET /api/admin/gift-orders` — review gift exchanges
- `POST /api/admin/gift-orders/:id/approve|reject|fulfilled` — process gift exchanges
- `POST /api/admin/coin-settings` — set tap reward and withdrawal deadline
- `GET /api/admin/withdrawals` and withdrawal action routes — process withdrawals

Set `apiBaseUrl` in `config.js` to the deployed HTTPS Worker URL.

## Local preview

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Telegram authentication and consent are required for live balance operations. The admin page is `http://localhost:8000/admin.html` when running locally.
