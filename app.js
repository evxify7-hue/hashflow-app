const computers = [
  {
    id: "pc-01",
    model: "Nebula",
    filter: "budget",
    tier: { ru: "Самый доступный", en: "Lowest cost", uk: "Найдоступніший" },
    description: {
      ru: "Базовая конфигурация для знакомства с арендой GPU-компьютера.",
      en: "A basic configuration for trying out a rented GPU computer.",
      uk: "Базова конфігурація, щоб ознайомитися з орендою GPU-комп'ютера.",
    },
    gpu: "GTX 1050 Ti · 4 GB",
    cpu: "Ryzen 3 1200",
    ram: "8 GB DDR4",
    storage: "256 GB SSD",
    power: "400 W",
    price: "2.4",
    color: "neon-violet",
  },
  {
    id: "pc-02",
    model: "Aurora",
    filter: "budget",
    tier: { ru: "Бюджетный", en: "Budget", uk: "Бюджетний" },
    description: {
      ru: "Доступная сборка с 8 ГБ видеопамяти и SSD-накопителем.",
      en: "An affordable build with 8 GB of video memory and SSD storage.",
      uk: "Доступна збірка з 8 ГБ відеопам'яті та SSD-накопичувачем.",
    },
    gpu: "Radeon RX 580 · 8 GB",
    cpu: "Ryzen 3 3100",
    ram: "16 GB DDR4",
    storage: "512 GB SSD",
    power: "550 W",
    price: "4.5",
    color: "neon-cyan",
  },
  {
    id: "pc-03",
    model: "Pulse",
    filter: "budget",
    tier: { ru: "Самый доступный", en: "Lowest cost", uk: "Найдоступніший" },
    description: {
      ru: "Простой компьютер для недорогой аренды и знакомства с сервисом.",
      en: "A basic PC for low-cost rental and trying out the service.",
      uk: "Базовий ПК для недорогої оренди та знайомства із сервісом.",
    },
    gpu: "GTX 1650 · 4 GB",
    cpu: "Ryzen 3 3100",
    ram: "16 GB DDR4",
    storage: "512 GB SSD",
    power: "450 W",
    price: "3.9",
    color: "neon-lime",
  },
  {
    id: "pc-04",
    model: "Orbit",
    filter: "budget",
    tier: { ru: "Бюджетный", en: "Budget", uk: "Бюджетний" },
    description: {
      ru: "Доступная сборка с 6 ГБ видеопамяти и SSD-накопителем.",
      en: "An affordable build with 6 GB of video memory and SSD storage.",
      uk: "Доступна збірка з 6 ГБ відеопам'яті та SSD-накопичувачем.",
    },
    gpu: "GTX 1660 SUPER · 6 GB",
    cpu: "Ryzen 5 3600",
    ram: "16 GB DDR4",
    storage: "512 GB NVMe",
    power: "550 W",
    price: "5.9",
    color: "neon-fuchsia",
  },
  {
    id: "pc-05",
    model: "Nova",
    filter: "budget",
    tier: { ru: "Базовый", en: "Starter", uk: "Базовий" },
    description: {
      ru: "Компактная сборка с трассировкой лучей и 6 ГБ видеопамяти.",
      en: "A compact build with ray tracing and 6 GB of video memory.",
      uk: "Компактна збірка з трасуванням променів і 6 ГБ відеопам'яті.",
    },
    gpu: "RTX 2060 · 6 GB",
    cpu: "Ryzen 5 3600",
    ram: "16 GB DDR4",
    storage: "512 GB NVMe",
    power: "550 W",
    price: "8.5",
    color: "neon-pink",
  },
  {
    id: "pc-06",
    model: "Quantum",
    filter: "advanced",
    tier: { ru: "Начальный", en: "Entry level", uk: "Початковий" },
    description: {
      ru: "Сбалансированная сборка для знакомства с GPU-майнингом.",
      en: "A balanced build for getting started with GPU mining.",
      uk: "Збалансована збірка для знайомства з GPU-майнінгом.",
    },
    gpu: "RTX 3060 · 12 GB",
    cpu: "Ryzen 5 5600",
    ram: "32 GB DDR4",
    storage: "1 TB NVMe",
    power: "650 W",
    price: "16",
    color: "neon-teal",
  },
  {
    id: "pc-07",
    model: "Photon",
    filter: "advanced",
    tier: { ru: "Средний", en: "Mid-range", uk: "Середній" },
    description: {
      ru: "Сборка среднего уровня с 8 ГБ видеопамяти.",
      en: "A mid-range build with 8 GB of video memory.",
      uk: "Збірка середнього рівня з 8 ГБ відеопам'яті.",
    },
    gpu: "RTX 3060 Ti · 8 GB",
    cpu: "Ryzen 5 5600",
    ram: "32 GB DDR4",
    storage: "1 TB NVMe",
    power: "700 W",
    price: "19",
    color: "neon-amber",
  },
  {
    id: "pc-08",
    model: "Cosmos",
    filter: "advanced",
    tier: { ru: "Энергоэффективный", en: "Power efficient", uk: "Енергоефективний" },
    description: {
      ru: "Современная сборка с 8 ГБ видеопамяти и DDR5.",
      en: "A modern build with 8 GB of video memory and DDR5.",
      uk: "Сучасна збірка з 8 ГБ відеопам'яті та DDR5.",
    },
    gpu: "RTX 4060 · 8 GB",
    cpu: "Ryzen 5 7500F",
    ram: "32 GB DDR5",
    storage: "1 TB NVMe",
    power: "650 W",
    price: "22",
    color: "neon-mint",
  },
  {
    id: "pc-09",
    model: "Stellar",
    filter: "advanced",
    tier: { ru: "Продвинутый", en: "Advanced", uk: "Просунутий" },
    description: {
      ru: "Производительная видеокарта и быстрый многоядерный процессор.",
      en: "A powerful graphics card paired with a fast multi-core CPU.",
      uk: "Потужна відеокарта та швидкий багатоядерний процесор.",
    },
    gpu: "RTX 4070 SUPER · 12 GB",
    cpu: "Ryzen 7 7700",
    ram: "32 GB DDR5",
    storage: "1 TB NVMe",
    power: "750 W",
    price: "29",
    color: "neon-blue",
  },
  {
    id: "pc-10",
    model: "Eclipse",
    filter: "advanced",
    tier: { ru: "Профессиональный", en: "Professional", uk: "Професійний" },
    description: {
      ru: "Флагманская видеокарта для ресурсоёмких GPU-задач.",
      en: "A flagship graphics card for demanding GPU workloads.",
      uk: "Флагманська відеокарта для ресурсоємних GPU-завдань.",
    },
    gpu: "RTX 4090 · 24 GB",
    cpu: "Ryzen 9 7950X",
    ram: "64 GB DDR5",
    storage: "2 TB NVMe",
    power: "1000 W",
    price: "59",
    color: "neon-orange",
  },
  {
    id: "pc-11",
    model: "Comet",
    filter: "budget",
    tier: { ru: "Доступный", en: "Affordable", uk: "Доступний" },
    description: {
      ru: "Компактная сборка для повседневных задач и лёгких GPU-нагрузок.",
      en: "A compact build for everyday tasks and light GPU workloads.",
      uk: "Компактна збірка для повсякденних завдань і легких GPU-навантажень.",
    },
    gpu: "GTX 1060 · 6 GB",
    cpu: "Ryzen 5 2600",
    ram: "16 GB DDR4",
    storage: "512 GB SSD",
    power: "500 W",
    price: "3.2",
    color: "neon-blue",
  },
  {
    id: "pc-12",
    model: "Vortex",
    filter: "budget",
    tier: { ru: "Бюджетный", en: "Budget", uk: "Бюджетний" },
    description: {
      ru: "Сбалансированная бюджетная система с 8 ГБ видеопамяти.",
      en: "A balanced budget system with 8 GB of video memory.",
      uk: "Збалансована бюджетна система з 8 ГБ відеопам'яті.",
    },
    gpu: "Radeon RX 6600 · 8 GB",
    cpu: "Ryzen 5 4500",
    ram: "16 GB DDR4",
    storage: "512 GB NVMe",
    power: "550 W",
    price: "7.2",
    color: "neon-fuchsia",
  },
  {
    id: "pc-13",
    model: "Prism",
    filter: "budget",
    tier: { ru: "Базовый", en: "Entry level", uk: "Базовий" },
    description: {
      ru: "Доступная RTX-сборка для популярных графических приложений.",
      en: "An affordable RTX build for popular graphics applications.",
      uk: "Доступна RTX-збірка для популярних графічних програм.",
    },
    gpu: "RTX 3050 · 8 GB",
    cpu: "Core i5-12400F",
    ram: "16 GB DDR4",
    storage: "1 TB NVMe",
    power: "600 W",
    price: "10",
    color: "neon-cyan",
  },
  {
    id: "pc-14",
    model: "Zenith",
    filter: "advanced",
    tier: { ru: "Средний", en: "Mid-range", uk: "Середній" },
    description: {
      ru: "Универсальная конфигурация с современной видеокартой и DDR5.",
      en: "A versatile configuration with a modern graphics card and DDR5.",
      uk: "Універсальна конфігурація із сучасною відеокартою та DDR5.",
    },
    gpu: "RTX 4060 Ti · 16 GB",
    cpu: "Ryzen 5 7600",
    ram: "32 GB DDR5",
    storage: "1 TB NVMe",
    power: "700 W",
    price: "27",
    color: "neon-lime",
  },
  {
    id: "pc-15",
    model: "Stratos",
    filter: "advanced",
    tier: { ru: "Продвинутый", en: "Advanced", uk: "Просунутий" },
    description: {
      ru: "Больше видеопамяти для требовательных графических проектов.",
      en: "More video memory for demanding graphics projects.",
      uk: "Більше відеопам'яті для вимогливих графічних проєктів.",
    },
    gpu: "RTX 4070 Ti SUPER · 16 GB",
    cpu: "Ryzen 7 7800X3D",
    ram: "32 GB DDR5",
    storage: "2 TB NVMe",
    power: "850 W",
    price: "36",
    color: "neon-teal",
  },
  {
    id: "pc-16",
    model: "Titan",
    filter: "advanced",
    tier: { ru: "Продвинутый", en: "Advanced", uk: "Просунутий" },
    description: {
      ru: "Высокая производительность для тяжёлых GPU-задач.",
      en: "High performance for demanding GPU workloads.",
      uk: "Висока продуктивність для складних GPU-завдань.",
    },
    gpu: "RTX 4080 SUPER · 16 GB",
    cpu: "Ryzen 9 7900X",
    ram: "64 GB DDR5",
    storage: "2 TB NVMe",
    power: "850 W",
    price: "43",
    color: "neon-pink",
  },
  {
    id: "pc-17",
    model: "Aether",
    filter: "advanced",
    tier: { ru: "Профессиональный", en: "Professional", uk: "Професійний" },
    description: {
      ru: "Рабочая станция с большим объёмом памяти для сложных проектов.",
      en: "A workstation with ample memory for complex projects.",
      uk: "Робоча станція з великим обсягом пам'яті для складних проєктів.",
    },
    gpu: "RTX 4090 · 24 GB",
    cpu: "Threadripper 7960X",
    ram: "128 GB DDR5",
    storage: "4 TB NVMe",
    power: "1200 W",
    price: "72",
    color: "neon-amber",
  },
  {
    id: "pc-18",
    model: "Vertex",
    filter: "advanced",
    tier: { ru: "Профессиональный", en: "Professional", uk: "Професійний" },
    description: {
      ru: "Мощная система для параллельных вычислений и рендеринга.",
      en: "A powerful system for parallel computing and rendering.",
      uk: "Потужна система для паралельних обчислень і рендерингу.",
    },
    gpu: "RTX 4090 · 24 GB",
    cpu: "Ryzen 9 7950X",
    ram: "128 GB DDR5",
    storage: "4 TB NVMe",
    power: "1200 W",
    price: "79",
    color: "neon-mint",
  },
  {
    id: "pc-19",
    model: "Apex",
    filter: "advanced",
    tier: { ru: "Флагманский", en: "Flagship", uk: "Флагманський" },
    description: {
      ru: "Флагманская конфигурация для самых ресурсоёмких задач.",
      en: "A flagship configuration for the most demanding workloads.",
      uk: "Флагманська конфігурація для найвимогливіших завдань.",
    },
    gpu: "RTX 5090 · 32 GB",
    cpu: "Ryzen 9 9950X",
    ram: "96 GB DDR5",
    storage: "4 TB NVMe",
    power: "1200 W",
    price: "95",
    color: "neon-violet",
  },
  {
    id: "pc-20",
    model: "Hyperion",
    filter: "advanced",
    tier: { ru: "Рабочая станция", en: "Workstation", uk: "Робоча станція" },
    description: {
      ru: "Максимальная конфигурация с профессиональным процессором и GPU.",
      en: "A top-tier configuration with a workstation CPU and GPU.",
      uk: "Максимальна конфігурація з професійним процесором і GPU.",
    },
    gpu: "RTX 5090 · 32 GB",
    cpu: "Threadripper PRO 7975WX",
    ram: "256 GB DDR5 ECC",
    storage: "8 TB NVMe",
    power: "1600 W",
    price: "129",
    color: "neon-orange",
  },
];

const translations = {
  ru: {
    language: "Язык", preview: "ПРЕДПРОСМОТР", openProfile: "Открыть профиль", gpuPcPrefix: "Компьютер",
    dashboardEyebrow: "ПАНЕЛЬ УПРАВЛЕНИЯ", welcome: "Добро пожаловать,", miner: "майнер",
    previewPanel: "ПРЕДПРОСМОТР ПАНЕЛИ",
    dashboardNotice: "Макет интерфейса. Реальные компьютеры, начисления и выплаты не подключены.",
    testBalance: "БАЛАНС", previewAvailable: "Доступно для вывода", withdraw: "Вывести",
    overview: "ОБЗОР", yourStats: "Ваша статистика", allTime: "за всё время",
    graphicsCards: "Компьютеры", currentlyRented: "Сейчас арендовано", pcsRented: "Арендовано",
    active: "активных", ofFive: "из 5", sampleRental: "Доступно в каталоге",
    earned: "Прибыль", testData: "Нет данных", uptime: "Аптайм", last30Days: "За последние 30 дней",
    monitoring: "МОНИТОРИНГ", yourPcs: "Мои компьютеры", allPcs: "Все компьютеры",
    rentPc: "Выбрать компьютер", noServers: "У вас пока нет арендованных компьютеров.",
    computersForMining: "ДОСТУПНЫЕ КОНФИГУРАЦИИ", pcCatalog: "Компьютеры для аренды",
    catalogSubtitle: "Выберите конфигурацию под свои задачи и бюджет.",
    filterPcs: "Фильтр компьютеров", budgetPcs: "Бюджетные", advanced: "Продвинутые",
    catalogNotice: "Конфигурации и цены приведены для ознакомления. Реальная аренда и расчёты пока не подключены.",
    rent: "Арендовать", dailyProfit: "Прибыльность", profitabilityUnavailable: "Нет данных",
    monthly: "в месяц", gpu: "Видеокарта", cpu: "Процессор", ram: "ОЗУ", storage: "Накопитель", power: "Блок питания",
    serverPaymentUnavailable: "Реальная аренда и оплата пока не подключены.",
    walletAddress: "TON-адрес получателя", amountTon: "Сумма вывода (TON)",
    withdrawalLimitNote: "Вывод доступен не чаще одного раза в неделю; обработка выплат не подключена.",
    submitWithdrawal: "Отправить заявку", withdrawalAddressError: "Введите корректный TON-адрес.",
    withdrawalMinimumError: "Минимальная сумма вывода — 15 TON.",
    withdrawalNotSent: "Сервис выплат не подключён. Заявка не отправлена.",
    referralSubtitle: "Делитесь ссылкой и следите за приглашениями.", yourReferralLink: "ВАША РЕФЕРАЛЬНАЯ ССЫЛКА",
    copyLink: "Скопировать ссылку", referralLinkNote: "Пример ссылки. Бот ещё не настроен, приглашения пока не работают.",
    invited: "Приглашено", people: "человек", bonuses: "Бонусы", activity: "АКТИВНОСТЬ",
    recentInvites: "Последние приглашения", joined2days: "Пока нет приглашений",
    referralDisclaimer: "Реферальные начисления пока не подключены.", telegramAccount: "Аккаунт Telegram",
    inviteFriends: "ПРИГЛАШАЙТЕ ДРУЗЕЙ", referralProgram: "Реферальная программа",
    yourAccount: "ВАШ АККАУНТ", profileSettings: "Профиль и настройки",
    profileSubtitle: "Управляйте основными параметрами аккаунта.", profileUser: "Тестовый пользователь",
    profileLabel: "Тестовый профиль", preferences: "ПРЕДПОЧТЕНИЯ", settings: "Настройки",
    notifications: "Уведомления", serverAndEarnings: "Статус компьютеров и начисления",
    dailyReport: "Ежедневный отчёт", dailySummary: "Сводка работы за день",
    tonWallet: "TON-кошелёк", walletNotConnected: "Платежи пока не подключены",
    support: "Поддержка", helpAndFaq: "Помощь и часто задаваемые вопросы",
    prototypeVersion: "Прототип · версия 0.1.0", logOut: "Выйти из аккаунта",
    mainNavigation: "Основная навигация", home: "Главная", computers: "Компьютеры",
    referrals: "Рефералы", profile: "Профиль", close: "Закрыть", understood: "Понятно",
    modalRentTitle: "Аренда пока недоступна", modalRentText: "Аренда и подтверждение оплаты пока не подключены.",
    modalWithdrawTitle: "Вывод средств", modalWithdrawText: "Укажите адрес и сумму. Минимальный вывод — 15 TON, не чаще одного раза в неделю. Эта форма не отправляет реальные заявки.",
    modalWalletTitle: "TON-кошелёк", modalWalletText: "Подключение кошелька появится после настройки TonConnect и серверной проверки платежей.",
    modalSupportTitle: "Поддержка", modalSupportText: "Этот прототип работает локально. Контакт поддержки ещё не настроен.",
    toastLogout: "Выход из тестового аккаунта не настроен",
    toastCopy: "Пример ссылки скопирован", toastCopyFailed: "Не удалось скопировать ссылку. Скопируйте её вручную.",
    documentTitle: "HashFlow — аренда GPU-компьютеров",
  },
  en: {
    language: "Language", preview: "PREVIEW", openProfile: "Open profile", gpuPcPrefix: "Computer",
    dashboardEyebrow: "DASHBOARD", welcome: "Welcome,", miner: "miner",
    previewPanel: "PANEL PREVIEW",
    dashboardNotice: "Interface mockup. Real computers, accruals, and payouts are not connected.",
    testBalance: "BALANCE", previewAvailable: "Available to withdraw", withdraw: "Withdraw",
    overview: "OVERVIEW", yourStats: "Your statistics", allTime: "all time",
    graphicsCards: "Computers", currentlyRented: "Currently rented", pcsRented: "Rented",
    active: "active", ofFive: "of 5", sampleRental: "Available in catalog",
    earned: "Profit", testData: "No data", uptime: "Uptime", last30Days: "Last 30 days",
    monitoring: "MONITORING", yourPcs: "My computers", allPcs: "All computers",
    rentPc: "Choose a computer", noServers: "You do not have any rented computers yet.",
    computersForMining: "AVAILABLE CONFIGURATIONS", pcCatalog: "Computers for rent",
    catalogSubtitle: "Choose a configuration for your needs and budget.",
    filterPcs: "Filter computers", budgetPcs: "Budget", advanced: "Advanced",
    catalogNotice: "Configurations and prices are for reference. Real rentals and payments are not connected.",
    rent: "Rent", dailyProfit: "Estimated profitability", profitabilityUnavailable: "No data",
    monthly: "per month", gpu: "Graphics card", cpu: "Processor", ram: "RAM", storage: "Storage", power: "Power supply",
    serverPaymentUnavailable: "Real rentals and payments are not connected yet.",
    walletAddress: "Recipient TON address", amountTon: "Withdrawal amount (TON)",
    withdrawalLimitNote: "Withdrawals are limited to once per week; payout processing is not connected.",
    submitWithdrawal: "Submit request", withdrawalAddressError: "Enter a valid TON address.",
    withdrawalMinimumError: "The minimum withdrawal is 15 TON.",
    withdrawalNotSent: "Payout processing is not connected. No request was sent.",
    referralSubtitle: "Share your link and keep track of your invites.", yourReferralLink: "YOUR REFERRAL LINK",
    copyLink: "Copy link", referralLinkNote: "Example link. The bot is not configured yet, so invites do not work.",
    invited: "Invited", people: "people", bonuses: "Bonuses", activity: "ACTIVITY",
    recentInvites: "Recent invites", joined2days: "No invites yet",
    referralDisclaimer: "Referral credits are not connected yet.", telegramAccount: "Telegram account",
    inviteFriends: "INVITE FRIENDS", referralProgram: "Referral program",
    yourAccount: "YOUR ACCOUNT", profileSettings: "Profile & settings",
    profileSubtitle: "Manage your basic account preferences.", profileUser: "Test user",
    profileLabel: "Test profile", preferences: "PREFERENCES", settings: "Settings",
    notifications: "Notifications", serverAndEarnings: "Computer status and earnings",
    dailyReport: "Daily report", dailySummary: "Daily activity summary",
    tonWallet: "TON wallet", walletNotConnected: "Payments are not connected yet",
    support: "Support", helpAndFaq: "Help and frequently asked questions",
    prototypeVersion: "Prototype · version 0.1.0", logOut: "Log out",
    mainNavigation: "Main navigation", home: "Home", computers: "Computers",
    referrals: "Referrals", profile: "Profile", close: "Close", understood: "Got it",
    modalRentTitle: "Rental is unavailable", modalRentText: "Rentals and payment confirmation are not connected yet.",
    modalWithdrawTitle: "Withdraw funds", modalWithdrawText: "Enter an address and amount. The minimum is 15 TON, with no more than one withdrawal per week. This form does not submit real requests.",
    modalWalletTitle: "TON wallet", modalWalletText: "Wallet connection will be available after TonConnect setup and server-side payment verification.",
    modalSupportTitle: "Support", modalSupportText: "This prototype runs locally. Support contact details have not been set up.",
    toastLogout: "Sign-out is not configured for this test account",
    toastCopy: "Example link copied", toastCopyFailed: "Could not copy the link. Please copy it manually.",
    documentTitle: "HashFlow — GPU computer rentals",
  },
  uk: {
    language: "Мова", preview: "ПОПЕРЕДНІЙ ПЕРЕГЛЯД", openProfile: "Відкрити профіль", gpuPcPrefix: "Комп'ютер",
    dashboardEyebrow: "ПАНЕЛЬ КЕРУВАННЯ", welcome: "Ласкаво просимо,", miner: "майнере",
    previewPanel: "ПОПЕРЕДНІЙ ПЕРЕГЛЯД ПАНЕЛІ",
    dashboardNotice: "Макет інтерфейсу. Реальні комп'ютери, нарахування та виплати не підключені.",
    testBalance: "БАЛАНС", previewAvailable: "Доступно для виведення", withdraw: "Вивести",
    overview: "ОГЛЯД", yourStats: "Ваша статистика", allTime: "за весь час",
    graphicsCards: "Комп'ютери", currentlyRented: "Зараз орендовано", pcsRented: "Орендовано",
    active: "активних", ofFive: "із 5", sampleRental: "Доступно в каталозі",
    earned: "Прибуток", testData: "Немає даних", uptime: "Аптайм", last30Days: "За останні 30 днів",
    monitoring: "МОНІТОРИНГ", yourPcs: "Мої комп'ютери", allPcs: "Усі комп'ютери",
    rentPc: "Обрати комп'ютер", noServers: "У вас поки немає орендованих комп'ютерів.",
    computersForMining: "ДОСТУПНІ КОНФІГУРАЦІЇ", pcCatalog: "Комп'ютери для оренди",
    catalogSubtitle: "Оберіть конфігурацію для своїх завдань і бюджету.",
    filterPcs: "Фільтр комп'ютерів", budgetPcs: "Бюджетні", advanced: "Просунуті",
    catalogNotice: "Конфігурації та ціни наведені для ознайомлення. Реальна оренда й оплата поки не підключені.",
    rent: "Орендувати", dailyProfit: "Орієнтовна прибутковість", profitabilityUnavailable: "Немає даних",
    monthly: "на місяць", gpu: "Відеокарта", cpu: "Процесор", ram: "ОЗП", storage: "Накопичувач", power: "Блок живлення",
    serverPaymentUnavailable: "Реальна оренда й оплата поки не підключені.",
    walletAddress: "TON-адреса отримувача", amountTon: "Сума виведення (TON)",
    withdrawalLimitNote: "Виведення доступне не частіше одного разу на тиждень; обробку виплат не підключено.",
    submitWithdrawal: "Надіслати заявку", withdrawalAddressError: "Введіть коректну TON-адресу.",
    withdrawalMinimumError: "Мінімальна сума виведення — 15 TON.",
    withdrawalNotSent: "Сервіс виплат не підключений. Заявку не надіслано.",
    referralSubtitle: "Діліться посиланням і стежте за запрошеннями.", yourReferralLink: "ВАШЕ РЕФЕРАЛЬНЕ ПОСИЛАННЯ",
    copyLink: "Скопіювати посилання", referralLinkNote: "Приклад посилання. Бота ще не налаштовано, запрошення поки не працюють.",
    invited: "Запрошено", people: "людей", bonuses: "Бонуси", activity: "АКТИВНІСТЬ",
    recentInvites: "Останні запрошення", joined2days: "Поки немає запрошень",
    referralDisclaimer: "Реферальні нарахування поки не підключені.", telegramAccount: "Обліковий запис Telegram",
    inviteFriends: "ЗАПРОШУЙТЕ ДРУЗІВ", referralProgram: "Реферальна програма",
    yourAccount: "ВАШ ОБЛІКОВИЙ ЗАПИС", profileSettings: "Профіль і налаштування",
    profileSubtitle: "Керуйте основними параметрами облікового запису.", profileUser: "Тестовий користувач",
    profileLabel: "Тестовий профіль", preferences: "НАЛАШТУВАННЯ", settings: "Налаштування",
    notifications: "Сповіщення", serverAndEarnings: "Стан комп'ютерів і нарахування",
    dailyReport: "Щоденний звіт", dailySummary: "Підсумок роботи за день",
    tonWallet: "TON-гаманець", walletNotConnected: "Платежі поки не підключені",
    support: "Підтримка", helpAndFaq: "Допомога та поширені запитання",
    prototypeVersion: "Прототип · версія 0.1.0", logOut: "Вийти з облікового запису",
    mainNavigation: "Основна навігація", home: "Головна", computers: "Комп'ютери",
    referrals: "Реферали", profile: "Профіль", close: "Закрити", understood: "Зрозуміло",
    modalRentTitle: "Оренда поки недоступна", modalRentText: "Оренду та підтвердження оплати ще не підключено.",
    modalWithdrawTitle: "Виведення коштів", modalWithdrawText: "Вкажіть адресу та суму. Мінімум — 15 TON, не частіше одного разу на тиждень. Ця форма не надсилає реальні заявки.",
    modalWalletTitle: "TON-гаманець", modalWalletText: "Підключення гаманця з'явиться після налаштування TonConnect і серверної перевірки платежів.",
    modalSupportTitle: "Підтримка", modalSupportText: "Цей прототип працює локально. Контакт підтримки ще не налаштовано.",
    toastLogout: "Вихід із тестового облікового запису не налаштовано",
    toastCopy: "Приклад посилання скопійовано", toastCopyFailed: "Не вдалося скопіювати посилання. Скопіюйте його вручну.",
    documentTitle: "HashFlow — оренда GPU-комп'ютерів",
  },
};

const tabs = ["dashboard", "servers", "referrals", "profile"];
let toastTimer;
let currentLanguage = "ru";
let activeFilter = "all";
let activeModal = null;
let withdrawalStatusKey = "";

function t(key, replacements = {}) {
  let value = translations[currentLanguage][key] ?? translations.ru[key] ?? key;
  for (const [name, replacement] of Object.entries(replacements)) {
    value = value.replace(`{${name}}`, replacement);
  }
  return value;
}

function formatSpec(spec) {
  if (currentLanguage === "en") return spec;
  return spec
    .replace(/\bGB\b/g, "ГБ")
    .replace(/\bTB\b/g, "ТБ")
    .replace(/\bW\b/g, "Вт");
}

function applyLanguage(language) {
  if (!translations[language]) return;
  currentLanguage = language;
  document.documentElement.lang = language;
  document.title = t("documentTitle");
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAria));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((element) => {
    element.title = t(element.dataset.i18nTitle);
  });
  document.querySelector("#language-select").value = language;
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("selected", chip.dataset.filter === activeFilter);
  });
  renderServers(activeFilter);
  if (activeModal === "withdrawal") {
    document.querySelector("#modal-title").textContent = t("modalWithdrawTitle");
    document.querySelector("#modal-text").textContent = t("modalWithdrawText");
    document.querySelector("#withdrawal-status").textContent = withdrawalStatusKey ? t(withdrawalStatusKey) : "";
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
  document.querySelector("#withdrawal-confirm").hidden = false;
  document.querySelector("#withdrawal-form").reset();
  document.querySelector("#withdrawal-status").textContent = "";
  document.querySelector("#modal-title").textContent = title;
  document.querySelector("#modal-text").textContent = message;
  document.querySelector("#modal-icon").textContent = icon;
  const modal = document.querySelector("#modal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  modal.querySelector(".modal-close").focus();
}

function showWithdrawalModal() {
  showModal(t("modalWithdrawTitle"), t("modalWithdrawText"), "↗");
  activeModal = "withdrawal";
  document.querySelector("#withdrawal-confirm").hidden = true;
  document.querySelector("#withdrawal-form").hidden = false;
  document.querySelector("#withdrawal-address").focus();
}

function closeModal() {
  const modal = document.querySelector("#modal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  activeModal = null;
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

function renderServers(filter = "all") {
  const list = document.querySelector("#catalog-list");
  const available = computers.filter((computer) => filter === "all" || computer.filter === filter);
  list.replaceChildren(...available.map((server) => {
    const card = document.createElement("article");
    card.className = `catalog-card ${server.color}`;
    card.innerHTML = `
      <div class="machine-art ${server.color}" aria-hidden="true">
        <div class="machine"><span class="machine-light"></span><span class="machine-light"></span><span class="machine-light"></span></div>
      </div>
      <div class="catalog-body">
        <span class="catalog-type">${server.filter === "budget" ? t("budgetPcs") : t("advanced")}</span>
        <h3>${t("gpuPcPrefix")} ${server.model}</h3>
        <p class="catalog-desc">${server.description[currentLanguage]}</p>
        <div class="catalog-specs">
          <span>${t("gpu")}: ${formatSpec(server.gpu)}</span>
          <span>${t("cpu")}: ${server.cpu}</span>
          <span>${t("ram")}: ${formatSpec(server.ram)}</span>
          <span>${t("storage")}: ${formatSpec(server.storage)}</span>
          <span>${t("power")}: ${formatSpec(server.power)}</span>
        </div>
        <div class="profit-estimate">
          <span>${t("dailyProfit")}</span>
          <strong>${t("profitabilityUnavailable")}</strong>
        </div>
        <div class="catalog-price-row">
          <span class="catalog-price">${server.price} <small>TON ${t("monthly")}</small></span>
          <button class="primary-button rent-button" data-action="rent" data-server="${server.id}">${t("rent")}</button>
        </div>
      </div>`;
    return card;
  }));
}

async function copyReferral() {
  const link = document.querySelector("#referral-link").textContent;
  try {
    await navigator.clipboard.writeText(`https://${link}`);
    showToast(t("toastCopy"));
  } catch {
    showToast(t("toastCopyFailed"));
  }
}

document.querySelector("#language-select").addEventListener("change", (event) => {
  applyLanguage(event.target.value);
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
      chip.classList.toggle("selected", chip.dataset.filter === activeFilter);
    });
    renderServers(activeFilter);
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const action = actionButton.dataset.action;

  if (action === "close-modal") closeModal();
  if (action === "rent") {
    const computer = computers.find((item) => item.id === actionButton.dataset.server);
    if (computer) showModal(t("modalRentTitle"), t("serverPaymentUnavailable"), "⌁");
  }
  if (action === "withdraw") showWithdrawalModal();
  if (action === "wallet") showModal(t("modalWalletTitle"), t("modalWalletText"), "₮");
  if (action === "support") showModal(t("modalSupportTitle"), t("modalSupportText"), "?");
  if (action === "logout") showToast(t("toastLogout"));
  if (action === "copy") void copyReferral();
});

document.querySelector("#withdrawal-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const amount = Number(form.elements.amount.value);
  const address = form.elements.address.value.trim();
  const status = document.querySelector("#withdrawal-status");
  withdrawalStatusKey = "";
  status.textContent = "";

  if (!Number.isFinite(amount) || amount < 15) {
    withdrawalStatusKey = "withdrawalMinimumError";
    status.textContent = t(withdrawalStatusKey);
    form.elements.amount.focus();
    return;
  }

  const isTonAddress = /^(?:-?\d+:[0-9a-fA-F]{64}|[A-Za-z0-9+/_-]{48}={0,2})$/.test(address);
  if (!isTonAddress) {
    withdrawalStatusKey = "withdrawalAddressError";
    status.textContent = t(withdrawalStatusKey);
    form.elements.address.focus();
    return;
  }

  withdrawalStatusKey = "withdrawalNotSent";
  status.textContent = t(withdrawalStatusKey);
});

document.querySelector("#withdrawal-form").addEventListener("input", () => {
  withdrawalStatusKey = "";
  document.querySelector("#withdrawal-status").textContent = "";
});

document.querySelector("#modal").addEventListener("click", (event) => {
  if (event.target.id === "modal") closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

applyLanguage("ru");

if (window.Telegram?.WebApp) {
  window.Telegram.WebApp.ready();
  window.Telegram.WebApp.expand();
}
