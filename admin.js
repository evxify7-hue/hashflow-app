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
const usersMoreButton = document.querySelector("#admin-users-more");
const computerList = document.querySelector("#admin-computer-list");
const status = document.querySelector("#admin-status");
const form = document.querySelector("#admin-auth");
const balanceForm = document.querySelector("#admin-balance-form");
const computerForm = document.querySelector("#admin-computer-form");
const computerSubmit = document.querySelector("#admin-computer-submit");
const computerCancel = document.querySelector("#admin-computer-cancel");
const termsForm = document.querySelector("#admin-terms-form");
const termsSubmit = document.querySelector("#admin-terms-submit");
const secretInput = document.querySelector("#admin-secret");
let adminSecret = "";
let userCursor = null;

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
  const append = users.length > 0 && userList.childElementCount > 0;
  if (!append) userList.replaceChildren();
  for (const user of users) {
    const card = document.createElement("article");
    card.className = "admin-user-card";
    const details = document.createElement("div");
    details.className = "admin-user-details";
    const name = document.createElement("strong");
    name.textContent = [user.first_name, user.last_name].filter(Boolean).join(" ")
      || (user.telegram_username ? `@${user.telegram_username}` : `Telegram ID ${user.telegram_user_id}`);
    const identifier = document.createElement("span");
    identifier.textContent = `ID ${user.telegram_user_id}`;
    if (user.telegram_username) {
      const username = document.createElement("a");
      username.textContent = `@${user.telegram_username}`;
      if (/^[A-Za-z0-9_]{5,32}$/.test(user.telegram_username)) {
        username.href = `https://t.me/${user.telegram_username}`;
        username.target = "_blank";
        username.rel = "noopener noreferrer";
      }
      identifier.append(" · ", username);
    }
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
  if (!users.length && !userList.childElementCount) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Пользователи появятся после первого открытия Mini App.";
    userList.append(empty);
  }
}

function computerForForm(computer) {
  return {
    id: computer.id,
    model: computer.model,
    filter: computer.filter,
    priceTon: computer.price_ton ?? computer.price,
    dailyProfitTon: computer.daily_profit_ton ?? computer.dailyProfitTon ?? "0",
    gpu: computer.gpu,
    cpu: computer.cpu,
    ram: computer.ram,
    storage: computer.storage,
    power: computer.power,
    descriptionRu: computer.description?.ru ?? computer.description_ru ?? "",
    descriptionEn: computer.description?.en ?? computer.description_en ?? "",
    descriptionUk: computer.description?.uk ?? computer.description_uk ?? "",
    color: computer.color,
  };
}

function renderComputers(custom, overrides) {
  computerList.replaceChildren();
  const overrideById = new Map(overrides.map((computer) => [computer.id, computer]));
  const builtIn = (window.HASHFLOW_COMPUTERS || []).map((computer) => {
    const override = overrideById.get(computer.id);
    return override
      ? { ...computer, ...override, description: {
        ru: override.description_ru,
        en: override.description_en,
        uk: override.description_uk,
      } }
      : computer;
  });
  const computers = [
    ...builtIn.map((computer) => ({ ...computer, price_ton: computer.price_ton ?? computer.price })),
    ...custom,
  ];
  for (const computer of computers) {
    computerNames[computer.id] = computer.model;
    const card = document.createElement("article");
    card.className = "admin-computer-card";
    const title = document.createElement("strong");
    title.textContent = `${computer.model} · ${computer.price_ton} TON/месяц`;
    const specs = document.createElement("span");
    specs.textContent = `${computer.gpu} · ${computer.cpu} · ${computer.ram} · ${computer.storage} · ${computer.power}`;
    const profitability = document.createElement("span");
    const dailyProfitTon = computer.daily_profit_ton ?? computer.dailyProfitTon ?? "0";
    profitability.textContent = Number(dailyProfitTon) > 0
      ? `Оценочная доходность: ${dailyProfitTon} TON/день`
      : "Оценочная доходность: не указана";
    const edit = document.createElement("button");
    edit.className = "secondary-button";
    edit.type = "button";
    edit.textContent = "Изменить";
    edit.addEventListener("click", () => {
      const fields = computerForForm(computer);
      for (const [name, value] of Object.entries(fields)) {
        const input = computerForm.elements.namedItem(name);
        if (!input) throw new Error(`Поле компьютера ${name} не найдено.`);
        input.value = value ?? "";
      }
      computerSubmit.textContent = "Сохранить изменения";
      computerCancel.hidden = false;
      computerForm.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    card.append(title, specs, profitability, edit);
    computerList.append(card);
  }
  if (!computers.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Каталог пока пуст.";
    computerList.append(empty);
  }
}

function renderTerms(terms) {
  for (const language of ["ru", "en", "uk"]) {
    if (typeof terms[language] !== "string") {
      throw new Error("Backend вернул некорректный текст соглашения.");
    }
    termsForm.elements[language].value = terms[language];
  }
}

async function loadAdminData() {
  const [orders, users, computers, terms] = await Promise.all([
    adminRequest("/api/admin/orders"),
    adminRequest("/api/admin/users"),
    adminRequest("/api/admin/computers"),
    adminRequest("/api/admin/terms"),
  ]);
  if (!Array.isArray(orders.rentals) || !Array.isArray(users.users)
    || (users.nextCursor !== null && typeof users.nextCursor !== "string")
    || !Array.isArray(computers.computers)
    || !Array.isArray(computers.overrides)) {
    throw new Error("Backend вернул некорректные данные панели.");
  }
  userList.replaceChildren();
  renderUsers(users.users);
  userCursor = users.nextCursor;
  usersMoreButton.hidden = !userCursor;
  renderComputers(computers.computers, computers.overrides);
  if (!terms.terms || !Number.isInteger(terms.version)) {
    throw new Error("Backend вернул некорректное соглашение.");
  }
  renderTerms(terms.terms);
  renderRentals(orders.rentals);
  status.textContent = `Данные загружены · аренды: ${orders.rentals.length}, пользователей показано: ${users.users.length}, компьютеров в каталоге: ${(window.HASHFLOW_COMPUTERS || []).length + computers.computers.length}.`;
}

usersMoreButton.addEventListener("click", async () => {
  if (!userCursor) return;
  usersMoreButton.disabled = true;
  try {
    const page = await adminRequest(`/api/admin/users?cursor=${encodeURIComponent(userCursor)}`);
    if (!Array.isArray(page.users)) throw new Error("Backend вернул некорректный список пользователей.");
    renderUsers(page.users);
    userCursor = page.nextCursor;
    usersMoreButton.hidden = !userCursor;
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось загрузить пользователей.";
  } finally {
    usersMoreButton.disabled = false;
  }
});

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
    const { users, nextCursor } = await adminRequest("/api/admin/users");
    if (!Array.isArray(users)) throw new Error("Backend вернул некорректный список пользователей.");
    userList.replaceChildren();
    renderUsers(users);
    userCursor = nextCursor;
    usersMoreButton.hidden = !userCursor;
    status.textContent = "Внутренний баланс пользователя обновлён.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось обновить баланс.";
  }
});

computerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(computerForm));
  status.textContent = data.id ? "Сохраняем изменения компьютера…" : "Добавляем компьютер…";
  try {
    await adminRequest("/api/admin/computers", "POST", data);
    const { computers, overrides } = await adminRequest("/api/admin/computers");
    if (!Array.isArray(computers) || !Array.isArray(overrides)) {
      throw new Error("Backend вернул некорректный каталог.");
    }
    renderComputers(computers, overrides);
    resetComputerForm();
    status.textContent = data.id
      ? "Изменения сохранены. Новая цена действует для следующих заказов."
      : "Компьютер добавлен в каталог. Он доступен в мини-приложении.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось добавить компьютер.";
  }
});

function resetComputerForm() {
  computerForm.reset();
  computerForm.elements.id.value = "";
  computerSubmit.textContent = "Добавить в каталог";
  computerCancel.hidden = true;
}

computerCancel.addEventListener("click", resetComputerForm);

termsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  termsSubmit.disabled = true;
  status.textContent = "Сохраняем соглашение…";
  try {
    const terms = Object.fromEntries(new FormData(termsForm));
    const saved = await adminRequest("/api/admin/terms", "POST", terms);
    if (!saved.terms || !Number.isInteger(saved.version)) {
      throw new Error("Backend вернул некорректное соглашение.");
    }
    renderTerms(saved.terms);
    status.textContent = `Соглашение сохранено · версия ${saved.version}. Пользователям потребуется принять новую версию при следующем входе.`;
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось сохранить соглашение.";
  } finally {
    termsSubmit.disabled = false;
  }
});

window.addEventListener("pagehide", () => {
  adminSecret = "";
});
