const termsLanguage = document.querySelector("#terms-language");
const termsContent = document.querySelector("#terms-content");
const termsStatus = document.querySelector("#terms-status");
let agreement = null;
let loadFailed = false;
const termsMessages = {
  ru: { title:"Пользовательское соглашение", language:"Язык", home:"HashFlow_Tap — главная", loading:"Загружаем соглашение…", config:"Сначала укажите URL backend в config.js.", https:"Backend должен использовать HTTPS.", response:"Backend вернул некорректный ответ", invalid:"Backend вернул некорректный текст соглашения.", failed:"Не удалось загрузить соглашение." },
  en: { title:"User Agreement", language:"Language", home:"HashFlow_Tap — home", loading:"Loading agreement…", config:"Set the backend URL in config.js first.", https:"The backend must use HTTPS.", response:"The backend returned an invalid response", invalid:"The backend returned invalid agreement text.", failed:"Could not load the agreement." },
  uk: { title:"Угода користувача", language:"Мова", home:"HashFlow_Tap — головна", loading:"Завантажуємо угоду…", config:"Спочатку вкажіть URL backend у config.js.", https:"Backend має використовувати HTTPS.", response:"Backend повернув некоректну відповідь", invalid:"Backend повернув некоректний текст угоди.", failed:"Не вдалося завантажити угоду." }
};

function termsMessage(key) {
  return termsMessages[termsLanguage.value]?.[key] || termsMessages.ru[key];
}

function getTermsApiUrl() {
  const base = window.APP_CONFIG?.apiBaseUrl?.trim();
  if (!base) throw new Error(termsMessage("config"));
  const url = new URL(base);
  if (url.protocol !== "https:") throw new Error(termsMessage("https"));
  return `${url.href.replace(/\/+$/, "")}/api/terms`;
}

function renderAgreement(language) {
  document.documentElement.lang = language;
  document.querySelector("#terms-title").textContent = termsMessages[language].title;
  document.querySelector(".terms-heading .sr-only").textContent = termsMessages[language].language;
  termsLanguage.setAttribute("aria-label", termsMessages[language].language);
  document.querySelector(".terms-page > .brand").setAttribute("aria-label", termsMessages[language].home);
  document.title = `HashFlow_Tap — ${termsMessages[language].title.toLowerCase()}`;
  if (!agreement || typeof agreement[language] !== "string") return;
  termsContent.textContent = agreement[language];
  termsContent.hidden = false;
  termsStatus.textContent = "";
}

termsLanguage.addEventListener("change", () => {
  renderAgreement(termsLanguage.value);
  if (!agreement) termsStatus.textContent = termsMessage(loadFailed ? "failed" : "loading");
  try {
    localStorage.setItem("hashflow-language", termsLanguage.value);
  } catch (error) {
    console.warn("Could not save the selected language.", error);
  }
});

async function loadAgreement() {
  const response = await fetch(getTermsApiUrl(), { cache: "no-store" });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`${termsMessage("response")} (${response.status}).`);
  }
  if (!response.ok) throw new Error(data.error || `Ошибка backend (${response.status}).`);
  if (!data.terms || typeof data.terms.ru !== "string"
    || typeof data.terms.en !== "string" || typeof data.terms.uk !== "string") {
    throw new Error(termsMessage("invalid"));
  }
  agreement = data.terms;
  renderAgreement(termsLanguage.value);
}

let initialLanguage = new URLSearchParams(location.search).get("lang");
if (!["ru", "en", "uk"].includes(initialLanguage)) {
  try {
    initialLanguage = localStorage.getItem("hashflow-language");
  } catch (error) {
    console.warn("Could not read the selected language.", error);
  }
}
termsLanguage.value = ["ru", "en", "uk"].includes(initialLanguage) ? initialLanguage : "ru";
renderAgreement(termsLanguage.value);
termsStatus.textContent = termsMessage("loading");
loadAgreement().catch((error) => {
  loadFailed = true;
  termsStatus.textContent = error instanceof TypeError ? termsMessage("failed") : error.message;
});
