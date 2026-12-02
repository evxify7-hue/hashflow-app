const computers = window.HASHFLOW_COMPUTERS;

const translations = {
  ru: {
    language: "Язык", preview: "TON MAINNET", openProfile: "Открыть профиль", gpuPcPrefix: "Компьютер",
    dashboardEyebrow: "ПАНЕЛЬ УПРАВЛЕНИЯ", welcome: "Добро пожаловать,",
    previewPanel: "ПАНЕЛЬ УПРАВЛЕНИЯ",
    dashboardNotice: "Откройте мини-приложение через Telegram, чтобы оформить аренду.",
    miningShowcaseTitle: "Поток вычислений",
    miningShowcaseDescription: "Наблюдайте за потоком вычислений HashFlow.",
    miningEmptyState: "Пока нет активных аренд. Арендуйте первый компьютер, чтобы запустить поток.",
    rentFirstComputer: "Арендовать первый компьютер",
    rentedDailyProfit: "Оценка доходности всех арендованных компьютеров · в день",
    earnedIncome: "Уже начислено",
    incomeForecastTitle: "Прогноз дохода на 7 дней",
    incomeForecastNote: "Расчёт по текущей оценке доходности; фактический результат может отличаться.",
    incomeNow: "Сейчас",
    incomeInSevenDays: "Через 7 дней · оценка",
    daysShort: "дн.",
    incomeChartAria: "Доход сейчас: {current} TON. Оценка через 7 дней: {forecast} TON. Текущая доходность: {daily} TON в день.",
    liveDashboardNotice: "Оплата проверяется в сети TON. 30-дневный срок начинается после подтверждения перевода.",
    testBalance: "БАЛАНС НАГРАД", previewAvailable: "Вывод по заявке после проверки администратора", withdraw: "Вывести",
    topUpBalance: "Пополнить баланс", topUpAmount: "Сумма пополнения (TON)", topUpPay: "Пополнить через TON",
    topUpTitle: "Пополнение баланса", topUpPreparing: "Создаем платежное сообщение…",
    topUpWaiting: "Ожидаем подтверждение перевода в сети TON…",
    topUpSuccess: "Баланс пополнен.",
    topUpExpired: "Время на оплату истекло. Создайте новое пополнение.",
    profileFetchError: "Не удалось загрузить баланс: {error}", catalogFetchError: "Не удалось загрузить дополнительные компьютеры: {error}",
    overview: "ОБЗОР", yourStats: "Ваша статистика", allTime: "за всё время",
    graphicsCards: "Компьютеры", currentlyRented: "Сейчас арендовано", pcsRented: "Арендовано",
    active: "активных", ofFive: "из 5", sampleRental: "Доступно в каталоге",
    activeRentals: "Компьютеры в аренде", waitingAdmin: "Ожидают администратора",
    rentalPeriodNote: "Срок считается с подтверждения платежа", adminProvisioning: "Подготовка компьютера вручную",
    rentalWaitingAdmin: "Оплачено · ожидает подготовки", rentalReady: "Подготовлено администратором",
    rentalExpired: "Срок аренды завершён", rentalDates: "До {date}",
    paymentUnavailable: "Оплата пока не настроена. Настройте backend перед приёмом TON.",
    telegramRequired: "Откройте приложение через Telegram, чтобы создать заказ.",
    tonConnectUnavailable: "Не удалось загрузить TON Connect. Обновите страницу и попробуйте ещё раз.",
    walletConnectPrompt: "Подключите TON-кошелёк, чтобы продолжить оплату.",
    paymentChoiceTitle: "Выберите способ оплаты",
    paymentChoiceText: "Аренда на 30 дней: {price} TON. Внутренний баланс: {balance} TON.",
    payWithWallet: "Оплатить TON-кошельком",
    payFromBalance: "Оплатить с внутреннего баланса",
    paymentBalanceSuccess: "Оплачено с внутреннего баланса. Аренда началась; компьютер ожидает подготовки администратора.",
    insufficientRentalBalance: "На внутреннем балансе недостаточно средств. Пополните баланс или выберите оплату TON-кошельком.",
    orderPreparing: "Создаём защищённый заказ…",
    paymentWaiting: "Заказ создан. Подтвердите перевод в кошельке; затем ожидайте проверки сети TON.",
    paymentVerifying: "Перевод отправлен кошельком. Проверяем подтверждение в блокчейне…",
    paymentSuccess: "Перевод подтверждён. 30-дневный срок начался; компьютер ожидает подготовки администратора.",
    paymentExpired: "Время заказа истекло. Создайте новый заказ и проверьте сумму перед подтверждением.",
    paymentStillPending: "Оплата пока не подтверждена. Не отправляйте перевод повторно; обновите экран чуть позже.",
    rentalFetchError: "Не удалось загрузить аренды: {error}",
    referralFetchError: "Не удалось загрузить приглашения: {error}",
    withdrawalFetchError: "Не удалось загрузить заявки на вывод: {error}",
    earned: "Прибыль", profitAccrued: "Начислено по активным арендам", testData: "Нет данных", uptime: "Аптайм", last30Days: "После подготовки, без учёта простоев",
    monitoring: "МОНИТОРИНГ", yourPcs: "Мои компьютеры", allPcs: "Все компьютеры",
    rentPc: "Выбрать компьютер", noServers: "У вас пока нет арендованных компьютеров.",
    computersForMining: "ДОСТУПНЫЕ КОНФИГУРАЦИИ", pcCatalog: "Компьютеры для аренды",
    catalogSubtitle: "Выберите конфигурацию под свои задачи и бюджет.",
    filterPcs: "Фильтр компьютеров", popular: "Популярные", popularBadge: "Популярный",
    favorites: "Избранное", searchComputers: "Поиск компьютеров",
    searchPlaceholder: "Модель, видеокарта, процессор…", sortBy: "Сортировка",
    sortRecommended: "Рекомендуемые", sortPriceAsc: "Сначала дешевле",
    sortPriceDesc: "Сначала дороже", sortProfitDesc: "Сначала выше доходность",
    catalogResultCount: "Найдено конфигураций: {count}",
    catalogNoResults: "Ничего не найдено. Измените запрос или фильтры.",
    clearCatalogFilters: "Сбросить фильтры",
    addFavorite: "Добавить в избранное", removeFavorite: "Убрать из избранного",
    favoritesSaveError: "Не удалось сохранить избранное на этом устройстве.",
    availablePromos: "Доступные промокоды", promoOffers: "ВЫГОДНЫЕ ПРЕДЛОЖЕНИЯ",
    promoDiscountPercent: "Скидка {value}%", promoDiscountFixed: "Скидка {value} TON",
    promoBonus: "Бонус {value} TON", promoUseCode: "Использовать",
    promoNoOffers: "Сейчас нет доступных промокодов",
    rentalDuration: "Срок аренды", durationOneMonth: "1 месяц",
    durationThreeMonths: "3 месяца", durationSixMonths: "6 месяцев", durationYear: "12 месяцев",
    durationMonths: "мес.",
    promoCode: "Промокод", applyPromo: "Применить", promoApplied: "Промокод применён",
    promoCodeInvalid: "Промокод недействителен.",
    checkoutTotal: "Итого: {amount} TON", compare: "Сравнить", compareTitle: "Сравнение конфигураций",
    clearComparison: "Очистить сравнение", compareLimit: "Можно сравнить до 3 конфигураций",
    rentalHistory: "История аренд", rentalHistoryEmpty: "История аренд пока пуста",
    notifications: "Уведомления", notificationExpiry: "Напоминать об окончании аренды",
    settingsSaved: "Настройки сохранены",
    budgetPcs: "Бюджетные", advanced: "Продвинутые",
    catalogNotice: "Оплатите TON-кошельком через Telegram или внутренним балансом. Аренда длится 30 дней.",
    rent: "Арендовать", dailyProfit: "Оценочная доходность", profitabilityUnavailable: "Нет данных",
    perDay: "в день", monthly: "в месяц", gpu: "Видеокарта", cpu: "Процессор", ram: "ОЗУ", storage: "Накопитель", power: "Блок питания",
    serverPaymentUnavailable: "Не удалось создать заказ. Попробуйте ещё раз.",
    walletConnectAction: "Подключить TON Connect",
    walletConnected: "TON-кошелёк подключён.",
    walletAddress: "TON-адрес получателя", amountTon: "Сумма вывода (TON)",
    withdrawalLimitNote: "Минимум 15 TON · не чаще раза в 7 дней. После отправки заявки сумма резервируется до решения администратора.",
    submitWithdrawal: "Отправить заявку", withdrawalAddressError: "Введите корректный TON-адрес.",
    withdrawalMinimumError: "Минимальная сумма вывода — 15 TON.",
    withdrawalBalanceError: "На балансе недостаточно TON для этой заявки.",
    withdrawalFrequencyError: "Новую заявку можно подать через 7 дней после предыдущей.",
    withdrawalRequestError: "Не удалось отправить заявку. Попробуйте ещё раз.",
    withdrawalSubmitted: "Заявка отправлена администратору. Сумма временно зарезервирована.",
    withdrawalHistory: "Заявки на вывод",
    withdrawalStatusPending: "Ожидает решения администратора",
    withdrawalStatusApproved: "Одобрена · ожидает ручной выплаты",
    withdrawalStatusRejected: "Отклонена · сумма возвращена на баланс",
    withdrawalStatusPaid: "Выплачена",
    referralSubtitle: "Приглашайте друзей по ссылке и получайте бонусы на внутренний баланс.",
    yourReferralLink: "ВАША РЕФЕРАЛЬНАЯ ССЫЛКА",
    copyLink: "Скопировать ссылку", referralLinkNote: "Когда друг откроет Mini App через Telegram, его аккаунт будет связан с вашим.",
    referralLinkUnavailable: "Персональная ссылка появится после входа через Telegram.",
    referralRewardTitle: "Бонус за приглашение",
    referralRewardDescription: "Начисляется один раз после первой оплаченной аренды приглашённого пользователя.",
    referralWithdrawalNote: "Заявка — от 15 TON и не чаще раза в 7 дней. Её проверяет администратор; перевод выполняется вручную.",
    withdrawalFromReferrals: "Вывести бонусы",
    invited: "Приглашено", peopleOne: "человек", peopleFew: "человека", peopleMany: "человек", peopleOther: "человек",
    bonuses: "Бонусы", activity: "АКТИВНОСТЬ",
    recentInvites: "Последние приглашения", referralEmptyTitle: "Пока нет приглашений",
    referralEmptyDescription: "Поделитесь персональной ссылкой, чтобы пригласить первого участника.",
    referralJoined: "Присоединился {date}",
    telegramAccount: "Аккаунт Telegram",
    profileTelegramUnavailable: "Откройте мини-приложение кнопкой меню бота", telegramId: "ID: {id}",
    inviteFriends: "ПРИГЛАШАЙТЕ ДРУЗЕЙ", referralProgram: "Реферальная программа",
    yourAccount: "ВАШ АККАУНТ", profileSettings: "Профиль и настройки",
    profileSubtitle: "Управляйте основными параметрами аккаунта.",
    profileLabel: "Тестовый профиль", preferences: "ПРЕДПОЧТЕНИЯ", settings: "Настройки",
    notifications: "Уведомления", serverAndEarnings: "Статус компьютеров и начисления",
    dailyReport: "Ежедневный отчёт", dailySummary: "Сводка работы за день",
    tonWallet: "TON-кошелёк", walletNotConnected: "Платежи пока не подключены",
    support: "Поддержка", helpAndFaq: "Помощь и часто задаваемые вопросы",
    prototypeVersion: "Прототип · версия 0.1.0", logOut: "Выйти из аккаунта",
    mainNavigation: "Основная навигация", home: "Главная", computers: "Компьютеры",
    referrals: "Рефералы", profile: "Профиль", close: "Закрыть", understood: "Понятно",
    modalRentTitle: "Оплата аренды", modalRentText: "Аренда и подтверждение оплаты пока не подключены.",
    channelAnnouncementTitle: "Наш Telegram-канал",
    channelAnnouncementText: "Подписывайтесь на наш Telegram-канал, чтобы следить за новостями и обновлениями HashFlow.",
    channelAnnouncementLink: "Открыть Telegram-канал",
    subscribeChannel: "Подписаться на канал",
    consentTitle: "Добро пожаловать в HashFlow",
    consentIntro: "Перед продолжением подтвердите возраст и ознакомьтесь с пользовательским соглашением.",
    consentAge: "Мне исполнилось 18 лет.",
    consentAccept: "Я принимаю",
    consentAgreement: "Пользовательское соглашение",
    consentContinue: "Продолжить",
    consentSaving: "Сохраняем подтверждение…",
    consentError: "Не удалось сохранить подтверждение. Попробуйте ещё раз.",
    consentTermsChanged: "Соглашение обновилось. Перечитайте новую версию и подтвердите её.",
    userFallback: "пользователь",
    modalWithdrawTitle: "Заявка на вывод TON", modalWithdrawText: "После отправки заявка попадёт администратору. Сумма будет зарезервирована; после одобрения TON отправляется вручную.",
    modalWalletTitle: "TON-кошелёк", modalWalletText: "Подключение кошелька появится после настройки TonConnect и серверной проверки платежей.",
    modalSupportTitle: "Поддержка", modalSupportText: "Этот прототип работает локально. Контакт поддержки ещё не настроен.",
    toastLogout: "Выход из тестового аккаунта не настроен",
    toastCopy: "Реферальная ссылка скопирована", toastCopyFailed: "Не удалось скопировать ссылку. Скопируйте её вручную.",
    documentTitle: "HashFlow — аренда GPU-компьютеров",
  },
  en: {
    language: "Language", preview: "TON MAINNET", openProfile: "Open profile", gpuPcPrefix: "Computer",
    dashboardEyebrow: "DASHBOARD", welcome: "Welcome,",
    previewPanel: "CONTROL PANEL",
    dashboardNotice: "Open the Mini App through Telegram to place a rental order.",
    miningShowcaseTitle: "Computing in motion",
    miningShowcaseDescription: "Watch the HashFlow computing stream.",
    miningEmptyState: "No active rentals yet. Rent your first computer to start the stream.",
    rentFirstComputer: "Rent your first computer",
    rentedDailyProfit: "Estimated daily profitability of all rented computers",
    earnedIncome: "Already accrued",
    incomeForecastTitle: "7-day income forecast",
    incomeForecastNote: "Based on the current estimated rate; actual results may differ.",
    incomeNow: "Now",
    incomeInSevenDays: "In 7 days · estimate",
    daysShort: "d",
    incomeChartAria: "Income now: {current} TON. Estimated in 7 days: {forecast} TON. Current estimated rate: {daily} TON per day.",
    liveDashboardNotice: "Payments are checked on TON. The 30-day term starts after confirmation.",
    testBalance: "REWARDS BALANCE", previewAvailable: "Withdraw by request after admin review", withdraw: "Withdraw",
    topUpBalance: "Top up balance", topUpAmount: "Deposit amount (TON)", topUpPay: "Pay with TON",
    topUpTitle: "Top up balance", topUpPreparing: "Creating payment order…",
    topUpWaiting: "Waiting for TON network confirmation…",
    topUpSuccess: "Balance topped up.",
    topUpExpired: "Payment time expired. Create a new deposit.",
    profileFetchError: "Could not load balance: {error}", catalogFetchError: "Could not load additional computers: {error}",
    overview: "OVERVIEW", yourStats: "Your statistics", allTime: "all time",
    graphicsCards: "Computers", currentlyRented: "Currently rented", pcsRented: "Rented",
    active: "active", ofFive: "of 5", sampleRental: "Available in catalog",
    activeRentals: "Computers rented", waitingAdmin: "Awaiting administrator",
    rentalPeriodNote: "Term starts when payment is confirmed", adminProvisioning: "Computer is prepared manually",
    rentalWaitingAdmin: "Paid · awaiting setup", rentalReady: "Prepared by administrator",
    rentalExpired: "Rental term ended", rentalDates: "Until {date}",
    paymentUnavailable: "Payments are not configured. Set up the backend before accepting TON.",
    telegramRequired: "Open the app through Telegram to create an order.",
    tonConnectUnavailable: "Could not load TON Connect. Refresh the page and try again.",
    walletConnectPrompt: "Connect a TON wallet to continue with payment.",
    paymentChoiceTitle: "Choose a payment method",
    paymentChoiceText: "30-day rental: {price} TON. In-app balance: {balance} TON.",
    payWithWallet: "Pay with TON wallet",
    payFromBalance: "Pay from in-app balance",
    paymentBalanceSuccess: "Paid from your in-app balance. The rental has started; an administrator will prepare the computer.",
    insufficientRentalBalance: "Your in-app balance is too low. Add funds or choose payment with a TON wallet.",
    orderPreparing: "Creating a secure order…",
    paymentWaiting: "Order created. Confirm the transfer in your wallet, then wait for TON network verification.",
    paymentVerifying: "The wallet submitted the transfer. Checking its blockchain confirmation…",
    paymentSuccess: "Transfer confirmed. The 30-day term has started; an administrator will prepare the computer.",
    paymentExpired: "The order expired. Create a new order and verify the amount before confirming.",
    paymentStillPending: "Payment is not confirmed yet. Do not send it again; refresh this screen shortly.",
    rentalFetchError: "Could not load rentals: {error}",
    referralFetchError: "Could not load invites: {error}",
    withdrawalFetchError: "Could not load withdrawal requests: {error}",
    earned: "Profit", profitAccrued: "Accrued from active rentals", testData: "No data", uptime: "Uptime", last30Days: "Since setup; outages not tracked",
    monitoring: "MONITORING", yourPcs: "My computers", allPcs: "All computers",
    rentPc: "Choose a computer", noServers: "You do not have any rented computers yet.",
    computersForMining: "AVAILABLE CONFIGURATIONS", pcCatalog: "Computers for rent",
    catalogSubtitle: "Choose a configuration for your needs and budget.",
    filterPcs: "Filter computers", popular: "Popular", popularBadge: "Popular",
    favorites: "Saved", searchComputers: "Search computers",
    searchPlaceholder: "Model, graphics card, processor…", sortBy: "Sort by",
    sortRecommended: "Recommended", sortPriceAsc: "Price: low to high",
    sortPriceDesc: "Price: high to low", sortProfitDesc: "Highest estimated return",
    catalogResultCount: "Configurations found: {count}",
    catalogNoResults: "No matches found. Change your search or filters.",
    clearCatalogFilters: "Clear filters",
    addFavorite: "Add to favorites", removeFavorite: "Remove from favorites",
    favoritesSaveError: "Could not save favorites on this device.",
    availablePromos: "Available promo codes", promoOffers: "SPECIAL OFFERS",
    promoDiscountPercent: "{value}% discount", promoDiscountFixed: "{value} TON discount",
    promoBonus: "{value} TON bonus", promoUseCode: "Use",
    promoNoOffers: "There are no available promo codes right now",
    rentalDuration: "Rental duration", durationOneMonth: "1 month",
    durationThreeMonths: "3 months", durationSixMonths: "6 months", durationYear: "12 months",
    durationMonths: "months",
    promoCode: "Promo code", applyPromo: "Apply", promoApplied: "Promo code applied",
    promoCodeInvalid: "Promo code is invalid.",
    checkoutTotal: "Total: {amount} TON", compare: "Compare", compareTitle: "Compare configurations",
    clearComparison: "Clear comparison", compareLimit: "Compare up to 3 configurations",
    rentalHistory: "Rental history", rentalHistoryEmpty: "Rental history is empty",
    notifications: "Notifications", notificationExpiry: "Remind before rental expiry",
    settingsSaved: "Settings saved",
    budgetPcs: "Budget", advanced: "Advanced",
    catalogNotice: "Pay with a TON wallet in Telegram or use your in-app balance. Rentals last 30 days.",
    rent: "Rent", dailyProfit: "Estimated profitability", profitabilityUnavailable: "No data",
    perDay: "per day", monthly: "per month", gpu: "Graphics card", cpu: "Processor", ram: "RAM", storage: "Storage", power: "Power supply",
    serverPaymentUnavailable: "Could not create the order. Please try again.",
    walletConnectAction: "Connect TON Connect",
    walletConnected: "TON wallet connected.",
    walletAddress: "Recipient TON address", amountTon: "Withdrawal amount (TON)",
    withdrawalLimitNote: "Minimum 15 TON · one request per 7 days. The amount is reserved until the administrator decides.",
    submitWithdrawal: "Submit request", withdrawalAddressError: "Enter a valid TON address.",
    withdrawalMinimumError: "The minimum withdrawal is 15 TON.",
    withdrawalBalanceError: "There is not enough TON in your balance for this request.",
    withdrawalFrequencyError: "You can submit another request 7 days after the previous one.",
    withdrawalRequestError: "Could not submit the request. Please try again.",
    withdrawalSubmitted: "Request sent to the administrator. The amount is temporarily reserved.",
    withdrawalHistory: "Withdrawal requests",
    withdrawalStatusPending: "Awaiting administrator review",
    withdrawalStatusApproved: "Approved · awaiting manual payout",
    withdrawalStatusRejected: "Rejected · amount returned to balance",
    withdrawalStatusPaid: "Paid",
    referralSubtitle: "Invite friends with your link and earn bonuses to your in-app balance.",
    yourReferralLink: "YOUR REFERRAL LINK",
    copyLink: "Copy link", referralLinkNote: "When a friend opens the Mini App through Telegram, their account is linked to yours.",
    referralLinkUnavailable: "Your personal link is available after opening the app through Telegram.",
    referralRewardTitle: "Bonus for each referral",
    referralRewardDescription: "Credited once after the invited user pays for their first rental.",
    referralWithdrawalNote: "Requests start at 15 TON and are limited to one every 7 days. An administrator reviews each request; transfers are sent manually.",
    withdrawalFromReferrals: "Withdraw bonuses",
    invited: "Invited", peopleOne: "person", peopleOther: "people", bonuses: "Bonuses", activity: "ACTIVITY",
    recentInvites: "Recent invites", referralEmptyTitle: "No referrals yet",
    referralEmptyDescription: "Share your personal link to invite your first friend.",
    referralJoined: "Joined {date}",
    telegramAccount: "Telegram account",
    profileTelegramUnavailable: "Open the Mini App using the bot's menu button", telegramId: "ID: {id}",
    inviteFriends: "INVITE FRIENDS", referralProgram: "Referral program",
    yourAccount: "YOUR ACCOUNT", profileSettings: "Profile & settings",
    profileSubtitle: "Manage your basic account preferences.",
    profileLabel: "Test profile", preferences: "PREFERENCES", settings: "Settings",
    notifications: "Notifications", serverAndEarnings: "Computer status and earnings",
    dailyReport: "Daily report", dailySummary: "Daily activity summary",
    tonWallet: "TON wallet", walletNotConnected: "Payments are not connected yet",
    support: "Support", helpAndFaq: "Help and frequently asked questions",
    prototypeVersion: "Prototype · version 0.1.0", logOut: "Log out",
    mainNavigation: "Main navigation", home: "Home", computers: "Computers",
    referrals: "Referrals", profile: "Profile", close: "Close", understood: "Got it",
    modalRentTitle: "Rental payment", modalRentText: "Rentals and payment confirmation are not connected yet.",
    channelAnnouncementTitle: "Our Telegram channel",
    channelAnnouncementText: "Follow our Telegram channel for HashFlow news and updates.",
    channelAnnouncementLink: "Open Telegram channel",
    subscribeChannel: "Subscribe to channel",
    modalWithdrawTitle: "TON withdrawal request", modalWithdrawText: "Your request will be sent to the administrator. The amount is reserved; after approval, TON is sent manually.",
    modalWalletTitle: "TON wallet", modalWalletText: "Wallet connection will be available after TonConnect setup and server-side payment verification.",
    modalSupportTitle: "Support", modalSupportText: "This prototype runs locally. Support contact details have not been set up.",
    toastLogout: "Sign-out is not configured for this test account",
    toastCopy: "Referral link copied", toastCopyFailed: "Could not copy the link. Please copy it manually.",
    documentTitle: "HashFlow — GPU computer rentals",
    consentTitle: "Welcome to HashFlow",
    consentIntro: "Before continuing, confirm your age and review the user agreement.",
    consentAge: "I am at least 18 years old.",
    consentAccept: "I accept the",
    consentAgreement: "User Agreement",
    consentContinue: "Continue",
    consentSaving: "Saving confirmation…",
    consentError: "Could not save your confirmation. Please try again.",
    consentTermsChanged: "The agreement has changed. Review and accept the current version.",
    userFallback: "user",
  },
  uk: {
    language: "Мова", preview: "TON MAINNET", openProfile: "Відкрити профіль", gpuPcPrefix: "Комп'ютер",
    dashboardEyebrow: "ПАНЕЛЬ КЕРУВАННЯ", welcome: "Ласкаво просимо,",
    previewPanel: "ПАНЕЛЬ КЕРУВАННЯ",
    dashboardNotice: "Відкрийте міні-застосунок через Telegram, щоб оформити оренду.",
    miningShowcaseTitle: "Потік обчислень",
    miningShowcaseDescription: "Спостерігайте за потоком обчислень HashFlow.",
    miningEmptyState: "Поки немає активних оренд. Орендуйте перший комп'ютер, щоб запустити потік.",
    rentFirstComputer: "Орендувати перший комп'ютер",
    rentedDailyProfit: "Оцінка прибутковості всіх орендованих комп'ютерів · на день",
    earnedIncome: "Вже нараховано",
    incomeForecastTitle: "Прогноз доходу на 7 днів",
    incomeForecastNote: "Розрахунок за поточною оцінкою прибутковості; фактичний результат може відрізнятися.",
    incomeNow: "Зараз",
    incomeInSevenDays: "За 7 днів · оцінка",
    daysShort: "дн.",
    incomeChartAria: "Дохід зараз: {current} TON. Оцінка за 7 днів: {forecast} TON. Поточна прибутковість: {daily} TON на день.",
    liveDashboardNotice: "Оплату перевіряє мережа TON. 30-денний строк починається після підтвердження переказу.",
    testBalance: "БАЛАНС НАГОРОД", previewAvailable: "Виведення за заявкою після перевірки адміністратора", withdraw: "Вивести",
    topUpBalance: "Поповнити баланс", topUpAmount: "Сума поповнення (TON)", topUpPay: "Поповнити через TON",
    topUpTitle: "Поповнення балансу", topUpPreparing: "Створюємо платіжне повідомлення…",
    topUpWaiting: "Очікуємо підтвердження переказу в мережі TON…",
    topUpSuccess: "Баланс поповнено.",
    topUpExpired: "Час оплати минув. Створіть нове поповнення.",
    profileFetchError: "Не вдалося завантажити баланс: {error}", catalogFetchError: "Не вдалося завантажити додаткові комп'ютери: {error}",
    overview: "ОГЛЯД", yourStats: "Ваша статистика", allTime: "за весь час",
    graphicsCards: "Комп'ютери", currentlyRented: "Зараз орендовано", pcsRented: "Орендовано",
    active: "активних", ofFive: "із 5", sampleRental: "Доступно в каталозі",
    activeRentals: "Комп'ютери в оренді", waitingAdmin: "Очікують адміністратора",
    rentalPeriodNote: "Строк рахується від підтвердження оплати", adminProvisioning: "Комп'ютер готується вручну",
    rentalWaitingAdmin: "Оплачено · очікує підготовки", rentalReady: "Підготовлено адміністратором",
    rentalExpired: "Строк оренди завершився", rentalDates: "До {date}",
    paymentUnavailable: "Оплату ще не налаштовано. Налаштуйте backend перед прийманням TON.",
    telegramRequired: "Відкрийте застосунок через Telegram, щоб створити замовлення.",
    tonConnectUnavailable: "Не вдалося завантажити TON Connect. Оновіть сторінку та спробуйте ще раз.",
    walletConnectPrompt: "Підключіть TON-гаманець, щоб продовжити оплату.",
    paymentChoiceTitle: "Оберіть спосіб оплати",
    paymentChoiceText: "Оренда на 30 днів: {price} TON. Внутрішній баланс: {balance} TON.",
    payWithWallet: "Оплатити TON-гаманцем",
    payFromBalance: "Оплатити з внутрішнього балансу",
    paymentBalanceSuccess: "Оплачено з внутрішнього балансу. Оренда почалася; комп'ютер очікує підготовки адміністратором.",
    insufficientRentalBalance: "На внутрішньому балансі недостатньо коштів. Поповніть його або оберіть оплату TON-гаманцем.",
    orderPreparing: "Створюємо захищене замовлення…",
    paymentWaiting: "Замовлення створено. Підтвердьте переказ у гаманці й зачекайте на перевірку мережі TON.",
    paymentVerifying: "Гаманець надіслав переказ. Перевіряємо підтвердження в блокчейні…",
    paymentSuccess: "Переказ підтверджено. 30-денний строк почався; комп'ютер очікує підготовки адміністратором.",
    paymentExpired: "Час замовлення минув. Створіть нове замовлення та перевірте суму перед підтвердженням.",
    paymentStillPending: "Оплату ще не підтверджено. Не надсилайте переказ повторно; оновіть екран трохи згодом.",
    rentalFetchError: "Не вдалося завантажити оренди: {error}",
    referralFetchError: "Не вдалося завантажити запрошення: {error}",
    withdrawalFetchError: "Не вдалося завантажити заявки на виведення: {error}",
    earned: "Прибуток", profitAccrued: "Нараховано за активними орендами", testData: "Немає даних", uptime: "Аптайм", last30Days: "Після підготовки, без урахування простоїв",
    monitoring: "МОНІТОРИНГ", yourPcs: "Мої комп'ютери", allPcs: "Усі комп'ютери",
    rentPc: "Обрати комп'ютер", noServers: "У вас поки немає орендованих комп'ютерів.",
    computersForMining: "ДОСТУПНІ КОНФІГУРАЦІЇ", pcCatalog: "Комп'ютери для оренди",
    catalogSubtitle: "Оберіть конфігурацію для своїх завдань і бюджету.",
    filterPcs: "Фільтр комп'ютерів", popular: "Популярні", popularBadge: "Популярний",
    favorites: "Обране", searchComputers: "Пошук комп'ютерів",
    searchPlaceholder: "Модель, відеокарта, процесор…", sortBy: "Сортування",
    sortRecommended: "Рекомендовані", sortPriceAsc: "Спочатку дешевші",
    sortPriceDesc: "Спочатку дорожчі", sortProfitDesc: "Спочатку вища дохідність",
    catalogResultCount: "Знайдено конфігурацій: {count}",
    catalogNoResults: "Нічого не знайдено. Змініть запит або фільтри.",
    clearCatalogFilters: "Скинути фільтри",
    addFavorite: "Додати до обраного", removeFavorite: "Вилучити з обраного",
    favoritesSaveError: "Не вдалося зберегти обране на цьому пристрої.",
    availablePromos: "Доступні промокоди", promoOffers: "ВИГІДНІ ПРОПОЗИЦІЇ",
    promoDiscountPercent: "Знижка {value}%", promoDiscountFixed: "Знижка {value} TON",
    promoBonus: "Бонус {value} TON", promoUseCode: "Використати",
    promoNoOffers: "Зараз немає доступних промокодів",
    rentalDuration: "Строк оренди", durationOneMonth: "1 місяць",
    durationThreeMonths: "3 місяці", durationSixMonths: "6 місяців", durationYear: "12 місяців",
    durationMonths: "міс.",
    promoCode: "Промокод", applyPromo: "Застосувати", promoApplied: "Промокод застосовано",
    promoCodeInvalid: "Промокод недійсний.",
    checkoutTotal: "Разом: {amount} TON", compare: "Порівняти", compareTitle: "Порівняння конфігурацій",
    clearComparison: "Очистити порівняння", compareLimit: "Можна порівняти до 3 конфігурацій",
    rentalHistory: "Історія оренд", rentalHistoryEmpty: "Історія оренд ще порожня",
    notifications: "Сповіщення", notificationExpiry: "Нагадувати про завершення оренди",
    settingsSaved: "Налаштування збережено",
    budgetPcs: "Бюджетні", advanced: "Просунуті",
    catalogNotice: "Оплатіть TON-гаманцем через Telegram або внутрішнім балансом. Оренда триває 30 днів.",
    rent: "Орендувати", dailyProfit: "Орієнтовна прибутковість", profitabilityUnavailable: "Немає даних",
    perDay: "на день", monthly: "на місяць", gpu: "Відеокарта", cpu: "Процесор", ram: "ОЗП", storage: "Накопичувач", power: "Блок живлення",
    serverPaymentUnavailable: "Не вдалося створити замовлення. Спробуйте ще раз.",
    walletConnectAction: "Підключити TON Connect",
    walletConnected: "TON-гаманець підключено.",
    walletAddress: "TON-адреса отримувача", amountTon: "Сума виведення (TON)",
    withdrawalLimitNote: "Мінімум 15 TON · не частіше одного разу на 7 днів. Суму буде зарезервовано до рішення адміністратора.",
    submitWithdrawal: "Надіслати заявку", withdrawalAddressError: "Введіть коректну TON-адресу.",
    withdrawalMinimumError: "Мінімальна сума виведення — 15 TON.",
    withdrawalBalanceError: "На балансі недостатньо TON для цієї заявки.",
    withdrawalFrequencyError: "Нову заявку можна подати через 7 днів після попередньої.",
    withdrawalRequestError: "Не вдалося надіслати заявку. Спробуйте ще раз.",
    withdrawalSubmitted: "Заявку надіслано адміністратору. Суму тимчасово зарезервовано.",
    withdrawalHistory: "Заявки на виведення",
    withdrawalStatusPending: "Очікує рішення адміністратора",
    withdrawalStatusApproved: "Схвалена · очікує ручної виплати",
    withdrawalStatusRejected: "Відхилена · суму повернуто на баланс",
    withdrawalStatusPaid: "Виплачена",
    referralSubtitle: "Запрошуйте друзів за посиланням і отримуйте бонуси на внутрішній баланс.",
    yourReferralLink: "ВАШЕ РЕФЕРАЛЬНЕ ПОСИЛАННЯ",
    copyLink: "Скопіювати посилання", referralLinkNote: "Коли друг відкриє Mini App через Telegram, його обліковий запис буде пов'язано з вашим.",
    referralLinkUnavailable: "Персональне посилання з'явиться після входу через Telegram.",
    referralRewardTitle: "Бонус за запрошення",
    referralRewardDescription: "Нараховується один раз після першої оплаченої оренди запрошеного користувача.",
    referralWithdrawalNote: "Заявка — від 15 TON, не частіше одного разу на 7 днів. Її перевіряє адміністратор; переказ виконується вручну.",
    withdrawalFromReferrals: "Вивести бонуси",
    invited: "Запрошено", peopleOne: "людина", peopleFew: "людини", peopleMany: "людей", peopleOther: "людей",
    bonuses: "Бонуси", activity: "АКТИВНІСТЬ",
    recentInvites: "Останні запрошення", referralEmptyTitle: "Поки немає запрошень",
    referralEmptyDescription: "Поділіться персональним посиланням, щоб запросити першого учасника.",
    referralJoined: "Приєднався {date}",
    telegramAccount: "Обліковий запис Telegram",
    profileTelegramUnavailable: "Відкрийте міні-застосунок кнопкою меню бота", telegramId: "ID: {id}",
    inviteFriends: "ЗАПРОШУЙТЕ ДРУЗІВ", referralProgram: "Реферальна програма",
    yourAccount: "ВАШ ОБЛІКОВИЙ ЗАПИС", profileSettings: "Профіль і налаштування",
    profileSubtitle: "Керуйте основними параметрами облікового запису.",
    profileLabel: "Тестовий профіль", preferences: "НАЛАШТУВАННЯ", settings: "Налаштування",
    notifications: "Сповіщення", serverAndEarnings: "Стан комп'ютерів і нарахування",
    dailyReport: "Щоденний звіт", dailySummary: "Підсумок роботи за день",
    tonWallet: "TON-гаманець", walletNotConnected: "Платежі поки не підключені",
    support: "Підтримка", helpAndFaq: "Допомога та поширені запитання",
    prototypeVersion: "Прототип · версія 0.1.0", logOut: "Вийти з облікового запису",
    mainNavigation: "Основна навігація", home: "Головна", computers: "Комп'ютери",
    referrals: "Реферали", profile: "Профіль", close: "Закрити", understood: "Зрозуміло",
    modalRentTitle: "Оплата оренди", modalRentText: "Оренду та підтвердження оплати ще не підключено.",
    channelAnnouncementTitle: "Наш Telegram-канал",
    channelAnnouncementText: "Підписуйтеся на наш Telegram-канал, щоб стежити за новинами та оновленнями HashFlow.",
    channelAnnouncementLink: "Відкрити Telegram-канал",
    subscribeChannel: "Підписатися на канал",
    modalWithdrawTitle: "Заявка на виведення TON", modalWithdrawText: "Після надсилання заявку отримає адміністратор. Суму буде зарезервовано; після схвалення TON надішлють вручну.",
    modalWalletTitle: "TON-гаманець", modalWalletText: "Підключення гаманця з'явиться після налаштування TonConnect і серверної перевірки платежів.",
    modalSupportTitle: "Підтримка", modalSupportText: "Цей прототип працює локально. Контакт підтримки ще не налаштовано.",
    toastLogout: "Вихід із тестового облікового запису не налаштовано",
    toastCopy: "Реферальне посилання скопійовано", toastCopyFailed: "Не вдалося скопіювати посилання. Скопіюйте його вручну.",
    documentTitle: "HashFlow — оренда GPU-комп'ютерів",
    consentTitle: "Ласкаво просимо до HashFlow",
    consentIntro: "Перш ніж продовжити, підтвердьте вік і ознайомтеся з угодою користувача.",
    consentAge: "Мені виповнилося 18 років.",
    consentAccept: "Я приймаю",
    consentAgreement: "Угоду користувача",
    consentContinue: "Продовжити",
    consentSaving: "Зберігаємо підтвердження…",
    consentError: "Не вдалося зберегти підтвердження. Спробуйте ще раз.",
    consentTermsChanged: "Угоду оновлено. Перечитайте та прийміть поточну версію.",
    userFallback: "користувач",
  },
};

const tabs = ["dashboard", "servers", "referrals", "profile"];
let toastTimer;
let currentLanguage = "ru";
let activeFilter = "all";
let activeSort = "recommended";
let favoriteComputerIds = loadFavoriteComputerIds();
let comparisonComputerIds = new Set();
let pendingPromoCode = "";
let pendingDiscountNano = 0n;
let currentTermsVersion = null;
let consentInProgress = false;
let activeModal = null;
let pendingCheckout = null;
let withdrawalStatusKey = "";
let withdrawalInProgress = false;
let tonConnectUI = null;
let checkoutInProgress = false;
let loadedRentals = [];
let rentalListLoaded = false;
let rentalExpiryTimer;
let currentDailyProfitNano = 0n;
let dailyProfitForecastNano = Array(8).fill(0n);
let accruedProfitNano = 0n;
let loadedReferralData = null;
let loadedWithdrawals = [];
let customComputers = [];
let archivedComputerIds = new Set();

function loadFavoriteComputerIds() {
  try {
    const savedFavorites = localStorage.getItem("hashflow-favorite-computers");
    if (!savedFavorites) return new Set();
    const parsedFavorites = JSON.parse(savedFavorites);
    if (!Array.isArray(parsedFavorites) || parsedFavorites.some((id) => typeof id !== "string")) {
      throw new TypeError("Saved favorites must be an array of computer IDs.");
    }
    return new Set(parsedFavorites);
  } catch (error) {
    console.warn("Could not load saved computer favorites.", error);
    return new Set();
  }
}

function saveFavoriteComputerIds() {
  try {
    localStorage.setItem("hashflow-favorite-computers", JSON.stringify([...favoriteComputerIds]));
    return true;
  } catch (error) {
    console.warn("Could not save computer favorites.", error);
    return false;
  }
}

function t(key, replacements = {}) {
  let value = translations[currentLanguage][key] ?? translations.ru[key] ?? key;
  for (const [name, replacement] of Object.entries(replacements)) {
    value = value.replace(`{${name}}`, replacement);
  }
  return value;
}

function apiBaseUrl() {
  const value = window.APP_CONFIG?.apiBaseUrl?.trim();
  if (!value) throw new Error(t("paymentUnavailable"));
  const url = new URL(value);
  if (url.protocol !== "https:") throw new Error(t("paymentUnavailable"));
  return url.href.replace(/\/+$/, "");
}

async function apiRequest(path, options = {}) {
  const initData = window.Telegram?.WebApp?.initData;
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  if (initData) headers.set("X-Telegram-Init-Data", initData);

  const response = await fetch(`${apiBaseUrl()}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Backend returned an invalid response (${response.status}).`);
  }
  if (!response.ok) throw new Error(data.error || `Backend request failed (${response.status}).`);
  return data;
}

function getTonConnectUI() {
  if (!window.TON_CONNECT_UI?.TonConnectUI) throw new Error(t("tonConnectUnavailable"));
  if (!tonConnectUI) {
    tonConnectUI = new window.TON_CONNECT_UI.TonConnectUI({
      manifestUrl: window.APP_CONFIG?.tonConnectManifestUrl,
      analytics: { mode: "off" },
    });
  }
  return tonConnectUI;
}

function waitForTonWallet(connector) {
  if (connector.wallet) return Promise.resolve(connector.wallet);
  return new Promise((resolve, reject) => {
    let settled = false;
    let unsubscribe = () => {};
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      unsubscribe();
      callback(value);
    };
    const timeout = window.setTimeout(
      () => finish(reject, new Error(t("walletConnectPrompt"))),
      120_000,
    );
    unsubscribe = connector.onStatusChange((wallet) => {
      if (wallet) finish(resolve, wallet);
    });
    connector.openModal().catch((error) => finish(reject, error));
  });
}

function formatRentalDate(timestamp) {
  const locales = { ru: "ru-RU", en: "en-US", uk: "uk-UA" };
  return new Intl.DateTimeFormat(locales[currentLanguage], {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp * 1000));
}

function renderRentals(rentals) {
  loadedRentals = rentals;
  rentalListLoaded = true;
  updateRentedDailyProfit();
  const now = Math.floor(Date.now() / 1000);
  const currentRentals = rentals.filter((rental) => rental.end_at > now);
  const pendingAdmin = currentRentals.filter((rental) => rental.provisioning_status === "waiting_admin");
  window.clearTimeout(rentalExpiryTimer);
  if (currentRentals.length) {
    const nextExpiry = Math.min(...currentRentals.map((rental) => rental.end_at));
    const delay = Math.min(Math.max((nextExpiry - now) * 1000 + 100, 0), 2_147_000_000);
    rentalExpiryTimer = window.setTimeout(() => renderRentals(loadedRentals), delay);
  }
  const list = document.querySelector("#rental-list");
  const emptyState = document.querySelector("#empty-rentals-state");
  list.replaceChildren();
  document.querySelector("#active-rental-count").textContent = String(currentRentals.length);
  document.querySelector("#waiting-admin-count").textContent = String(pendingAdmin.length);

  for (const rental of rentals) {
    const computer = computers.find((item) => item.id === rental.computer_id);
    if (!computer) continue;
    const expired = rental.end_at <= now;
    const row = document.createElement("article");
    row.className = "rental-row";

    const symbol = document.createElement("span");
    symbol.className = `server-symbol ${computer.color}`;
    symbol.textContent = computer.model.slice(0, 2).toUpperCase();

    const info = document.createElement("span");
    info.className = "server-info";
    const name = document.createElement("strong");
    name.textContent = `${t("gpuPcPrefix")} ${computer.model}`;
    const date = document.createElement("span");
    date.textContent = t("rentalDates", { date: formatRentalDate(rental.end_at) });
    info.append(name, date);

    const status = document.createElement("span");
    status.className = `rental-status${expired ? " expired" : ""}`;
    status.textContent = expired
      ? t("rentalExpired")
      : rental.provisioning_status === "ready" ? t("rentalReady") : t("rentalWaitingAdmin");
    row.append(symbol, info, status);
    list.append(row);
  }

  list.hidden = rentals.length === 0;
  emptyState.hidden = rentals.length > 0;
}

async function refreshRentals() {
  const { rentals } = await apiRequest("/api/rentals");
  if (!Array.isArray(rentals)) throw new Error("Rental list response is invalid.");
  renderRentals(rentals);
}

function formatNanoTon(value) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new Error("Balance response is invalid.");
  }
  const nano = BigInt(value);
  const whole = nano / 1_000_000_000n;
  const fraction = (nano % 1_000_000_000n).toString().padStart(9, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

async function refreshProfileBalance() {
  const { profile } = await apiRequest("/api/profile", { method: "POST" });
  if (!profile || typeof profile.balance_nano !== "string") {
    throw new Error("Profile response is invalid.");
  }
  document.querySelector("#balance").textContent = formatNanoTon(profile.balance_nano);
  if (typeof profile.earned_nano === "string") {
    if (!/^\d+$/.test(profile.earned_nano)) {
      throw new Error("Accrued profit response is invalid.");
    }
    accruedProfitNano = BigInt(profile.earned_nano);
    document.querySelector("#earned-profit").textContent = formatNanoTon(profile.earned_nano);
    document.querySelector("#mining-earned-income").textContent = formatNanoTon(profile.earned_nano);
    renderIncomeChart();
  }
  if (typeof profile.uptime_percent === "number" && Number.isFinite(profile.uptime_percent)) {
    document.querySelector("#uptime-percent").textContent = String(profile.uptime_percent);
  } else {
    document.querySelector("#uptime-percent").textContent = "—";
  }
}

function renderReferrals(data) {
  document.querySelector("#referral-link").textContent = data.referralLink;
  document.querySelector("#referral-count").textContent = String(data.total);
  const pluralCategory = new Intl.PluralRules(currentLanguage).select(data.total);
  const pluralKey = `people${pluralCategory[0].toUpperCase()}${pluralCategory.slice(1)}`;
  document.querySelector("#referral-count-unit").textContent = t(pluralKey);
  if (typeof data.bonusNano !== "string" || !/^\d+$/.test(data.bonusNano)) {
    throw new Error("Referral bonus response is invalid.");
  }
  document.querySelector("#referral-bonus-total").textContent = formatNanoTon(data.bonusNano);
  const list = document.querySelector("#referral-list");
  list.replaceChildren();
  for (const referral of data.referrals) {
    const row = document.createElement("div");
    row.className = "invite-row";
    const avatar = document.createElement("span");
    avatar.className = "invite-avatar";
    avatar.textContent = (referral.first_name || referral.telegram_username || "?").slice(0, 1).toUpperCase();
    const details = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = referral.first_name
      || (referral.telegram_username ? `@${referral.telegram_username}` : `ID ${referral.telegram_user_id}`);
    const joined = document.createElement("small");
    joined.textContent = t("referralJoined", { date: formatRentalDate(referral.created_at) });
    details.append(name, joined);
    row.append(avatar, details);
    list.append(row);
  }
  if (!data.referrals.length) {
    const empty = document.createElement("div");
    empty.className = "invite-empty";
    const icon = document.createElement("span");
    icon.className = "invite-empty-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "↗";
    const details = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = t("referralEmptyTitle");
    const description = document.createElement("small");
    description.textContent = t("referralEmptyDescription");
    details.append(title, description);
    empty.append(icon, details);
    list.append(empty);
  }
}

async function refreshReferrals() {
  const data = await apiRequest("/api/referrals");
  if (!Number.isInteger(data.total) || !Array.isArray(data.referrals)
    || typeof data.referralLink !== "string") {
    throw new Error("Referral response is invalid.");
  }
  loadedReferralData = data;
  renderReferrals(data);
}

function withdrawalStatusText(status) {
  const keys = {
    pending: "withdrawalStatusPending",
    approved: "withdrawalStatusApproved",
    rejected: "withdrawalStatusRejected",
    paid: "withdrawalStatusPaid",
  };
  const key = keys[status];
  if (!key) throw new Error("Withdrawal status is invalid.");
  return t(key);
}

function renderWithdrawalHistory(withdrawals) {
  const section = document.querySelector("#withdrawal-history");
  const list = document.querySelector("#withdrawal-history-list");
  list.replaceChildren();
  section.hidden = withdrawals.length === 0;
  for (const withdrawal of withdrawals) {
    const row = document.createElement("article");
    row.className = "withdrawal-history-row";
    const amount = document.createElement("strong");
    amount.textContent = `${formatNanoTon(withdrawal.amount_nano)} TON`;
    const info = document.createElement("span");
    info.textContent = `${withdrawalStatusText(withdrawal.status)} · ${formatRentalDate(withdrawal.created_at)}`;
    row.append(amount, info);
    list.append(row);
  }
}

async function refreshAvailablePromos() {
  const { promos } = await apiRequest("/api/promos");
  if (!Array.isArray(promos)) throw new Error("Promo list response is invalid.");
  const section = document.querySelector("#available-promos");
  const list = document.querySelector("#available-promos-list");
  list.replaceChildren();
  section.hidden = false;
  if (promos.length === 0) {
    const empty = document.createElement("p");
    empty.className = "available-promos-empty";
    empty.textContent = t("promoNoOffers");
    list.append(empty);
    return;
  }
  for (const promo of promos) {
    const card = document.createElement("article");
    card.className = "available-promo-card";
    const code = document.createElement("strong");
    code.textContent = promo.code;
    const discount = document.createElement("span");
    discount.textContent = promo.discountType === "percent"
      ? t("promoDiscountPercent", { value: promo.discountValue })
      : t("promoDiscountFixed", { value: formatNanoTon(promo.discountValue) });
    const details = [discount];
    if (BigInt(promo.bonusNano || "0") > 0n) {
      const bonus = document.createElement("span");
      bonus.textContent = t("promoBonus", { value: formatNanoTon(promo.bonusNano) });
      details.push(bonus);
    }
    const useButton = document.createElement("button");
    useButton.type = "button";
    useButton.className = "outline-button";
    useButton.dataset.action = "use-promo";
    useButton.dataset.code = promo.code;
    useButton.textContent = t("promoUseCode");
    card.append(code, ...details, useButton);
    list.append(card);
  }
}

async function refreshHistory() {
  const { orders } = await apiRequest("/api/history");
  if (!Array.isArray(orders)) throw new Error("History response is invalid.");
  const section = document.querySelector("#rental-history");
  const list = document.querySelector("#rental-history-list");
  list.replaceChildren();
  section.hidden = orders.length === 0;
  for (const order of orders) {
    const computer = [...computers, ...customComputers]
      .find((item) => item.id === order.computer_id);
    if (!computer) continue;
    const row = document.createElement("article");
    row.className = "rental-history-row";
    const name = document.createElement("strong");
    name.textContent = `${t("gpuPcPrefix")} ${computer.model}`;
    const details = document.createElement("span");
    const months = order.duration_months || 1;
    details.textContent = `${months} ${t("durationMonths")} · ${formatNanoTon(order.amount_nano)} TON · ${formatRentalDate(order.created_at)}`;
    row.append(name, details);
    list.append(row);
  }
  if (orders.length > 0 && list.childElementCount === 0) section.hidden = true;
}

async function refreshWithdrawals() {
  const { withdrawals } = await apiRequest("/api/withdrawals");
  if (!Array.isArray(withdrawals)) throw new Error("Withdrawal response is invalid.");
  loadedWithdrawals = withdrawals;
  renderWithdrawalHistory(withdrawals);
}

async function refreshCustomComputers() {
  const { computers: available, overrides, archivedIds } = await apiRequest("/api/computers");
  if (!Array.isArray(available) || !Array.isArray(overrides) || !Array.isArray(archivedIds)
    || archivedIds.some((id) => typeof id !== "string")) {
    throw new Error("Computer catalog response is invalid.");
  }
  archivedComputerIds = new Set(archivedIds);
  const overrideById = new Map(overrides.map((computer) => [computer.id, computer]));
  for (let index = 0; index < computers.length; index += 1) {
    const computer = computers[index];
    const override = overrideById.get(computer.id);
    if (!override) continue;
    computers[index] = {
      ...computer,
      ...override,
      description: {
        ru: override.description_ru,
        en: override.description_en,
        uk: override.description_uk,
      },
      price: override.price_ton,
    };
  }
  const existingIds = new Set(computers.map((computer) => computer.id));
  customComputers = available
    .filter((computer) => computer && typeof computer.id === "string" && !existingIds.has(computer.id))
    .map((computer) => ({
      ...computer,
      description: {
        ru: computer.description_ru,
        en: computer.description_en,
        uk: computer.description_uk,
      },
      price: computer.price_ton,
    }));
  updateRentedDailyProfit();
  renderServers(activeFilter);
}

function updateRentedDailyProfit() {
  const now = Math.floor(Date.now() / 1000);
  const activeRentals = loadedRentals.filter((rental) => rental.end_at > now);
  renderMiningRig(activeRentals);
  const computersById = new Map(
    [...computers, ...customComputers].map((computer) => [computer.id, computer]),
  );
  const rentalRates = activeRentals.map((rental) => {
    const computer = computersById.get(rental.computer_id);
    const dailyProfitTon = rental.daily_profit_ton
      ?? computer?.daily_profit_ton
      ?? computer?.dailyProfitTon
      ?? "0";
    if (typeof dailyProfitTon !== "string"
      || !/^(?:0|[1-9]\d{0,7})(?:\.\d{1,9})?$/.test(dailyProfitTon)) {
      return { rental, amountNano: 0n };
    }
    const [whole, fraction = ""] = dailyProfitTon.split(".");
    return {
      rental,
      amountNano: BigInt(whole) * 1_000_000_000n + BigInt(fraction.padEnd(9, "0")),
    };
  });
  dailyProfitForecastNano = Array.from({ length: 8 }, (_, day) => rentalRates
    .filter(({ rental }) => rental.end_at > now + day * 24 * 60 * 60)
    .reduce((total, { amountNano }) => total + amountNano, 0n));
  const totalNano = dailyProfitForecastNano[0];
  currentDailyProfitNano = totalNano;
  document.querySelector("#rented-daily-profit").textContent = formatNanoTon(totalNano.toString());
  renderIncomeChart();
}

function renderMiningRig(activeRentals = loadedRentals.filter((rental) => rental.end_at > Date.now() / 1000)) {
  const rig = document.querySelector(".mining-rig");
  const stack = rig.querySelector(".gpu-stack");
  const emptyState = rig.querySelector(".mining-empty-state");
  const computersById = new Map(
    [...computers, ...customComputers].map((computer) => [computer.id, computer]),
  );
  emptyState.hidden = !rentalListLoaded || activeRentals.length > 0;
  const isMobile = window.matchMedia("(max-width: 680px)").matches;
  const cardHeight = isMobile ? 29 : 35;
  const top = isMobile ? 9 : 16;
  const bottom = isMobile ? 2 : 13;
  const gap = 7;

  stack.replaceChildren(...activeRentals.map((rental) => {
    const computer = computersById.get(rental.computer_id);
    const card = document.createElement("div");
    card.className = "gpu-card";
    const chip = document.createElement("span");
    chip.className = "gpu-chip";
    chip.textContent = computer?.model || rental.computer_id;
    const fan = document.createElement("span");
    fan.className = "gpu-fan";
    const light = document.createElement("span");
    light.className = "gpu-light";
    card.append(chip, fan, light);
    return card;
  }));
  rig.style.height = `${Math.max(isMobile ? 112 : 148, top + activeRentals.length * cardHeight
    + Math.max(activeRentals.length - 1, 0) * gap + bottom)}px`;
}

function renderIncomeChart() {
  const accumulatedByDay = [accruedProfitNano];
  for (let day = 0; day < 7; day += 1) {
    accumulatedByDay.push(accumulatedByDay[day] + dailyProfitForecastNano[day]);
  }
  const forecastEndNano = accumulatedByDay[7];
  const chartMaxNano = forecastEndNano > 0n ? forecastEndNano : 1_000_000_000n;
  const points = [0, 1, 3, 5, 7].map((day) => {
    const value = accumulatedByDay[day];
    const x = 36 + (528 * day) / 7;
    const y = 94 - Number((value * 76n) / chartMaxNano);
    return { x, y };
  });
  const linePath = points
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`)
    .join(" ");
  const areaPath = `${linePath} L564 94 L36 94 Z`;
  document.querySelector("#income-chart-line").setAttribute("d", linePath);
  document.querySelector("#income-chart-area").setAttribute("d", areaPath);
  const lastPoint = points.at(-1);
  const chartPoint = document.querySelector("#income-chart-point");
  chartPoint.setAttribute("cx", String(lastPoint.x));
  chartPoint.setAttribute("cy", String(lastPoint.y));
  const current = formatNanoTon(accruedProfitNano.toString());
  const forecast = formatNanoTon(forecastEndNano.toString());
  const daily = formatNanoTon(currentDailyProfitNano.toString());
  document.querySelector("#income-chart-start").textContent = `${current} TON`;
  document.querySelector("#income-chart-end").textContent = `${forecast} TON`;
  document.querySelector("#income-chart-plot").setAttribute("aria-label", t("incomeChartAria", {
    current,
    forecast,
    daily,
  }));
}

async function waitForPaymentConfirmation(orderId) {
  for (let attempt = 0; attempt < 36; attempt += 1) {
    await new Promise((resolve) => window.setTimeout(resolve, 5000));
    const { order } = await apiRequest(`/api/orders/${encodeURIComponent(orderId)}`);
    if (order.status === "paid") return true;
    if (order.status === "expired") throw new Error(t("paymentExpired"));
  }
  return false;
}

async function startRentalCheckout(computer, button, paymentMethod) {
  if (checkoutInProgress) return;
  checkoutInProgress = true;
  if (button) button.disabled = true;
  try {
    if (!window.Telegram?.WebApp?.initData) throw new Error(t("telegramRequired"));
    showModal(
      t("modalRentTitle"),
      paymentMethod === "balance" ? t("orderPreparing") : t("walletConnectPrompt"),
      "₮",
    );
    if (paymentMethod === "balance") {
      const durationMonths = Number(document.querySelector("#rental-duration")?.value || 1);
      const promoCode = document.querySelector("#promo-code")?.value.trim().toUpperCase() || "";
      const order = await apiRequest("/api/orders", {
        method: "POST",
        body: { computerId: computer.id, paymentMethod, durationMonths, promoCode },
      });
      if (order.status !== "paid" || !order.rental?.id) {
        throw new Error("Backend returned incomplete balance-payment details.");
      }

      document.querySelector("#modal-text").textContent = t("paymentBalanceSuccess");
      const updates = await Promise.allSettled([
        refreshProfileBalance(),
        refreshRentals(),
        refreshReferrals(),
      ]);
      const updateErrors = [
        ["profileFetchError", "balance"],
        ["rentalFetchError", "rentals"],
        ["referralFetchError", "referrals"],
      ];
      updates.forEach((result, index) => {
        if (result.status === "rejected") {
          const [key, name] = updateErrors[index];
          showToast(t(key, { error: `${name}: ${result.reason.message}` }));
        }
      });
      return;
    }

    const connector = getTonConnectUI();
    await waitForTonWallet(connector);

    document.querySelector("#modal-text").textContent = t("orderPreparing");
    const order = await apiRequest("/api/orders", {
      method: "POST",
      body: { computerId: computer.id, paymentMethod,
        durationMonths: Number(document.querySelector("#rental-duration")?.value || 1),
        promoCode: document.querySelector("#promo-code")?.value.trim().toUpperCase() || "" },
    });
    if (!order.id || !order.amountNano || !order.recipient || !order.network) {
      throw new Error("Backend returned incomplete payment details.");
    }

    const { beginCell } = await import("https://esm.sh/@ton/core@0.63.1?bundle");
    const payload = beginCell()
      .storeUint(0, 32)
      .storeStringTail(`hashflow:${order.id}`)
      .endCell()
      .toBoc()
      .toString("base64");
    document.querySelector("#modal-text").textContent = t("paymentWaiting");
    await connector.sendTransaction({
      validUntil: order.validUntil,
      network: order.network,
      messages: [{
        address: order.recipient,
        amount: order.amountNano,
        payload,
      }],
    });

    document.querySelector("#modal-text").textContent = t("paymentVerifying");
    if (await waitForPaymentConfirmation(order.id)) {
      await refreshRentals();
      document.querySelector("#modal-text").textContent = t("paymentSuccess");
    } else {
      document.querySelector("#modal-text").textContent = t("paymentStillPending");
    }
  } catch (error) {
    const rawMessage = error instanceof Error ? error.message : "Checkout failed unexpectedly.";
    if (rawMessage.includes("Insufficient app balance")) {
      pendingCheckout = { computer, button };
      showPaymentChoice(computer, button);
      document.querySelector("#modal-text").textContent = `${t("paymentChoiceText", {
        price: computer.price,
        balance: document.querySelector("#balance").textContent,
      })} ${t("insufficientRentalBalance")}`;
      return;
    }
    const message = rawMessage;
    if (activeModal) {
      document.querySelector("#modal-title").textContent = t("modalRentTitle");
      document.querySelector("#modal-text").textContent = message;
    } else {
      showModal(t("modalRentTitle"), message, "!");
    }
  } finally {
    checkoutInProgress = false;
    if (button?.isConnected) button.disabled = false;
  }
}

function showPaymentChoice(computer, button) {
  if (!window.Telegram?.WebApp?.initData) {
    showModal(t("modalRentTitle"), t("telegramRequired"), "!");
    return;
  }
  pendingCheckout = { computer, button };
  document.querySelector("#rental-duration").value = "1";
  document.querySelector("#promo-code").value = "";
  pendingPromoCode = "";
  pendingDiscountNano = 0n;
  document.querySelector("#checkout-promo-status").textContent = "";
  updateCheckoutTotal(computer);
  showModal(
    t("paymentChoiceTitle"),
    t("paymentChoiceText", {
      price: computer.price,
      balance: document.querySelector("#balance").textContent,
    }),
    "₮",
  );
  activeModal = "payment-choice";
  document.querySelector("#withdrawal-confirm").hidden = true;
  document.querySelector("#payment-choice").hidden = false;
  document.querySelector("#payment-wallet").focus();
}

function updateCheckoutTotal(computer) {
  const duration = Number(document.querySelector("#rental-duration").value || 1);
  const monthlyNano = BigInt(toNanoTon(computer.price));
  const originalNano = monthlyNano * BigInt(duration);
  let discountNano = 0n;
  if (pendingDiscountNano > 0n) {
    discountNano = pendingDiscountNano;
  }
  const totalNano = originalNano - (discountNano > originalNano ? originalNano : discountNano);
  document.querySelector("#checkout-total").textContent = t("checkoutTotal", {
    amount: formatNanoTon(totalNano.toString()),
  });
}

function toNanoTon(value) {
  const [whole, fraction = ""] = String(value).split(".");
  return (BigInt(whole) * 1_000_000_000n + BigInt(fraction.padEnd(9, "0"))).toString();
}

async function applyPromoCode(computer) {
  const input = document.querySelector("#promo-code");
  const status = document.querySelector("#checkout-promo-status");
  const code = input.value.trim().toUpperCase();
  if (!code) return;
  status.textContent = "…";
  try {
    const response = await apiRequest("/api/promo/validate", {
      method: "POST",
      body: { code },
    });
    if (!response.valid) throw new Error(t("promoCodeInvalid"));
    pendingPromoCode = code;
    const duration = Number(document.querySelector("#rental-duration").value || 1);
    const originalNano = BigInt(toNanoTon(computer.price)) * BigInt(duration);
    if (response.discountType === "percent") {
      pendingDiscountNano = originalNano * BigInt(response.discountValue) / 100n;
    } else {
      pendingDiscountNano = BigInt(response.discountValue);
    }
    status.textContent = t("promoApplied");
    updateCheckoutTotal(computer);
  } catch (error) {
    pendingPromoCode = "";
    pendingDiscountNano = 0n;
    status.textContent = error instanceof Error ? error.message : "Promo code is invalid.";
    updateCheckoutTotal(computer);
  }
}

function formatSpec(spec) {
  if (currentLanguage === "en") return spec;
  return spec
    .replace(/\bGB\b/g, "ГБ")
    .replace(/\bTB\b/g, "ТБ")
    .replace(/\bW\b/g, "Вт");
}

function renderTelegramProfile() {
  const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
  const nameElement = document.querySelector("#telegram-user-name");
  const usernameElement = document.querySelector("#telegram-user-username");
  const avatarElement = document.querySelector("#telegram-user-avatar");
  const dashboardName = document.querySelector("#dashboard-user-name");

  if (!user || (typeof user.id !== "number" && typeof user.id !== "string")) {
    nameElement.textContent = t("profileTelegramUnavailable");
    usernameElement.textContent = t("telegramAccount");
    avatarElement.textContent = "—";
    if (dashboardName) dashboardName.textContent = t("userFallback");
    return;
  }

  const firstName = typeof user.first_name === "string" ? user.first_name.trim() : "";
  const lastName = typeof user.last_name === "string" ? user.last_name.trim() : "";
  const username = typeof user.username === "string" ? user.username.trim().replace(/^@/, "") : "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ");
  const telegramId = t("telegramId", { id: user.id });
  nameElement.textContent = fullName || (username ? `@${username}` : telegramId);
  usernameElement.textContent = username ? `@${username}` : telegramId;
  avatarElement.textContent = Array.from(firstName || username || fullName || "T")[0].toLocaleUpperCase(currentLanguage);
  if (dashboardName) dashboardName.textContent = username ? `@${username}` : firstName || t("userFallback");
}

window.addEventListener("resize", () => renderMiningRig());

function applyLanguage(language) {
  if (!translations[language]) return;
  currentLanguage = language;
  try {
    localStorage.setItem("hashflow-language", language);
  } catch (error) {
    console.warn("Could not save the selected language.", error);
  }
  document.documentElement.lang = language;
  document.title = t("documentTitle");
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAria));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((element) => {
    element.title = t(element.dataset.i18nTitle);
  });
  renderIncomeChart();
  document.querySelector("#language-select").value = language;
  const agreementLink = document.querySelector("#consent-agreement-link");
  if (agreementLink) agreementLink.href = `./terms.html?lang=${encodeURIComponent(language)}`;
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    const selected = chip.dataset.filter === activeFilter;
    chip.classList.toggle("selected", selected);
    chip.setAttribute("aria-pressed", String(selected));
  });
  document.querySelector("#catalog-sort").value = activeSort;
  renderServers(activeFilter);
  if (loadedRentals.length) renderRentals(loadedRentals);
  if (loadedReferralData) renderReferrals(loadedReferralData);
  if (loadedWithdrawals.length) renderWithdrawalHistory(loadedWithdrawals);
  renderTelegramProfile();
  if (activeModal === "withdrawal") {
    document.querySelector("#modal-title").textContent = t("modalWithdrawTitle");
    document.querySelector("#modal-text").textContent = t("modalWithdrawText");
    document.querySelector("#withdrawal-status").textContent = withdrawalStatusKey ? t(withdrawalStatusKey) : "";
  }
  if (activeModal === "payment-choice" && pendingCheckout) {
    showPaymentChoice(pendingCheckout.computer, pendingCheckout.button);
  }
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function showModal(title, message, icon = "✦") {
  activeModal = "message";
  withdrawalStatusKey = "";
  document.querySelector("#withdrawal-form").hidden = true;
  document.querySelector("#payment-choice").hidden = true;
  document.querySelector("#topup-form").hidden = true;
  document.querySelector("#modal-channel-link").hidden = true;
  document.querySelector("#withdrawal-confirm").hidden = false;
  document.querySelector("#withdrawal-form").reset();
  document.querySelector("#withdrawal-status").textContent = "";
  document.querySelector("#topup-status").textContent = "";
  document.querySelector("#modal-title").textContent = title;
  document.querySelector("#modal-text").textContent = message;
  document.querySelector("#modal-icon").textContent = icon;
  const modal = document.querySelector("#modal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  modal.querySelector(".modal-close").focus();
}

function showChannelAnnouncement() {
  showModal(t("channelAnnouncementTitle"), t("channelAnnouncementText"), "↗");
  document.querySelector("#modal-channel-link").hidden = false;
}

function showWithdrawalModal() {
  showModal(t("modalWithdrawTitle"), t("modalWithdrawText"), "↗");
  activeModal = "withdrawal";
  document.querySelector("#withdrawal-confirm").hidden = true;
  document.querySelector("#withdrawal-form").hidden = false;
  document.querySelector("#withdrawal-address").focus();
}

function showTopUpModal() {
  if (!window.Telegram?.WebApp?.initData) {
    showModal(t("modalRentTitle"), t("telegramRequired"), "!");
    return;
  }
  showModal(t("topUpTitle"), t("topUpPreparing"), "₮");
  activeModal = "topup";
  document.querySelector("#withdrawal-confirm").hidden = true;
  document.querySelector("#topup-form").hidden = false;
  document.querySelector("#topup-amount").value = "10";
  document.querySelector("#topup-amount").focus();
}

function closeModal() {
  const modal = document.querySelector("#modal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  activeModal = null;
  pendingCheckout = null;
}

function openConsentGate(version) {
  currentTermsVersion = version;
  const gate = document.querySelector("#consent-gate");
  const appShell = document.querySelector(".app-shell");
  gate.hidden = false;
  appShell.inert = true;
  appShell.setAttribute("aria-hidden", "true");
  document.body.classList.add("consent-locked");
  document.querySelector("#consent-age").checked = false;
  document.querySelector("#consent-terms").checked = false;
  document.querySelector("#consent-submit").disabled = true;
  document.querySelector("#consent-status").textContent = "";
  document.querySelector("#consent-age").focus();
}

function closeConsentGate() {
  document.querySelector("#consent-gate").hidden = true;
  const appShell = document.querySelector(".app-shell");
  appShell.inert = false;
  appShell.removeAttribute("aria-hidden");
  document.body.classList.remove("consent-locked");
}

document.querySelector("#consent-age").addEventListener("change", updateConsentButton);
document.querySelector("#consent-terms").addEventListener("change", updateConsentButton);

function updateConsentButton() {
  document.querySelector("#consent-submit").disabled = consentInProgress
    || !document.querySelector("#consent-age").checked
    || !document.querySelector("#consent-terms").checked
    || !Number.isInteger(currentTermsVersion);
}

document.querySelector("#consent-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (consentInProgress || !document.querySelector("#consent-age").checked
    || !document.querySelector("#consent-terms").checked
    || !Number.isInteger(currentTermsVersion)) return;

  consentInProgress = true;
  const submit = document.querySelector("#consent-submit");
  const status = document.querySelector("#consent-status");
  submit.disabled = true;
  submit.textContent = t("consentSaving");
  status.textContent = "";
  try {
    await apiRequest("/api/consent", {
      method: "POST",
      body: { ageConfirmed: true, termsAccepted: true, termsVersion: currentTermsVersion },
    });
    closeConsentGate();
    showChannelAnnouncement();
    await loadAuthenticatedAppData();
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : t("consentError");
    if (error instanceof Error && error.message.includes("agreement has changed")) {
      try {
        const latest = await apiRequest("/api/consent");
        openConsentGate(latest.version);
        status.textContent = t("consentTermsChanged");
      } catch (refreshError) {
        status.textContent = refreshError instanceof Error ? refreshError.message : t("consentError");
      }
    }
  } finally {
    consentInProgress = false;
    submit.textContent = t("consentContinue");
    updateConsentButton();
  }
});

async function loadAuthenticatedAppData() {
  await Promise.all([
    refreshProfileBalance().catch((error) => {
      showToast(t("profileFetchError", { error: error.message }));
    }),
    refreshCustomComputers().catch((error) => {
      showToast(t("catalogFetchError", { error: error.message }));
    }),
    refreshRentals().catch((error) => {
      showToast(t("rentalFetchError", { error: error.message }));
    }),
    refreshReferrals().catch((error) => {
      showToast(t("referralFetchError", { error: error.message }));
    }),
    refreshWithdrawals().catch((error) => {
      showToast(t("withdrawalFetchError", { error: error.message }));
    }),
    refreshHistory().catch((error) => {
      showToast(t("rentalFetchError", { error: error.message }));
    }),
    refreshAvailablePromos().catch((error) => {
      showToast(error.message);
    }),
  ]);
}

async function checkConsentAndContinue() {
  const consent = await apiRequest("/api/consent");
  if (consent.accepted) {
    await loadAuthenticatedAppData();
    return;
  }
  openConsentGate(consent.version);
}

function navigate(tab) {
  if (!tabs.includes(tab)) return;
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active", view.id === `${tab}-view`);
  });
  document.querySelectorAll(".nav-item").forEach((item) => {
    const active = item.dataset.tab === tab;
    item.classList.toggle("active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  document.querySelector("#main-content").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateComparisonBar() {
  const bar = document.querySelector("#comparison-bar");
  const summary = document.querySelector("#comparison-summary");
  if (!bar || !summary) return;
  bar.hidden = comparisonComputerIds.size === 0;
  summary.textContent = `${comparisonComputerIds.size}/3`;
}

function openComparisonModal() {
  const selected = [...computers, ...customComputers]
    .filter((computer) => comparisonComputerIds.has(computer.id));
  if (selected.length < 2) {
    showToast(t("compareLimit"));
    return;
  }
  const rows = selected.map((computer) => `
    <article class="comparison-card">
      <h3>${escapeHtml(computer.model)}</h3>
      <p><strong>${escapeHtml(computer.price)} TON</strong> ${escapeHtml(t("monthly"))}</p>
      <dl>
        <div><dt>${escapeHtml(t("gpu"))}</dt><dd>${escapeHtml(formatSpec(computer.gpu))}</dd></div>
        <div><dt>${escapeHtml(t("cpu"))}</dt><dd>${escapeHtml(computer.cpu)}</dd></div>
        <div><dt>${escapeHtml(t("ram"))}</dt><dd>${escapeHtml(formatSpec(computer.ram))}</dd></div>
        <div><dt>${escapeHtml(t("storage"))}</dt><dd>${escapeHtml(formatSpec(computer.storage))}</dd></div>
        <div><dt>${escapeHtml(t("power"))}</dt><dd>${escapeHtml(formatSpec(computer.power))}</dd></div>
      </dl>
    </article>`).join("");
  showModal(t("compareTitle"), "", "⇄");
  document.querySelector("#modal-text").innerHTML = `<div class="comparison-grid">${rows}</div>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function normalizeCatalogText(value) {
  return String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
}

function getCatalogSearchText(computer) {
  return [
    computer.model,
    `${t("gpuPcPrefix")} ${computer.model}`,
    ...Object.values(computer.description ?? {}),
    computer.gpu,
    computer.cpu,
    computer.ram,
    computer.storage,
    computer.power,
    computer.price,
    computer.daily_profit_ton,
    computer.dailyProfitTon,
  ].map(normalizeCatalogText).join(" ");
}

function renderServers(filter = "all") {
  const list = document.querySelector("#catalog-list");
  const searchTerm = normalizeCatalogText(document.querySelector("#catalog-search").value.trim());
  const available = [...computers, ...customComputers]
    .filter((computer) => !archivedComputerIds.has(computer.id))
    .filter((computer) => {
      if (filter === "favorites") return favoriteComputerIds.has(computer.id);
      if (filter === "popular") return computer.popular === true;
      return filter === "all" || computer.filter === filter;
    })
    .filter((computer) => !searchTerm || getCatalogSearchText(computer).includes(searchTerm));
  const priceOf = (computer) => Number.parseFloat(String(computer.price).replace(",", ".")) || 0;
  const profitOf = (computer) => Number.parseFloat(String(
    computer.daily_profit_ton ?? computer.dailyProfitTon ?? "0",
  ).replace(",", ".")) || 0;
  available.sort((first, second) => {
    if (activeSort === "price-asc") return priceOf(first) - priceOf(second);
    if (activeSort === "price-desc") return priceOf(second) - priceOf(first);
    if (activeSort === "profit-desc") return profitOf(second) - profitOf(first);
    return Number(second.popular === true) - Number(first.popular === true)
      || priceOf(first) - priceOf(second);
  });
  document.querySelector("#catalog-result-count").textContent = t("catalogResultCount", {
    count: available.length,
  });
  document.querySelector("#catalog-empty-state").hidden = available.length > 0;
  list.replaceChildren(...available.map((server) => {
    const color = escapeHtml(server.color);
    const id = escapeHtml(server.id);
    const model = escapeHtml(server.model);
    const description = escapeHtml(server.description[currentLanguage] || server.description.en);
    const price = escapeHtml(server.price);
    const isFavorite = favoriteComputerIds.has(server.id);
    const dailyProfitTon = server.daily_profit_ton ?? server.dailyProfitTon ?? "0";
    const profitability = Number(dailyProfitTon) > 0
      ? `${escapeHtml(dailyProfitTon)} TON ${t("perDay")}`
      : t("profitabilityUnavailable");
    const card = document.createElement("article");
    card.className = `catalog-card ${color}`;
    card.innerHTML = `
      <div class="machine-art ${color}" aria-hidden="true">
        <div class="machine" aria-hidden="true"><span class="machine-light"></span><span class="machine-light"></span><span class="machine-light"></span></div>
      </div>
      <div class="catalog-body">
        <div class="catalog-tags">
          <span class="catalog-type">${server.filter === "budget" ? t("budgetPcs") : t("advanced")}</span>
          ${server.popular === true ? `<span class="catalog-type popular-tag">${t("popularBadge")}</span>` : ""}
        </div>
        <button class="favorite-toggle${isFavorite ? " is-favorite" : ""}" data-action="toggle-favorite" data-server="${id}" aria-pressed="${isFavorite}" aria-label="${t(isFavorite ? "removeFavorite" : "addFavorite")}" title="${t(isFavorite ? "removeFavorite" : "addFavorite")}"><span aria-hidden="true">${isFavorite ? "★" : "☆"}</span></button>
        <h3>${t("gpuPcPrefix")} ${model}</h3>
        <p class="catalog-desc">${description}</p>
        <div class="catalog-specs">
          <span>${t("gpu")}: ${escapeHtml(formatSpec(server.gpu))}</span>
          <span>${t("cpu")}: ${escapeHtml(server.cpu)}</span>
          <span>${t("ram")}: ${escapeHtml(formatSpec(server.ram))}</span>
          <span>${t("storage")}: ${escapeHtml(formatSpec(server.storage))}</span>
          <span>${t("power")}: ${escapeHtml(formatSpec(server.power))}</span>
        </div>
        <div class="profit-estimate">
          <span>${t("dailyProfit")}</span>
          <strong>${profitability}</strong>
        </div>
        <div class="catalog-price-row">
          <span class="catalog-price">${price} <small>TON ${t("monthly")}</small></span>
          <span class="catalog-card-actions">
            <button class="compare-toggle${comparisonComputerIds.has(server.id) ? " is-selected" : ""}" data-action="toggle-comparison" data-server="${id}" aria-pressed="${comparisonComputerIds.has(server.id)}">${t("compare")}</button>
            <button class="primary-button rent-button" data-action="rent" data-server="${id}">${t("rent")}</button>
          </span>
        </div>
      </div>`;
    return card;
  }));
}

async function copyReferral() {
  const link = document.querySelector("#referral-link").textContent.trim();
  if (!/^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}\?startapp=ref_[0-9]{1,20}$/.test(link)) {
    showToast(t("referralLinkUnavailable"));
    return;
  }
  try {
    await navigator.clipboard.writeText(link);
    showToast(t("toastCopy"));
  } catch {
    showToast(t("toastCopyFailed"));
  }
}

document.querySelector("#language-select").addEventListener("change", (event) => {
  applyLanguage(event.target.value);
});

function loadNotificationSettings() {
  try {
    document.querySelector("#setting-notifications").checked =
      localStorage.getItem("hashflow-notifications") !== "off";
    document.querySelector("#setting-daily-report").checked =
      localStorage.getItem("hashflow-daily-report") === "on";
  } catch (error) {
    console.warn("Could not load notification settings.", error);
  }
}

function saveNotificationSetting(id, storageKey) {
  const input = document.querySelector(`#${id}`);
  input?.addEventListener("change", () => {
    try {
      localStorage.setItem(storageKey, input.checked ? "on" : "off");
      showToast(t("settingsSaved"));
    } catch (error) {
      console.warn("Could not save notification settings.", error);
    }
  });
}

document.querySelector("#catalog-search").addEventListener("input", () => {
  renderServers(activeFilter);
});

document.querySelector("#catalog-sort").addEventListener("change", (event) => {
  activeSort = event.target.value;
  renderServers(activeFilter);
});

document.querySelector("#rental-duration").addEventListener("change", () => {
  if (pendingCheckout) updateCheckoutTotal(pendingCheckout.computer);
});

document.querySelector("#promo-apply").addEventListener("click", () => {
  if (pendingCheckout) void applyPromoCode(pendingCheckout.computer);
});

document.addEventListener("click", (event) => {
  const tabButton = event.target.closest("[data-tab]");
  if (tabButton) {
    navigate(tabButton.dataset.tab);
    return;
  }

  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    activeFilter = filterButton.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      const selected = chip.dataset.filter === activeFilter;
      chip.classList.toggle("selected", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    renderServers(activeFilter);
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const action = actionButton.dataset.action;

  if (action === "toggle-favorite") {
    const computerId = actionButton.dataset.server;
    if (favoriteComputerIds.has(computerId)) favoriteComputerIds.delete(computerId);
    else favoriteComputerIds.add(computerId);
    if (!saveFavoriteComputerIds()) showToast(t("favoritesSaveError"));
    renderServers(activeFilter);
    return;
  }
  if (action === "clear-catalog-filters") {
    activeFilter = "all";
    activeSort = "recommended";
    document.querySelector("#catalog-search").value = "";
    document.querySelector("#catalog-sort").value = activeSort;
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      const selected = chip.dataset.filter === activeFilter;
      chip.classList.toggle("selected", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    renderServers(activeFilter);
    document.querySelector("#catalog-search").focus();
    return;
  }
  if (action === "use-promo") {
    const code = actionButton.dataset.code;
    if (activeModal === "payment-choice") {
      document.querySelector("#promo-code").value = code;
      if (pendingCheckout) void applyPromoCode(pendingCheckout.computer);
    } else {
      navigate("servers");
      document.querySelector("#catalog-search").blur();
      try {
        void navigator.clipboard?.writeText(code);
      } catch {}
      showToast(`${t("promoCode")}: ${code}`);
    }
    return;
  }
  if (action === "toggle-comparison") {
    const computerId = actionButton.dataset.server;
    if (comparisonComputerIds.has(computerId)) comparisonComputerIds.delete(computerId);
    else if (comparisonComputerIds.size < 3) comparisonComputerIds.add(computerId);
    else {
      showToast(t("compareLimit"));
      return;
    }
    updateComparisonBar();
    renderServers(activeFilter);
    return;
  }
  if (action === "open-comparison") {
    openComparisonModal();
    return;
  }
  if (action === "close-modal") closeModal();
  if (action === "rent") {
    const computer = [...computers, ...customComputers]
      .find((item) => item.id === actionButton.dataset.server);
    if (computer) showPaymentChoice(computer, actionButton);
  }
  if (action === "pay-wallet" || action === "pay-balance") {
    const checkout = pendingCheckout;
    if (checkout) {
      pendingCheckout = null;
      void startRentalCheckout(
        checkout.computer,
        checkout.button,
        action === "pay-balance" ? "balance" : "ton",
      );
    }
  }
  if (action === "withdraw") showWithdrawalModal();
  if (action === "topup") showTopUpModal();
  if (action === "wallet") {
    void Promise.resolve()
      .then(() => waitForTonWallet(getTonConnectUI()))
      .then(() => showToast(t("walletConnected")))
      .catch((error) => showModal(t("modalWalletTitle"), error.message, "₮"));
  }
  if (action === "support") showModal(t("modalSupportTitle"), t("modalSupportText"), "?");
  if (action === "logout") showToast(t("toastLogout"));
  if (action === "copy") void copyReferral();
});

document.querySelectorAll("[data-topup]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#topup-amount").value = button.dataset.topup;
  });
});

document.querySelector("#topup-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const amountText = form.elements.amount.value.trim();
  const status = document.querySelector("#topup-status");
  const submit = form.querySelector('button[type="submit"]');
  status.textContent = "";
  if (!/^(?:[1-9]\d{0,7})(?:\.\d{1,9})?$/.test(amountText)) {
    status.textContent = t("topUpAmount");
    form.elements.amount.focus();
    return;
  }
  submit.disabled = true;
  try {
    const deposit = await apiRequest("/api/deposits", {
      method: "POST",
      body: { amountTon: amountText },
    });
    if (!deposit.id || !deposit.amountNano || !deposit.recipient || !deposit.network) {
      throw new Error("Backend returned incomplete deposit details.");
    }
    const connector = getTonConnectUI();
    await waitForTonWallet(connector);
    const { beginCell } = await import("https://esm.sh/@ton/core@0.63.1?bundle");
    const payload = beginCell()
      .storeUint(0, 32)
      .storeStringTail(`hashflow:${deposit.id}`)
      .endCell()
      .toBoc()
      .toString("base64");
    status.textContent = t("topUpWaiting");
    await connector.sendTransaction({
      validUntil: deposit.validUntil,
      network: deposit.network,
      messages: [{
        address: deposit.recipient,
        amount: deposit.amountNano,
        payload,
      }],
    });
    for (let attempt = 0; attempt < 36; attempt += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 5000));
      const response = await apiRequest(`/api/deposits/${encodeURIComponent(deposit.id)}`);
      if (response.deposit.status === "paid") {
        await refreshProfileBalance();
        status.textContent = t("topUpSuccess");
        submit.disabled = false;
        return;
      }
      if (response.deposit.status === "expired") {
        throw new Error(t("topUpExpired"));
      }
    }
    status.textContent = t("topUpWaiting");
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : t("topUpExpired");
  } finally {
    submit.disabled = false;
  }
});

document.querySelector("#withdrawal-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (withdrawalInProgress) return;
  const form = event.currentTarget;
  const amountText = form.elements.amount.value.trim();
  const amount = Number(amountText);
  const address = form.elements.address.value.trim();
  const status = document.querySelector("#withdrawal-status");
  const submit = form.querySelector('button[type="submit"]');
  withdrawalStatusKey = "";
  status.textContent = "";

  if (!Number.isFinite(amount) || amount < 15) {
    withdrawalStatusKey = "withdrawalMinimumError";
    status.textContent = t(withdrawalStatusKey);
    form.elements.amount.focus();
    return;
  }

  const isTonAddress = /^(?:-?\d+:[0-9a-fA-F]{64}|[A-Za-z0-9+/_-]{48})$/.test(address);
  if (!isTonAddress) {
    withdrawalStatusKey = "withdrawalAddressError";
    status.textContent = t(withdrawalStatusKey);
    form.elements.address.focus();
    return;
  }

  if (!window.Telegram?.WebApp?.initData) {
    status.textContent = t("telegramRequired");
    return;
  }
  withdrawalInProgress = true;
  submit.disabled = true;
  try {
    await apiRequest("/api/withdrawals", {
      method: "POST",
      body: { amountTon: amountText, address },
    });
    closeModal();
    showToast(t("withdrawalSubmitted"));
    await Promise.all([
      refreshProfileBalance().catch((error) => showToast(t("profileFetchError", { error: error.message }))),
      refreshWithdrawals().catch((error) => showToast(t("withdrawalFetchError", { error: error.message }))),
    ]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    withdrawalStatusKey = message.includes("Insufficient balance")
      ? "withdrawalBalanceError"
      : message.includes("Only one withdrawal")
        || message.includes("Withdrawal limit is one request per week")
        || message.includes("withdrawals.telegram_user_id")
        ? "withdrawalFrequencyError"
        : message.includes("minimum withdrawal")
          ? "withdrawalMinimumError"
          : message.includes("valid TON address")
            ? "withdrawalAddressError"
            : "";
    status.textContent = withdrawalStatusKey
      ? t(withdrawalStatusKey)
      : message || t("withdrawalRequestError");
  } finally {
    withdrawalInProgress = false;
    submit.disabled = false;
  }
});

document.querySelector("#withdrawal-form").addEventListener("input", () => {
  withdrawalStatusKey = "";
  document.querySelector("#withdrawal-status").textContent = "";
});

document.querySelector("#modal").addEventListener("click", (event) => {
  if (event.target.id === "modal") closeModal();
});

document.addEventListener("keydown", (event) => {
  const gate = document.querySelector("#consent-gate");
  if (!gate.hidden && event.key === "Tab") {
    const focusable = [...gate.querySelectorAll('input:not(:disabled), a[href], button:not(:disabled)')];
    if (focusable.length) {
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    return;
  }
  if (!gate.hidden) return;
  if (event.key === "Escape" && document.querySelector("#consent-gate").hidden) closeModal();
});

let initialLanguage = "ru";
try {
  const savedLanguage = localStorage.getItem("hashflow-language");
  if (savedLanguage && translations[savedLanguage]) initialLanguage = savedLanguage;
} catch (error) {
  console.warn("Could not read the selected language.", error);
}
applyLanguage(initialLanguage);
loadNotificationSettings();
saveNotificationSetting("setting-notifications", "hashflow-notifications");
saveNotificationSetting("setting-daily-report", "hashflow-daily-report");

if (window.Telegram?.WebApp) {
  window.Telegram.WebApp.ready();
  window.Telegram.WebApp.expand();
  renderTelegramProfile();
  if (window.APP_CONFIG?.apiBaseUrl && window.Telegram.WebApp.initData) {
    document.querySelector("#dashboard-notice").textContent = t("liveDashboardNotice");
    const walletDescription = document.querySelector('[data-i18n="walletNotConnected"]');
    if (walletDescription) walletDescription.textContent = t("walletConnectAction");
    checkConsentAndContinue().catch((error) => {
      const status = document.querySelector("#consent-status");
      openConsentGate(null);
      status.textContent = error.message || t("consentError");
    });
  }
}
