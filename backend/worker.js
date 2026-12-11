const PRICE_TON = {
  "pc-01": "2.4",
  "pc-02": "4.5",
  "pc-03": "3.9",
  "pc-04": "5.9",
  "pc-05": "8.5",
  "pc-06": "16",
  "pc-07": "19",
  "pc-08": "22",
  "pc-09": "29",
  "pc-10": "59",
  "pc-11": "3.2",
  "pc-12": "7.2",
  "pc-13": "10",
  "pc-14": "27",
  "pc-15": "36",
  "pc-16": "43",
  "pc-17": "72",
  "pc-18": "79",
  "pc-19": "95",
  "pc-20": "129",
};

const ORDER_LIFETIME_SECONDS = 20 * 60;
const ORDER_SETTLEMENT_GRACE_SECONDS = 60 * 60;
const RENTAL_LIFETIME_SECONDS = 30 * 24 * 60 * 60;
const encoder = new TextEncoder();
const CUSTOM_COMPUTER_COLORS = new Set([
  "neon-violet",
  "neon-cyan",
  "neon-lime",
  "neon-fuchsia",
  "neon-pink",
  "neon-teal",
  "neon-blue",
  "neon-amber",
  "neon-mint",
  "neon-orange",
]);

function json(data, status = 200, origin = "") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Telegram-Init-Data, Authorization",
      "Vary": "Origin",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function isAllowedOrigin(request, env) {
  const origin = request.headers.get("Origin");
  if (origin === "http://localhost:8000" || origin === "http://127.0.0.1:8000") {
    return origin;
  }
  return origin && origin === env.APP_ORIGIN ? origin : "";
}

function corsPreflight(request, env) {
  const origin = isAllowedOrigin(request, env);
  if (!origin) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Telegram-Init-Data, Authorization",
      "Access-Control-Max-Age": "600",
      "Vary": "Origin",
    },
  });
}

function bytesToHex(bytes) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function crc16Xmodem(bytes) {
  let crc = 0;
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

function normalizeTonAddress(address) {
  if (typeof address !== "string") return null;
  const rawMatch = /^(-?\d+):([0-9a-f]{64})$/i.exec(address);
  if (rawMatch) return `${Number(rawMatch[1])}:${rawMatch[2].toLowerCase()}`;

  const normalizedBase64 = address.replace(/-/g, "+").replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]{48}$/.test(normalizedBase64)) return null;
  let decoded;
  try {
    decoded = Uint8Array.from(atob(normalizedBase64), (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
  if (decoded.length !== 36) return null;
  const expectedCrc = (decoded[34] << 8) | decoded[35];
  if (crc16Xmodem(decoded.subarray(0, 34)) !== expectedCrc) return null;
  const workchain = decoded[1] > 127 ? decoded[1] - 256 : decoded[1];
  return `${workchain}:${bytesToHex(decoded.subarray(2, 34))}`;
}

function toNano(ton) {
  const [whole, fraction = ""] = ton.split(".");
  return (BigInt(whole) * 1_000_000_000n + BigInt(fraction.padEnd(9, "0"))).toString();
}

function nanoToTon(value) {
  const nano = BigInt(String(value));
  const whole = nano / 1_000_000_000n;
  const fraction = (nano % 1_000_000_000n).toString().padStart(9, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

async function accrueRentalProfits(userId, env, now) {
  const { results: rentals } = await env.DB.prepare(
    `SELECT id, computer_id, start_at, end_at
       FROM rentals
      WHERE telegram_user_id = ? AND provisioning_status = 'ready'
        AND start_at < ? AND end_at > start_at`,
  ).bind(userId, now).all();
  if (rentals.length === 0) return;

  const [{ results: overrides }, { results: customs }, { results: ledgers }] = await Promise.all([
    env.DB.prepare(
      "SELECT id, daily_profit_ton FROM computer_overrides",
    ).all(),
    env.DB.prepare(
      "SELECT id, daily_profit_ton FROM custom_computers WHERE active = 1",
    ).all(),
    env.DB.prepare(
      `SELECT rental_id, credited_through, accrued_nano
         FROM rental_profit_accruals
        WHERE rental_id IN (${rentals.map(() => "?").join(",")})`,
    ).bind(...rentals.map((rental) => rental.id)).all(),
  ]);

  const rates = new Map();
  overrides.forEach((item) => rates.set(item.id, item.daily_profit_ton || "0"));
  customs.forEach((item) => {
    if (!rates.has(item.id)) rates.set(item.id, item.daily_profit_ton || "0");
  });
  const ledgerByRental = new Map(ledgers.map((ledger) => [ledger.rental_id, ledger]));
  const statements = [];

  for (const rental of rentals) {
    const ledger = ledgerByRental.get(rental.id);
    const creditedThrough = ledger?.credited_through ?? rental.start_at;
    const effectiveEnd = Math.min(now, rental.end_at);
    const elapsedDays = Math.floor((effectiveEnd - creditedThrough) / (24 * 60 * 60));
    if (elapsedDays <= 0) continue;

    const rate = rates.get(rental.computer_id) || "0";
    if (!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,9})?$/.test(rate)) continue;
    let amountNano;
    try {
      amountNano = (BigInt(toNano(rate)) * BigInt(elapsedDays)).toString();
    } catch {
      continue;
    }
    if (amountNano === "0") continue;

    const newCreditedThrough = creditedThrough + elapsedDays * 24 * 60 * 60;
    const previousAccrued = ledger?.accrued_nano || "0";
    const newAccrued = (BigInt(previousAccrued) + BigInt(amountNano)).toString();
    statements.push(
      env.DB.prepare(
        `INSERT INTO balance_events (
           id, telegram_user_id, previous_balance_nano, new_balance_nano, created_at
         )
         SELECT 'rental-profit-' || ? || '-' || ?, telegram_user_id,
                balance_nano,
                printf('%d', CAST(balance_nano AS INTEGER) + CAST(? AS INTEGER)),
                ?
           FROM users WHERE telegram_user_id = ?`,
      ).bind(rental.id, newCreditedThrough, amountNano, now, userId),
      env.DB.prepare(
        `UPDATE users
            SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + CAST(? AS INTEGER))
          WHERE telegram_user_id = ?`,
      ).bind(amountNano, userId),
      env.DB.prepare(
        `INSERT INTO rental_profit_accruals
           (rental_id, credited_through, accrued_nano, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(rental_id) DO UPDATE SET
           credited_through = excluded.credited_through,
           accrued_nano = excluded.accrued_nano,
           updated_at = excluded.updated_at`,
      ).bind(rental.id, newCreditedThrough, newAccrued, now),
    );
  }
  if (statements.length > 0) await env.DB.batch(statements);
}

function safeEqual(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}

const ADMIN_PASSWORD_ITERATIONS = 120000;

function hexToBytes(value) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(value)) return null;
  return Uint8Array.from(value.match(/.{2}/g), (byte) => Number.parseInt(byte, 16));
}

async function hashAdminPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ADMIN_PASSWORD_ITERATIONS },
    key,
    256,
  );
  return new Uint8Array(bits);
}

async function hmacSha256(keyBytes, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

async function authenticateTelegram(request, env) {
  if (!env.BOT_TOKEN) throw new Error("Telegram authentication is not configured.");
  const rawData = request.headers.get("X-Telegram-Init-Data");
  if (!rawData || rawData.length > 8192) throw new Error("Open this app from its Telegram bot.");

  const params = new URLSearchParams(rawData);
  const values = [...params.entries()];
  if (new Set(values.map(([key]) => key)).size !== values.length) {
    throw new Error("Invalid Telegram authentication data.");
  }
  const hash = params.get("hash");
  const authDate = Number(params.get("auth_date"));
  if (!hash || !/^[0-9a-f]{64}$/i.test(hash) || !Number.isInteger(authDate)) {
    throw new Error("Invalid Telegram authentication data.");
  }
  const now = Math.floor(Date.now() / 1000);
  if (authDate > now + 60 || now - authDate > 3600) {
    throw new Error("Telegram session expired. Reopen the Mini App.");
  }

  const dataCheckString = values
    .filter(([key]) => key !== "hash")
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("\n");
  const secretKey = await hmacSha256(encoder.encode("WebAppData"), env.BOT_TOKEN);
  const calculatedHash = await hmacSha256(secretKey, dataCheckString);
  const suppliedHash = Uint8Array.from(hash.match(/.{2}/g), (byte) => Number.parseInt(byte, 16));
  if (!safeEqual(calculatedHash, suppliedHash)) {
    throw new Error("Telegram authentication could not be verified.");
  }

  let user;
  try {
    user = JSON.parse(params.get("user") || "");
  } catch {
    throw new Error("Telegram user data is invalid.");
  }
  if (!user || !Number.isSafeInteger(user.id)) throw new Error("Telegram user data is invalid.");
  return {
    id: String(user.id),
    username: typeof user.username === "string" ? user.username.slice(0, 64) : null,
    firstName: typeof user.first_name === "string" ? user.first_name.slice(0, 128) : null,
    lastName: typeof user.last_name === "string" ? user.last_name.slice(0, 128) : null,
    startParam: params.get("start_param")?.slice(0, 512) || null,
  };
}

function validTonAmount(value, allowZero = false) {
  if (typeof value !== "string") return false;
  const amount = value.trim();
  if (!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,9})?$/.test(amount)) return false;
  try {
    const nano = BigInt(toNano(amount));
    return allowZero ? nano >= 0n : nano > 0n;
  } catch {
    return false;
  }
}

function boundedText(value, maxLength) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text && text.length <= maxLength ? text : null;
}

const ADMIN_SESSION_TTL_SECONDS = 12 * 60 * 60;

async function createAdminSession(role, env) {
  const expiresAt = Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS;
  const payload = `${role}.${expiresAt}.${crypto.randomUUID()}`;
  const signature = await hmacSha256(encoder.encode(env.ADMIN_SECRET), payload);
  return `${payload}.${bytesToHex(signature)}`;
}

async function getAdminRole(request, env) {
  const authorization = request.headers.get("Authorization");
  if (!env.ADMIN_SECRET || !authorization?.startsWith("Bearer ")) return null;
  const tokenParts = authorization.slice("Bearer ".length).split(".");
  if (tokenParts.length !== 4 || !["owner", "admin"].includes(tokenParts[0])) return null;
  const [role, expiryText, nonce, signatureHex] = tokenParts;
  const expiresAt = Number(expiryText);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now
    || expiresAt > now + ADMIN_SESSION_TTL_SECONDS + 60
    || !/^[0-9a-f-]{36}$/i.test(nonce)) return null;
  const suppliedSignature = hexToBytes(signatureHex);
  if (!suppliedSignature) return null;
  const payload = `${role}.${expiryText}.${nonce}`;
  const expectedSignature = await hmacSha256(encoder.encode(env.ADMIN_SECRET), payload);
  return safeEqual(expectedSignature, suppliedSignature) ? role : null;
}

async function getAdminAuth(request, env) {
  return (await getAdminRole(request, env)) !== null;
}

async function getOwnerAuth(request, env) {
  return (await getAdminRole(request, env)) === "owner";
}

const TELEGRAM_NOTIFICATION_INTERVAL_SECONDS = 15 * 60;
const TELEGRAM_NOTIFICATION_MESSAGES = {
  ru: {
    referral: "🎉 По вашей ссылке пришли {count} друзей. Новую карточку достижения можно отправить из раздела «Друзья».",
    "referral-first": "🎉 По вашей ссылке пришёл первый друг. Поделитесь карточкой достижения из раздела «Друзья».",
    mission: "🆕 Новая миссия в HashFlow_Tap: {title}. Открыть: {url}",
    "gift-approved": "🎁 Заявка на подарок «{title}» одобрена.",
    "gift-rejected": "Заявка на подарок «{title}» отклонена. HFC возвращены на баланс.",
    "gift-fulfilled": "🎁 Подарок «{title}» отмечен как выданный.",
  },
  en: {
    referral: "🎉 {count} friends joined through your link. Share your new achievement card from the Friends tab.",
    "referral-first": "🎉 Your first friend joined through your link. Share your achievement card from the Friends tab.",
    mission: "🆕 New HashFlow_Tap mission: {title}. Open: {url}",
    "gift-approved": "🎁 Your request for “{title}” was approved.",
    "gift-rejected": "Your request for “{title}” was declined. HFC has been returned to your balance.",
    "gift-fulfilled": "🎁 Your “{title}” gift is marked as fulfilled.",
  },
  uk: {
    referral: "🎉 За вашим посиланням прийшли {count} друзів. Нову картку досягнення можна надіслати з розділу «Друзі».",
    "referral-first": "🎉 За вашим посиланням приєднався перший друг. Поділіться карткою досягнення з розділу «Друзі».",
    mission: "🆕 Нова місія в HashFlow_Tap: {title}. Відкрити: {url}",
    "gift-approved": "🎁 Заявку на подарунок «{title}» схвалено.",
    "gift-rejected": "Заявку на подарунок «{title}» відхилено. HFC повернено на баланс.",
    "gift-fulfilled": "🎁 Подарунок «{title}» позначено як виданий.",
  },
};

function notificationAppUrl(env) {
  return `https://t.me/${env.BOT_USERNAME || "hashfloww_bot"}?startapp`;
}

function normalizeNotificationTimeZone(value) {
  if (typeof value !== "string" || value.length > 64) return "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value }).format();
    return value;
  } catch {
    return "UTC";
  }
}

function isNotificationQuietHours(timeZone, now) {
  try {
    const hour = Number(new Intl.DateTimeFormat("en-US", {
      timeZone: normalizeNotificationTimeZone(timeZone),
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date(now * 1000)));
    return hour >= 22 || hour < 8;
  } catch {
    return true;
  }
}

function buildNotificationMessage(language, type, values = {}, env) {
  const template = TELEGRAM_NOTIFICATION_MESSAGES[language]?.[type]
    || TELEGRAM_NOTIFICATION_MESSAGES.ru[type];
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    if (key === "url") return notificationAppUrl(env);
    return String(values[key] ?? "");
  });
}

async function enqueueUserNotification(env, telegramUserId, type, values = {}, now = Math.floor(Date.now() / 1000)) {
  const preference = await env.DB.prepare(
    "SELECT enabled, language FROM user_notification_preferences WHERE telegram_user_id = ?",
  ).bind(telegramUserId).first();
  if (Number(preference?.enabled) !== 1) return false;
  const message = buildNotificationMessage(preference.language, type, values, env);
  await env.DB.prepare(
    `INSERT INTO telegram_notification_outbox
       (id, telegram_user_id, message_text, created_at, attempts, next_attempt_at)
     VALUES (?, ?, ?, ?, 0, ?)`
  ).bind(crypto.randomUUID(), telegramUserId, message, now, now).run();
  return true;
}

async function enqueueMissionNotifications(env, mission, now) {
  return env.DB.prepare(
    `INSERT OR IGNORE INTO telegram_notification_outbox
       (id, telegram_user_id, message_text, created_at, attempts, next_attempt_at)
     SELECT 'mission-' || ? || '-' || ? || '-' || preferences.telegram_user_id,
            preferences.telegram_user_id,
            CASE preferences.language
              WHEN 'en' THEN '🆕 New HashFlow_Tap mission: ' || ? || '. Open: ' || ?
              WHEN 'uk' THEN '🆕 Нова місія в HashFlow_Tap: ' || ? || '. Відкрити: ' || ?
              ELSE '🆕 Новая миссия в HashFlow_Tap: ' || ? || '. Открыть: ' || ?
            END,
            ?, 0, ?
       FROM user_notification_preferences AS preferences
      WHERE preferences.enabled = 1`,
  ).bind(
    mission.id, now,
    mission.title_en || mission.title_ru, notificationAppUrl(env),
    mission.title_uk || mission.title_ru, notificationAppUrl(env),
    mission.title_ru, notificationAppUrl(env),
    now, now,
  ).run();
}

async function retryOrDiscardNotification(env, notification, now) {
  const attempts = Number(notification.attempts || 0) + 1;
  if (attempts >= 5) {
    await env.DB.prepare("DELETE FROM telegram_notification_outbox WHERE id = ?").bind(notification.id).run();
    return;
  }
  const delaySeconds = Math.min(60 * (2 ** attempts), 60 * 60);
  await env.DB.prepare(
    "UPDATE telegram_notification_outbox SET attempts = ?, next_attempt_at = ? WHERE id = ?",
  ).bind(attempts, now + delaySeconds, notification.id).run();
}

async function deliverTelegramNotifications(env) {
  if (!env.BOT_TOKEN) return;
  const now = Math.floor(Date.now() / 1000);
  const { results } = await env.DB.prepare(
    `SELECT queue.id, queue.telegram_user_id, queue.message_text, queue.attempts,
            preferences.enabled, preferences.last_notification_at, preferences.timezone
       FROM telegram_notification_outbox AS queue
       LEFT JOIN user_notification_preferences AS preferences
         ON preferences.telegram_user_id = queue.telegram_user_id
      WHERE queue.next_attempt_at <= ?
      ORDER BY queue.created_at ASC
      LIMIT 20`,
  ).bind(now).all();
  const deliveredThisRun = new Set();

  for (const notification of results) {
    if (Number(notification.enabled) !== 1) {
      await env.DB.prepare("DELETE FROM telegram_notification_outbox WHERE id = ?").bind(notification.id).run();
      continue;
    }
    if (isNotificationQuietHours(notification.timezone, now)) {
      await env.DB.prepare(
        "UPDATE telegram_notification_outbox SET next_attempt_at = ? WHERE id = ?",
      ).bind(now + 60 * 60, notification.id).run();
      continue;
    }
    const lastSentAt = Number(notification.last_notification_at || 0);
    const nextAllowedAt = lastSentAt + TELEGRAM_NOTIFICATION_INTERVAL_SECONDS;
    if (deliveredThisRun.has(notification.telegram_user_id)) {
      await env.DB.prepare(
        "UPDATE telegram_notification_outbox SET next_attempt_at = ? WHERE id = ?",
      ).bind(now + TELEGRAM_NOTIFICATION_INTERVAL_SECONDS, notification.id).run();
      continue;
    }
    if (lastSentAt > 0 && now < nextAllowedAt) {
      await env.DB.prepare(
        "UPDATE telegram_notification_outbox SET next_attempt_at = ? WHERE id = ?",
      ).bind(nextAllowedAt, notification.id).run();
      continue;
    }

    try {
      const response = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: notification.telegram_user_id,
          text: notification.message_text,
          disable_web_page_preview: true,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        await retryOrDiscardNotification(env, notification, now);
        continue;
      }
      deliveredThisRun.add(notification.telegram_user_id);
      await env.DB.batch([
        env.DB.prepare("DELETE FROM telegram_notification_outbox WHERE id = ?").bind(notification.id),
        env.DB.prepare(
          `UPDATE user_notification_preferences
              SET last_notification_at = ?, updated_at = ?
            WHERE telegram_user_id = ? AND enabled = 1`,
        ).bind(now, now, notification.telegram_user_id),
      ]);
    } catch (error) {
      await retryOrDiscardNotification(env, notification, now);
      console.warn("Telegram notification delivery failed.", error instanceof Error ? error.message : "Unknown error.");
    }
  }
}

async function getLegalTerms(env) {
  const terms = await env.DB.prepare(
    `SELECT version, terms_ru, terms_en, terms_uk
       FROM legal_terms WHERE id = 1`,
  ).first();
  if (!terms) throw new Error("User agreement is not configured.");
  return {
    version: terms.version,
    terms: { ru: terms.terms_ru, en: terms.terms_en, uk: terms.terms_uk },
  };
}

function normalizeTelegramSubscriptionChannel(channel) {
  const value = String(channel || "").trim();
  if (!value) return "";
  if (/^[-0-9]/.test(value)) return value;
  const match = /^https?:\/\/t\.me\/(?:\+)?([^/?#]+)/i.exec(value);
  if (match?.[1]) return `@${match[1].replace(/^@/, "")}`;
  return value.startsWith("@") ? value : `@${value}`;
}

async function isTelegramSubscriptionActive(userId, channel, env) {
  if (!channel || !env.BOT_TOKEN) return false;
  try {
    const response = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getChatMember`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: normalizeTelegramSubscriptionChannel(channel), user_id: Number(userId) }),
    });
    const data = await response.json();
    return Boolean(data.ok && ["creator", "administrator", "member", "restricted"].includes(data.result?.status));
  } catch {
    return false;
  }
}

async function requireCurrentConsent(user, env) {
  const [terms, consent] = await Promise.all([
    getLegalTerms(env),
    env.DB.prepare(
      `SELECT age_confirmed_at, terms_version
         FROM user_consents WHERE telegram_user_id = ?`,
    ).bind(user.id).first(),
  ]);
  if (!consent || !consent.age_confirmed_at || consent.terms_version !== terms.version) {
    throw new Error("Age confirmation and current user agreement acceptance are required.");
  }
}

async function findConfirmedPayment(order, env) {
  if (!env.TONCENTER_API_KEY || !env.TON_RECEIVER) {
    throw new Error("TON payment verification is not configured.");
  }
  const receiver = normalizeTonAddress(env.TON_RECEIVER);
  if (!receiver) throw new Error("The configured TON receiving address is invalid.");

  const params = new URLSearchParams({
    account: receiver,
    start_utime: String(Math.max(0, order.created_at - 60)),
    limit: "100",
    sort: "desc",
  });
  const apiRoot = env.TONCENTER_API_URL || "https://toncenter.com/api/v3";
  if (!apiRoot.startsWith("https://")) throw new Error("TON transaction API must use HTTPS.");
  const response = await fetch(`${apiRoot.replace(/\/+$/, "")}/transactions?${params}`, {
    headers: { "X-API-Key": env.TONCENTER_API_KEY },
  });
  if (!response.ok) throw new Error("TON transaction lookup is temporarily unavailable.");
  const result = await response.json();
  if (!Array.isArray(result.transactions)) {
    throw new Error("TON transaction lookup returned an invalid response.");
  }

  const expectedComment = `hashflow:${order.id}`;
  for (const transaction of result.transactions) {
    const message = transaction.in_msg;
    const decoded = message?.message_content?.decoded;
    const comment = typeof decoded?.text === "string"
      ? decoded.text
      : typeof decoded?.comment === "string" ? decoded.comment : "";
    if (
      comment !== expectedComment
      || normalizeTonAddress(message?.destination) !== receiver
      || message?.value !== order.amount_nano
      || message?.bounced === true
      || transaction.finality !== 2
      || transaction.description?.aborted !== false
      || transaction.now < order.created_at - 60
      || transaction.now > order.expires_at
    ) {
      continue;
    }
    return { hash: transaction.hash, timestamp: transaction.now };
  }
  return null;
}

async function getRental(orderId, env) {
  return env.DB.prepare(
    `SELECT id, order_id, telegram_user_id, telegram_username, computer_id,
            start_at, end_at, provisioning_status, duration_months, renewal_count
       FROM rentals WHERE order_id = ?`,
  ).bind(orderId).first();
}

async function checkOrder(orderId, user, env, origin) {
  const order = await env.DB.prepare(
    `SELECT id, telegram_user_id, computer_id, amount_nano, status, payment_method,
            created_at, expires_at, paid_at, transaction_hash, duration_months,
            original_amount_nano, discount_amount_nano, promo_code
       FROM orders WHERE id = ? AND telegram_user_id = ?`,
  ).bind(orderId, user.id).first();
  if (!order) return json({ error: "Order not found." }, 404, origin);

  if (order.status === "pending") {
    const payment = await findConfirmedPayment(order, env);
    if (payment) {
      const paidAt = payment.timestamp;
      const rentalId = crypto.randomUUID();
      const statements = [
        env.DB.prepare(
          `UPDATE orders
              SET status = 'paid', transaction_hash = ?, paid_at = ?
            WHERE id = ? AND status = 'pending' AND expires_at >= ?`,
        ).bind(payment.hash, paidAt, order.id, paidAt),
        env.DB.prepare(
          `INSERT OR IGNORE INTO rentals (
             id, order_id, telegram_user_id, telegram_username, computer_id,
             start_at, end_at, uptime_tracking_started_at, provisioning_status,
             duration_months
           )
           SELECT ?, id, telegram_user_id, ?, computer_id, ?, ?, ?, 'waiting_admin', duration_months
             FROM orders
            WHERE id = ? AND status = 'paid' AND transaction_hash = ?`,
        ).bind(
          rentalId,
          user.username,
          paidAt,
          paidAt + RENTAL_LIFETIME_SECONDS * (order.duration_months || 1),
          paidAt,
          order.id,
          payment.hash,
        ),
      ];
      if (order.promo_code) {
        const promo = await env.DB.prepare(
          "SELECT bonus_nano FROM promo_codes WHERE code = ?",
        ).bind(order.promo_code).first();
        statements.push(
          env.DB.prepare(
            `INSERT OR IGNORE INTO promo_redemptions (
               id, code, telegram_user_id, order_id, discount_amount_nano,
               bonus_nano, created_at
             ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          ).bind(
            crypto.randomUUID(),
            order.promo_code,
            user.id,
            order.id,
            order.discount_amount_nano || "0",
            promo?.bonus_nano || "0",
            paidAt,
          ),
          env.DB.prepare(
            "UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ?",
          ).bind(order.promo_code),
        );
        if (promo && BigInt(promo.bonus_nano) > 0n) {
          statements.push(
            env.DB.prepare(
              `UPDATE users
                  SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + ?)
                WHERE telegram_user_id = ?`,
            ).bind(promo.bonus_nano, user.id),
          );
        }
      }
      await env.DB.batch([
        ...statements,
      ]);
      const updatedOrder = await env.DB.prepare(
        "SELECT status, paid_at, transaction_hash FROM orders WHERE id = ?",
      ).bind(order.id).first();
      order.status = updatedOrder.status;
      order.paid_at = updatedOrder.paid_at;
      order.transaction_hash = updatedOrder.transaction_hash;
    } else if (order.expires_at + ORDER_SETTLEMENT_GRACE_SECONDS < Math.floor(Date.now() / 1000)) {
      await env.DB.prepare(
        "UPDATE orders SET status = 'expired' WHERE id = ? AND status = 'pending'",
      ).bind(order.id).run();
      order.status = "expired";
    }
  }

  const rental = order.status === "paid" ? await getRental(order.id, env) : null;
  return json({ order, rental }, 200, origin);
}

async function handleApi(request, env, origin) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === "GET" && path === "/api/health") {
    return json({ ok: true }, 200, origin);
  }

  if (request.method === "GET" && path === "/api/terms") {
    return json(await getLegalTerms(env), 200, origin);
  }

  if (path === "/api/mining" && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(
      `INSERT INTO mining_accounts (telegram_user_id, balance_nano, taps_total, updated_at)
       VALUES (?, '0', 0, ?)
       ON CONFLICT(telegram_user_id) DO UPDATE SET updated_at = excluded.updated_at`,
    ).bind(user.id, now).run();
    const [account, missions, gifts, referralCount, settings, giftOrders] = await Promise.all([
      env.DB.prepare("SELECT balance_nano, taps_total, updated_at FROM mining_accounts WHERE telegram_user_id = ?").bind(user.id).first(),
      env.DB.prepare("SELECT * FROM mining_missions WHERE active = 1 ORDER BY sort_order ASC, created_at DESC").all(),
      env.DB.prepare("SELECT * FROM telegram_gifts WHERE active = 1 ORDER BY sort_order ASC, created_at DESC").all(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM referrals WHERE referrer_telegram_user_id = ?").bind(user.id).first(),
      env.DB.prepare("SELECT key, value FROM coin_settings").all(),
      env.DB.prepare("SELECT id, gift_id, price_nano, status, created_at FROM gift_orders WHERE telegram_user_id = ? ORDER BY created_at DESC LIMIT 20").bind(user.id).all(),
    ]);
    const config = Object.fromEntries(settings.results.map((item) => [item.key, item.value]));
    const missionIds = missions.results.map((mission) => mission.id);
    const progress = missionIds.length
      ? await env.DB.prepare(
          `SELECT mission_id, claimed_at FROM mission_progress
           WHERE telegram_user_id = ? AND mission_id IN (${missionIds.map(() => "?").join(",")})`,
        ).bind(user.id, ...missionIds).all()
      : { results: [] };
    const progressByMission = new Map(progress.results.map((item) => [item.mission_id, item.claimed_at]));
    const enrichedMissions = [];
    for (const mission of missions.results) {
      let subscriptionActive = false;
      if (mission.condition_type === "subscription") {
        const channel = mission.subscription_url || config.subscription_channel || "";
        subscriptionActive = await isTelegramSubscriptionActive(user.id, channel, env);
      }
      const current = mission.condition_type === "taps"
        ? account.taps_total
        : mission.condition_type === "referrals"
          ? referralCount?.total || 0
          : mission.condition_type === "subscription"
            ? (subscriptionActive ? 1 : 0)
            : 0;
      enrichedMissions.push({
        ...mission,
        progress: Number(current),
        claimed: progressByMission.get(mission.id) !== undefined,
      });
    }
    return json({
      account,
      missions: enrichedMissions,
      gifts: gifts.results,
      giftOrders: giftOrders.results,
      tapRewardNano: config.tap_reward_nano || "10000000",
      withdrawalEnabled: (config.withdrawal_enabled || "1") === "1",
      withdrawalStartsAt: Number(config.withdrawal_starts_at || 0),
      withdrawalDeadline: Number(config.withdrawal_deadline || 0),
    }, 200, origin);
  }

  if (path === "/api/news" && request.method === "GET") {
    const items = await env.DB.prepare(
      "SELECT id, title_ru, text_ru, title_en, text_en, title_uk, text_uk, published_at FROM hashflow_news WHERE active = 1 ORDER BY published_at DESC, created_at DESC LIMIT 50",
    ).all();
    return json({ news: items.results }, 200, origin);
  }

  if (path === "/api/mining/tap" && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const now = Math.floor(Date.now() / 1000);
    const setting = await env.DB.prepare("SELECT value FROM coin_settings WHERE key = 'tap_reward_nano'").first();
    const reward = /^\d+$/.test(setting?.value || "") ? setting.value : "10000000";
    await env.DB.prepare(
      `INSERT INTO mining_accounts (telegram_user_id, balance_nano, taps_total, updated_at)
       VALUES (?, ?, 1, ?)
       ON CONFLICT(telegram_user_id) DO UPDATE SET
         balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + CAST(? AS INTEGER)),
         taps_total = taps_total + 1,
         updated_at = ?`,
    ).bind(user.id, reward, now, reward, now).run();
    const account = await env.DB.prepare(
      "SELECT balance_nano, taps_total, updated_at FROM mining_accounts WHERE telegram_user_id = ?",
    ).bind(user.id).first();
    await env.DB.prepare(
      "INSERT INTO hfc_balance_history (telegram_user_id, balance_nano, recorded_at) VALUES (?, ?, ?)",
    ).bind(user.id, account.balance_nano, now).run();
    return json({ ok: true, account, rewardNano: reward }, 200, origin);
  }

  if (path === "/api/mining/history" && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const history = await env.DB.prepare(
      "SELECT balance_nano, recorded_at FROM hfc_balance_history WHERE telegram_user_id = ? ORDER BY recorded_at ASC LIMIT 60",
    ).bind(user.id).all();
    return json({ history: history.results }, 200, origin);
  }

  const missionClaimMatch = /^\/api\/missions\/([A-Za-z0-9_-]+)\/claim$/.exec(path);
  if (missionClaimMatch && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const missionId = missionClaimMatch[1];
    const mission = await env.DB.prepare("SELECT * FROM mining_missions WHERE id = ? AND active = 1").bind(missionId).first();
    if (!mission) return json({ error: "Mission not found." }, 404, origin);
    const claimed = await env.DB.prepare("SELECT claimed_at FROM mission_progress WHERE telegram_user_id = ? AND mission_id = ?").bind(user.id, missionId).first();
    if (claimed?.claimed_at) return json({ error: "Mission reward already claimed." }, 409, origin);
    let progress = 0;
    if (mission.condition_type === "taps") {
      const account = await env.DB.prepare("SELECT taps_total FROM mining_accounts WHERE telegram_user_id = ?").bind(user.id).first();
      progress = account?.taps_total || 0;
    } else if (mission.condition_type === "referrals") {
      const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM referrals WHERE referrer_telegram_user_id = ?").bind(user.id).first();
      progress = count?.total || 0;
    } else if (mission.condition_type === "subscription") {
      const setting = await env.DB.prepare("SELECT value FROM coin_settings WHERE key = 'subscription_channel'").first();
      const channel = mission.subscription_url || setting?.value || "";
      progress = await isTelegramSubscriptionActive(user.id, channel, env) ? 1 : 0;
    }
    if (progress < Number(mission.target)) return json({ error: "Mission conditions are not completed yet." }, 409, origin);
    const now = Math.floor(Date.now() / 1000);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO mission_progress (telegram_user_id, mission_id, claimed_at) VALUES (?, ?, ?) ON CONFLICT(telegram_user_id, mission_id) DO UPDATE SET claimed_at = excluded.claimed_at").bind(user.id, missionId, now),
      env.DB.prepare(
        `INSERT INTO mining_accounts (telegram_user_id, balance_nano, taps_total, updated_at)
         VALUES (?, ?, 0, ?)
         ON CONFLICT(telegram_user_id) DO UPDATE SET
           balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + CAST(? AS INTEGER)),
           updated_at = ?`,
      ).bind(user.id, mission.reward_nano, now, mission.reward_nano, now),
    ]);
    const account = await env.DB.prepare("SELECT balance_nano, taps_total FROM mining_accounts WHERE telegram_user_id = ?").bind(user.id).first();
    return json({ ok: true, account, rewardNano: mission.reward_nano }, 200, origin);
  }

  const giftExchangeMatch = /^\/api\/gifts\/([A-Za-z0-9_-]+)\/exchange$/.exec(path);
  if (giftExchangeMatch && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const giftId = giftExchangeMatch[1];
    const gift = await env.DB.prepare("SELECT * FROM telegram_gifts WHERE id = ? AND active = 1").bind(giftId).first();
    if (!gift) return json({ error: "Gift not found." }, 404, origin);
    const account = await env.DB.prepare("SELECT balance_nano FROM mining_accounts WHERE telegram_user_id = ?").bind(user.id).first();
    if (!account || BigInt(account.balance_nano) < BigInt(gift.price_nano)) {
      return json({ error: "Insufficient HashFlow_Tap balance." }, 409, origin);
    }
    const now = Math.floor(Date.now() / 1000);
    const id = crypto.randomUUID();
    await env.DB.batch([
      env.DB.prepare("UPDATE mining_accounts SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) - CAST(? AS INTEGER)), updated_at = ? WHERE telegram_user_id = ?").bind(gift.price_nano, now, user.id),
      env.DB.prepare("INSERT INTO gift_orders (id, telegram_user_id, gift_id, price_nano, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'pending', ?, ?)").bind(id, user.id, giftId, gift.price_nano, now, now),
    ]);
    const updated = await env.DB.prepare("SELECT balance_nano, taps_total FROM mining_accounts WHERE telegram_user_id = ?").bind(user.id).first();
    return json({ ok: true, account: updated, orderId: id }, 201, origin);
  }

  if (path === "/api/admin/news" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const news = await env.DB.prepare("SELECT * FROM hashflow_news ORDER BY published_at DESC, created_at DESC").all();
    return json({ news: news.results }, 200, origin);
  }

  if (path === "/api/admin/news" && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const body = await request.json();
    const titleRu = boundedText(body?.titleRu, 160);
    const textRu = boundedText(body?.textRu, 3000);
    if (!titleRu || !textRu) return json({ error: "Provide a Russian title and text." }, 400, origin);
    const now = Math.floor(Date.now() / 1000);
    const id = typeof body?.id === "string" && /^news-[A-Za-z0-9_-]{1,40}$/.test(body.id)
      ? body.id
      : `news-${crypto.randomUUID().slice(0, 8)}`;
    await env.DB.prepare(
      `INSERT INTO hashflow_news (id, title_ru, text_ru, title_en, text_en, title_uk, text_uk, active, published_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET title_ru=excluded.title_ru, text_ru=excluded.text_ru,
         title_en=excluded.title_en, text_en=excluded.text_en, title_uk=excluded.title_uk,
         text_uk=excluded.text_uk, active=excluded.active, published_at=excluded.published_at`,
    ).bind(id, titleRu, textRu, boundedText(body.titleEn, 160) || "", boundedText(body.textEn, 3000) || "",
      boundedText(body.titleUk, 160) || "", boundedText(body.textUk, 3000) || "",
      body.active === false ? 0 : 1, Number(body.publishedAt) || now, now).run();
    return json({ ok: true, id }, 200, origin);
  }

  if (path === "/api/admin/missions" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const missions = await env.DB.prepare("SELECT * FROM mining_missions ORDER BY sort_order ASC, created_at DESC").all();
    return json({ missions: missions.results }, 200, origin);
  }

  if (path === "/api/admin/missions" && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const body = await request.json();
    const id = typeof body?.id === "string" && /^mission-[A-Za-z0-9_-]{1,40}$/.test(body.id)
      ? body.id
      : `mission-${crypto.randomUUID().slice(0, 8)}`;
    const target = Number(body?.target);
    const rewardNano = typeof body?.rewardNano === "string" && /^\d+$/.test(body.rewardNano) ? body.rewardNano : "0";
    const conditionType = ["taps", "referrals", "subscription"].includes(body?.conditionType) ? body.conditionType : null;
    if (!conditionType || !Number.isInteger(target) || target < 1 || !boundedText(body?.titleRu, 120)) {
      return json({ error: "Provide a title, condition and target." }, 400, origin);
    }
    const now = Math.floor(Date.now() / 1000);
    const previousMission = await env.DB.prepare("SELECT active FROM mining_missions WHERE id = ?").bind(id).first();
    const shouldNotifyUsers = body.active !== false && Number(previousMission?.active || 0) !== 1;
    await env.DB.prepare(
      `INSERT INTO mining_missions (id, title_ru, title_en, title_uk, description_ru, description_en, description_uk, subscription_url, condition_type, target, reward_nano, active, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET title_ru=excluded.title_ru, title_en=excluded.title_en, title_uk=excluded.title_uk,
         description_ru=excluded.description_ru, description_en=excluded.description_en, description_uk=excluded.description_uk,
         subscription_url=excluded.subscription_url,
         condition_type=excluded.condition_type, target=excluded.target, reward_nano=excluded.reward_nano,
         active=excluded.active, sort_order=excluded.sort_order`,
    ).bind(id, boundedText(body.titleRu, 120), boundedText(body.titleEn, 120) || "", boundedText(body.titleUk, 120) || "",
      boundedText(body.descriptionRu, 300) || "", boundedText(body.descriptionEn, 300) || "", boundedText(body.descriptionUk, 300) || "",
      boundedText(body.subscriptionUrl, 500) || "", conditionType, target, rewardNano, body.active === false ? 0 : 1, Number(body.sortOrder) || 0, now).run();
    if (shouldNotifyUsers) {
      try {
        await enqueueMissionNotifications(env, {
          id,
          title_ru: boundedText(body.titleRu, 120),
          title_en: boundedText(body.titleEn, 120) || "",
          title_uk: boundedText(body.titleUk, 120) || "",
        }, now);
      } catch (error) {
        console.warn("Could not queue new mission notifications.", error instanceof Error ? error.message : "Unknown error.");
      }
    }
    return json({ ok: true, id }, 200, origin);
  }

  if (path === "/api/admin/gifts" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const gifts = await env.DB.prepare("SELECT * FROM telegram_gifts ORDER BY sort_order ASC, created_at DESC").all();
    return json({ gifts: gifts.results }, 200, origin);
  }

  if (path === "/api/admin/gifts" && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const body = await request.json();
    const title = boundedText(body?.title, 120);
    const priceNano = typeof body?.priceNano === "string" && /^\d+$/.test(body.priceNano) ? body.priceNano : "";
    if (!title || !priceNano) return json({ error: "Provide gift title and price." }, 400, origin);
    const id = typeof body?.id === "string" && /^gift-[A-Za-z0-9_-]{1,40}$/.test(body.id) ? body.id : `gift-${crypto.randomUUID().slice(0, 8)}`;
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(
      `INSERT INTO telegram_gifts (id, title, emoji, price_nano, image_url, active, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET title=excluded.title, emoji=excluded.emoji, price_nano=excluded.price_nano,
         image_url=excluded.image_url, active=excluded.active, sort_order=excluded.sort_order`,
    ).bind(id, title, boundedText(body.emoji, 12) || "🎁", priceNano,
      boundedText(body.imageUrl, 500) || null, body.active === false ? 0 : 1, Number(body.sortOrder) || 0, now).run();
    return json({ ok: true, id }, 200, origin);
  }

  if (path === "/api/admin/gift-orders" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const orders = await env.DB.prepare(
      `SELECT gift_orders.*, users.telegram_username, users.first_name, users.last_name, telegram_gifts.title AS gift_title
       FROM gift_orders JOIN users ON users.telegram_user_id = gift_orders.telegram_user_id
       JOIN telegram_gifts ON telegram_gifts.id = gift_orders.gift_id
       ORDER BY CASE gift_orders.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, gift_orders.created_at DESC LIMIT 200`,
    ).all();
    return json({ orders: orders.results }, 200, origin);
  }

  const giftOrderActionMatch = /^\/api\/admin\/gift-orders\/([0-9a-f-]{36})\/(approve|reject|fulfilled)$/.exec(path);
  if (giftOrderActionMatch && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const [, id, action] = giftOrderActionMatch;
    const status = action === "approve" ? "approved" : action === "reject" ? "rejected" : "fulfilled";
    const existingOrder = await env.DB.prepare(
      "SELECT status, telegram_user_id, gift_id, price_nano FROM gift_orders WHERE id = ?",
    ).bind(id).first();
    if (!existingOrder) return json({ error: "Gift order not found." }, 404, origin);
    const current = status === "rejected"
      ? (existingOrder.status === "approved" ? "approved" : "pending")
      : status === "fulfilled" ? "approved" : "pending";
    const result = await env.DB.prepare("UPDATE gift_orders SET status = ?, updated_at = ? WHERE id = ? AND status = ?")
      .bind(status, Math.floor(Date.now() / 1000), id, current).run();
    if (!result.meta?.changes) {
      const existing = await env.DB.prepare("SELECT status FROM gift_orders WHERE id = ?").bind(id).first();
      if (!existing) return json({ error: "Gift order not found." }, 404, origin);
      return json({ error: `Gift order is already ${existing.status}.` }, 409, origin);
    }
    if (status === "rejected") {
      await env.DB.prepare("UPDATE mining_accounts SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + CAST(? AS INTEGER)) WHERE telegram_user_id = ?").bind(existingOrder.price_nano, existingOrder.telegram_user_id).run();
    }
    try {
      const gift = await env.DB.prepare("SELECT title FROM telegram_gifts WHERE id = ?").bind(existingOrder.gift_id).first();
      await enqueueUserNotification(env, existingOrder.telegram_user_id, `gift-${status}`, { title: gift?.title || "Telegram gift" });
    } catch (error) {
      console.warn("Could not queue gift status notification.", error instanceof Error ? error.message : "Unknown error.");
    }
    return json({ ok: true, status }, 200, origin);
  }

  if (path === "/api/admin/coin-settings" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const settings = await env.DB.prepare("SELECT key, value FROM coin_settings").all();
    return json({ settings: Object.fromEntries(settings.results.map((item) => [item.key, item.value])) }, 200, origin);
  }

  if (path === "/api/admin/referrals" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const [{ results: referrals }, { results: awards }] = await Promise.all([
      env.DB.prepare(
        `SELECT referrals.referrer_telegram_user_id, referrals.referred_telegram_user_id,
                referrals.created_at, referrer.telegram_username AS referrer_username,
                referred.telegram_username AS referred_username,
                referrer.first_name AS referrer_first_name,
                referred.first_name AS referred_first_name
           FROM referrals
           JOIN users referrer ON referrer.telegram_user_id = referrals.referrer_telegram_user_id
           JOIN users referred ON referred.telegram_user_id = referrals.referred_telegram_user_id
          ORDER BY referrals.created_at DESC LIMIT 200`,
      ).all(),
      env.DB.prepare("SELECT * FROM hfc_referral_awards ORDER BY created_at DESC LIMIT 200").all(),
    ]);
    const setting = await env.DB.prepare("SELECT value FROM coin_settings WHERE key = 'referral_reward_nano'").first();
    return json({ referrals, awards, rewardNano: setting?.value || "100000000" }, 200, origin);
  }

  if (path === "/api/admin/coin-settings" && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const body = await request.json();
    const now = Math.floor(Date.now() / 1000);
    const statements = [];
    if (typeof body?.tapRewardNano === "string" && /^\d+$/.test(body.tapRewardNano)) {
      statements.push(env.DB.prepare("INSERT INTO coin_settings (key, value, updated_at) VALUES ('tap_reward_nano', ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").bind(body.tapRewardNano, now));
    }
    if (typeof body?.referralRewardNano === "string" && /^\d+$/.test(body.referralRewardNano)) {
      statements.push(env.DB.prepare("INSERT INTO coin_settings (key, value, updated_at) VALUES ('referral_reward_nano', ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").bind(body.referralRewardNano, now));
    }
    if (typeof body?.withdrawalEnabled === "boolean") {
      statements.push(env.DB.prepare("INSERT INTO coin_settings (key, value, updated_at) VALUES ('withdrawal_enabled', ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").bind(body.withdrawalEnabled ? "1" : "0", now));
    }
    if (body?.withdrawalStartsAt !== undefined) {
      const startsAt = Number(body.withdrawalStartsAt);
      if (Number.isFinite(startsAt) && startsAt >= 0) {
        statements.push(env.DB.prepare("INSERT INTO coin_settings (key, value, updated_at) VALUES ('withdrawal_starts_at', ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").bind(String(Math.floor(startsAt)), now));
      }
    }
    if (typeof body?.subscriptionChannel === "string") {
      statements.push(env.DB.prepare("INSERT INTO coin_settings (key, value, updated_at) VALUES ('subscription_channel', ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").bind(body.subscriptionChannel.trim(), now));
    }
    if (body?.withdrawalDeadline !== undefined) {
      const deadline = Number(body.withdrawalDeadline);
      if (Number.isFinite(deadline) && deadline >= 0) {
        statements.push(env.DB.prepare("INSERT INTO coin_settings (key, value, updated_at) VALUES ('withdrawal_deadline', ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").bind(String(Math.floor(deadline)), now));
      }
    }
    if (statements.length) await env.DB.batch(statements);
    return json({ ok: true }, 200, origin);
  }

  if (path === "/api/admin/owner-login" && request.method === "POST") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400, origin); }
    const ownerSecret = env.ADMIN_SECRET || "";
    if (!ownerSecret) return json({ error: "Owner access is not configured." }, 503, origin);
    const suppliedSecret = typeof body?.secret === "string" ? body.secret : "";
    if (!safeEqual(encoder.encode(suppliedSecret), encoder.encode(ownerSecret))) {
      return json({ error: "Incorrect owner secret." }, 401, origin);
    }
    return json({ ok: true, owner: true, token: await createAdminSession("owner", env) }, 200, origin);
  }

  if (path === "/api/admin/login" && request.method === "POST") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400, origin); }
    const login = typeof body?.login === "string" ? body.login.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!env.ADMIN_SECRET) return json({ error: "Admin access is not configured." }, 503, origin);

    const account = await env.DB.prepare(
      "SELECT password_salt, password_hash FROM admin_accounts WHERE login = ?",
    ).bind(login).first();
    const salt = hexToBytes(account?.password_salt) || new Uint8Array(16);
    const suppliedHash = await hashAdminPassword(password, salt);
    const storedHash = hexToBytes(account?.password_hash);
    if (!account || !storedHash || !safeEqual(suppliedHash, storedHash)) {
      return json({ error: "Incorrect login or password." }, 401, origin);
    }
    return json({ ok: true, token: await createAdminSession("admin", env) }, 200, origin);
  }

  if (path === "/api/admin/accounts" && request.method === "POST") {
    if (!env.ADMIN_SECRET) return json({ error: "Admin access is not configured." }, 503, origin);
    if (!(await getOwnerAuth(request, env))) return json({ error: "Owner access required." }, 401, origin);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400, origin); }
    const login = typeof body?.login === "string" ? body.login.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!/^[a-z0-9._-]{3,48}$/.test(login)) {
      return json({ error: "Login must be 3-48 characters: letters, numbers, dot, underscore or hyphen." }, 400, origin);
    }
    if (password.length < 12 || password.length > 128) {
      return json({ error: "Admin password must be 12-128 characters." }, 400, origin);
    }
    const existing = await env.DB.prepare("SELECT login FROM admin_accounts WHERE login = ?").bind(login).first();
    if (existing) return json({ error: "That admin login already exists." }, 409, origin);

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const passwordHash = await hashAdminPassword(password, salt);
    await env.DB.prepare(
      "INSERT INTO admin_accounts (login, password_salt, password_hash, created_at) VALUES (?, ?, ?, ?)",
    ).bind(login, bytesToHex(salt), bytesToHex(passwordHash), Math.floor(Date.now() / 1000)).run();
    return json({ ok: true, login }, 201, origin);
  }

  if (path === "/api/admin/stats" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const now = Math.floor(Date.now() / 1000);
    const stats = await env.DB.prepare(
      `SELECT
         (SELECT COUNT(*) FROM users) AS totalUsers,
         (SELECT COUNT(*) FROM users WHERE last_seen_at >= ?) AS activeUsers30d,
         (SELECT COUNT(*) FROM rentals WHERE end_at > ?) AS activeRentals,
         (SELECT COUNT(*) FROM rentals
           WHERE end_at > ? AND provisioning_status = 'ready') AS readyRentals,
         (SELECT COUNT(*) FROM rentals
           WHERE end_at > ? AND provisioning_status = 'waiting_admin') AS waitingSetupRentals`,
    ).bind(now - 30 * 24 * 60 * 60, now, now, now).first();
    return json({ stats }, 200, origin);
  }

  if (path === "/api/admin/terms" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    return json(await getLegalTerms(env), 200, origin);
  }

  if (path === "/api/admin/terms" && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    const ru = boundedText(body?.ru, 20000);
    const en = boundedText(body?.en, 20000);
    const uk = boundedText(body?.uk, 20000);
    if (!ru || !en || !uk) {
      return json({ error: "Provide agreement text in Russian, English, and Ukrainian (up to 20,000 characters each)." }, 400, origin);
    }
    const current = await getLegalTerms(env);
    if (current.terms.ru !== ru || current.terms.en !== en || current.terms.uk !== uk) {
      const result = await env.DB.prepare(
        `UPDATE legal_terms
            SET terms_ru = ?, terms_en = ?, terms_uk = ?,
                version = version + 1, updated_at = ?
          WHERE id = 1 AND version = ?`,
      ).bind(ru, en, uk, Math.floor(Date.now() / 1000), current.version).run();
      if (!result.meta?.changes) {
        return json({ error: "The agreement changed in another session. Reload it before saving." }, 409, origin);
      }
    }
    return json(await getLegalTerms(env), 200, origin);
  }

  if (path === "/api/consent" && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    const [current, consent] = await Promise.all([
      getLegalTerms(env),
      env.DB.prepare(
        `SELECT age_confirmed_at, terms_version
           FROM user_consents WHERE telegram_user_id = ?`,
      ).bind(user.id).first(),
    ]);
    return json({
      ...current,
      accepted: Boolean(consent?.age_confirmed_at && consent.terms_version === current.version),
      ageConfirmed: Boolean(consent?.age_confirmed_at),
    }, 200, origin);
  }

  if (path === "/api/consent" && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    const current = await getLegalTerms(env);
    if (body?.ageConfirmed !== true || body?.termsAccepted !== true) {
      return json({ error: "Confirm that you are at least 18 and accept the user agreement." }, 400, origin);
    }
    if (body?.termsVersion !== current.version) {
      return json({ error: "The user agreement has changed. Review the current version and try again." }, 409, origin);
    }
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(
      `INSERT INTO user_consents (
         telegram_user_id, age_confirmed_at, terms_version, accepted_at
       ) VALUES (?, ?, ?, ?)
       ON CONFLICT(telegram_user_id) DO UPDATE SET
         age_confirmed_at = user_consents.age_confirmed_at,
         terms_version = excluded.terms_version,
         accepted_at = excluded.accepted_at`,
    ).bind(user.id, now, current.version, now).run();
    return json({ ok: true, accepted: true, version: current.version }, 200, origin);
  }

  if (path === "/api/profile" && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const now = Math.floor(Date.now() / 1000);
    await accrueRentalProfits(user.id, env, now);
    const statements = [env.DB.prepare(
      `INSERT INTO users (
         telegram_user_id, telegram_username, first_name, last_name,
         balance_nano, created_at, last_seen_at
       ) VALUES (?, ?, ?, ?, '0', ?, ?)
       ON CONFLICT(telegram_user_id) DO UPDATE SET
         telegram_username = excluded.telegram_username,
         first_name = excluded.first_name,
         last_name = excluded.last_name,
         last_seen_at = excluded.last_seen_at`,
    ).bind(user.id, user.username, user.firstName, user.lastName, now, now)];
    const referralMatch = /^ref_(\d{1,20})$/.exec(user.startParam || "");
    let referralStatementIndex = -1;
    if (referralMatch && referralMatch[1] !== user.id) {
      referralStatementIndex = statements.length;
      statements.push(env.DB.prepare(
        `INSERT OR IGNORE INTO referrals (
           referrer_telegram_user_id, referred_telegram_user_id, created_at
         )
         SELECT ?, ?, ?
          WHERE EXISTS (
            SELECT 1 FROM users WHERE telegram_user_id = ?
          )`,
      ).bind(referralMatch[1], user.id, now, referralMatch[1]));
    }
    const profileWrites = await env.DB.batch(statements);
    if (referralStatementIndex >= 0
      && Number(profileWrites[referralStatementIndex]?.meta?.changes || 0) > 0) {
      try {
        const { total } = await env.DB.prepare(
          "SELECT COUNT(*) AS total FROM referrals WHERE referrer_telegram_user_id = ?",
        ).bind(referralMatch[1]).first();
        if ([1, 5, 10, 25, 50, 100].includes(Number(total))) {
          const referralNotification = Number(total) === 1 ? "referral-first" : "referral";
          await enqueueUserNotification(env, referralMatch[1], referralNotification, { count: Number(total) }, now);
        }
      } catch (error) {
        console.warn("Could not queue referral notification.", error instanceof Error ? error.message : "Unknown error.");
      }
    }
    const profile = await env.DB.prepare(
      `SELECT users.telegram_user_id,
              users.telegram_username,
              users.first_name,
              users.last_name,
              COALESCE(mining_accounts.balance_nano, users.balance_nano, '0') AS balance_nano
         FROM users
         LEFT JOIN mining_accounts
           ON mining_accounts.telegram_user_id = users.telegram_user_id
        WHERE users.telegram_user_id = ?`,
    ).bind(user.id).first();
    const [earned, { results: rentals }] = await Promise.all([
      env.DB.prepare(
        `SELECT COALESCE(SUM(CAST(accrued_nano AS INTEGER)), 0) AS earned_nano
           FROM rental_profit_accruals
           JOIN rentals ON rentals.id = rental_profit_accruals.rental_id
          WHERE rentals.telegram_user_id = ?`,
      ).bind(user.id).first(),
      env.DB.prepare(
        `SELECT start_at, end_at, uptime_tracking_started_at, ready_at
           FROM rentals
          WHERE telegram_user_id = ? AND end_at > ? AND start_at < ?`,
      ).bind(user.id, now - 30 * 24 * 60 * 60, now).all(),
    ]);
    const uptimeWindowStart = now - 30 * 24 * 60 * 60;
    let rentedSeconds = 0;
    let readySeconds = 0;
    for (const rental of rentals) {
      const intervalStart = Math.max(
        rental.start_at,
        rental.uptime_tracking_started_at,
        uptimeWindowStart,
      );
      const intervalEnd = Math.min(rental.end_at, now);
      if (intervalEnd <= intervalStart) continue;
      rentedSeconds += intervalEnd - intervalStart;
      if (rental.ready_at !== null) {
        readySeconds += Math.max(0, intervalEnd - Math.max(intervalStart, rental.ready_at));
      }
    }
    const uptimePercent = rentedSeconds > 0
      ? Math.round((readySeconds / rentedSeconds) * 10000) / 100
      : null;
    return json({
      profile: {
        ...profile,
        earned_nano: String(earned?.earned_nano || 0),
        uptime_percent: uptimePercent,
      },
    }, 200, origin);
  }

  if (path === "/api/referrals" && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const [{ total }, { results: referrals }, bonus] = await Promise.all([
      env.DB.prepare(
        "SELECT COUNT(*) AS total FROM referrals WHERE referrer_telegram_user_id = ?",
      ).bind(user.id).first(),
      env.DB.prepare(
        `SELECT referred.telegram_user_id, referred.telegram_username,
                referred.first_name, referred.last_name, referrals.created_at
           FROM referrals
           JOIN users AS referred
             ON referred.telegram_user_id = referrals.referred_telegram_user_id
          WHERE referrals.referrer_telegram_user_id = ?
          ORDER BY referrals.created_at DESC
          LIMIT 20`,
      ).bind(user.id).all(),
      env.DB.prepare(
        `SELECT COALESCE(SUM(CAST(amount_nano AS INTEGER)), 0) AS total_nano
           FROM hfc_referral_awards WHERE referrer_telegram_user_id = ?`,
      ).bind(user.id).first(),
    ]);
    const { results: leaderboard } = await env.DB.prepare(
      `SELECT users.telegram_user_id,
              users.telegram_username,
              users.first_name,
              users.last_name,
              COALESCE(mining_accounts.taps_total, 0) AS tap_count,
              COALESCE(mining_accounts.balance_nano, '0') AS balance_nano
         FROM users
         LEFT JOIN mining_accounts
           ON mining_accounts.telegram_user_id = users.telegram_user_id
        WHERE COALESCE(mining_accounts.taps_total, 0) > 0
        ORDER BY mining_accounts.taps_total DESC, users.last_seen_at DESC
        LIMIT 10`,
    ).all();
    return json({
      referralLink: `https://t.me/${env.BOT_USERNAME || "hashfloww_bot"}?startapp=ref_${user.id}`,
      total,
      referrals,
      bonusNano: String(bonus?.total_nano || 0),
      rewardNano: (await env.DB.prepare("SELECT value FROM coin_settings WHERE key = 'referral_reward_nano'").first())?.value || "100000000",
      leaderboard,
    }, 200, origin);
  }

  if (path === "/api/notifications/settings" && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const preference = await env.DB.prepare(
      "SELECT enabled, language, timezone FROM user_notification_preferences WHERE telegram_user_id = ?",
    ).bind(user.id).first();
    return json({
      enabled: Number(preference?.enabled) === 1,
      language: ["ru", "en", "uk"].includes(preference?.language) ? preference.language : "ru",
      timezone: normalizeNotificationTimeZone(preference?.timezone),
    }, 200, origin);
  }

  if (path === "/api/notifications/settings" && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400, origin); }
    if (typeof body?.enabled !== "boolean") return json({ error: "Choose whether to enable notifications." }, 400, origin);
    const language = ["ru", "en", "uk"].includes(body.language) ? body.language : "ru";
    const timezone = normalizeNotificationTimeZone(body.timezone);
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(
      `INSERT INTO user_notification_preferences
         (telegram_user_id, enabled, language, timezone, last_notification_at, updated_at)
       VALUES (?, ?, ?, ?, 0, ?)
       ON CONFLICT(telegram_user_id) DO UPDATE SET
         enabled = excluded.enabled,
         language = excluded.language,
         timezone = excluded.timezone,
         updated_at = excluded.updated_at`,
    ).bind(user.id, body.enabled ? 1 : 0, language, timezone, now).run();
    if (!body.enabled) {
      await env.DB.prepare(
        "DELETE FROM telegram_notification_outbox WHERE telegram_user_id = ?",
      ).bind(user.id).run();
    }
    return json({ ok: true, enabled: body.enabled, language, timezone }, 200, origin);
  }

  if (path === "/api/withdrawals" && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const { results } = await env.DB.prepare(
      `SELECT id, amount_nano, wallet_address, status, created_at
         FROM withdrawals
        WHERE telegram_user_id = ?
        ORDER BY created_at DESC
        LIMIT 20`,
    ).bind(user.id).all();
    return json({ withdrawals: results }, 200, origin);
  }

  if (path === "/api/withdrawals" && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const [enabledSetting, startsSetting, deadlineSetting] = await Promise.all([
      env.DB.prepare("SELECT value FROM coin_settings WHERE key = 'withdrawal_enabled'").first(),
      env.DB.prepare("SELECT value FROM coin_settings WHERE key = 'withdrawal_starts_at'").first(),
      env.DB.prepare("SELECT value FROM coin_settings WHERE key = 'withdrawal_deadline'").first(),
    ]);
    if ((enabledSetting?.value || "1") !== "1") {
      return json({ error: "Withdrawals are disabled by administrator." }, 409, origin);
    }
    const withdrawalStartsAt = Number(startsSetting?.value || 0);
    if (withdrawalStartsAt > 0 && Math.floor(Date.now() / 1000) < withdrawalStartsAt) {
      return json({ error: "Withdrawal period has not started yet." }, 409, origin);
    }
    const deadline = Number(deadlineSetting?.value || 0);
    if (deadline > 0 && Math.floor(Date.now() / 1000) > deadline) {
      return json({ error: "The withdrawal deadline has passed." }, 409, origin);
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    if (!validTonAmount(body?.amountTon)) {
      return json({ error: "Enter a valid withdrawal amount in TON." }, 400, origin);
    }
    const amountNano = toNano(body.amountTon);
    if (BigInt(amountNano) < 15_000_000_000n) {
      return json({ error: "The minimum withdrawal is 15 TON." }, 400, origin);
    }
    const walletAddress = normalizeTonAddress(body?.address);
    if (!walletAddress) return json({ error: "Enter a valid TON address." }, 400, origin);

    const now = Math.floor(Date.now() / 1000);
    const recentRequest = await env.DB.prepare(
      `SELECT id FROM withdrawals
        WHERE telegram_user_id = ? AND created_at >= ?
        LIMIT 1`,
    ).bind(user.id, now - 7 * 24 * 60 * 60).first();
    if (recentRequest) {
      return json({ error: "Only one withdrawal request is allowed every 7 days." }, 429, origin);
    }

    const id = crypto.randomUUID();
    try {
      await env.DB.prepare(
        `INSERT INTO withdrawals (
           id, telegram_user_id, amount_nano, wallet_address, status, created_at, updated_at
         ) VALUES (?, ?, ?, ?, 'pending', ?, ?)`,
      ).bind(id, user.id, amountNano, walletAddress, now, now).run();
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("Insufficient withdrawal balance")) {
        return json({ error: "Insufficient balance for this withdrawal." }, 409, origin);
      }
      if (message.includes("Withdrawal limit is one request per week")
        || message.includes("withdrawals_one_pending_per_user")) {
        return json({ error: "Only one withdrawal request is allowed every 7 days." }, 429, origin);
      }
      throw error;
    }
    const withdrawal = await env.DB.prepare(
      `SELECT id, amount_nano, wallet_address, status, created_at
         FROM withdrawals WHERE id = ?`,
    ).bind(id).first();
    return json({ ok: true, withdrawal }, 201, origin);
  }

  if (request.method === "GET" && path === "/api/computers") {
    const [{ results: computers }, { results: overrides }, { results: archived }] = await Promise.all([
      env.DB.prepare(
        `SELECT id, model, filter, description_ru, description_en, description_uk,
                gpu, cpu, ram, storage, power, price_ton, daily_profit_ton, color
           FROM custom_computers
          WHERE active = 1
          ORDER BY created_at DESC`,
      ).all(),
      env.DB.prepare(
        `SELECT id, model, filter, description_ru, description_en, description_uk,
                gpu, cpu, ram, storage, power, price_ton, daily_profit_ton, color
           FROM computer_overrides`,
      ).all(),
      env.DB.prepare("SELECT computer_id FROM archived_computers").all(),
    ]);
    return json({ computers, overrides, archivedIds: archived.map(({ computer_id }) => computer_id) }, 200, origin);
  }

  if (path === "/api/admin/orders" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const { results } = await env.DB.prepare(
      `SELECT id, telegram_user_id, telegram_username, computer_id,
              start_at, end_at, provisioning_status
         FROM rentals
        WHERE provisioning_status = 'waiting_admin'
        ORDER BY start_at ASC
        LIMIT 100`,
    ).all();
    return json({ rentals: results }, 200, origin);
  }

  if (path === "/api/admin/withdrawals" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const { results } = await env.DB.prepare(
      `SELECT withdrawals.id, withdrawals.telegram_user_id, users.telegram_username,
              users.first_name, users.last_name, withdrawals.amount_nano,
              withdrawals.wallet_address, withdrawals.status, withdrawals.created_at,
              withdrawals.updated_at
         FROM withdrawals
         JOIN users ON users.telegram_user_id = withdrawals.telegram_user_id
        ORDER BY CASE withdrawals.status WHEN 'pending' THEN 0
                                          WHEN 'approved' THEN 1 ELSE 2 END,
                 withdrawals.created_at DESC
        LIMIT 100`,
    ).all();
    return json({ withdrawals: results }, 200, origin);
  }

  const withdrawalActionMatch =
    /^\/api\/admin\/withdrawals\/([0-9a-f-]{36})\/(approve|reject|paid)$/i.exec(path);
  if (withdrawalActionMatch && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const [, id, action] = withdrawalActionMatch;
    const transitions = {
      approve: ["pending", "approved"],
      reject: ["pending", "rejected"],
      paid: ["approved", "paid"],
    };
    const [currentStatus, nextStatus] = transitions[action];
    const result = await env.DB.prepare(
      `UPDATE withdrawals
          SET status = ?, updated_at = ?
        WHERE id = ? AND status = ?`,
    ).bind(nextStatus, Math.floor(Date.now() / 1000), id, currentStatus).run();
    if (!result.meta?.changes) {
      const current = await env.DB.prepare(
        "SELECT status FROM withdrawals WHERE id = ?",
      ).bind(id).first();
      if (!current) return json({ error: "Withdrawal request not found." }, 404, origin);
      return json({ error: `Withdrawal request is already ${current.status}.` }, 409, origin);
    }
    return json({ ok: true, status: nextStatus }, 200, origin);
  }

  const adminUserDetailMatch = /^\/api\/admin\/users\/([0-9]{1,20})$/.exec(path);
  if (adminUserDetailMatch && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const userId = adminUserDetailMatch[1];
    const [profile, mining, referrals, awards, withdrawals, giftOrders] = await Promise.all([
      env.DB.prepare("SELECT telegram_user_id, telegram_username, first_name, last_name, balance_nano, created_at, last_seen_at FROM users WHERE telegram_user_id = ?").bind(userId).first(),
      env.DB.prepare("SELECT balance_nano, taps_total, updated_at FROM mining_accounts WHERE telegram_user_id = ?").bind(userId).first(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM referrals WHERE referrer_telegram_user_id = ?").bind(userId).first(),
      env.DB.prepare("SELECT COALESCE(SUM(CAST(amount_nano AS INTEGER)), 0) AS total_nano FROM hfc_referral_awards WHERE referrer_telegram_user_id = ?").bind(userId).first(),
      env.DB.prepare("SELECT id, amount_nano, wallet_address, status, created_at FROM withdrawals WHERE telegram_user_id = ? ORDER BY created_at DESC LIMIT 20").bind(userId).all(),
      env.DB.prepare("SELECT id, gift_id, price_nano, status, created_at FROM gift_orders WHERE telegram_user_id = ? ORDER BY created_at DESC LIMIT 20").bind(userId).all(),
    ]);
    if (!profile) return json({ error: "User not found." }, 404, origin);
    const latestWallet = withdrawals.results.find((item) => item.wallet_address)?.wallet_address || null;
    return json({ profile, mining: mining || { balance_nano: "0", taps_total: 0 }, referrals: referrals?.total || 0, referralBonusNano: awards?.total_nano || "0", withdrawals: withdrawals.results, giftOrders: giftOrders.results, latestWallet }, 200, origin);
  }

  if (path === "/api/admin/users" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const cursor = url.searchParams.get("cursor");
    const cursorMatch = cursor ? /^(\d{1,12})\.([0-9]{1,20})$/.exec(cursor) : null;
    if (cursor && !cursorMatch) return json({ error: "Invalid user-list cursor." }, 400, origin);
    const query = cursorMatch
      ? `SELECT telegram_user_id, telegram_username, first_name, last_name,
                balance_nano, last_seen_at
           FROM users
          WHERE last_seen_at < ? OR (last_seen_at = ? AND telegram_user_id < ?)
          ORDER BY last_seen_at DESC, telegram_user_id DESC
          LIMIT 101`
      : `SELECT telegram_user_id, telegram_username, first_name, last_name,
                balance_nano, last_seen_at
           FROM users
          ORDER BY last_seen_at DESC, telegram_user_id DESC
          LIMIT 101`;
    const statement = env.DB.prepare(query);
    const { results } = await (cursorMatch
      ? statement.bind(Number(cursorMatch[1]), Number(cursorMatch[1]), cursorMatch[2])
      : statement).all();
    const hasMore = results.length > 100;
    const page = hasMore ? results.slice(0, 100) : results;
    const last = page.at(-1);
    return json({
      users: page,
      nextCursor: hasMore && last ? `${last.last_seen_at}.${last.telegram_user_id}` : null,
    }, 200, origin);
  }

  if (path === "/api/admin/promos" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const { results } = await env.DB.prepare(
      `SELECT code, discount_type, discount_value, bonus_nano, max_uses, used_count,
              active, starts_at, expires_at, created_at
         FROM promo_codes
        ORDER BY created_at DESC
        LIMIT 200`,
    ).all();
    return json({ promos: results }, 200, origin);
  }

  if (path === "/api/admin/promos" && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    const code = typeof body?.code === "string" ? body.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "") : "";
    const discountType = body?.discountType;
    if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
      return json({ error: "Promo code must contain 3–32 letters, digits, hyphens or underscores." }, 400, origin);
    }
    if (!["percent", "fixed"].includes(discountType)) {
      return json({ error: "Choose percent or fixed promo discount." }, 400, origin);
    }
    let discountValue;
    if (discountType === "percent") {
      const percent = Number(body?.discountValue);
      if (!Number.isInteger(percent) || percent < 1 || percent > 90) {
        return json({ error: "Percent discount must be an integer from 1 to 90." }, 400, origin);
      }
      discountValue = String(percent);
    } else {
      if (!validTonAmount(body?.discountValue, true)) {
        return json({ error: "Fixed discount must be a valid TON amount." }, 400, origin);
      }
      discountValue = toNano(String(body.discountValue));
    }
    let bonusNano = "0";
    if (body?.bonusTon !== undefined && body?.bonusTon !== "") {
      if (!validTonAmount(body.bonusTon, true)) {
        return json({ error: "Bonus must be a valid TON amount." }, 400, origin);
      }
      bonusNano = toNano(String(body.bonusTon));
    }
    const maxUses = body?.maxUses === null || body?.maxUses === ""
      ? null
      : Number(body?.maxUses);
    if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > 1000000)) {
      return json({ error: "Maximum uses must be between 1 and 1,000,000." }, 400, origin);
    }
    const now = Math.floor(Date.now() / 1000);
    const startsAt = body?.startsAt ? Math.floor(new Date(body.startsAt).getTime() / 1000) : null;
    const expiresAt = body?.expiresAt ? Math.floor(new Date(body.expiresAt).getTime() / 1000) : null;
    if (startsAt !== null && !Number.isFinite(startsAt)) {
      return json({ error: "Invalid start date." }, 400, origin);
    }
    if (expiresAt !== null && (!Number.isFinite(expiresAt) || (startsAt !== null && expiresAt <= startsAt))) {
      return json({ error: "Invalid expiration date." }, 400, origin);
    }
    await env.DB.prepare(
      `INSERT INTO promo_codes (
         code, discount_type, discount_value, bonus_nano, max_uses,
         used_count, active, starts_at, expires_at, created_at
       ) VALUES (?, ?, ?, ?, ?, 0, 1, ?, ?, ?)`,
    ).bind(code, discountType, discountValue, bonusNano, maxUses, startsAt, expiresAt, now).run();
    return json({ ok: true, code }, 201, origin);
  }

  const promoActionMatch = /^\/api\/admin\/promos\/([A-Z0-9_-]{3,32})\/(activate|deactivate)$/i.exec(path);
  if (promoActionMatch && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const active = promoActionMatch[2] === "activate" ? 1 : 0;
    const result = await env.DB.prepare(
      "UPDATE promo_codes SET active = ? WHERE code = ?",
    ).bind(active, promoActionMatch[1].toUpperCase()).run();
    if (!result.meta?.changes) return json({ error: "Promo code not found." }, 404, origin);
    return json({ ok: true, active: Boolean(active) }, 200, origin);
  }

  const userBonusMatch = /^\/api\/admin\/users\/([0-9]{1,20})\/bonus$/.exec(path);
  if (userBonusMatch && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    if (!validTonAmount(body?.bonusTon, true) || BigInt(toNano(String(body.bonusTon))) <= 0n) {
      return json({ error: "Bonus must be a positive TON amount." }, 400, origin);
    }
    const bonusNano = toNano(String(body.bonusTon));
    const user = await env.DB.prepare(
      "SELECT telegram_user_id FROM users WHERE telegram_user_id = ?",
    ).bind(userBonusMatch[1]).first();
    if (!user) return json({ error: "Telegram user not found." }, 404, origin);
    const now = Math.floor(Date.now() / 1000);
    await env.DB.batch([
      env.DB.prepare(
        `UPDATE users
            SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + ?)
          WHERE telegram_user_id = ?`,
      ).bind(bonusNano, userBonusMatch[1]),
      env.DB.prepare(
        `INSERT INTO balance_events (
           id, telegram_user_id, previous_balance_nano, new_balance_nano, created_at
         )
         SELECT ?, telegram_user_id,
                printf('%d', CAST(balance_nano AS INTEGER) - ?),
                balance_nano, ?
           FROM users WHERE telegram_user_id = ?`,
      ).bind(
        crypto.randomUUID(),
        bonusNano,
        now,
        userBonusMatch[1],
      ),
    ]);
    return json({ ok: true, bonusNano }, 200, origin);
  }

  const userBalanceMatch = /^\/api\/admin\/users\/([0-9]{1,20})\/balance$/.exec(path);
  if (userBalanceMatch && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    if (!validTonAmount(body?.balanceTon, true)) {
      return json({ error: "Balance must be a non-negative TON amount with up to 9 decimal places." }, 400, origin);
    }
    const balanceNano = toNano(String(body.balanceTon));
    const user = await env.DB.prepare(
      "SELECT telegram_user_id FROM users WHERE telegram_user_id = ?",
    ).bind(userBalanceMatch[1]).first();
    if (!user) return json({ error: "Telegram user not found. Ask them to open the Mini App first." }, 404, origin);
    const eventId = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO balance_events (
           id, telegram_user_id, previous_balance_nano, new_balance_nano, created_at
         )
         SELECT ?, telegram_user_id, balance_nano, ?, ?
           FROM users WHERE telegram_user_id = ?`,
      ).bind(eventId, balanceNano, now, userBalanceMatch[1]),
      env.DB.prepare(
        "UPDATE users SET balance_nano = ? WHERE telegram_user_id = ?",
      ).bind(balanceNano, userBalanceMatch[1]),
    ]);
    return json({ ok: true, balanceNano }, 200, origin);
  }

  if (path === "/api/admin/computers" && request.method === "GET") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const [{ results: computers }, { results: overrides }, { results: archived }] = await Promise.all([
      env.DB.prepare(
        `SELECT id, model, filter, gpu, cpu, ram, storage, power, price_ton,
                daily_profit_ton, active, created_at
           FROM custom_computers
          ORDER BY created_at DESC`,
      ).all(),
      env.DB.prepare(
        `SELECT id, model, filter, description_ru, description_en, description_uk,
                gpu, cpu, ram, storage, power, price_ton, daily_profit_ton, color
           FROM computer_overrides`,
      ).all(),
      env.DB.prepare("SELECT computer_id FROM archived_computers").all(),
    ]);
    return json({ computers, overrides, archivedIds: archived.map(({ computer_id }) => computer_id) }, 200, origin);
  }

  const computerAvailabilityMatch = /^\/api\/admin\/computers\/([A-Za-z0-9-]+)\/availability$/.exec(path);
  if (computerAvailabilityMatch && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    if (typeof body?.active !== "boolean") {
      return json({ error: "Computer availability must be true or false." }, 400, origin);
    }
    const id = computerAvailabilityMatch[1];
    if (Object.hasOwn(PRICE_TON, id)) {
      if (body.active) {
        await env.DB.prepare("DELETE FROM archived_computers WHERE computer_id = ?").bind(id).run();
      } else {
        await env.DB.prepare(
          "INSERT OR IGNORE INTO archived_computers (computer_id, archived_at) VALUES (?, ?)",
        ).bind(id, Math.floor(Date.now() / 1000)).run();
      }
      return json({ ok: true, active: body.active }, 200, origin);
    }
    if (!/^custom-[0-9a-f-]{36}$/i.test(id)) {
      return json({ error: "Unknown computer selection." }, 400, origin);
    }
    const result = await env.DB.prepare(
      "UPDATE custom_computers SET active = ? WHERE id = ?",
    ).bind(body.active ? 1 : 0, id).run();
    if (!result.meta?.changes) return json({ error: "Computer not found." }, 404, origin);
    return json({ ok: true, active: body.active }, 200, origin);
  }

  if (path === "/api/admin/computers" && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    const fields = {
      model: boundedText(body?.model, 80),
      filter: body?.filter === "budget" || body?.filter === "advanced" ? body.filter : null,
      descriptionRu: boundedText(body?.descriptionRu, 300),
      descriptionEn: boundedText(body?.descriptionEn, 300),
      descriptionUk: boundedText(body?.descriptionUk, 300),
      gpu: boundedText(body?.gpu, 80),
      cpu: boundedText(body?.cpu, 80),
      ram: boundedText(body?.ram, 40),
      storage: boundedText(body?.storage, 60),
      power: boundedText(body?.power, 40),
      color: CUSTOM_COMPUTER_COLORS.has(body?.color) ? body.color : null,
    };
    if (Object.values(fields).some((value) => value === null)
      || !validTonAmount(body?.priceTon)
      || !validTonAmount(body?.dailyProfitTon, true)) {
      return json({ error: "Complete every computer field and enter valid monthly price and daily profitability amounts in TON (up to 9 decimal places)." }, 400, origin);
    }

    const id = typeof body?.id === "string" ? body.id : null;
    if (id && Object.hasOwn(PRICE_TON, id)) {
      await env.DB.prepare(
        `INSERT INTO computer_overrides (
           id, model, filter, description_ru, description_en, description_uk,
           gpu, cpu, ram, storage, power, price_ton, daily_profit_ton, color
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           model = excluded.model, filter = excluded.filter,
           description_ru = excluded.description_ru, description_en = excluded.description_en,
           description_uk = excluded.description_uk, gpu = excluded.gpu,
           cpu = excluded.cpu, ram = excluded.ram, storage = excluded.storage,
           power = excluded.power, price_ton = excluded.price_ton,
           daily_profit_ton = excluded.daily_profit_ton, color = excluded.color`,
      ).bind(
        id, fields.model, fields.filter, fields.descriptionRu, fields.descriptionEn,
        fields.descriptionUk, fields.gpu, fields.cpu, fields.ram, fields.storage,
        fields.power, String(body.priceTon).trim(), String(body.dailyProfitTon).trim(), fields.color,
      ).run();
      return json({ ok: true, id }, 200, origin);
    }

    if (id && !/^custom-[0-9a-f-]{36}$/i.test(id)) {
      return json({ error: "Unknown computer selection." }, 400, origin);
    }
    if (id) {
      const result = await env.DB.prepare(
        `UPDATE custom_computers
            SET model = ?, filter = ?, description_ru = ?, description_en = ?,
                description_uk = ?, gpu = ?, cpu = ?, ram = ?, storage = ?,
                power = ?, price_ton = ?, daily_profit_ton = ?, color = ?
          WHERE id = ? AND active = 1`,
      ).bind(
        fields.model, fields.filter, fields.descriptionRu, fields.descriptionEn,
        fields.descriptionUk, fields.gpu, fields.cpu, fields.ram, fields.storage,
        fields.power, String(body.priceTon).trim(), String(body.dailyProfitTon).trim(), fields.color, id,
      ).run();
      if (!result.meta?.changes) return json({ error: "Computer not found." }, 404, origin);
      return json({ ok: true, id }, 200, origin);
    }

    const newId = `custom-${crypto.randomUUID()}`;
    await env.DB.prepare(
      `INSERT INTO custom_computers (
         id, model, filter, description_ru, description_en, description_uk,
         gpu, cpu, ram, storage, power, price_ton, daily_profit_ton, color, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      newId,
      fields.model,
      fields.filter,
      fields.descriptionRu,
      fields.descriptionEn,
      fields.descriptionUk,
      fields.gpu,
      fields.cpu,
      fields.ram,
      fields.storage,
      fields.power,
      String(body.priceTon).trim(),
      String(body.dailyProfitTon).trim(),
      fields.color,
      Math.floor(Date.now() / 1000),
    ).run();
    return json({ ok: true, id: newId }, 201, origin);
  }

  const readyMatch = /^\/api\/admin\/rentals\/([0-9a-f-]{36})\/ready$/i.exec(path);
  if (readyMatch && request.method === "POST") {
    if (!(await getAdminAuth(request, env))) return json({ error: "Unauthorized." }, 401, origin);
    const result = await env.DB.prepare(
      `UPDATE rentals
          SET provisioning_status = 'ready', ready_at = ?
        WHERE id = ? AND provisioning_status = 'waiting_admin'`,
    ).bind(Math.floor(Date.now() / 1000), readyMatch[1]).run();
    if (!result.meta.changes) return json({ error: "Rental not found or already updated." }, 404, origin);
    return json({ ok: true }, 200, origin);
  }

  if (path === "/api/promos" && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const now = Math.floor(Date.now() / 1000);
    const { results } = await env.DB.prepare(
      `SELECT code, discount_type, discount_value, bonus_nano,
              max_uses, used_count, expires_at
         FROM promo_codes
        WHERE active = 1
          AND (starts_at IS NULL OR starts_at <= ?)
          AND (expires_at IS NULL OR expires_at > ?)
          AND (max_uses IS NULL OR used_count < max_uses)
          AND NOT EXISTS (
            SELECT 1 FROM promo_redemptions
             WHERE promo_redemptions.code = promo_codes.code
               AND promo_redemptions.telegram_user_id = ?
          )
        ORDER BY created_at DESC
        LIMIT 20`,
    ).bind(now, now, user.id).all();
    return json({
      promos: results.map((promo) => ({
        code: promo.code,
        discountType: promo.discount_type,
        discountValue: promo.discount_type === "percent"
          ? promo.discount_value
          : promo.discount_value,
        bonusNano: promo.bonus_nano,
        expiresAt: promo.expires_at,
      })),
    }, 200, origin);
  }

  if (path === "/api/promo/validate" && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    const code = typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";
    if (!code) return json({ error: "Enter a promo code." }, 400, origin);
    const now = Math.floor(Date.now() / 1000);
    const promo = await env.DB.prepare(
      `SELECT code, discount_type, discount_value, bonus_nano,
              max_uses, used_count, active, starts_at, expires_at
         FROM promo_codes WHERE code = ?`,
    ).bind(code).first();
    if (!promo || promo.active !== 1
      || (promo.starts_at && now < promo.starts_at)
      || (promo.expires_at && now > promo.expires_at)
      || (promo.max_uses !== null && promo.used_count >= promo.max_uses)
      || await env.DB.prepare(
        "SELECT 1 FROM promo_redemptions WHERE code = ? AND telegram_user_id = ?",
      ).bind(code, user.id).first()) {
      return json({ error: "This promo code is invalid or has already been used." }, 400, origin);
    }
    return json({
      valid: true,
      code,
      discountType: promo.discount_type,
      discountValue: promo.discount_type === "percent"
        ? promo.discount_value
        : promo.discount_value,
      bonusNano: promo.bonus_nano,
    }, 200, origin);
  }

  if (path === "/api/deposits" && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    if (!validTonAmount(body?.amountTon)) {
      return json({ error: "Enter a valid deposit amount in TON." }, 400, origin);
    }
    const amountNano = toNano(String(body.amountTon));
    if (BigInt(amountNano) < 1_000_000_000n) {
      return json({ error: "The minimum deposit is 1 TON." }, 400, origin);
    }
    if (!env.TON_RECEIVER || !env.TONCENTER_API_KEY) {
      return json({ error: "TON deposits are not configured on the server." }, 503, origin);
    }
    const now = Math.floor(Date.now() / 1000);
    const id = crypto.randomUUID();
    await env.DB.prepare(
      `INSERT INTO deposits (
         id, telegram_user_id, amount_nano, status,
         created_at, expires_at
       ) VALUES (?, ?, ?, 'pending', ?, ?)`,
    ).bind(id, user.id, amountNano, now, now + ORDER_LIFETIME_SECONDS).run();
    return json({
      id,
      amountNano,
      recipient: env.TON_RECEIVER,
      network: env.TON_NETWORK || "-239",
      validUntil: now + ORDER_LIFETIME_SECONDS,
    }, 201, origin);
  }

  const depositMatch = /^\/api\/deposits\/([0-9a-f-]{36})$/i.exec(path);
  if (depositMatch && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    let deposit = await env.DB.prepare(
      `SELECT id, telegram_user_id, amount_nano, status,
              created_at, expires_at, paid_at, transaction_hash
         FROM deposits WHERE id = ? AND telegram_user_id = ?`,
    ).bind(depositMatch[1], user.id).first();
    if (!deposit) return json({ error: "Deposit not found." }, 404, origin);
    if (deposit.status === "pending") {
      const payment = await findConfirmedPayment(deposit, env);
      if (payment) {
        await env.DB.batch([
          env.DB.prepare(
            `UPDATE deposits
                SET status = 'paid', paid_at = ?, transaction_hash = ?
              WHERE id = ? AND status = 'pending'`,
          ).bind(payment.timestamp, payment.hash, deposit.id),
          env.DB.prepare(
            `UPDATE users
                SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + ?)
              WHERE telegram_user_id = ?`,
          ).bind(deposit.amount_nano, user.id),
          env.DB.prepare(
            `INSERT INTO balance_events (
               id, telegram_user_id, previous_balance_nano, new_balance_nano, created_at
             )
             SELECT ?, telegram_user_id,
                    printf('%d', CAST(balance_nano AS INTEGER) - ?),
                    balance_nano, ?
               FROM users WHERE telegram_user_id = ?`,
          ).bind(crypto.randomUUID(), deposit.amount_nano, payment.timestamp, user.id),
        ]);
        deposit = await env.DB.prepare(
          `SELECT id, telegram_user_id, amount_nano, status,
                  created_at, expires_at, paid_at, transaction_hash
             FROM deposits WHERE id = ? AND telegram_user_id = ?`,
        ).bind(deposit.id, user.id).first();
      } else if (deposit.expires_at + ORDER_SETTLEMENT_GRACE_SECONDS
        < Math.floor(Date.now() / 1000)) {
        await env.DB.prepare(
          "UPDATE deposits SET status = 'expired' WHERE id = ? AND status = 'pending'",
        ).bind(deposit.id).run();
        deposit.status = "expired";
      }
    }
    return json({ deposit }, 200, origin);
  }

  if (path === "/api/orders" && request.method === "POST") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400, origin);
    }
    const computerId = body?.computerId;
    const durationMonths = Number.isInteger(body?.durationMonths)
      ? body.durationMonths
      : 1;
    if (![1, 3, 6, 12].includes(durationMonths)) {
      return json({ error: "Choose a rental duration of 1, 3, 6 or 12 months." }, 400, origin);
    }
    const promoCode = typeof body?.promoCode === "string"
      ? body.promoCode.trim().toUpperCase()
      : "";
    const paymentMethod = body?.paymentMethod === undefined ? "ton" : body.paymentMethod;
    if (paymentMethod !== "ton" && paymentMethod !== "balance") {
      return json({ error: "Choose TON wallet or app balance as the payment method." }, 400, origin);
    }
    let price = null;
    if (typeof computerId === "string" && Object.hasOwn(PRICE_TON, computerId)) {
      const archived = await env.DB.prepare(
        "SELECT 1 AS archived FROM archived_computers WHERE computer_id = ?",
      ).bind(computerId).first();
      if (archived) return json({ error: "This computer is not currently available for rent." }, 409, origin);
      const override = await env.DB.prepare(
        "SELECT price_ton FROM computer_overrides WHERE id = ?",
      ).bind(computerId).first();
      price = override?.price_ton || PRICE_TON[computerId];
    }
    if (!price && typeof computerId === "string") {
      const computer = await env.DB.prepare(
        "SELECT price_ton FROM custom_computers WHERE id = ? AND active = 1",
      ).bind(computerId).first();
      price = computer?.price_ton;
    }
    if (!price) return json({ error: "Unknown computer selection." }, 400, origin);
    const monthlyNano = toNano(price);
    const originalAmountNano = (BigInt(monthlyNano) * BigInt(durationMonths)).toString();
    let discountAmountNano = "0";
    let promo = null;
    if (promoCode) {
      promo = await env.DB.prepare(
        `SELECT code, discount_type, discount_value, bonus_nano,
                max_uses, used_count, active, starts_at, expires_at
           FROM promo_codes WHERE code = ?`,
      ).bind(promoCode).first();
      const now = Math.floor(Date.now() / 1000);
      if (!promo || promo.active !== 1
        || (promo.starts_at && now < promo.starts_at)
        || (promo.expires_at && now > promo.expires_at)
        || (promo.max_uses !== null && promo.used_count >= promo.max_uses)
        || await env.DB.prepare(
          "SELECT 1 FROM promo_redemptions WHERE code = ? AND telegram_user_id = ?",
        ).bind(promoCode, user.id).first()) {
        return json({ error: "This promo code is invalid or has already been used." }, 400, origin);
      }
      if (promo.discount_type === "percent") {
        discountAmountNano = (BigInt(originalAmountNano) * BigInt(promo.discount_value)) / 100n;
      } else {
        discountAmountNano = promo.discount_value;
      }
      if (BigInt(discountAmountNano) > BigInt(originalAmountNano)) {
        discountAmountNano = originalAmountNano;
      }
    }
    const amountNano = (BigInt(originalAmountNano) - BigInt(discountAmountNano)).toString();
    const now = Math.floor(Date.now() / 1000);
    if (paymentMethod === "balance") {
      const orderId = crypto.randomUUID();
      const rentalId = crypto.randomUUID();
      const redemptionStatements = [];
      if (promo) {
        redemptionStatements.push(
          env.DB.prepare(
            `INSERT INTO promo_redemptions (
               id, code, telegram_user_id, order_id, discount_amount_nano,
               bonus_nano, created_at
             ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          ).bind(
            crypto.randomUUID(),
            promoCode,
            user.id,
            orderId,
            discountAmountNano,
            promo.bonus_nano,
            now,
          ),
          env.DB.prepare(
            "UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ?",
          ).bind(promoCode),
        );
        if (BigInt(promo.bonus_nano) > 0n) {
          redemptionStatements.push(
            env.DB.prepare(
              `UPDATE users
                  SET balance_nano = printf('%d', CAST(balance_nano AS INTEGER) + ?)
                WHERE telegram_user_id = ?`,
            ).bind(promo.bonus_nano, user.id),
          );
        }
      }
      try {
        await env.DB.batch([
          env.DB.prepare(
            `INSERT INTO orders (
               id, telegram_user_id, telegram_username, computer_id, amount_nano,
               status, created_at, expires_at, paid_at, payment_method,
               duration_months, original_amount_nano, discount_amount_nano, promo_code
             ) VALUES (?, ?, ?, ?, ?, 'paid', ?, ?, ?, 'balance', ?, ?, ?, ?)`,
          ).bind(orderId, user.id, user.username, computerId, amountNano, now, now, now,
            durationMonths, originalAmountNano, discountAmountNano, promoCode || null),
          env.DB.prepare(
            `INSERT INTO rentals (
               id, order_id, telegram_user_id, telegram_username, computer_id,
               start_at, end_at, uptime_tracking_started_at, provisioning_status,
               duration_months
             )
             SELECT ?, id, telegram_user_id, telegram_username, computer_id,
                    paid_at, paid_at + ?, paid_at, 'waiting_admin', duration_months
               FROM orders WHERE id = ? AND status = 'paid'
                 AND payment_method = 'balance'`,
          ).bind(rentalId, RENTAL_LIFETIME_SECONDS * durationMonths, orderId),
          ...redemptionStatements,
        ]);
      } catch (error) {
        if (error instanceof Error && error.message.includes("Insufficient app balance")) {
          return json({ error: "Insufficient app balance for this rental." }, 409, origin);
        }
        throw error;
      }
      return json({
        id: orderId,
        status: "paid",
        paymentMethod,
        amountNano,
        rental: {
          id: rentalId,
          order_id: orderId,
          telegram_user_id: user.id,
          telegram_username: user.username,
          computer_id: computerId,
          start_at: now,
          end_at: now + RENTAL_LIFETIME_SECONDS * durationMonths,
          duration_months: durationMonths,
          provisioning_status: "waiting_admin",
        },
      }, 201, origin);
    }
    const receiver = normalizeTonAddress(env.TON_RECEIVER);
    if (!receiver || !env.TONCENTER_API_KEY) {
      return json({ error: "TON payments are not configured on the server." }, 503, origin);
    }

    const existing = await env.DB.prepare(
      `SELECT id, amount_nano, created_at, expires_at
         FROM orders
        WHERE telegram_user_id = ? AND computer_id = ? AND status = 'pending'
          AND duration_months = ?
          AND COALESCE(promo_code, '') = ?
          AND expires_at > ?
        ORDER BY created_at DESC LIMIT 1`,
    ).bind(user.id, computerId, durationMonths, promoCode, now).first();
    const order = existing ?? {
      id: crypto.randomUUID(),
      amount_nano: amountNano,
      created_at: now,
      expires_at: now + ORDER_LIFETIME_SECONDS,
    };
    if (!existing) {
      await env.DB.prepare(
        `INSERT INTO orders (
           id, telegram_user_id, telegram_username, computer_id, amount_nano,
           status, created_at, expires_at, duration_months,
           original_amount_nano, discount_amount_nano, promo_code
         ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
      ).bind(
        order.id,
        user.id,
        user.username,
        computerId,
        order.amount_nano,
        order.created_at,
        order.expires_at,
        durationMonths,
        originalAmountNano,
        discountAmountNano,
        promoCode || null,
      ).run();
    }
    return json({
      id: order.id,
      computerId,
      amountNano: order.amount_nano,
      recipient: env.TON_RECEIVER,
      network: env.TON_NETWORK || "-239",
      validUntil: order.expires_at,
    }, 201, origin);
  }

  if (path === "/api/history" && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const [{ results: orders }, { results: balanceEvents }] = await Promise.all([
      env.DB.prepare(
        `SELECT id, computer_id, amount_nano, original_amount_nano,
                discount_amount_nano, promo_code, payment_method, status,
                duration_months, created_at, paid_at, expires_at
           FROM orders
          WHERE telegram_user_id = ?
          ORDER BY created_at DESC
          LIMIT 100`,
      ).bind(user.id).all(),
      env.DB.prepare(
        `SELECT id, previous_balance_nano, new_balance_nano, created_at
           FROM balance_events
          WHERE telegram_user_id = ?
          ORDER BY created_at DESC
          LIMIT 100`,
      ).bind(user.id).all(),
    ]);
    return json({ orders, balanceEvents }, 200, origin);
  }

  const orderMatch = /^\/api\/orders\/([0-9a-f-]{36})$/i.exec(path);
  if (orderMatch && request.method === "GET") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    return checkOrder(orderMatch[1], user, env, origin);
  }

  if (request.method === "GET" && path === "/api/rentals") {
    const user = await authenticateTelegram(request, env);
    await requireCurrentConsent(user, env);
    const now = Math.floor(Date.now() / 1000);
    const { results } = await env.DB.prepare(
      `SELECT rentals.id, rentals.computer_id, rentals.start_at, rentals.end_at,
              rentals.provisioning_status, rentals.duration_months, rentals.renewal_count,
              COALESCE(
                (SELECT daily_profit_ton FROM computer_overrides
                  WHERE computer_overrides.id = rentals.computer_id),
                (SELECT daily_profit_ton FROM custom_computers
                  WHERE custom_computers.id = rentals.computer_id),
                '0'
              ) AS daily_profit_ton
         FROM rentals
        WHERE rentals.telegram_user_id = ?
          AND (
            rentals.end_at > ?
            OR rentals.id IN (
              SELECT id FROM rentals
               WHERE telegram_user_id = ? AND end_at <= ?
               ORDER BY start_at DESC
               LIMIT 100
            )
          )
        ORDER BY rentals.start_at DESC`,
    ).bind(user.id, now, user.id, now).all();
    return json({ rentals: results }, 200, origin);
  }

  return json({ error: "Not found." }, 404, origin);
}

export default {
  async scheduled(_controller, env, context) {
    context.waitUntil(deliverTelegramNotifications(env).catch((error) => {
      console.error("Telegram notification outbox failed.", error instanceof Error ? error.message : "Unknown error.");
    }));
  },
  async fetch(request, env) {
    const origin = isAllowedOrigin(request, env);
    if (request.method === "OPTIONS") return corsPreflight(request, env);
    if (!origin) return json({ error: "Origin is not allowed." }, 403);

    try {
      return await handleApi(request, env, origin);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected server error.";
      const status = /18|agreement|consent/i.test(message)
        ? 403
        : /Telegram|session|user data|authentication/i.test(message) ? 401 : 503;
      return json({ error: message }, status, origin);
    }
  },
};
