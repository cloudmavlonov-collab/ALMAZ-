export type Lang = "ru" | "tg";

export type ProductCategory = "diamonds" | "passes" | "accounts" | "bundles";
export type CategoryFilter = "all" | ProductCategory;

export type LocalText = { ru: string; tg: string };

export type BadgeKind = "hit" | "sale" | "rare" | "new";

export interface Product {
  id: string;
  category: ProductCategory;
  image: string;
  imagePosition?: string;
  price: number;
  oldPrice?: number;
  amount?: string;
  badge?: BadgeKind;
  featured?: boolean;
  needsPlayerId: boolean;
  popularity: number;
  title: LocalText;
  subtitle: LocalText;
  description: LocalText;
  perks: { ru: string[]; tg: string[] };
}

export const CATEGORIES: { id: CategoryFilter; label: LocalText }[] = [
  { id: "all", label: { ru: "Все товары", tg: "Ҳама молҳо" } },
  { id: "diamonds", label: { ru: "Алмазы", tg: "Алмосҳо" } },
  { id: "passes", label: { ru: "Пропуска и подписки", tg: "Равонак ва обунаҳо" } },
  { id: "accounts", label: { ru: "Аккаунты", tg: "Ҳисобҳо" } },
  { id: "bundles", label: { ru: "Наборы и скины", tg: "Маҷмӯа ва скинҳо" } },
];

export const REGIONS: { code: string; label: LocalText }[] = [
  { code: "cis", label: { ru: "Россия / СНГ", tg: "Русия / СОИҲДУ" } },
  { code: "eu", label: { ru: "Европа", tg: "Аврупо" } },
  { code: "br", label: { ru: "Бразилия", tg: "Бразилия" } },
  { code: "na", label: { ru: "Северная Америка", tg: "Амрикои Шимолӣ" } },
  { code: "sea", label: { ru: "Юго-Восточная Азия", tg: "Азияи Ҷанубу-Шарқӣ" } },
];

export type PaymentMethodId = "alif" | "dc" | "eskhata" | "card";

export const PAYMENT_METHODS: {
  id: PaymentMethodId;
  name: string;
  note: LocalText;
}[] = [
  {
    id: "alif",
    name: "Alif Mobi",
    note: {
      ru: "Перевод через кошелёк Alif — самый быстрый способ",
      tg: "Интиқол тавассути ҳамён Alif — тарзи хеле зуд",
    },
  },
  {
    id: "dc",
    name: "Dushanbe City",
    note: {
      ru: "Оплата через приложение Dushanbe City",
      tg: "Пардохт дар барномаи Dushanbe City",
    },
  },
  {
    id: "eskhata",
    name: "Бонки Эсхата",
    note: {
      ru: "Перевод через приложение Эсхата",
      tg: "Интиқол тавассути барномаи Эсхата",
    },
  },
  {
    id: "card",
    name: "Карта Visa / Mastercard",
    note: {
      ru: "Банковские карты РТ и международные карты",
      tg: "Кортҳои бонкии Тоҷикистон ва байналмилалӣ",
    },
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "d110",
    category: "diamonds",
    image: "/images/diamonds-100.webp",
    price: 10,
    amount: "110",
    needsPlayerId: true,
    popularity: 8,
    title: { ru: "110 Алмазов", tg: "110 Алмос" },
    subtitle: { ru: "100 + 10 бонусом • по Player ID", tg: "100 + 10 бонус • бо Player ID" },
    description: {
      ru: "Быстрое пополнение Free Fire на ваш Player ID. Пароль от аккаунта не нужен — достаточно указать цифровой ID из профиля игры.",
      tg: "Пур кардани зуд Free Fire ба Player ID-и шумо. Рамзи ҳисоб лозим нест — танҳо ID-и рақамии профил дар бозӣ кифоя аст.",
    },
    perks: {
      ru: ["Выдача на ваш Player ID без входа в аккаунт", "Подходит для любого сервера", "Участвует в акциях с событиями"],
      tg: ["Ирсол ба Player ID бе даромад ба ҳисоб", "Барои ҳама серверҳо мувофиқ аст", "Дар чорабиниҳои бозӣ иштирок мекунад"],
    },
  },
  {
    id: "d341",
    category: "diamonds",
    image: "/images/diamonds-310.webp",
    price: 29,
    oldPrice: 35,
    amount: "341",
    badge: "hit",
    featured: true,
    needsPlayerId: true,
    popularity: 10,
    title: { ru: "341 Алмаз", tg: "341 Алмос" },
    subtitle: { ru: "310 + 31 бонусом • хит продаж", tg: "310 + 31 бонус • хит дар байни бозингарон" },
    description: {
      ru: "Самый популярный пакет среди игроков: выгодная цена за алмаз и мгновенная отправка на Player ID. Хватит на пропуск или вращения рулетки.",
      tg: "Машҳуртарин маҷмӯа дар байни бозингарон: нархи манфиатнок ва фиристодани зуд ба Player ID. Барои равонак ё рулетка кифоя аст.",
    },
    perks: {
      ru: ["Бонус +31 алмаз уже включён в цену", "Без пароля и привязки почты", "Можно применить промокод ALMAZ10"],
      tg: ["Бонуси +31 алмос дар нарх ҳисоб шудааст", "Бе парол ва почтаи пайвастшуда", "Бо промокод ALMAZ10 арзон мешавад"],
    },
  },
  {
    id: "d1166",
    category: "diamonds",
    image: "/images/diamonds-elite.webp",
    price: 89,
    oldPrice: 99,
    amount: "1 166",
    badge: "sale",
    needsPlayerId: true,
    popularity: 9,
    title: { ru: "1 166 Алмазов", tg: "1 166 Алмос" },
    subtitle: { ru: "1060 + 106 бонусом • выгодно", tg: "1060 + 106 бонус • манфиатнок" },
    description: {
      ru: "Оптимальный набор для коллекционеров и сетов: большой запас алмазов по сниженной цене. Пополнение строго на указанный ID.",
      tg: "Маҷмӯаи беҳтарин барои хариди костюм ва скинҳо: захираи калони алмос бо нархи пасттар. Танҳо ба ID-и дурӯст мефиристед.",
    },
    perks: {
      ru: ["Скидка на крупный пакет", "Отправка в течение 1–10 минут после оплаты", "Проверка статуса по коду заказа"],
      tg: ["Арзиш барои маҷмӯаи калон", "Фиристодан дар 1–10 дақиқа пас аз пардохт", "Санҷиши ҳолат бо рақами фармоиш"],
    },
  },
  {
    id: "d6160",
    category: "diamonds",
    image: "/images/diamonds-mega.webp",
    price: 429,
    oldPrice: 499,
    amount: "6 160",
    badge: "rare",
    needsPlayerId: true,
    popularity: 7,
    title: { ru: "6 160 Алмазов", tg: "6 160 Алмос" },
    subtitle: { ru: "5600 + 560 бонусом • максимум", tg: "5600 + 560 бонус • ҳадди баланд" },
    description: {
      ru: "Тяжёлый сейф для топовых сетов, Evo-оружия и крупных лутбокс-событий. Максимальная выгода на большой объём.",
      tg: "Хазина барои костюмҳои сардтарин, Evo-skin ва лутбоксҳои калон. Манфиати максималӣ дар ҳаҷми калон.",
    },
    perks: {
      ru: ["+560 алмазов бонусом", "Персональное сопровождение заказа", "Скидка по промокоду ALMAZ10"],
      tg: ["+560 алмос бонус", "Ҳамроҳии фармоиш дар ҳар марҳила", "Тахфиф бо промокод ALMAZ10"],
    },
  },
  {
    id: "booyah",
    category: "passes",
    image: "/images/booyah-pass.webp",
    price: 42,
    amount: "PASS",
    badge: "new",
    needsPlayerId: true,
    popularity: 9,
    title: { ru: "Booyah Pass • Премиум", tg: "Booyah Pass • Premium" },
    subtitle: { ru: "Премиум-пропуск текущего сезона", tg: "Равонаки премиум дар мавсими ҳозир" },
    description: {
      ru: "Активация платного Booyah Pass на ваш аккаунт. Все награды сезона, эксклюзивные наборы, эмоции и баннеры станут доступны сразу.",
      tg: "Фаъол кардани Booyah Pass-и пулакӣ дар ҳисоби шумо. Ҳама мукофотҳои мавсим, маҷмӯаҳои хос ва эмосияҳо фавран дастрас мешаванд.",
    },
    perks: {
      ru: ["Премиум-доступ к наградам сезона", "Не нужен вход в ваш аккаунт", "Успейте забрать до конца сезона"],
      tg: ["Дастрасии премиум ба мукофотҳо", "Даромад ба ҳисоб лозим нест", "Дар муддати мавсим фаъол мешавад"],
    },
  },
  {
    id: "weekly",
    category: "passes",
    image: "/images/membership.webp",
    price: 19,
    amount: "7 дн",
    needsPlayerId: true,
    popularity: 8,
    title: { ru: "Подписка на 7 дней", tg: "Обуна ба 7 рӯз" },
    subtitle: { ru: "Ежедневные алмазы и награды", tg: "Алмос ва мукофоти ҳаррӯза" },
    description: {
      ru: "Еженедельная карта подписки: мгновенное начисление алмазов при активации и ежедневные награды в течение 7 дней.",
      tg: "Корти обунаи ҳафтаина: гирифтани фаврии алмос дар вақти фаъолшавӣ ва мукофотҳо дар муддати 7 рӯз.",
    },
    perks: {
      ru: ["Мгновенный бонус при активации", "7 дней ежедневных наград", "Активируется на любом Player ID"],
      tg: ["Бонуси фаврӣ дар вақти фаъолшавӣ", "7 рӯз мукофоти ҳаррӯза", "Барои ҳар Player ID фаъол мешавад"],
    },
  },
  {
    id: "acc-shadow",
    category: "accounts",
    image: "/images/account-shadow.webp",
    imagePosition: "center 18%",
    price: 185,
    badge: "hit",
    needsPlayerId: false,
    popularity: 8,
    title: { ru: "Аккаунт SHADOW", tg: "Ҳисоб SHADOW" },
    subtitle: { ru: "Ранг Мастер • 48 скинов • смена почты", tg: "Ранг Master • 48 скин • ивази почта" },
    description: {
      ru: "Прокачанный аккаунт с набором редких масок, рюкзаков и оружия. Полная передача данных с возможностью сменить почту и пароль.",
      tg: "Ҳисоби хуб омода бо маска, рюкзак ва силоҳҳои нодир. Маълумот пурра дода мешавад, почта ва паролро иваз кардан мумкин аст.",
    },
    perks: {
      ru: ["Полная смена почты и пароля", "Редкие наборы и эмоции в инвентаре", "Проверка аккаунта перед передачей"],
      tg: ["Иваз кардани пурраи почта ва парол", "Маҷмӯаҳои нодир дар инвентар", "Санҷиши ҳисоб пеш аз супоридан"],
    },
  },
  {
    id: "acc-legend",
    category: "accounts",
    image: "/images/account-legend.webp",
    imagePosition: "center 15%",
    price: 460,
    oldPrice: 520,
    badge: "rare",
    needsPlayerId: false,
    popularity: 7,
    title: { ru: "Аккаунт LEGEND", tg: "Ҳисоб LEGEND" },
    subtitle: { ru: "Ранг Grandmaster • Evo-скины", tg: "Ранг Grandmaster • Evo-скинҳо" },
    description: {
      ru: "Коллекционный аккаунт высокого ранга с Evo-оружием, ограниченными сетами и редкими эмоциями. Один владелец, чистая история.",
      tg: "Ҳисоби коллексионерии ранги баланд бо Evo-силоҳ, маҷмӯаҳои маҳдуд ва эмосияҳои нодир. Як соҳиб, таърихи тоза.",
    },
    perks: {
      ru: ["Evo-оружие в коллекции", "Высокий рейтинг и личные достижения", "Полная смена данных и привязок"],
      tg: ["Evo-силоҳ дар маҷмӯа", "Рейтинги баланд ва бурдҳо", "Иваз кардани пурраи маълумот ва почта"],
    },
  },
  {
    id: "skin-evo",
    category: "bundles",
    image: "/images/evo-weapon.webp",
    price: 115,
    badge: "hit",
    needsPlayerId: true,
    popularity: 9,
    title: { ru: "Evo-скин «Алая Дракон»", tg: "Evo-скин «Дракони Сурх»" },
    subtitle: { ru: "Коллекционная серия • выдача на ID", tg: "Коллексия • ирсол ба Player ID" },
    description: {
      ru: "Огненный Evo-скин с кримсоновыми чешуйками и золотой гравировкой. Передача через внутриигровой центр событий на ваш Player ID.",
      tg: "Evo-скин дар дараҷаи оташ бо заррин-гравюра. Фиристодан тавассути маркази чорабиниҳои бозӣ ба Player ID-и шумо.",
    },
    perks: {
      ru: ["Эффектный внешний вид в бою", "Пополняется уровень оружия в игре", "Выдача без пароля от аккаунта"],
      tg: ["Намоиши пурқувват дар бозӣ", "Сатҳи силоҳ дар бозӣ боло меравад", "Ирсол бе пароли ҳисоб"],
    },
  },
  {
    id: "set-street",
    category: "bundles",
    image: "/images/hiphop-set.webp",
    price: 65,
    oldPrice: 80,
    badge: "sale",
    needsPlayerId: true,
    popularity: 7,
    title: { ru: "Сет «Уличный стиль»", tg: "Маҷмӯа «Услуби кӯча»" },
    subtitle: { ru: "Куртка • штаны • кроссовки", tg: "Курта • шим • кроссовка" },
    description: {
      ru: "Легендарный уличный образ в красно-чёрной гамме: яркий пуховик, карго и кеды. Внешний вид, который узнают в лобби.",
      tg: "Намоиши маъруф дар ранги сурх ва сиёҳ: куртаи зебо, шим ва кроссовка. Дар лобби ҳама шуморо мешиносанд.",
    },
    perks: {
      ru: ["Готовый комплект из 3 предметов", "Подарочная отправка по ID", "Отличный подарок другу"],
      tg: ["Маҷмӯа аз 3 дона дар як пакет", "Фиристодан ҳамчун туҳфа ба ID", "Туҳфаи олӣ барои дӯст"],
    },
  },
  {
    id: "crate-drop",
    category: "bundles",
    image: "/images/loot-crate.webp",
    price: 24,
    amount: "x5",
    needsPlayerId: true,
    popularity: 6,
    title: { ru: "Ящик снабжения ×5", tg: "Қуттии таъминот ×5" },
    subtitle: { ru: "5 лутбоксов на удачу", tg: "5 лутбокс барои хушбахтӣ" },
    description: {
      ru: "Пять тематических ящиков снабжения с шансом выбить постоянные сеты, рюкзаки и титулы. Открываются прямо в вашем инвентаре.",
      tg: "Панҷ қуттии мавзӯъдор бо имконияти барор кардани маҷмӯаҳо, рюкзак ва унвонҳо. Дар инвентари худ шумо мегустаред.",
    },
    perks: {
      ru: ["5 ящиков на один Player ID", "Шанс на редкие постоянные предметы", "Открываете сами в игре"],
      tg: ["5 қуттӣ ба як Player ID", "Шанси барор кардани предметҳои нодир", "Худатон дар бозӣ мегустаред"],
    },
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export type OrderStatus =
  | "new"
  | "awaiting_payment"
  | "processing"
  | "completed"
  | "cancelled";

export const ORDER_STATUS_LABELS: Record<OrderStatus, LocalText> = {
  new: { ru: "Новый заказ", tg: "Фармоиши нав" },
  awaiting_payment: { ru: "Ожидает оплаты", tg: "Интизори пардохт" },
  processing: { ru: "В обработке", tg: "Дар коркард" },
  completed: { ru: "Выполнен", tg: "Иҷро шуд" },
  cancelled: { ru: "Отменён", tg: "Бекор шуд" },
};
