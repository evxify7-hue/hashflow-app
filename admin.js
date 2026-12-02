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
const withdrawalList = document.querySelector("#admin-withdrawal-list");
const userList = document.querySelector("#admin-user-list");
const usersMoreButton = document.querySelector("#admin-users-more");
const computerList = document.querySelector("#admin-computer-list");
const status = document.querySelector("#admin-status");
const form = document.querySelector("#admin-auth");
const balanceForm = document.querySelector("#admin-balance-form");
const computerForm = document.querySelector("#admin-computer-form");
const computerSubmit = document.querySelector("#admin-computer-submit");
const computerCancel = document.querySelector("#admin-computer-cancel");
const promoList = document.querySelector("#admin-promo-list");
const promoForm = document.querySelector("#admin-promo-form");
const bonusForm = document.querySelector("#admin-bonus-form");
const termsForm = document.querySelector("#admin-terms-form");
const termsSubmit = document.querySelector("#admin-terms-submit");
const secretInput = document.querySelector("#admin-secret");
const workspace = document.querySelector("#admin-workspace");
let adminSecret = "";
let userCursor = null;

function navigateAdmin(section) {
  const page = [...workspace.querySelectorAll("[data-admin-page]")]
    .find((item) => item.dataset.adminPage === section);
  if (!page) throw new Error("Раздел панели администратора не найден.");
  workspace.querySelectorAll("[data-admin-page]").forEach((item) => {
    item.hidden = item !== page;
  });
  workspace.querySelectorAll("[data-admin-tab]").forEach((button) => {
    const active = button.dataset.adminTab === section;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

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
        loadAdminStats().catch((error) => {
          status.textContent = `Аренда обновлена, но статистику загрузить не удалось: ${error.message}`;
        });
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

function renderWithdrawals(withdrawals) {
  withdrawalList.replaceChildren();
  for (const withdrawal of withdrawals) {
    const card = document.createElement("article");
    card.className = "admin-withdrawal-card";
    const details = document.createElement("div");
    details.className = "admin-user-details";
    const name = document.createElement("strong");
    const displayName = [withdrawal.first_name, withdrawal.last_name].filter(Boolean).join(" ")
      || (withdrawal.telegram_username
        ? `@${withdrawal.telegram_username}`
        : `Telegram ID ${withdrawal.telegram_user_id}`);
    name.textContent = `${displayName} · ${formatNanoTon(withdrawal.amount_nano)} TON`;
    const identifier = document.createElement("span");
    identifier.textContent = `ID ${withdrawal.telegram_user_id} · ${new Date(withdrawal.created_at * 1000).toLocaleString("ru-RU")}`;
    const address = document.createElement("code");
    address.textContent = withdrawal.wallet_address;
    const state = document.createElement("span");
    const labels = {
      pending: "Ожидает решения",
      approved: "Одобрена · ожидает ручной выплаты",
      rejected: "Отклонена · баланс возвращён",
      paid: "Выплачена",
    };
    state.textContent = `Статус: ${labels[withdrawal.status] || withdrawal.status}`;
    details.append(name, identifier, address, state);
    card.append(details);

    const actions = document.createElement("div");
    actions.className = "admin-withdrawal-actions";
    const addAction = (action, label, className = "secondary-button") => {
      const button = document.createElement("button");
      button.className = className;
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", async () => {
        button.disabled = true;
        try {
          await adminRequest(
            `/api/admin/withdrawals/${encodeURIComponent(withdrawal.id)}/${action}`,
            "POST",
          );
          await loadWithdrawals();
          status.textContent = action === "reject"
            ? "Заявка отклонена, сумма возвращена на баланс."
            : action === "approve"
              ? "Заявка одобрена. После ручной отправки TON отметьте её как выплаченную."
              : "Заявка отмечена как выплаченная.";
        } catch (error) {
          button.disabled = false;
          status.textContent = error instanceof Error ? error.message : "Не удалось обновить заявку.";
        }
      });
      actions.append(button);
    };
    if (withdrawal.status === "pending") {
      addAction("approve", "Одобрить", "primary-button");
      addAction("reject", "Отклонить");
    } else if (withdrawal.status === "approved") {
      addAction("paid", "Отметить как выплаченную", "primary-button");
    }
    if (actions.childElementCount) card.append(actions);
    withdrawalList.append(card);
  }
  if (!withdrawals.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Заявок на вывод пока нет.";
    withdrawalList.append(empty);
  }
}

async function loadWithdrawals() {
  const { withdrawals } = await adminRequest("/api/admin/withdrawals");
  if (!Array.isArray(withdrawals)) throw new Error("Backend вернул некорректный список заявок на вывод.");
  renderWithdrawals(withdrawals);
}

function renderPromos(promos) {
  promoList.replaceChildren();
  if (!promos.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Промокоды пока не созданы.";
    promoList.append(empty);
    return;
  }
  for (const promo of promos) {
    const card = document.createElement("article");
    card.className = "admin-promo-card";
    const title = document.createElement("h3");
    title.textContent = promo.code;
    const details = document.createElement("p");
    const discount = promo.discount_type === "percent"
      ? `${promo.discount_value}%`
      : `${formatNanoTon(promo.discount_value)} TON`;
    details.textContent = `Скидка: ${discount} · Бонус: ${formatNanoTon(promo.bonus_nano)} TON · Использовано: ${promo.used_count}${promo.max_uses ? `/${promo.max_uses}` : ""}`;
    const status = document.createElement("span");
    status.textContent = promo.active ? "Активен" : "Отключён";
    const action = document.createElement("button");
    action.type = "button";
    action.className = "secondary-button";
    action.textContent = promo.active ? "Отключить" : "Активировать";
    action.addEventListener("click", async () => {
      action.disabled = true;
      try {
        await adminRequest(
          `/api/admin/promos/${encodeURIComponent(promo.code)}/${promo.active ? "deactivate" : "activate"}`,
          "POST",
        );
        await loadPromos();
        status.textContent = "Статус промокода обновлен.";
      } catch (error) {
        action.disabled = false;
        status.textContent = error instanceof Error ? error.message : "Не удалось обновить промокод.";
      }
    });
    card.append(title, details, status, action);
    promoList.append(card);
  }
}

async function loadPromos() {
  const { promos } = await adminRequest("/api/admin/promos");
  if (!Array.isArray(promos)) throw new Error("Backend вернул некорректный список промокодов.");
  renderPromos(promos);
}

function renderAdminStats(stats) {
  const fields = {
    activeRentals: "#admin-stat-active-rentals",
    readyRentals: "#admin-stat-ready-rentals",
    waitingSetupRentals: "#admin-stat-waiting-rentals",
    totalUsers: "#admin-stat-total-users",
    activeUsers30d: "#admin-stat-active-users",
  };
  for (const [key, selector] of Object.entries(fields)) {
    if (!Number.isInteger(stats[key]) || stats[key] < 0) {
      throw new Error("Backend вернул некорректную статистику.");
    }
    document.querySelector(selector).textContent = stats[key].toLocaleString("ru-RU");
  }
}

async function loadAdminStats() {
  const { stats } = await adminRequest("/api/admin/stats");
  if (!stats || typeof stats !== "object") {
    throw new Error("Backend вернул некорректную статистику.");
  }
  renderAdminStats(stats);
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

function renderComputers(custom, overrides, archivedIds = []) {
  computerList.replaceChildren();
  const archived = new Set(archivedIds);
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
    ...builtIn.map((computer) => ({
      ...computer,
      price_ton: computer.price_ton ?? computer.price,
      active: !archived.has(computer.id),
    })),
    ...custom,
  ];
  for (const computer of computers) {
    computerNames[computer.id] = computer.model;
    const card = document.createElement("article");
    card.className = "admin-computer-card";
    const title = document.createElement("strong");
    const isActive = computer.active === undefined || computer.active === true || computer.active === 1;
    title.textContent = `${computer.model} · ${computer.price_ton} TON/месяц${isActive ? "" : " · в архиве"}`;
    const specs = document.createElement("span");
    specs.textContent = `${computer.gpu} · ${computer.cpu} · ${computer.ram} · ${computer.storage} · ${computer.power}`;
    const profitability = document.createElement("span");
    const dailyProfitTon = computer.daily_profit_ton ?? computer.dailyProfitTon ?? "0";
    profitability.textContent = Number(dailyProfitTon) > 0
      ? `Оценочная доходность: ${dailyProfitTon} TON/день`
      : "Оценочная доходность: не указана";
    const actions = document.createElement("div");
    actions.className = "admin-computer-actions";
    if (isActive) {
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
      actions.append(edit);
    }
    const availability = document.createElement("button");
    availability.className = isActive ? "danger-button" : "secondary-button";
    availability.type = "button";
    availability.textContent = isActive ? "Убрать из каталога" : "Вернуть в каталог";
    availability.addEventListener("click", async () => {
      availability.disabled = true;
      try {
        await adminRequest(
          `/api/admin/computers/${encodeURIComponent(computer.id)}/availability`,
          "POST",
          { active: !isActive },
        );
        const { computers: updated, overrides, archivedIds } = await adminRequest("/api/admin/computers");
        if (!Array.isArray(updated) || !Array.isArray(overrides) || !Array.isArray(archivedIds)) {
          throw new Error("Backend вернул некорректный каталог.");
        }
        renderComputers(updated, overrides, archivedIds);
        status.textContent = isActive
          ? "Компьютер убран из каталога. История его аренд сохранена."
          : "Компьютер снова доступен для аренды.";
      } catch (error) {
        availability.disabled = false;
        status.textContent = error instanceof Error ? error.message : "Не удалось изменить доступность компьютера.";
      }
    });
    actions.append(availability);
    card.append(title, specs, profitability, actions);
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
  const [statsResponse, orders, withdrawals, users, computers, promos, terms] = await Promise.all([
    adminRequest("/api/admin/stats"),
    adminRequest("/api/admin/orders"),
    adminRequest("/api/admin/withdrawals"),
    adminRequest("/api/admin/users"),
    adminRequest("/api/admin/computers"),
    adminRequest("/api/admin/promos"),
    adminRequest("/api/admin/terms"),
  ]);
  if (!Array.isArray(orders.rentals) || !Array.isArray(withdrawals.withdrawals)
    || !Array.isArray(users.users)
    || (users.nextCursor !== null && typeof users.nextCursor !== "string")
    || !Array.isArray(computers.computers)
    || !Array.isArray(computers.overrides)
    || !Array.isArray(computers.archivedIds)
    || !Array.isArray(promos.promos)) {
    throw new Error("Backend вернул некорректные данные панели.");
  }
  if (!statsResponse.stats || typeof statsResponse.stats !== "object") {
    throw new Error("Backend вернул некорректную статистику.");
  }
  renderAdminStats(statsResponse.stats);
  userList.replaceChildren();
  renderUsers(users.users);
  renderWithdrawals(withdrawals.withdrawals);
  userCursor = users.nextCursor;
  usersMoreButton.hidden = !userCursor;
  renderComputers(computers.computers, computers.overrides, computers.archivedIds);
  renderPromos(promos.promos);
  if (!terms.terms || !Number.isInteger(terms.version)) {
    throw new Error("Backend вернул некорректное соглашение.");
  }
  renderTerms(terms.terms);
  renderRentals(orders.rentals);
  workspace.hidden = false;
  navigateAdmin("dashboard");
  status.textContent = `Данные загружены · аренды: ${orders.rentals.length}, заявок на вывод: ${withdrawals.withdrawals.length}, пользователей показано: ${users.users.length}, компьютеров в каталоге: ${(window.HASHFLOW_COMPUTERS || []).length + computers.computers.length}.`;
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
    withdrawalList.replaceChildren();
    userList.replaceChildren();
    computerList.replaceChildren();
    workspace.hidden = true;
  }
});

workspace.addEventListener("click", (event) => {
  const button = event.target.closest("[data-admin-tab]");
  if (button) navigateAdmin(button.dataset.adminTab);
});

document.querySelector("#admin-stats-refresh").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await loadAdminStats();
    status.textContent = "Статистика обновлена.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось обновить статистику.";
  } finally {
    button.disabled = false;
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

promoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(promoForm));
  status.textContent = "Создаем промокод…";
  try {
    await adminRequest("/api/admin/promos", "POST", data);
    await loadPromos();
    promoForm.reset();
    promoForm.elements.discountType.value = "percent";
    promoForm.elements.bonusTon.value = "0";
    status.textContent = "Промокод создан.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось создать промокод.";
  }
});

bonusForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(bonusForm));
  status.textContent = "Начисляем бонус…";
  try {
    await adminRequest(
      `/api/admin/users/${encodeURIComponent(data.userId)}/bonus`,
      "POST",
      { bonusTon: data.bonusTon },
    );
    const { users, nextCursor } = await adminRequest("/api/admin/users");
    if (Array.isArray(users)) {
      userList.replaceChildren();
      renderUsers(users);
      userCursor = nextCursor;
      usersMoreButton.hidden = !userCursor;
    }
    bonusForm.reset();
    status.textContent = "Бонус начислен.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Не удалось начислить бонус.";
  }
});

computerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(computerForm));
  status.textContent = data.id ? "Сохраняем изменения компьютера…" : "Добавляем компьютер…";
  try {
    await adminRequest("/api/admin/computers", "POST", data);
    const { computers, overrides, archivedIds } = await adminRequest("/api/admin/computers");
    if (!Array.isArray(computers) || !Array.isArray(overrides) || !Array.isArray(archivedIds)) {
      throw new Error("Backend вернул некорректный каталог.");
    }
    renderComputers(computers, overrides, archivedIds);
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
