# HashFlow — Telegram Mini App

The static frontend is hosted at `https://evxify7-hue.github.io/hashflow-app/`. It supports Russian, English, and Ukrainian, and the catalog contains 20 computer configurations. The catalog's "Popular" filter highlights selected built-in configurations as curated recommendations; it is not based on usage analytics. Catalog search covers model names and specifications, sorting includes price and manually entered daily profitability, and favorites are saved locally in the current browser.

## Current deployment

- Cloudflare Worker: `https://hashflow-api.evxify7-hashflow.workers.dev`
- Cloudflare D1 database `hashflow-db` is created and its schema is applied.
- Mainnet secrets are configured in Cloudflare; their values are never stored in this repository.
- `config.js` points the frontend to the Worker. Publish the frontend files below to GitHub Pages before accepting orders.
- Set the bot's Mini App URL in BotFather to `https://evxify7-hue.github.io/hashflow-app/`.
- The referral link uses the bot's **Main Mini App** deep-link format. Configure that Main Mini App in BotFather to the same URL; Telegram then includes the `startapp` referral code in signed Mini App data.

## What the payment flow does

- The user opens the Mini App in Telegram, selects a computer, then chooses TON Connect or their in-app balance.
- TON wallet orders are priced by the Worker using the server-side catalog and verified against the incoming TON transaction through Toncenter.
- In-app balance orders are priced and charged by the Worker. A D1 transaction creates the paid order, debits the balance, records the balance event, and creates the rental atomically; insufficient funds reject the whole transaction.
- An order is paid only when the receiving address, exact nanoTON amount, unique order comment, transaction success, and finality match.
- Once confirmed, the paid rental is recorded for 30 days starting at the transaction time. It appears in the user's dashboard as awaiting manual computer setup.
- An administrator prepares the computer and marks the rental ready in `admin.html`.
- On authenticated Mini App visits, the Worker records the Telegram user and displays an internal TON-denominated balance. Admin balance changes and withdrawal reservations/refunds are recorded in `balance_events`; this balance is not an on-chain wallet balance.
- Every user gets a Telegram Mini App referral link (`https://t.me/hashfloww_bot?startapp=ref_<telegram-id>`). The Worker records a referred user once after they open the app through the link and consent. The referrer receives one 0.1 TON internal-balance bonus only after the referred user completes their first paid computer rental. Repeat rentals and self-referrals do not create extra bonuses. Bonuses already credited under the previous referral rule remain credited and are not clawed back. Total bonuses are shown in the referral section, which also links to the withdrawal form.
- Users can submit a TON withdrawal request (minimum 15 TON; one request every 7 days). The requested amount is reserved from the internal balance. An administrator can approve or reject it; rejection refunds the balance. Approval does not send TON automatically: the administrator must transfer it manually and then mark the request as paid.
- Administrators can view all recorded users (loaded in pages), follow Telegram profile links when a username is available, set internal balances, and edit every built-in or custom computer in `admin.html`. Computer edits persist in D1 and the Worker uses the updated price for new orders. The admin may enter a manually estimated daily TON profitability for each computer; it is displayed in the public catalog as an estimate and is not guaranteed.
- The user dashboard combines daily estimates for current rentals and plots a seven-day income projection, stopping each estimate when its rental expires. The chart starts at actually accrued rental income; projected earnings are estimates, not guaranteed returns or historical mining telemetry.
- Computers can be archived and restored from the admin catalog without deleting rental history. Archived built-in computers are excluded from the public catalog and new server-side orders are rejected; custom computers are deactivated in place.
- The admin dashboard summarizes all registered users, users active in the past 30 days, active paid rentals, and active rentals marked ready or awaiting setup. "Ready" is an administrator-provided rental status only: hardware and mining telemetry are not integrated, so actual miner operation cannot be verified.
- The user's 30-day uptime estimate counts paid rental time after an administrator marks the computer ready. It does not detect or subtract real hardware or network outages.
- On the first authenticated Mini App visit, users must confirm that they are at least 18 and accept the current user agreement. Accepted consent is recorded per Telegram account; editing the agreement increments its version and requires users to accept it again. Administrators can edit Russian, English, and Ukrainian agreement text in the admin panel.
- The default agreement text is an editable draft, not legal advice. Review and adapt it for the service and applicable jurisdiction before relying on it.

The app does not connect to physical PCs or GPU infrastructure, provision machine access, or calculate or verify each computer's profitability. Displayed daily profitability is entered manually; the dashboard only sums these estimates and projects them over active rental periods. The administrator must fulfill each rental separately. TON transfers are irreversible; test the flow with testnet before enabling mainnet payments.

## Feature suite migrations

Before enabling multi-month rentals or promo codes on an existing deployment, apply `backend/migration-feature-suite.sql` to the D1 database. The migration adds rental duration fields, promo code storage and promo redemption history.

## Deploy the backend

The backend is in `backend/`. It uses Cloudflare Workers and D1. Cloudflare offers free usage quotas, but check current limits and the Toncenter API plan before accepting payments.

1. Install Node.js/npm and sign in to the Cloudflare account:

   ```sh
   npx wrangler login
   ```

2. The production D1 database ID is already configured in `backend/wrangler.toml`. To recreate the database schema on a fresh setup:

   ```sh
   npx wrangler d1 execute hashflow-db --remote --file=./schema.sql
   ```

   For the existing production database, apply the migrations before deploying an updated Worker:

   ```sh
   cd backend
   npx wrangler d1 execute hashflow-db --remote --file=./migration-admin-tools.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-admin-catalog.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-computer-profitability.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-terms-consent.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-referrals-withdrawals.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-referral-bonuses.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-referral-first-rental.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-archived-computers.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-balance-rental-payments.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-rental-profit-accruals.sql
   npx wrangler d1 execute hashflow-db --remote --file=./migration-rental-uptime.sql
   ```

3. Obtain credentials only if setting up a new Cloudflare environment:
   - In [@BotFather](https://t.me/BotFather), use `/mybots`, select your bot, and open **API Token**. If the bot does not exist yet, use `/newbot`.
   - In [@toncenter](https://t.me/toncenter), choose **Manage API Keys** → keep the Free plan or choose another plan → **Create API Key**. Create a key for Mainnet.
   - Use your public TON receiving address for `TON_RECEIVER`. For `ADMIN_SECRET`, generate a unique random value and save it in a password manager.

4. Add secrets directly to Cloudflare. Never put them in frontend files, GitHub, or chat. Run the helper from a terminal; it hides each value while you type and sends it directly to Wrangler:

   ```sh
   bash setup-secrets.sh
   ```

   Choose a unique, randomly generated `ADMIN_SECRET` and save it in your password manager. The script does not display or save the secret values locally.

5. Deploy or update:

   ```sh
   npx wrangler deploy
   ```

6. If the Worker URL changes, update `apiBaseUrl` in the root `config.js`. Do not add a trailing path.

The Worker is configured for TON mainnet (`-239`). To test first, change `TON_NETWORK` in `backend/wrangler.toml` to `-3` and set `TONCENTER_API_URL` to `https://testnet.toncenter.com/api/v3`; use a testnet API key and a testnet receiving wallet. Do not test by sending real TON.

## Publish the frontend

Upload the root frontend files to the existing `main` branch in GitHub:

- `index.html`, `app.js`, `catalog-data.js`, `styles.css`
- `config.js`, `tonconnect-manifest.json`, `icon.svg`
- `admin.html`, `admin.js`, `terms.html`, `terms.js`

GitHub Pages should publish from `main` / `/(root)`. The TON Connect manifest must be reachable at `https://evxify7-hue.github.io/hashflow-app/tonconnect-manifest.json`. Open the site from the Telegram bot; direct browser visits do not have valid Telegram authentication data and cannot create orders.

The admin page is `https://evxify7-hue.github.io/hashflow-app/admin.html`. It requires `ADMIN_SECRET`, which is sent to the Worker over HTTPS and kept only in the open page's memory. Do not share that secret. A user must open the Mini App at least once before appearing in the administrator's user list; then an admin can set the internal TON balance. Users without Telegram usernames are shown by ID without a public profile link. The admin can edit computer prices, specifications, and manually entered estimated daily profitability; the catalog labels profitability as an estimate, not guaranteed earnings. Price updates affect new orders only. Withdrawal requests appear in the admin panel; sending TON remains a manual action.

## Local preview

From the project folder:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Real payment processing requires HTTPS, a deployed Worker, the D1 database, Telegram, and Toncenter configuration.
