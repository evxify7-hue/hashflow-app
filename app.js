const state = { account: null, profile: null, missions: [], gifts: [], orders: [], news: [], history: [], referrals: null, notificationsEnabled: false, withdrawalDeadline: 0, withdrawalEnabled: true, withdrawalStartsAt: 0, language:"ru", terms: null };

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
  ru: {
    welcome:"Привет", tap:"НАЖМИ", mining:"Майнинг", missions:"Миссии", news:"Новости", friends:"Друзья", gifts:"Подарки", settings:"Профиль", mainNavigation:"Основная навигация",
    age:"Мне исполнилось 18 лет. Согласие родителя или опекуна не заменяет это требование.", continue:"Продолжить", eyebrow:"НАЧНЁМ ПУТЬ В HASHFLOW_TAP", title:"Добро пожаловать!", intro:"Добро пожаловать в HashFlow_Tap! Выполняйте задания, приглашайте друзей и используйте внутренние HFC в доступных функциях приложения. Условия подарков и вывода показаны в приложении.", terms:"Я принимаю",
    miner:"майнер", taps:"НАЖАТИЙ", yourBalance:"ВАШ БАЛАНС", mineAria:"Получать игровые HFC", perTap:"ЗА НАЖАТИЕ", balanceHistory:"ДИНАМИКА БАЛАНСА", recentActivity:"Последние действия", balanceChartAria:"Динамика баланса HFC", totalMined:"Всего добыто", totalTaps:"Всего нажатий", activeMissions:"Активных миссий", quickStart:"БЫСТРЫЙ СТАРТ", nextMissions:"Следующие миссии", allMissions:"Все миссии →", tasks:"ЗАДАНИЯ", missionsIntro:"Выполняйте игровые задания и получайте внутренние HFC.",
    inviteFriend:"ПРИГЛАСИТЬ ДРУГА", referralProgram:"Реферальная программа", referralIntro:"Друг получает доступ к приложению, а вы навсегда получаете награду за каждого реферала.", personalLink:"ВАША ПЕРСОНАЛЬНАЯ ССЫЛКА", copy:"Копировать", friendsInvited:"Приглашено друзей", referralHfc:"Реферальные HFC", yourFriends:"ВАШИ ДРУЗЬЯ", inviteHistory:"История приглашений", communityTop:"ТОП КОМЬЮНИТИ", friendsRanking:"Топ 10 по нажатиям", shop:"МАГАЗИН", telegramGifts:"Telegram-подарки", giftsIntro:"Обменивайте намайненный баланс на подарки. Заявки проверяются администратором.", history:"ИСТОРИЯ", myExchanges:"Мои обмены", hashflowFeed:"HASHFLOW_TAP ЛЕНТА", newsIntro:"Обновления проекта, акции и важные объявления.", whatsNew:"НОВОЕ В HASHFLOW_TAP", hashflowOpen:"Новый HashFlow_Tap уже открыт", hashflowOpenIntro:"Нажимайте кнопку, выполняйте миссии и обменивайте HFC на Telegram-подарки.",
    myAccount:"МОЙ АККАУНТ", telegramAccount:"Telegram аккаунт", miningBalance:"МАЙНИНГ БАЛАНС", appLanguage:"Язык приложения", languageOptions:"Русский, English или Українська", nameAndTelegramId:"Имя и Telegram ID", telegramChannel:"Наш Telegram-канал", channelIntro:"Новости, обновления и анонсы", withdrawFunds:"Вывод средств", userAgreement:"Пользовательское соглашение", serviceRules:"Правила сервиса", close:"Закрыть", profileFallbackName:"HashFlow_Tap пользователь", withdrawalPrompt:"Нажмите, чтобы создать заявку",
    missionEmptyTitle:"Миссий пока нет", missionEmptyText:"Администратор скоро добавит новые задания.", missionClaimed:"Получено", claim:"Получить", completeMission:"Выполнить миссию", openChannel:"Перейти в канал", giftExchange:"Обменять", giftsSoon:"Подарки скоро появятся", noExchanges:"Обменов пока нет.", statusPending:"На проверке", statusApproved:"Одобрено", statusRejected:"Отклонено", statusFulfilled:"Выдано", telegramGift:"Telegram-подарок", noNewsTitle:"Обновлений пока нет", noNewsText:"Новые новости появятся в этой вкладке.", hashflowNews:"Новость HashFlow_Tap", noReferrals:"Ссылкой ещё никто не воспользовался.", noLeaderboard:"Пользователей рейтинга пока нет.", tapCount:"{count} натискань", invitedFriend:"Приглашён", friendCount:"{count} друзей", noUsername:"Имя пользователя не указано", noUser:"Пользователь", openTelegram:"Откройте приложение через Telegram", notAuthorized:"Не авторизовано", telegramUser:"Telegram аккаунт", openThroughTelegram:"Откройте через Telegram", copiedReferral:"Реферальная ссылка скопирована", referralUnavailable:"Ссылка появится после входа через Telegram", profileUnavailable:"Откройте приложение через Telegram", idCopied:"Telegram ID скопирован", withdrawDisabled:"Вывод временно выключен администратором", withdrawalStarts:"Начало вывода: {date}", withdrawalDeadline:"Дедлайн заявки: {date}", withdrawalAccepting:"Заявки принимаются администратором", rewardReceived:"Награда получена: +{amount} HFC", exchangeTitle:"Обменять подарок", exchangeDescription:"{title} стоит {price} HFC. Монеты будут зарезервированы до решения администратора.", exchangeSent:"Заявка отправлена на проверку", withdrawalTitle:"Вывод средств", withdrawalDescription:"Заявка проверяется администратором. Выплата выполняется вручную.", amountTon:"Сумма TON", recipientAddress:"TON-адрес получателя", sendRequest:"Отправить заявку", amountAndAddress:"Укажите сумму и TON-адрес", requestSent:"Заявка отправлена администратору", withdrawalStartsToast:"Вывод начнётся {date}", withdrawalExpired:"Дедлайн заявок на вывод истёк"
  },
  en: {
    welcome:"Hello", tap:"TAP", mining:"Mining", missions:"Missions", news:"News", friends:"Friends", gifts:"Gifts", settings:"Profile", mainNavigation:"Main navigation",
    age:"I am at least 18. Parent or guardian consent does not replace this requirement.", continue:"Continue", eyebrow:"START YOUR HASHFLOW_TAP JOURNEY", title:"Welcome!", intro:"Welcome to HashFlow_Tap! Complete missions, invite friends, and use in-app HFC in available features. Gift and withdrawal terms are shown in the app.", terms:"I accept",
    miner:"miner", taps:"TAPS", yourBalance:"YOUR BALANCE", mineAria:"Earn in-app HFC", perTap:"PER TAP", balanceHistory:"BALANCE HISTORY", recentActivity:"Recent activity", balanceChartAria:"HFC balance history", totalMined:"Total mined", totalTaps:"Total taps", activeMissions:"Active missions", quickStart:"QUICK START", nextMissions:"Next missions", allMissions:"All missions →", tasks:"TASKS", missionsIntro:"Complete game missions and earn in-app HFC.",
    inviteFriend:"INVITE A FRIEND", referralProgram:"Referral program", referralIntro:"Your friend gets access to the app, and you earn a permanent reward for every referral.", personalLink:"YOUR PERSONAL LINK", copy:"Copy", friendsInvited:"Friends invited", referralHfc:"Referral HFC", yourFriends:"YOUR FRIENDS", inviteHistory:"Invite history", communityTop:"COMMUNITY", friendsRanking:"Top 10 by taps", shop:"SHOP", telegramGifts:"Telegram gifts", giftsIntro:"Exchange your mined balance for gifts. Requests are reviewed by an administrator.", history:"HISTORY", myExchanges:"My exchanges", hashflowFeed:"HASHFLOW_TAP FEED", newsIntro:"Project updates, promotions and important announcements.", whatsNew:"WHAT'S NEW IN HASHFLOW_TAP", hashflowOpen:"The new HashFlow_Tap is live", hashflowOpenIntro:"Tap, complete missions and exchange HFC for Telegram gifts.",
    myAccount:"MY ACCOUNT", telegramAccount:"Telegram account", miningBalance:"MINING BALANCE", appLanguage:"App language", languageOptions:"Russian, English or Ukrainian", nameAndTelegramId:"Name and Telegram ID", telegramChannel:"Our Telegram channel", channelIntro:"News, updates and announcements", withdrawFunds:"Withdraw funds", userAgreement:"User agreement", serviceRules:"Service rules", close:"Close", profileFallbackName:"HashFlow_Tap user", withdrawalPrompt:"Tap to create a request",
    missionEmptyTitle:"No missions yet", missionEmptyText:"The administrator will add new tasks soon.", missionClaimed:"Claimed", claim:"Claim", completeMission:"Complete mission", openChannel:"Open channel", giftExchange:"Exchange", giftsSoon:"Gifts are coming soon", noExchanges:"No exchanges yet.", statusPending:"Pending review", statusApproved:"Approved", statusRejected:"Rejected", statusFulfilled:"Fulfilled", telegramGift:"Telegram gift", noNewsTitle:"No updates yet", noNewsText:"New updates will appear here.", hashflowNews:"HashFlow_Tap news", noReferrals:"No one has used your link yet.", noLeaderboard:"No leaderboard users yet.", tapCount:"{count} taps", invitedFriend:"Invited", friendCount:"{count} friends", noUsername:"Username not provided", noUser:"User", openTelegram:"Open the app through Telegram", notAuthorized:"Not authorized", telegramUser:"Telegram account", openThroughTelegram:"Open through Telegram", copiedReferral:"Referral link copied", referralUnavailable:"Your link will appear after signing in through Telegram", profileUnavailable:"Open the app through Telegram", idCopied:"Telegram ID copied", withdrawDisabled:"Withdrawals are temporarily disabled by the administrator", withdrawalStarts:"Withdrawals start: {date}", withdrawalDeadline:"Request deadline: {date}", withdrawalAccepting:"Requests are reviewed by the administrator", rewardReceived:"Reward received: +{amount} HFC", exchangeTitle:"Exchange gift", exchangeDescription:"{title} costs {price} HFC. Coins will be reserved until the administrator reviews your request.", exchangeSent:"Request submitted for review", withdrawalTitle:"Withdraw funds", withdrawalDescription:"Your request will be reviewed by an administrator. Payouts are processed manually.", amountTon:"Amount in TON", recipientAddress:"Recipient TON address", sendRequest:"Submit request", amountAndAddress:"Enter an amount and TON address", requestSent:"Request sent to the administrator", withdrawalStartsToast:"Withdrawals start {date}", withdrawalExpired:"The withdrawal request deadline has passed"
  },
  uk: {
    welcome:"Привіт", tap:"НАТИСНИ", mining:"Майнінг", missions:"Місії", news:"Новини", friends:"Друзі", gifts:"Подарунки", settings:"Профіль", mainNavigation:"Основна навігація",
    age:"Мені виповнилося 18 років. Згода батьків або опікуна не замінює цю вимогу.", continue:"Продовжити", eyebrow:"ПОЧНІМО ПОДОРОЖ У HASHFLOW_TAP", title:"Ласкаво просимо!", intro:"Ласкаво просимо до HashFlow_Tap! Виконуйте завдання, запрошуйте друзів і використовуйте внутрішні HFC у доступних функціях застосунку. Умови подарунків і виведення наведені в застосунку.", terms:"Я приймаю",
    miner:"майнер", taps:"НАТИСКАНЬ", yourBalance:"ВАШ БАЛАНС", mineAria:"Отримувати ігрові HFC", perTap:"ЗА НАТИСКАННЯ", balanceHistory:"ДИНАМІКА БАЛАНСУ", recentActivity:"Останні дії", balanceChartAria:"Динаміка балансу HFC", totalMined:"Усього намайнено", totalTaps:"Усього натискань", activeMissions:"Активні місії", quickStart:"ШВИДКИЙ СТАРТ", nextMissions:"Наступні місії", allMissions:"Усі місії →", tasks:"ЗАВДАННЯ", missionsIntro:"Виконуйте ігрові місії та отримуйте внутрішні HFC.",
    inviteFriend:"ЗАПРОСИТИ ДРУГА", referralProgram:"Реферальна програма", referralIntro:"Друг отримає доступ до застосунку, а ви назавжди отримуватимете винагороду за кожного реферала.", personalLink:"ВАШЕ ОСОБИСТЕ ПОСИЛАННЯ", copy:"Копіювати", friendsInvited:"Запрошено друзів", referralHfc:"Реферальні HFC", yourFriends:"ВАШІ ДРУЗІ", inviteHistory:"Історія запрошень", communityTop:"СПІЛЬНОТА", friendsRanking:"Топ 10 за натисканнями", shop:"КРАМНИЦЯ", telegramGifts:"Подарунки Telegram", giftsIntro:"Обмінюйте намайнений баланс на подарунки. Заявки перевіряє адміністратор.", history:"ІСТОРІЯ", myExchanges:"Мої обміни", hashflowFeed:"СТРІЧКА HASHFLOW_TAP", newsIntro:"Оновлення проєкту, акції та важливі оголошення.", whatsNew:"НОВЕ У HASHFLOW_TAP", hashflowOpen:"Новий HashFlow_Tap уже відкрито", hashflowOpenIntro:"Натискайте кнопку, виконуйте місії та обмінюйте HFC на подарунки Telegram.",
    myAccount:"МІЙ АККАУНТ", telegramAccount:"Акаунт Telegram", miningBalance:"БАЛАНС МАЙНІНГУ", appLanguage:"Мова застосунку", languageOptions:"Русский, English або Українська", nameAndTelegramId:"Ім’я та Telegram ID", telegramChannel:"Наш Telegram-канал", channelIntro:"Новини, оновлення й анонси", withdrawFunds:"Виведення коштів", userAgreement:"Угода користувача", serviceRules:"Правила сервісу", close:"Закрити", profileFallbackName:"Користувач HashFlow_Tap", withdrawalPrompt:"Натисніть, щоб створити заявку",
    missionEmptyTitle:"Місій поки немає", missionEmptyText:"Адміністратор незабаром додасть нові завдання.", missionClaimed:"Отримано", claim:"Отримати", completeMission:"Виконати місію", openChannel:"Перейти на канал", giftExchange:"Обміняти", giftsSoon:"Подарунки скоро з’являться", noExchanges:"Обмінів поки немає.", statusPending:"На перевірці", statusApproved:"Схвалено", statusRejected:"Відхилено", statusFulfilled:"Видано", telegramGift:"Подарунок Telegram", noNewsTitle:"Оновлень поки немає", noNewsText:"Нові новини з’являться на цій вкладці.", hashflowNews:"Новина HashFlow_Tap", noReferrals:"Посиланням ще ніхто не скористався.", noLeaderboard:"Користувачів рейтингу поки немає.", tapCount:"{count} натискань", invitedFriend:"Запрошено", friendCount:"{count} друзів", noUsername:"Ім’я користувача не вказано", noUser:"Користувач", openTelegram:"Відкрийте застосунок через Telegram", notAuthorized:"Не авторизовано", telegramUser:"Акаунт Telegram", openThroughTelegram:"Відкрийте через Telegram", copiedReferral:"Реферальне посилання скопійовано", referralUnavailable:"Посилання з’явиться після входу через Telegram", profileUnavailable:"Відкрийте застосунок через Telegram", idCopied:"Telegram ID скопійовано", withdrawDisabled:"Адміністратор тимчасово вимкнув виведення коштів", withdrawalStarts:"Початок виведення: {date}", withdrawalDeadline:"Дедлайн заявки: {date}", withdrawalAccepting:"Заявки приймає адміністратор", rewardReceived:"Винагороду отримано: +{amount} HFC", exchangeTitle:"Обміняти подарунок", exchangeDescription:"{title} коштує {price} HFC. Монети буде зарезервовано до рішення адміністратора.", exchangeSent:"Заявку надіслано на перевірку", withdrawalTitle:"Виведення коштів", withdrawalDescription:"Заявку перевірить адміністратор. Виплати здійснюються вручну.", amountTon:"Сума TON", recipientAddress:"TON-адреса отримувача", sendRequest:"Надіслати заявку", amountAndAddress:"Укажіть суму й TON-адресу", requestSent:"Заявку надіслано адміністратору", withdrawalStartsToast:"Виведення почнеться {date}", withdrawalExpired:"Термін подання заявок на виведення минув"
  }
};

const featureTranslations = {
  ru: {
    achievementEyebrow:"ВАШЕ ДОСТИЖЕНИЕ", achievementHeading:"Команда HashFlow_Tap", achievementMetric:"ДРУЗЕЙ В КОМАНДЕ", achievementLocked:"Пригласи первого друга, чтобы открыть достижение", achievementTier1:"Первый друг в команде", achievementTier5:"Команда из 5 друзей", achievementTier10:"10 друзей в сообществе", achievementTier25:"25 друзей вместе в HashFlow_Tap", achievementPrivacy:"Карточка не содержит баланс или Telegram ID.", achievementFooter:"Играй вместе в HashFlow_Tap", downloadAchievement:"Скачать карточку", shareAchievement:"Поделиться в Telegram", achievementShareText:"Я пригласил {count} друзей в HashFlow_Tap. Присоединяйся: {link}", achievementDownloaded:"Карточка сохранена. Открываю Telegram для отправки ссылки.", achievementShareError:"Не удалось подготовить карточку.",
    telegramNotifications:"Уведомления Telegram", notificationsDescription:"Новые миссии, статусы подарков и достижения друзей.", notificationsSaving:"Сохраняем настройку…", notificationsOn:"Уведомления включены.", notificationsOff:"Уведомления выключены.", notificationsLoadError:"Не удалось загрузить настройки уведомлений."
  },
  en: {
    achievementEyebrow:"YOUR ACHIEVEMENT", achievementHeading:"HashFlow_Tap team", achievementMetric:"FRIENDS IN YOUR TEAM", achievementLocked:"Invite your first friend to unlock this achievement", achievementTier1:"First friend on your team", achievementTier5:"A team of 5 friends", achievementTier10:"10 friends in the community", achievementTier25:"25 friends together in HashFlow_Tap", achievementPrivacy:"The card does not include your balance or Telegram ID.", achievementFooter:"Play together on HashFlow_Tap", downloadAchievement:"Download card", shareAchievement:"Share to Telegram", achievementShareText:"I invited {count} friends to HashFlow_Tap. Join us: {link}", achievementDownloaded:"Card downloaded. Opening Telegram to share your link.", achievementShareError:"Could not prepare the achievement card.",
    telegramNotifications:"Telegram notifications", notificationsDescription:"New missions, gift status updates and referral milestones.", notificationsSaving:"Saving preference…", notificationsOn:"Notifications enabled.", notificationsOff:"Notifications disabled.", notificationsLoadError:"Could not load notification preferences."
  },
  uk: {
    achievementEyebrow:"ВАШЕ ДОСЯГНЕННЯ", achievementHeading:"Команда HashFlow_Tap", achievementMetric:"ДРУЗІВ У КОМАНДІ", achievementLocked:"Запросіть першого друга, щоб відкрити досягнення", achievementTier1:"Перший друг у команді", achievementTier5:"Команда з 5 друзів", achievementTier10:"10 друзів у спільноті", achievementTier25:"25 друзів разом у HashFlow_Tap", achievementPrivacy:"На картці немає балансу чи Telegram ID.", achievementFooter:"Грайте разом у HashFlow_Tap", downloadAchievement:"Завантажити картку", shareAchievement:"Поділитися в Telegram", achievementShareText:"Я запросив {count} друзів до HashFlow_Tap. Приєднуйся: {link}", achievementDownloaded:"Картку збережено. Відкриваю Telegram, щоб поділитися посиланням.", achievementShareError:"Не вдалося підготувати картку досягнення.",
    telegramNotifications:"Сповіщення Telegram", notificationsDescription:"Нові місії, статус подарунків і реферальні досягнення.", notificationsSaving:"Зберігаємо налаштування…", notificationsOn:"Сповіщення ввімкнено.", notificationsOff:"Сповіщення вимкнено.", notificationsLoadError:"Не вдалося завантажити налаштування сповіщень."
  }
};

Object.assign(featureTranslations.ru, { notificationsQuietHours:"Тихие часы 22:00–08:00, не чаще раза в 15 минут." });
Object.assign(featureTranslations.en, { notificationsQuietHours:"Quiet hours 10pm–8am, at most one message every 15 minutes." });
Object.assign(featureTranslations.uk, { notificationsQuietHours:"Тихі години 22:00–08:00, не частіше одного повідомлення за 15 хвилин." });
Object.assign(featureTranslations.ru, { withdrawalRateNote:"Текущий курс заявки: 1 TON = 10 HFC.", withdrawalDebit:"Будет зарезервировано: {amount} HFC." });
Object.assign(featureTranslations.en, { withdrawalRateNote:"Current request rate: 1 TON = 10 HFC.", withdrawalDebit:"Balance reserved: {amount} HFC." });
Object.assign(featureTranslations.uk, { withdrawalRateNote:"Поточний курс заявки: 1 TON = 10 HFC.", withdrawalDebit:"Буде зарезервовано: {amount} HFC." });
Object.assign(featureTranslations.ru, { achievementPrivacy:"Карточка не показывает баланс или ID; реферальная ссылка отправляется только при нажатии «Поделиться»." });
Object.assign(featureTranslations.en, { achievementPrivacy:"The card hides your balance and ID; the referral link is included only when you tap Share." });
Object.assign(featureTranslations.uk, { achievementPrivacy:"Картка не показує баланс чи ID; реферальне посилання надсилається лише після натискання «Поділитися»." });

function t(key, values = {}) {
  const template = appTranslations[state.language]?.[key]
    || featureTranslations[state.language]?.[key]
    || appTranslations.ru[key]
    || featureTranslations.ru[key]
    || key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ""));
}

function setAppLanguage(language) {
  const next = ["uk", "en"].includes(language) ? language : "uk";
  state.language = next;
  document.documentElement.lang = next;
  document.title = next === "en" ? "HashFlow_Tap — Tap mining" : "HashFlow_Tap — Майнінг";
  try { localStorage.setItem("hashflow-language", next); } catch {}
  ["app-language","settings-language","consent-language"].forEach((id) => {
    const select = document.querySelector(`#${id}`);
    if (select) select.value = next;
  });
  const text = appTranslations[next];
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    element.textContent = text[key] || featureTranslations[next]?.[key]
      || appTranslations.ru[key] || featureTranslations.ru[key] || element.textContent;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    const key = element.dataset.i18nAria;
    element.setAttribute("aria-label", text[key] || featureTranslations[next]?.[key]
      || appTranslations.ru[key] || featureTranslations.ru[key] || "");
  });
  const welcomePrefix = document.querySelector("#welcome-prefix");
  if (welcomePrefix) welcomePrefix.textContent = text.welcome;
  const tapSmall = document.querySelector(".mine-button-core small");
  if (tapSmall) tapSmall.textContent = text.tap;
  const ageText = document.querySelector("#consent-age-text") || document.querySelector("#consent-age + span");
  if (ageText) ageText.textContent = text.age;
  const consentSubmit = document.querySelector("#consent-submit");
  if (consentSubmit) consentSubmit.textContent = text.continue;
  const consentEyebrow=document.querySelector("#consent-eyebrow");if(consentEyebrow)consentEyebrow.textContent=text.eyebrow;
  const consentTitle=document.querySelector("#consent-title");if(consentTitle)consentTitle.textContent=text.title;
  const consentIntro=document.querySelector("#consent-intro");if(consentIntro)consentIntro.textContent=text.intro;
  const consentTermsText=document.querySelector("#consent-terms-text");if(consentTermsText)consentTermsText.childNodes[0].nodeValue=`${text.terms} `;
  const termsLink=document.querySelector("#consent-terms-text a");if(termsLink)termsLink.href=`./terms.html?lang=${next}`;
  if(termsLink)termsLink.textContent=text.userAgreement;
  const termsSettingLink=document.querySelector(".settings-list a[href*=\"terms.html\"]");if(termsSettingLink)termsSettingLink.href=`./terms.html?lang=${next}`;
  renderProfile();
  updateWithdrawalNote();
  if (document.querySelector("#mission-list")) renderMissions();
  if (document.querySelector("#gift-grid")) renderGifts();
  if (document.querySelector("#news-list")) renderNews();
  if (state.referrals) renderReferrals();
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
  const suffix = state.language === "uk" ? "uk" : state.language === "en" ? "en" : "ru";
  const title = mission[`title_${suffix}`] || mission.title_ru || mission.title_en || t("missions");
  const description = mission[`description_${suffix}`] || mission.description_ru || mission.description_en || t("missionsIntro");
  const card = document.createElement("article");
  card.className = `mission-card${mission.claimed ? " completed" : ""}`;
  const subscriptionMission = mission.condition_type === "subscription";
  const channelUrl = typeof mission.subscription_url === "string" ? mission.subscription_url.trim() : "";
  card.innerHTML = `<h3></h3><p></p>${subscriptionMission && channelUrl ? '<a class="mission-channel-link" target="_blank" rel="noopener noreferrer"></a>' : ""}<div class="mission-progress"><span style="width:${percent}%"></span></div><div class="mission-meta"><strong>+${nanoToCoins(mission.reward_nano)} HFC</strong><button type="button" ${mission.claimed || (!subscriptionMission && current < target) ? "disabled" : ""}></button></div>`;
  card.querySelector("h3").textContent = title;
  card.querySelector("p").textContent = description;
  const channelLink = card.querySelector(".mission-channel-link");
  if (channelLink) {
    channelLink.href = channelUrl;
    channelLink.textContent = t("openChannel");
  }
  const button = card.querySelector("button");
  button.textContent = mission.claimed ? t("missionClaimed") : subscriptionMission ? t("completeMission") : current >= target ? t("claim") : `${Math.min(current, target)} / ${target}`;
  button.addEventListener("click", () => claimMission(mission.id));
  return card;
}

function renderMissions() {
  const list = document.querySelector("#mission-list");
  const preview = document.querySelector("#mission-preview");
  list.replaceChildren();
  preview.replaceChildren();
  if (!state.missions.length) {
    const empty = document.createElement("article");
    empty.className = "mission-card";
    empty.innerHTML = "<h3></h3><p></p>";
    empty.querySelector("h3").textContent = t("missionEmptyTitle");
    empty.querySelector("p").textContent = t("missionEmptyText");
    list.append(empty);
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
  card.innerHTML = '<div class="gift-art"></div><h3></h3><div class="gift-price"><strong></strong><button type="button"></button></div>';
  card.querySelector(".gift-art").textContent = gift.emoji || "🎁";
  card.querySelector("h3").textContent = gift.title;
  card.querySelector("strong").textContent = `${nanoToCoins(gift.price_nano)} HFC`;
  card.querySelector("button").textContent = t("giftExchange");
  card.querySelector("button").addEventListener("click", () => openGiftModal(gift));
  return card;
}

function renderGifts() {
  const grid = document.querySelector("#gift-grid");
  grid.replaceChildren();
  if (!state.gifts.length) grid.innerHTML = `<article class="gift-card"><div class="gift-art">🎁</div><h3>${t("giftsSoon")}</h3></article>`;
  state.gifts.forEach((gift) => grid.append(giftCard(gift)));
  const list = document.querySelector("#gift-orders");
  list.replaceChildren();
  if (!state.orders.length) list.textContent = t("noExchanges");
  const labels = { pending: t("statusPending"), approved: t("statusApproved"), rejected: t("statusRejected"), fulfilled: t("statusFulfilled") };
  state.orders.forEach((order) => {
    const row = document.createElement("article");
    row.className = "order-row";
    row.innerHTML = '<strong></strong><span></span>';
    row.querySelector("strong").textContent = state.gifts.find((gift) => gift.id === order.gift_id)?.title || t("telegramGift");
    row.querySelector("span").textContent = `${labels[order.status] || order.status} · ${nanoToCoins(order.price_nano)} HFC`;
    list.append(row);
  });
}

function renderNews() {
  const list = document.querySelector("#news-list");
  list.replaceChildren();
  if (!state.news.length) {
    list.innerHTML = `<article class="news-card"><span class="news-card-date">HashFlow_Tap</span><h3>${t("noNewsTitle")}</h3><p>${t("noNewsText")}</p></article>`;
  }
  state.news.forEach((item) => {
    const card = document.createElement("article");
    card.className = "news-card";
    card.innerHTML = '<span class="news-card-date"></span><h3></h3><p></p>';
    card.querySelector(".news-card-date").textContent = new Date((item.published_at || 0) * 1000).toLocaleDateString(state.language, { day: "numeric", month:"long" });
    const suffix = state.language === "uk" ? "uk" : state.language === "en" ? "en" : "ru";
    card.querySelector("h3").textContent = item[`title_${suffix}`] || item.title_ru || item.title_en || t("hashflowNews");
    card.querySelector("p").textContent = item[`text_${suffix}`] || item.text_ru || item.text_en || "";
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

function referralAchievement(count) {
  const milestone = [25, 10, 5, 1].find((threshold) => count >= threshold) || 0;
  return {
    milestone,
    title: milestone ? t(`achievementTier${milestone}`) : t("achievementLocked"),
  };
}

function renderReferralAchievement(count) {
  const { milestone, title } = referralAchievement(count);
  const card = document.querySelector("#achievement-share-card");
  const download = document.querySelector("#download-achievement");
  const share = document.querySelector("#share-achievement");
  document.querySelector("#achievement-count").textContent = String(count);
  document.querySelector("#achievement-title").textContent = title;
  card.classList.toggle("unlocked", milestone > 0);
  card.dataset.milestone = String(milestone);
  download.disabled = milestone === 0;
  share.disabled = milestone === 0;
}

async function buildReferralAchievementBlob() {
  const count = Number(state.referrals?.total?.total || 0);
  const { milestone, title } = referralAchievement(count);
  if (!milestone) throw new Error(t("achievementLocked"));

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const context = canvas.getContext("2d");
  if (!context) throw new Error(t("achievementShareError"));

  const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, "#10151d");
  background.addColorStop(0.55, "#1c1732");
  background.addColorStop(1, "#12383b");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "rgba(111, 240, 224, .52)";
  context.lineWidth = 3;
  context.strokeRect(38, 38, canvas.width - 76, canvas.height - 76);
  context.beginPath();
  context.arc(850, 300, 235, 0, Math.PI * 2);
  context.strokeStyle = "rgba(255, 91, 187, .26)";
  context.lineWidth = 2;
  context.stroke();
  context.beginPath();
  context.arc(850, 300, 190, 0, Math.PI * 2);
  context.strokeStyle = "rgba(111, 240, 224, .22)";
  context.stroke();

  context.textAlign = "left";
  context.fillStyle = "#d8fff7";
  context.font = "700 42px Manrope, sans-serif";
  context.fillText("HASHFLOW_TAP", 92, 130);
  context.fillStyle = "#7debdc";
  context.font = "700 22px Manrope, sans-serif";
  context.fillText("COMMUNITY ACHIEVEMENT", 94, 178);
  context.fillStyle = "#f5f7ff";
  context.shadowColor = "rgba(102, 224, 242, .55)";
  context.shadowBlur = 34;
  context.font = "800 300px Manrope, sans-serif";
  context.fillText(String(count), 88, 680);
  context.shadowBlur = 0;
  context.fillStyle = "#8bf4e5";
  context.font = "800 34px Manrope, sans-serif";
  context.fillText(t("achievementMetric"), 98, 758);
  context.fillStyle = "#ffffff";
  context.font = "700 48px Manrope, sans-serif";
  const titleLines = wrapCanvasText(context, title, 890);
  titleLines.slice(0, 2).forEach((line, index) => context.fillText(line, 98, 900 + index * 64));
  context.fillStyle = "rgba(232, 247, 245, .76)";
  context.font = "500 28px Manrope, sans-serif";
  context.fillText(t("achievementFooter"), 98, 1214);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error(t("achievementShareError"))), "image/png");
  });
}

function wrapCanvasText(context, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function downloadAchievementBlob(blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "hashflow-friends-achievement.png";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function shareReferralAchievement() {
  const link = state.referrals?.referralLink;
  if (!link?.startsWith("https://")) {
    toast(t("referralUnavailable"));
    return;
  }
  try {
    const blob = await buildReferralAchievementBlob();
    const file = new File([blob], "hashflow-friends-achievement.png", { type: "image/png" });
    const shareData = {
      title: t("achievementHeading"),
      text: t("achievementShareText", { count: state.referrals.total?.total || 0, link }),
      files: [file],
    };
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    downloadAchievementBlob(blob);
    const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(shareData.text)}`;
    if (window.Telegram?.WebApp?.openTelegramLink) window.Telegram.WebApp.openTelegramLink(telegramShareUrl);
    else window.open(telegramShareUrl, "_blank", "noopener,noreferrer");
    toast(t("achievementDownloaded"));
  } catch {
    toast(t("achievementShareError"));
  }
}

async function downloadReferralAchievement() {
  try {
    downloadAchievementBlob(await buildReferralAchievementBlob());
    document.querySelector("#achievement-status").textContent = t("achievementDownloaded");
  } catch {
    document.querySelector("#achievement-status").textContent = t("achievementShareError");
  }
}

function renderReferrals() {
  if (!state.referrals) return;
  document.querySelector("#referral-link").textContent = state.referrals.referralLink;
  const referralCount = Number(state.referrals.total?.total || 0);
  document.querySelector("#referral-count").textContent = String(referralCount);
  document.querySelector("#referral-bonus").textContent = nanoToCoins(state.referrals.bonusNano);
  renderReferralAchievement(referralCount);
  const list = document.querySelector("#referral-list");
  list.replaceChildren();
  if (!state.referrals.referrals?.length) {
    list.textContent = t("noReferrals");
  }
  const leaderboard = document.querySelector("#referral-leaderboard");
  leaderboard.replaceChildren();
  const leaderboardItems = state.referrals.leaderboard || [];
  if (!leaderboardItems.length) {
    leaderboard.textContent = t("noLeaderboard");
  }
  leaderboardItems.slice(0, 10).forEach((item, index) => {
    const row = document.createElement("article");
    row.className = "leaderboard-row";
    const fullName = [item.first_name, item.last_name].filter(Boolean).join(" ");
    const name = fullName || (item.telegram_username ? `@${item.telegram_username}` : `ID ${item.telegram_user_id}`);
    row.innerHTML = '<strong class="leaderboard-place"></strong><span class="leaderboard-avatar"></span><div><strong></strong><small></small></div><b></b>';
    row.querySelector(".leaderboard-place").textContent = String(index + 1).padStart(2, "0");
    row.querySelector(".leaderboard-avatar").textContent = name.charAt(0).toUpperCase();
    row.querySelector("div strong").textContent = name;
    row.querySelector("small").textContent = item.telegram_username ? `@${item.telegram_username}` : `ID ${item.telegram_user_id}`;
    row.querySelector("b").textContent = String(item.tap_count || 0);
    leaderboard.append(row);
  });

  const homeLeaderboard = document.querySelector("#home-referral-leaderboard");
  if (homeLeaderboard) {
    homeLeaderboard.replaceChildren();
    if (!leaderboardItems.length) {
      homeLeaderboard.textContent = t("noLeaderboard");
    } else {
      leaderboardItems.slice(0, 10).forEach((item, index) => {
        const row = document.createElement("article");
        row.className = "leaderboard-row home-leaderboard-row";
        const fullName = [item.first_name, item.last_name].filter(Boolean).join(" ");
        const name = fullName || (item.telegram_username ? `@${item.telegram_username}` : `ID ${item.telegram_user_id}`);
        row.innerHTML = '<strong class="leaderboard-place"></strong><span class="leaderboard-avatar"></span><div><strong></strong><small></small></div><b></b>';
        row.querySelector(".leaderboard-place").textContent = String(index + 1).padStart(2, "0");
        row.querySelector(".leaderboard-avatar").textContent = name.charAt(0).toUpperCase();
        row.querySelector("div strong").textContent = name;
        row.querySelector("small").textContent = item.telegram_username ? `@${item.telegram_username}` : `ID ${item.telegram_user_id}`;
        row.querySelector("b").textContent = t("tapCount", { count: item.tap_count || 0 });
        homeLeaderboard.append(row);
      });
    }
  }
  state.referrals.referrals.forEach((item) => {
    const row = document.createElement("article");
    row.className = "referral-row";
    const firstName = typeof item.first_name === "string" ? item.first_name.trim() : "";
    const lastName = typeof item.last_name === "string" ? item.last_name.trim() : "";
    const handle = typeof item.telegram_username === "string" ? item.telegram_username.trim() : "";
    const name = [firstName, lastName].filter(Boolean).join(" ") || (handle ? `@${handle}` : `ID ${item.telegram_user_id}`);
    row.innerHTML = '<span class="referral-row-avatar"></span><div><strong></strong><small></small></div><b></b>';
    row.querySelector(".referral-row-avatar").textContent = name.replace(/^@/, "").charAt(0).toUpperCase();
    row.querySelector("strong").textContent = name;
    row.querySelector("small").textContent = item.telegram_username ? `@${item.telegram_username}` : `ID ${item.telegram_user_id}`;
    row.querySelector("b").textContent = new Date(item.created_at * 1000).toLocaleDateString(state.language, { day:"numeric", month:"long" });
    list.append(row);
  });
}

function renderAccount() {
  const accountBalance = state.account?.balance_nano;
  const profileBalance = state.profile?.balance_nano;
  if (!accountBalance && !profileBalance) return;
  const balance = nanoToCoins(accountBalance || profileBalance || "0");
  document.querySelector("#top-balance").textContent = balance;
  document.querySelector("#balance").textContent = balance;
  document.querySelector("#profile-balance").textContent = balance;
  document.querySelector("#total-mined").textContent = balance;
  const totalTaps = Number(state.account?.taps_total || 0);
  document.querySelector("#total-taps").textContent = String(totalTaps);
  document.querySelector("#tap-count").textContent = String(totalTaps);
  renderBalanceChart();
}

function renderProfile() {
  if (!state.profile) return;
  const telegramUser = window.Telegram?.WebApp?.user;
  const firstName = telegramUser?.first_name || state.profile.first_name;
  const lastName = telegramUser?.last_name || state.profile.last_name;
  const username = telegramUser?.username || state.profile.telegram_username;
  const userId = telegramUser?.id || state.profile.telegram_user_id;
  const fullName = [firstName, lastName].filter(Boolean).join(" ");
  const displayName = fullName || (username ? `@${username}` : t("noUser"));
  const nickname = username ? `@${username}` : "";
  document.querySelector("#welcome-name").textContent = fullName || nickname || t("miner");
  document.querySelector("#welcome-prefix").textContent = telegramUser ? t("welcome") : "HashFlow_Tap";
  document.querySelector("#profile-name").textContent = fullName || nickname || `HashFlow_Tap ${t("noUser").toLowerCase()}`;
  setProfileAvatar(telegramUser?.photo_url, displayName.charAt(0).toUpperCase());
  document.querySelector("#profile-id").textContent = username ? `@${username}` : t("telegramAccount");
  document.querySelector("#profile-username").textContent = username ? `@${username}` : t("noUsername");
  document.querySelector("#profile-telegram-id").textContent = userId ? `${displayName} · ID ${userId}` : t("openThroughTelegram");
}

function setProfileAvatar(photoUrl, fallbackText) {
  const avatar = document.querySelector("#profile-avatar");
  const image = document.querySelector("#profile-avatar-image");
  const fallback = document.querySelector("#profile-avatar-fallback");
  if (!avatar || !image || !fallback) return;
  fallback.textContent = fallbackText || "H";
  if (typeof photoUrl === "string" && /^https?:\/\//i.test(photoUrl)) {
    image.onerror = () => {
      image.hidden = true;
      fallback.hidden = false;
    };
    image.onload = () => {
      image.hidden = false;
      fallback.hidden = true;
    };
    image.src = photoUrl;
  } else {
    image.onload = null;
    image.onerror = null;
    image.removeAttribute("src");
    image.hidden = true;
    fallback.hidden = false;
  }
}

function updateWithdrawalNote() {
  const note = document.querySelector("#withdraw-note");
  if (!note || !state.account) return;
  note.textContent = !state.withdrawalEnabled
    ? t("withdrawDisabled")
    : state.withdrawalStartsAt > Math.floor(Date.now() / 1000)
      ? t("withdrawalStarts", { date: new Date(state.withdrawalStartsAt * 1000).toLocaleString(state.language) })
      : state.withdrawalDeadline
        ? t("withdrawalDeadline", { date: new Date(state.withdrawalDeadline * 1000).toLocaleString(state.language) })
        : t("withdrawalAccepting");
}

async function loadNotificationSettings() {
  const toggle = document.querySelector("#notifications-enabled");
  const status = document.querySelector("#notifications-status");
  if (!toggle) return;
  toggle.disabled = true;
  try {
    const data = await api("/api/notifications/settings");
    state.notificationsEnabled = data.enabled === true;
    toggle.checked = state.notificationsEnabled;
    toggle.disabled = false;
    status.textContent = t(state.notificationsEnabled ? "notificationsOn" : "notificationsOff");
  } catch {
    status.textContent = t("notificationsLoadError");
  }
}

async function saveNotificationSettings() {
  const toggle = document.querySelector("#notifications-enabled");
  const status = document.querySelector("#notifications-status");
  const previous = state.notificationsEnabled;
  const enabled = toggle.checked;
  toggle.disabled = true;
  status.textContent = t("notificationsSaving");
  try {
    const data = await api("/api/notifications/settings", {
      method: "POST",
      body: {
        enabled,
        language: state.language,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      },
    });
    state.notificationsEnabled = data.enabled === true;
    toggle.checked = state.notificationsEnabled;
    status.textContent = t(state.notificationsEnabled ? "notificationsOn" : "notificationsOff");
  } catch (error) {
    toggle.checked = previous;
    status.textContent = error.message || t("notificationsLoadError");
  } finally {
    toggle.disabled = false;
  }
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
    state.withdrawalDeadline = Number(data.withdrawalDeadline || 0);
    state.withdrawalEnabled = data.withdrawalEnabled !== false;
    state.withdrawalStartsAt = Number(data.withdrawalStartsAt || 0);
    document.querySelector("#withdraw-button").disabled = data.withdrawalEnabled === false;
    updateWithdrawalNote();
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
    toast(t("rewardReceived", { amount: nanoToCoins(data.rewardNano) }));
  } catch (error) { toast(error.message); }
}

function createParticles() {
  const stage = document.querySelector("#tap-particles");
  const button = document.querySelector("#mine-button");
  if (!stage || !button) return;
  const stageRect = stage.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  const centerX = buttonRect.left - stageRect.left + buttonRect.width / 2;
  const centerY = buttonRect.top - stageRect.top + buttonRect.height / 2;
  const launchRadius = buttonRect.width * 0.56;
  const emojis = ["✨", "⚡", "💎", "🚀", "🌟"];
  const sparkles = ["✦", "✧", "✴", "·"];
  for (let index = 0; index < 16; index += 1) {
    const angle = (index / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
    const distance = 28 + Math.random() * 55;
    const isEmoji = index % 4 === 0;
    const particle = document.createElement("span");
    particle.className = `tap-particle ${isEmoji ? "tap-emoji" : "tap-spark"}`;
    particle.textContent = isEmoji
      ? emojis[Math.floor(Math.random() * emojis.length)]
      : sparkles[Math.floor(Math.random() * sparkles.length)];
    particle.style.left = `${centerX + Math.cos(angle) * launchRadius}px`;
    particle.style.top = `${centerY + Math.sin(angle) * launchRadius}px`;
    particle.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    particle.style.setProperty("--duration", `${620 + Math.random() * 320}ms`);
    stage.append(particle);
    window.setTimeout(() => particle.remove(), 1000);
  }
}

let miningAudioContext = null;

function playMiningTapFeedback() {
  const haptic = window.Telegram?.WebApp?.HapticFeedback;
  if (haptic?.impactOccurred) haptic.impactOccurred("light");
  else if (typeof navigator.vibrate === "function") navigator.vibrate(12);

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    miningAudioContext ||= new AudioContextClass();
    if (miningAudioContext.state === "suspended") miningAudioContext.resume().catch(() => {});
    const now = miningAudioContext.currentTime;
    const oscillator = miningAudioContext.createOscillator();
    const gain = miningAudioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(420, now);
    oscillator.frequency.exponentialRampToValueAtTime(620, now + 0.06);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    oscillator.connect(gain);
    gain.connect(miningAudioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.1);
  } catch (_) {}
}

async function tap(event) {
  playMiningTapFeedback();
  const button = document.querySelector("#mine-button");
  button.classList.add("pressed");
  window.setTimeout(() => button.classList.remove("pressed"), 100);
  createParticles();
  try {
    const data = await api("/api/mining/tap", { method: "POST", body: {} });
    state.account = data.account;
    renderAccount();
    const reward = document.createElement("span");
    reward.className = "tap-particle reward";
    const rect = button.getBoundingClientRect();
    const stageRect = document.querySelector("#tap-particles").getBoundingClientRect();
    reward.textContent = `+${nanoToCoins(data.rewardNano)} HFC`;
    reward.style.left = `${rect.left - stageRect.left + rect.width * 1.02}px`;
    reward.style.top = `${rect.top - stageRect.top + rect.height / 2}px`;
    reward.style.setProperty("--x", "28px");
    reward.style.setProperty("--y", "-54px");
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
  openModal(t("exchangeTitle"), t("exchangeDescription", { title: gift.title, price: nanoToCoins(gift.price_nano) }), t("giftExchange"), async () => {
    try {
      await api(`/api/gifts/${encodeURIComponent(gift.id)}/exchange`, { method: "POST", body: {} });
      closeModal();
      toast(t("exchangeSent"));
      await refresh();
    } catch (error) { toast(error.message); }
  });
}

function openWithdrawalModal() {
  if (!state.withdrawalEnabled) {
    toast(t("withdrawDisabled"));
    return;
  }
  if (state.withdrawalStartsAt > 0 && Math.floor(Date.now() / 1000) < state.withdrawalStartsAt) {
    toast(t("withdrawalStartsToast", { date: new Date(state.withdrawalStartsAt * 1000).toLocaleString(state.language) }));
    return;
  }
  if (state.withdrawalDeadline > 0 && Math.floor(Date.now() / 1000) > state.withdrawalDeadline) {
    toast(t("withdrawalExpired"));
    return;
  }
  document.querySelector("#modal-title").textContent = t("withdrawalTitle");
  document.querySelector("#modal-text").innerHTML =
    `<p>${t("withdrawalDescription")}</p>` +
    `<p class="withdrawal-rate-note">${t("withdrawalRateNote")}</p>` +
    `<label class="form-field"><span>${t("amountTon")}</span><input id="withdraw-amount" type="number" min="15" step="0.000000001" required /><small class="withdrawal-debit-note" id="withdrawal-debit-note"></small></label>` +
    `<label class="form-field"><span>${t("recipientAddress")}</span><input id="withdraw-address" maxlength="100" required /></label>`;
  const amountInput = document.querySelector("#withdraw-amount");
  const debitNote = document.querySelector("#withdrawal-debit-note");
  const updateWithdrawalEstimate = () => {
    const match = /^(0|[1-9]\d{0,7})(?:\.(\d{1,9}))?$/.exec(amountInput.value);
    if (!match) {
      debitNote.textContent = "";
      return;
    }
    const nanoTon = BigInt(match[1]) * 1000000000n + BigInt((match[2] || "").padEnd(9, "0"));
    debitNote.textContent = t("withdrawalDebit", { amount: nanoToCoins(nanoTon.toString()) });
  };
  amountInput.addEventListener("input", updateWithdrawalEstimate);
  updateWithdrawalEstimate();
  const button = document.querySelector("#modal-confirm");
  button.textContent = t("sendRequest");
  button.onclick = async () => {
    const amountTon = document.querySelector("#withdraw-amount").value;
    const address = document.querySelector("#withdraw-address").value.trim();
    if (!amountTon || !address) {
      toast(t("amountAndAddress"));
      return;
    }
    try {
      await api("/api/withdrawals", { method: "POST", body: { amountTon, address } });
      closeModal();
      toast(t("requestSent"));
    } catch (error) { toast(error.message); }
  };
  document.querySelector("#modal").setAttribute("aria-hidden", "false");
}

async function setupConsent() {
  const gate = document.querySelector("#consent-gate");
  const terms = document.querySelector("#consent-terms");
  const submit = document.querySelector("#consent-submit");
  const form = document.querySelector("#consent-form");
  let consentResolved = false;
  let consentAccepted = false;
  const sync = () => { submit.disabled = !terms.checked; };
  terms.addEventListener("change", sync);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submit.disabled = true;
    try {
      await api("/api/consent", { method: "POST", body: { ageConfirmed: true, termsAccepted: true, termsVersion: state.terms?.version } });
      consentAccepted = true;
      gate.hidden = true;
      const profile = await api("/api/profile", { method: "POST", body: {} });
      state.profile = profile.profile;
      renderProfile();
      renderAccount();
      await loadNotificationSettings();
      await refresh();
    } catch (error) {
      gate.hidden = consentAccepted;
      if (consentAccepted) toast(error.message);
      else {
        document.querySelector("#consent-status").textContent = error.message;
        submit.disabled = false;
      }
    }
  });

  try {
    const consentData = await api("/api/consent");
    consentResolved = true;
    consentAccepted = consentData.accepted === true || consentData.ageConfirmed === true;
    state.terms = consentData;
    if (!consentAccepted) {
      gate.hidden = false;
      submit.disabled = true;
      return;
    }
    gate.hidden = true;
    const profile = await api("/api/profile", { method: "POST", body: {} });
    const backendProfile = profile.profile;
    state.profile = backendProfile;
    renderProfile();
    renderAccount();
    const telegram = window.Telegram?.WebApp;
    if (telegram?.user) {
      const name = [telegram.user.first_name, telegram.user.last_name].filter(Boolean).join(" ");
      const nickname = telegram.user.username ? `@${telegram.user.username}` : "";
      document.querySelector("#welcome-name").textContent = name || nickname || t("miner");
      document.querySelector("#welcome-prefix").textContent = t("welcome");
      document.querySelector("#profile-name").textContent = name || nickname || `HashFlow_Tap ${t("noUser").toLowerCase()}`;
      setProfileAvatar(telegram.user.photo_url, (name || telegram.user.username || "H").charAt(0).toUpperCase());
      document.querySelector("#profile-id").textContent = `${t("telegramUser")} · ${telegram.user.username ? `@${telegram.user.username}` : t("noUser")}`;
      document.querySelector("#profile-username").textContent = telegram.user.username ? `@${telegram.user.username}` : t("noUsername");
      document.querySelector("#profile-telegram-id").textContent = `${name || nickname || t("noUser")} · ID ${telegram.user.id}`;
    } else {
      const fallbackName = [backendProfile?.first_name, backendProfile?.last_name].filter(Boolean).join(" ")
        || (backendProfile?.telegram_username ? `@${backendProfile.telegram_username}` : t("miner"));
      document.querySelector("#welcome-name").textContent = fallbackName;
      document.querySelector("#welcome-prefix").textContent = "HashFlow_Tap";
      document.querySelector("#profile-name").textContent = fallbackName;
      document.querySelector("#profile-id").textContent = backendProfile?.telegram_username ? `@${backendProfile.telegram_username}` : t("telegramAccount");
      document.querySelector("#profile-username").textContent = backendProfile?.telegram_username ? `@${backendProfile.telegram_username}` : t("noUsername");
      document.querySelector("#profile-telegram-id").textContent = backendProfile?.telegram_user_id
        ? `${fallbackName} · ID ${backendProfile.telegram_user_id}`
        : t("openThroughTelegram");
    }
    await loadNotificationSettings();
  } catch (error) {
    gate.hidden = consentAccepted || !consentResolved;
    if (gate.hidden) toast(error.message);
    else document.querySelector("#consent-status").textContent = error.message;
  }
}

window.addEventListener("DOMContentLoaded", async () => {
  let savedLanguage = "uk";
  try { savedLanguage = localStorage.getItem("hashflow-language"); } catch {}
  if (!["uk", "en"].includes(savedLanguage)) savedLanguage = "uk";
  setAppLanguage(savedLanguage);
  ["app-language","settings-language","consent-language"].forEach((id) => {
    const select = document.querySelector(`#${id}`);
    if (select) select.addEventListener("change", () => setAppLanguage(select.value));
  });
  document.querySelector("#notifications-enabled").addEventListener("change", saveNotificationSettings);
  window.Telegram?.WebApp?.ready();
  window.Telegram?.WebApp?.expand();
  await setupConsent();
  await refresh();
  document.querySelector("#mine-button").addEventListener("click", tap);
  document.querySelector("#copy-referral-link").addEventListener("click", async () => {
    const link = document.querySelector("#referral-link").textContent;
    if (!link.startsWith("https://")) { toast(t("referralUnavailable")); return; }
    try { await navigator.clipboard.writeText(link); toast(t("copiedReferral")); }
    catch { toast(link); }
  });
  document.querySelector("#share-achievement").addEventListener("click", shareReferralAchievement);
  document.querySelector("#download-achievement").addEventListener("click", downloadReferralAchievement);
  document.querySelector("#copy-profile-id").addEventListener("click", async () => {
    const text = document.querySelector("#profile-telegram-id").textContent;
    const match = /(?:ID\s*)?(\d{5,})/.exec(text);
    if (!match) { toast(t("profileUnavailable")); return; }
    try { await navigator.clipboard.writeText(match[1]); toast(t("idCopied")); }
    catch { toast(match[1]); }
  });
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.view)));
  document.querySelectorAll("[data-view-link]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.viewLink)));
  document.querySelector("#modal-close").addEventListener("click", closeModal);
  document.querySelector("#withdraw-button").addEventListener("click", openWithdrawalModal);
});
