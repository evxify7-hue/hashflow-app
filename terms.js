const termsLanguage = document.querySelector("#terms-language");
const termsContent = document.querySelector("#terms-content");
const termsStatus = document.querySelector("#terms-status");
let agreement = null;

function getTermsApiUrl() {
  const base = window.APP_CONFIG?.apiBaseUrl?.trim();
  if (!base) throw new Error("Сначала укажите URL backend в config.js.");
  const url = new URL(base);
  if (url.protocol !== "https:") throw new Error("Backend должен использовать HTTPS.");
  return `${url.href.replace(/\/+$/, "")}/api/terms`;
}

function renderAgreement(language) {
  if (!agreement || typeof agreement[language] !== "string") return;
  termsContent.textContent = agreement[language];
  termsContent.hidden = false;
  termsStatus.textContent = "";
  document.documentElement.lang = language;
  document.title = language === "en"
    ? "HashFlow — User Agreement"
    : language === "uk" ? "HashFlow — Угода користувача" : "HashFlow — пользовательское соглашение";
}

termsLanguage.addEventListener("change", () => {
  renderAgreement(termsLanguage.value);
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
    throw new Error(`Backend вернул некорректный ответ (${response.status}).`);
  }
  if (!response.ok) throw new Error(data.error || `Ошибка backend (${response.status}).`);
  if (!data.terms || typeof data.terms.ru !== "string"
    || typeof data.terms.en !== "string" || typeof data.terms.uk !== "string") {
    throw new Error("Backend вернул некорректный текст соглашения.");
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
loadAgreement().catch((error) => {
  termsStatus.textContent = error instanceof Error ? error.message : "Не удалось загрузить соглашение.";
});
