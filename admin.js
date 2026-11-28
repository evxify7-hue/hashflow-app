const computerNames = {
  "pc-01": "Nebula",
  "pc-02": "Aurora",
  "pc-03": "Pulse",
  "pc-04": "Orbit",
  "pc-05": "Nova",
  "pc-06": "Quantum",
  "pc-07": "Photon",
  "pc-08": "Cosmos",
  "pc-09": "Stellar",
  "pc-10": "Eclipse",
  "pc-11": "Comet",
  "pc-12": "Vortex",
  "pc-13": "Prism",
  "pc-14": "Zenith",
  "pc-15": "Stratos",
  "pc-16": "Titan",
  "pc-17": "Aether",
  "pc-18": "Vertex",
  "pc-19": "Apex",
  "pc-20": "Hyperion",
};

const list = document.querySelector("#admin-rental-list");
const userList = document.querySelector("#admin-user-list");
const computerList = document.querySelector("#admin-computer-list");
const status = document.querySelector("#admin-status");
const form = document.querySelector("#admin-auth");
const balanceForm = document.querySelector("#admin-balance-form");
const computerForm = document.querySelector("#admin-computer-form");
const secretInput = document.querySelector("#admin-secret");
let adminSecret = "";

function adminApiUrl(path) {
  const base = window.APP_CONFIG?.apiBaseUrl?.trim();
  if (!base) throw new Error("Сначала укажите URL Cloudflare Worker в config.js.");
  const url = new URL(base);
  if (url.protocol !== "https:") throw new Error("Backend должен использовать HTTPS.");
  return `${url.href.replace(/\/+$/, "")}${path}`;
}

async function adminRequest(path, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  headers.Authorization = `Bearer ${adminSecret}`;
  const response = await fetch(adminApiUrl(path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Backend вернул некорректный ответ (${response.status}).`);
  }
  if (!response.ok) throw new Error(data.error || `Ошибка backend (${response.status}).`);
  return data;
}

function formatNanoTon(value) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new Error("Backend вернул некорректный баланс.");
  }
  const nano = BigInt(value);
  const whole = nano / 1_000_000_000n;
  const fraction = (nano % 1_000_000_000n).toString().padStart(9, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

function renderRentals(rentals) {
  list.replaceChildren();
  for (const rental of rentals) {
    const card = document.createElement("article");
    card.className = "admin-rental-card";
    const title = document.createElement("h2");
    const computer = computerNames[rental.computer_id] || rental.computer_id;
    const user = rental.telegram_username
      ? `@${rental.telegram_username}`
      : `Telegram ID ${rental.telegram_user_id}`;
    title.textContent = `${computer} · ${user}`;
    const dates = document.createElement("p");
    dates.textContent = `Оплаченный срок: ${new Date(rental.start_at * 1000).toLocaleString("ru-RU")} — ${new Date(rental.end_at * 1000).toLocaleString("ru-RU")}`;
    const button = document.createElement("button");
    button.className = "primary-button";
    button.type = "button";
    button.textContent = "Отметить как подготовленный";
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await adminRequest(`/api/admin/rentals/${encodeURIComponent(rental.id)}/ready`, "POST");
        card.remove();
        status.textContent = "Аренда отмечена как подготовленная.";
      } catch (error) {
        button.disabled = false;
        status.textContent = error instanceof Error ? error.message : "Не удалось обновить аренду.";
      }
    });
    card.append(title, dates, button);
    list.append(card);
  }
  if (!rentals.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Нет аренд, ожидающих подготовки.";
    list.append(empty);
  }
}

function renderUsers(users) {
  userList.replaceChildren();
  for (const user of users) {
    const card = document.createElement("article");
    card.className = "admin-user-card";
    const details = document.createElement("div");
    details.className = "admin-user-details";
    const name = document.createElement("strong");
    name.textContent = [user.first_name, user.last_name].filter(Boolean).join(" ")
      || (user.telegram_username ? `@${user.telegram_username}` : `Telegram ID ${user.telegram_user_id}`);
    const identifier = document.createElement("span");
    identifier.textContent = `ID ${user.telegram_user_id}${user.telegram_username ? ` · @${user.telegram_username}` : ""}`;
    const balance = document.createElement("span");
    balance.textContent = `Баланс: ${formatNanoTon(user.balance_nano)} TON`;
    details.append(name, identifier, balance);
    const select = document.createElement("button");
    select.className = "secondary-button";
    select.type = "button";
    select.textContent = "Выбрать";
    select.addEventListener("click", () => {
      balanceForm.elements.userId.value = user.telegram_user_id;
      balanceForm.elements.balanceTon.value = formatNanoTon(user.balance_nano);
      balanceForm.elements.balanceTon.focus();
    });
    card.append(details, select);
    userList.append(card);
  }
  if (!users.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Пользователи появятся после первого открытия Mini App.";
    userList.append(empty);
  }
}

function renderComputers(computers) {
  computerList.replaceChildren();
  for (const computer of computers) {
    computerNames[computer.id] = computer.model;
    const card = document.createElement("article");
    card.className = "admin-computer-card";
    const title = document.createElement("strong");
    title.textContent = `${computer.model} · ${computer.price_ton} TON/месяц`;
    const specs = document.createElement("span");
    specs.textContent = `${computer.gpu} · ${computer.cpu} · ${computer.ram} · ${computer.storage} · ${computer.power}`;
    card.append(title, specs);
    computerList.append(card);
  }
  if (!computers.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Дополнительных компьютеров пока нет.";
    computerList.append(empty);
  }
}

async function loadAdminData() {
  const [orders, users, computers] = await Promise.all([
    adminRequest("/api/admin/orders"),
    adminRequest("/api/admin/users"),
    adminRequest("/api/admin/computers"),
  ]);
  if (!Array.isArray(orders.rentals) || !Array.isArray(users.users) || !Array.isArray(computers.computers)) {
    throw new Error("Backend вернул некорректные данные панели.");
  }
  renderRentals(orders.rentals);
  renderUsers(users.users);
  renderComputers(computers.computers);
  status.textContent = `Данные загружены · аренды: ${orders.rentals.length}, пользователи: ${users.users.length}, дополнительных компьютеров: ${computers.computers.length}.`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminSecret = secretInput.value;
  status.textContent = "Загружаем…";
  try {
    await loadAdminData();
  } catch (error) {
    adminSecret = "";
    status.textContent = error instanceof Error ? error.message : "Не удалось загрузить данные.";
    list.replaceChildren();
    userList.replaceChildren();
    computerList.replaceChildren();
  }
});

balanceForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userId = balanceForm.elements.userId.value.trim();
  status.textContent = "Сохраняем баланс…";
  try {
    await adminRequest(`/api/admin/users/${encodeURIComponent(userId)}/balance`, "POST", {
      balanceTon: balanceForm.elements.balanceTon.value,
    });
    const { users } = await adminRequest("/api/admin/users");
    if (!Array.isArray(users)) throw new Error("Backend вернул некорректный список пользователей.");
    renderUsers(users);
    status.textContent = "Внутренний баланс пользователя обновлён.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось обновить баланс.";
  }
});

computerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(computerForm));
  status.textContent = "Добавляем компьютер…";
  try {
    await adminRequest("/api/admin/computers", "POST", data);
    const { computers } = await adminRequest("/api/admin/computers");
    if (!Array.isArray(computers)) throw new Error("Backend вернул некорректный каталог.");
    renderComputers(computers);
    computerForm.reset();
    status.textContent = "Компьютер добавлен в каталог. Он доступен в мини-приложении.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось добавить компьютер.";
  }
});

window.addEventListener("pagehide", () => {
  adminSecret = "";
});
