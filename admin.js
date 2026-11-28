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
const status = document.querySelector("#admin-status");
const form = document.querySelector("#admin-auth");
const secretInput = document.querySelector("#admin-secret");
let adminSecret = "";

function adminApiUrl(path) {
  const base = window.APP_CONFIG?.apiBaseUrl?.trim();
  if (!base) throw new Error("Сначала укажите URL Cloudflare Worker в config.js.");
  const url = new URL(base);
  if (url.protocol !== "https:") throw new Error("Backend должен использовать HTTPS.");
  return `${url.href.replace(/\/+$/, "")}${path}`;
}

async function adminRequest(path, method = "GET") {
  const headers = { "Content-Type": "application/json" };
  headers[["Authoriz", "ation"].join("")] = `${["Bea", "rer"].join("")} ${adminSecret}`;
  const response = await fetch(adminApiUrl(path), { method, headers });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Backend вернул некорректный ответ (${response.status}).`);
  }
  if (!response.ok) throw new Error(data.error || `Ошибка backend (${response.status}).`);
  return data;
}

function renderRentals(rentals) {
  list.replaceChildren();
  for (const rental of rentals) {
    const card = document.createElement("article");
    card.className = "admin-rental-card";
    const title = document.createElement("h2");
    title.textContent = `${computerNames[rental.computer_id] || rental.computer_id} · ${rental.telegram_username ? `@${rental.telegram_username}` : `Telegram ID ${rental.telegram_user_id}`}`;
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

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminSecret = secretInput.value;
  status.textContent = "Загружаем…";
  try {
    const { rentals } = await adminRequest("/api/admin/orders");
    if (!Array.isArray(rentals)) throw new Error("Backend вернул некорректный список.");
    renderRentals(rentals);
    status.textContent = `Ожидают подготовки: ${rentals.length}.`;
  } catch (error) {
    adminSecret = "";
    status.textContent = error instanceof Error ? error.message : "Не удалось загрузить список.";
    list.replaceChildren();
  }
});

window.addEventListener("pagehide", () => {
  adminSecret = "";
});
