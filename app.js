const state = { account: null, missions: [], gifts: [], orders: [], news: [], history: [], referrals: null, withdrawalDeadline: 0, withdrawalEnabled: true, withdrawalStartsAt: 0, language:"ru", terms: null };

function apiBase() {
  const value = window.APP_CONFIG?.apiBaseUrl?.trim();
  if (!value) throw new Error("Backend не настроен в config.js");
  const url = new URL(value);
  if (url.protocol !== "https:") throw new Error("Backend должен использовать HTTPS");
  return url.href.replace(/\/+$/, "");
}

async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  const initData = window.Telegram?.WebApp?.initData;
  if (initData) headers.set("X-Telegram-Init-Data", initData);
  const response = await fetch(`${apiBase()}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await response.json().catch(() => ({ error: "Некорректный ответ сервера" }));
  if (!response.ok) throw new Error(data.error || "Ошибка сервера");
  return data;
}

function nanoToCoins(value) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return "0.00";
  const nano = BigInt(value);
  const whole = nano / 100000000n;
  const fraction = nano % 100000000n;
  if (fraction === 0n) return whole.toString();
  return `${whole}.${fraction.toString().padStart(8, "0").replace(/0+$/, "")}`;
}

const appTranslations = {
  ru:{welcome:"Привет",tap:"НАЖМИ",mine:"Майнинг",missions:"Миссии",news:"Новости",friends:"Друзья",gifts:"Подарки",settings:"Настройки",age:"Мне исполнилось 18 лет.",continue:"Продолжить",eyebrow:"НАЧНЁМ ПУТЬ В HASHFLOW",title:"Добро пожаловать!",intro:"Нажимайте, майните HFC и получайте Telegram-подарки. Сначала подтвердите правила аккаунта.",terms:"Я принимаю"},

  en:{welcome:"Hello",tap:"TAP",mine:"Mining",missions:"Missions",news:"News",friends:"Friends",gifts:"Gifts",settings:"Settings",age:"I am at least 18 years old.",continue:"Continue",eyebrow:"START YOUR HASHFLOW JOURNEY",title:"Welcome!",intro:"Tap, mine HFC and exchange it for Telegram gifts. Please confirm the account rules first.",terms:"I accept"},

  uk:{welcome:"Привіт",tap:"НАТИСНИ",mine:"Майнінг",missions:"Місії",news:"Новини",friends:"Друзі",gifts:"Подарунки",settings:"Налаштування",age:"Мені виповнилось 18 років.",continue:"Продовжити",eyebrow:"ПОЧНЕМО ПОДОРОЖ У HASHFLOW",title:"Ласкаво просимо!",intro:"Натискайте, майньте HFC і обмінюйте монети на подарунки Telegram. Спочатку підтвердьте правила акаунта.",terms:"Я приймаю"},

};

function setAppLanguage(language) {
  const next = ["ru","en","uk"].includes(language) ? language : "ru";
  state.language = next;
  document.documentElement.lang = next;
  try { localStorage.setItem("hashflow-language", next); } catch {}
  ["app-language","settings-language","consent-language"].forEach((id) => {
    const select = document.querySelector(`#${id}`);
    if (select) select.value = next;
  });
  const text = appTranslations[next];
  const welcomePrefix = document.querySelector("#welcome-prefix");
  if (welcomePrefix) welcomePrefix.textContent = text.welcome;
  const tapSmall = document.querySelector(".mine-button-core small");
  if (tapSmall) tapSmall.textContent = text.tap;
  const navLabels = {mine:text.mine,missions:text.missions,news:text.news,referrals:text.friends,gifts:text.gifts,profile:text.settings};
  document.querySelectorAll("[data-view]").forEach((button) => {
    const label = button.querySelector("span:last-child");
    if (label) label.textContent = navLabels[button.dataset.view] || label.textContent;
  });
  const ageText = document.querySelector("#consent-age-text") || document.querySelector("#consent-age + span");
  if (ageText) ageText.textContent = text.age;
  const consentSubmit = document.querySelector("#consent-submit");
  if (consentSubmit) consentSubmit.textContent = text.continue;
  const consentEyebrow=document.querySelector("#consent-eyebrow");if(consentEyebrow)consentEyebrow.textContent=text.eyebrow;
  const consentTitle=document.querySelector("#consent-title");if(consentTitle)consentTitle.textContent=text.title;
  const consentIntro=document.querySelector("#consent-intro");if(consentIntro)consentIntro.textContent=text.intro;
  const consentTermsText=document.querySelector("#consent-terms-text");if(consentTermsText)consentTermsText.childNodes[0].nodeValue=`${text.terms} `;
  const termsLink=document.querySelector("#consent-terms-text a");if(termsLink)termsLink.href=`./terms.html?lang=${next}`;
  const termsSettingLink=document.querySelector(".settings-list a[href*=\"terms.html\"]");if(termsSettingLink)termsSettingLink.href=`./terms.html?lang=${next}`;
}

function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => element.classList.remove("show"), 2600);
}

function navigate(view) {
  document.querySelectorAll(".view").forEach((element) => element.classList.toggle("active", element.id === `${view}-view`));
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function missionCard(mission) {
  const current = mission.progress || 0;
  const target = Number(mission.target) || 1;
  const percent = Math.min(100, Math.round((current / target) * 100));
  const title = mission.title_ru || mission.title_en || "Миссия";
  const description = mission.description_ru || mission.description_en || "Выполните условие миссии.";
  const card = document.createElement("article");
  card.className = `mission-card${mission.claimed ? " completed" : ""}`;
  card.innerHTML = `<h3></h3><p></p><div class="mission-progress"><span style="width:${percent}%"></span></div><div class="mission-meta"><strong>+${nanoToCoins(mission.reward_nano)} HFC</strong><button type="button" ${mission.claimed || current < target ? "disabled" : ""}></button></div>`;
  card.querySelector("h3").textContent = title;
  card.querySelector("p").textContent = description;
  const button = card.querySelector("button");
  button.textContent = mission.claimed ? "Получено" : current >= target ? "Получить" : `${Math.min(current, target)} / ${target}`;
  button.addEventListener("click", () => claimMission(mission.id));
  return card;
}

function renderMissions() {
  const list = document.querySelector("#mission-list");
  const preview = document.querySelector("#mission-preview");
  list.replaceChildren();
  preview.replaceChildren();
  if (!state.missions.length) {
    list.innerHTML = '<article class="mission-card"><h3>Миссий пока нет</h3><p>Администратор скоро добавит новые задания.</p></article>';
  }
  state.missions.forEach((mission, index) => {
    list.append(missionCard(mission));
    if (index < 2) preview.append(missionCard(mission));
  });
  document.querySelector("#active-missions").textContent = String(state.missions.filter((item) => !item.claimed).length);
}

function giftCard(gift) {
  const card = document.createElement("article");
  card.className = "gift-card";
  card.innerHTML = '<div class="gift-art"></div><h3></h3><div class="gift-price"><strong></strong><button type="button">Обменять</button></div>';
  card.querySelector(".gift-art").textContent = gift.emoji || "🎁";
  card.querySelector("h3").textContent = gift.title;
  card.querySelector("strong").textContent = `${nanoToCoins(gift.price_nano)} HFC`;
  card.querySelector("button").addEventListener("click", () => openGiftModal(gift));
  return card;
}

function renderGifts() {
  const grid = document.querySelector("#gift-grid");
  grid.replaceChildren();
  if (!state.gifts.length) grid.innerHTML = '<article class="gift-card"><div class="gift-art">🎁</div><h3>Подарки скоро появятся</h3></article>';
  state.gifts.forEach((gift) => grid.append(giftCard(gift)));
  const list = document.querySelector("#gift-orders");
  list.replaceChildren();
  if (!state.orders.length) list.innerHTML = '<p class="page-subtitle">Обменов пока нет.</p>';
  const labels = { pending: "На проверке", approved: "Одобрено", rejected: "Отклонено", fulfilled: "Выдано" };
  state.orders.forEach((order) => {
    const row = document.createElement("article");
    row.className = "order-row";
    row.innerHTML = '<strong></strong><span></span>';
    row.querySelector("strong").textContent = state.gifts.find((gift) => gift.id === order.gift_id)?.title || "Telegram-подарок";
    row.querySelector("span").textContent = `${labels[order.status] || order.status} · ${nanoToCoins(order.price_nano)} HFC`;
    list.append(row);
  });
}

function renderNews() {
  const list = document.querySelector("#news-list");
  list.replaceChildren();
  if (!state.news.length) {
    list.innerHTML = '<article class="news-card"><span class="news-card-date">HashFlow</span><h3>Обновлений пока нет</h3><p>Новые новости появятся в этой вкладке.</p></article>';
  }
  state.news.forEach((item) => {
    const card = document.createElement("article");
    card.className = "news-card";
    card.innerHTML = '<span class="news-card-date"></span><h3></h3><p></p>';
    card.querySelector(".news-card-date").textContent = new Date((item.published_at || 0) * 1000).toLocaleDateString("ru-RU", { day: "numeric", month:"long" });
    card.querySelector("h3").textContent = item.title_ru || item.title_en || "Новость HashFlow";
    card.querySelector("p").textContent = item.text_ru || item.text_en || "";
    list.append(card);
  });
}

function renderBalanceChart() {
  const values = state.history.map((item) => Number(BigInt(item.balance_nano)) / 1e8);
  if (!values.length && state.account) values.push(Number(BigInt(state.account.balance_nano)) / 1e8);
  if (!values.length) values.push(0);
  const width = 600;
  const height = 150;
  const max = Math.max(...values, 0.1);
  const min = Math.min(...values, 0);
  const span = Math.max(max - min, 0.1);
  const points = values.map((value, index) => {
    const x = values.length === 1 ? width : (index / (values.length - 1)) * width;
    const y = height - 18 - ((value - min) / span) * (height - 36);
    return [x, y];
  });
  const line = points.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  document.querySelector("#chart-line").setAttribute("d", line);
  document.querySelector("#chart-area").setAttribute("d", area);
  const dot = points.at(-1);
  document.querySelector("#chart-dot").setAttribute("cx", dot[0].toFixed(1));
  document.querySelector("#chart-dot").setAttribute("cy", dot[1].toFixed(1));
  document.querySelector("#chart-balance").textContent = `${nanoToCoins(state.account?.balance_nano || "0")} HFC`;
}

function renderReferrals() {
  if (!state.referrals) return;
  document.querySelector("#referral-link").textContent = state.referrals.referralLink;
  document.querySelector("#referral-count").textContent = String(state.referrals.total?.total || 0);
  document.querySelector("#referral-bonus").textContent = nanoToCoins(state.referrals.bonusNano);
  const list = document.querySelector("#referral-list");
  list.replaceChildren();
  if (!state.referrals.referrals?.length) {
    list.innerHTML = '<article class="referral-empty">Ссылкой ещё никто не воспользовался.</article>';
  }
  const leaderboard = document.querySelector("#referral-leaderboard");
  leaderboard.replaceChildren();
  (state.referrals.leaderboard || []).forEach((item, index) => {
    const row = document.createElement("article");
    row.className = "leaderboard-row";
    const name = item.first_name || (item.telegram_username ? `@${item.telegram_username}` : `ID ${item.telegram_user_id}`);
    row.innerHTML = '<strong class="leaderboard-place"></strong><span class="leaderboard-avatar"></span><div><strong></strong><small></small></div><b></b>';
    row.querySelector(".leaderboard-place").textContent = String(index + 1).padStart(2, "0");
    row.querySelector(".leaderboard-avatar").textContent = name.charAt(0).toUpperCase();
    row.querySelector("div strong").textContent = name;
    row.querySelector("small").textContent = `${item.referral_count} друзей`;
    row.querySelector("b").textContent = `${nanoToCoins(item.earned_nano)} HFC`;
    leaderboard.append(row);
  });
  state.referrals.referrals.forEach((item) => {
    const row = document.createElement("article");
    row.className = "referral-row";
    const name = [item.first_name, item.last_name].filter(Boolean).join(" ") || (item.telegram_username ? `@${item.telegram_username}` : `ID ${item.telegram_user_id}`);
    row.innerHTML = '<span class="referral-row-avatar"></span><div><strong></strong><small></small></div><b></b>';
    row.querySelector(".referral-row-avatar").textContent = name.charAt(0).toUpperCase();
    row.querySelector("strong").textContent = name;
    row.querySelector("small").textContent = new Date(item.created_at * 1000).toLocaleDateString("ru-RU", { day:"numeric", month:"long" });
    row.querySelector("b").textContent = `+${nanoToCoins(state.referrals.rewardNano)} HFC`;
    list.append(row);
  });
}

function renderAccount() {
  if (!state.account) return;
  const balance = nanoToCoins(state.account.balance_nano);
  document.querySelector("#top-balance").textContent = balance;
  document.querySelector("#balance").textContent = balance;
  document.querySelector("#profile-balance").textContent = balance;
  document.querySelector("#total-mined").textContent = balance;
  document.querySelector("#total-taps").textContent = String(state.account.taps_total);
  document.querySelector("#tap-count").textContent = String(state.account.taps_total);
  renderBalanceChart();
}

async function refresh() {
  try {
    const data = await api("/api/mining");
    state.account = data.account;
    state.missions = data.missions;
    state.gifts = data.gifts;
    state.orders = data.giftOrders;
    const [newsData, historyData, referralData] = await Promise.all([
      api("/api/news").catch(() => ({ news: [] })),
      api("/api/mining/history").catch(() => ({ history: [] })),
      api("/api/referrals").catch(() => null),
    ]);
    state.news = newsData.news || [];
    state.history = historyData.history || [];
    state.referrals = referralData;
    renderAccount();
    renderReferrals();
    renderNews();
    renderMissions();
    renderGifts();
    document.querySelector("#tap-reward").textContent = `+${nanoToCoins(data.tapRewardNano)} HFC`;
    const deadline = Number(data.withdrawalDeadline || 0);
    state.withdrawalDeadline = deadline;
    state.withdrawalEnabled = data.withdrawalEnabled !== false;
    state.withdrawalStartsAt = Number(data.withdrawalStartsAt || 0);
    document.querySelector("#withdraw-button").disabled = data.withdrawalEnabled === false;
    document.querySelector("#withdraw-note").textContent = data.withdrawalEnabled === false
      ? "Вывод временно выключен администратором"
      : Number(data.withdrawalStartsAt || 0) > Math.floor(Date.now() / 1000)
        ? `Начало вывода: ${new Date(Number(data.withdrawalStartsAt) * 1000).toLocaleString("ru-RU")}`
        : deadline
      ? `Дедлайн заявки: ${new Date(deadline * 1000).toLocaleString("ru-RU")}`
          : "Заявки принимаются администратором";
  } catch (error) {
    toast(error.message);
  }
}

async function claimMission(id) {
  try {
    const data = await api(`/api/missions/${encodeURIComponent(id)}/claim`, { method: "POST", body: {} });
    state.account = data.account;
    renderAccount();
    await refresh();
    toast(`Награда получена: +${nanoToCoins(data.rewardNano)} HFC`);
  } catch (error) { toast(error.message); }
}

function createParticles(event) {
  const stage = document.querySelector("#tap-particles");
  const rect = document.querySelector("#mine-button").getBoundingClientRect?.();
  for (let index = 0; index < 14; index += 1) {
    const particle = document.createElement("span");
    particle.className = "tap-particle";
    particle.style.left = `${event?.clientX ? event.clientX - stage.getBoundingClientRect?.().left : 50}%`;
    particle.style.top = `${event?.clientY ? event.clientY - stage.getBoundingClientRect?.().top : 50}%`;
    particle.style.setProperty("--x", `${(Math.random() - 0.5) * 120}px`);
    particle.style.setProperty("--y", `${-30 - Math.random() * 100}px`);
    stage.append(particle);
    window.setTimeout(() => particle.remove(), 700);
  }
}

async function tap(event) {
  const button = document.querySelector("#mine-button");
  button.classList.add("pressed");
  window.setTimeout(() => button.classList.remove("pressed"), 100);
  createParticles(event);
  try {
    const data = await api("/api/mining/tap", { method: "POST", body: {} });
    state.account = data.account;
    renderAccount();
    const reward = document.createElement("span");
    reward.className = "tap-particle reward";
    const rect = button.getBoundingClientRect();
    const stageRect = document.querySelector("#tap-particles").getBoundingClientRect();
    reward.textContent = `+${nanoToCoins(data.rewardNano)} HFC`;
    reward.style.left = `${rect.left - stageRect.left + rect.width / 2}px`;
    reward.style.top = `${rect.top - stageRect.top + 35}px`;
    reward.style.setProperty("--x", "0px");
    reward.style.setProperty("--y", "-90px");
    document.querySelector("#tap-particles").append(reward);
    window.setTimeout(() => reward.remove(), 700);
  } catch (error) { toast(error.message); }
}

function openModal(title, text, confirmText, confirm) {
  document.querySelector("#modal-title").textContent = title;
  document.querySelector("#modal-text").textContent = text;
  const button = document.querySelector("#modal-confirm");
  button.textContent = confirmText;
  button.onclick = confirm;
  document.querySelector("#modal").setAttribute("aria-hidden", "false");
}

function closeModal() { document.querySelector("#modal").setAttribute("aria-hidden", "true"); }

function openGiftModal(gift) {
  openModal("Обменять подарок", `${gift.title} стоит ${nanoToCoins(gift.price_nano)} HFC. Монеты будут зарезервированы до решения администратора.`, "Обменять", async () => {
    try {
      await api(`/api/gifts/${encodeURIComponent(gift.id)}/exchange`, { method: "POST", body: {} });
      closeModal();
      toast("Заявка отправлена на проверку");
      await refresh();
    } catch (error) { toast(error.message); }
  });
}

function openWithdrawalModal() {
  if (!state.withdrawalEnabled) {
    toast("Вывод временно выключен администратором");
    return;
  }
  if (state.withdrawalStartsAt > 0 && Math.floor(Date.now() / 1000) < state.withdrawalStartsAt) {
    toast(`Вывод начнётся ${new Date(state.withdrawalStartsAt * 1000).toLocaleString("ru-RU")}`);
    return;
  }
  if (state.withdrawalDeadline > 0 && Math.floor(Date.now() / 1000) > state.withdrawalDeadline) {
    toast("Дедлайн заявок на вывод истёк");
    return;
  }
  document.querySelector("#modal-title").textContent = "Вывод средств";
  document.querySelector("#modal-text").innerHTML =
    '<p>Заявка проверяется администратором. Выплата выполняется вручную.</p>' +
    '<label class="form-field"><span>Сумма TON</span><input id="withdraw-amount" type="number" min="15" step="0.000000001" required /></label>' +
    '<label class="form-field"><span>TON-адрес получателя</span><input id="withdraw-address" maxlength="100" required /></label>';
  const button = document.querySelector("#modal-confirm");
  button.textContent = "Отправить заявку";
  button.onclick = async () => {
    const amountTon = document.querySelector("#withdraw-amount").value;
    const address = document.querySelector("#withdraw-address").value.trim();
    if (!amountTon || !address) {
      toast("Укажите сумму и TON-адрес");
      return;
    }
    try {
      await api("/api/withdrawals", { method: "POST", body: { amountTon, address } });
      closeModal();
      toast("Заявка отправлена администратору");
    } catch (error) { toast(error.message); }
  };
  document.querySelector("#modal").setAttribute("aria-hidden", "false");
}

async function setupConsent() {
  const gate = document.querySelector("#consent-gate");
  const age = document.querySelector("#consent-age");
  const terms = document.querySelector("#consent-terms");
  const submit = document.querySelector("#consent-submit");
  const form = document.querySelector("#consent-form");
  const sync = () => { submit.disabled = !(age.checked && terms.checked); };
  age.addEventListener("change", sync);
  terms.addEventListener("change", sync);
  try {
    const termsData = await api("/api/terms");
    state.terms = termsData;
    const profile = await api("/api/profile", { method: "POST", body: {} });
    gate.hidden = true;
    const backendProfile = profile.profile;
    const telegram = window.Telegram?.WebApp;
    if (telegram?.user) {
      const name = [telegram.user.first_name, telegram.user.last_name].filter(Boolean).join(" ");
      document.querySelector("#welcome-name").textContent = name || telegram.user.username || "майнер";
      document.querySelector("#welcome-prefix").textContent = "Привет";
      document.querySelector("#profile-name").textContent = name || (telegram.user.username ? `@${telegram.user.username}` : "HashFlow пользователь");
      document.querySelector("#profile-avatar").textContent = (name || telegram.user.username || "H").charAt(0).toUpperCase();
      document.querySelector("#profile-id").textContent = `Telegram аккаунт · @${telegram.user.username || "пользователь"}`;
      document.querySelector("#profile-username").textContent = telegram.user.username ? `@${telegram.user.username}` : "Имя пользователя не указано";
      document.querySelector("#profile-telegram-id").textContent = `${name || telegram.user.username || "Пользователь"} · ID ${telegram.user.id}`;
    } else {
      document.querySelector("#welcome-name").textContent = "майнер";
      document.querySelector("#welcome-prefix").textContent = "HashFlow";
      const fallbackName = [backendProfile?.first_name, backendProfile?.last_name].filter(Boolean).join(" ")
        || (backendProfile?.telegram_username ? `@${backendProfile.telegram_username}` : "Пользователь");
      document.querySelector("#profile-name").textContent = fallbackName;
      document.querySelector("#profile-id").textContent = backendProfile?.telegram_username ? `@${backendProfile.telegram_username}` : "Telegram аккаунт";
      document.querySelector("#profile-username").textContent = backendProfile?.telegram_username ? `@${backendProfile.telegram_username}` : "Имя пользователя не указано";
      document.querySelector("#profile-telegram-id").textContent = backendProfile?.telegram_user_id
        ? `${fallbackName} · ID ${backendProfile.telegram_user_id}`
        : "Откройте через Telegram";
    }
  } catch (error) {
    gate.hidden = false;
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submit.disabled = true;
    try {
      await api("/api/consent", { method: "POST", body: { ageConfirmed: true, termsAccepted: true, termsVersion: state.terms?.version } });
      await api("/api/profile", { method: "POST", body: {} });
      gate.hidden = true;
      await refresh();
    } catch (error) {
      document.querySelector("#consent-status").textContent = error.message;
      submit.disabled = false;
    }
  });
}

window.addEventListener("DOMContentLoaded", async () => {
  let savedLanguage = "ru";
  try { savedLanguage = localStorage.getItem("hashflow-language") || "ru"; } catch {}
  setAppLanguage(savedLanguage);
  ["app-language","settings-language","consent-language"].forEach((id) => {
    const select = document.querySelector(`#${id}`);
    if (select) select.addEventListener("change", () => setAppLanguage(select.value));
  });
  window.Telegram?.WebApp?.ready();
  window.Telegram?.WebApp?.expand();
  await setupConsent();
  await refresh();
  document.querySelector("#mine-button").addEventListener("click", tap);
  document.querySelector("#copy-referral-link").addEventListener("click", async () => {
    const link = document.querySelector("#referral-link").textContent;
    if (!link.startsWith("https://")) { toast("Ссылка появится после входа через Telegram"); return; }
    try { await navigator.clipboard.writeText(link); toast("Реферальная ссылка скопирована"); }
    catch { toast(link); }
  });
  document.querySelector("#copy-profile-id").addEventListener("click", async () => {
    const text = document.querySelector("#profile-telegram-id").textContent;
    const match = /(?:ID\s*)?(\d{5,})/.exec(text);
    if (!match) { toast("Откройте приложение через Telegram"); return; }
    try { await navigator.clipboard.writeText(match[1]); toast("Telegram ID скопирован"); }
    catch { toast(id); }
  });
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.view)));
  document.querySelectorAll("[data-view-link]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.viewLink)));
  document.querySelector("#modal-close").addEventListener("click", closeModal);
  document.querySelector("#withdraw-button").addEventListener("click", openWithdrawalModal);
});
