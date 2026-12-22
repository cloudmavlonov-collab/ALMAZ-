export type Lang = "ru" | "tg";

export type ProductCategory = "diamonds" | "vouchers" | "levelup";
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

export const CATEGORIES: { id: ProductCategory; label: LocalText }[] = [
  { id: "diamonds", label: { ru: "Алмазы", tg: "Алмосҳо" } },
  { id: "vouchers", label: { ru: "Ваучеры", tg: "Ваучерҳо" } },
  { id: "levelup", label: { ru: "Прокачка", tg: "Прокачка" } },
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
    id: "d100",
    category: "diamonds",
    image: "/images/d1.svg",
    price: 8.95,
    amount: "100 +10",
    needsPlayerId: true,
    popularity: 10,
    title: {"ru": "100 Алмазов", "tg": "100 Алмос"},
    subtitle: {"ru": "+10 в подарок • всего 110", "tg": "+10 туҳфа • ҳамагӣ 110"},
    description: {"ru": "Пополнение Free Fire на ваш Player ID: 100 алмазов и бонус +10 (10%). Пароль от аккаунта не нужен.", "tg": "Пур кардани Free Fire ба Player ID-и шумо: 100 алмос ва бонуси +10 (10%). Рамзи ҳисоб лозим нест."},
    perks: {"ru": ["Бонус +10 алмазов включён", "Выдача на Player ID без входа в аккаунт", "Статус заказа — по коду"], "tg": ["Бонуси +10 алмос дохил аст", "Ирсол ба Player ID бе даромад ба ҳисоб", "Ҳолати фармоиш — бо рамз"]},
  },
  {
    id: "d310",
    category: "diamonds",
    image: "/images/d2.svg",
    price: 26.5,
    amount: "310 +31",
    badge: "hit",
    needsPlayerId: true,
    popularity: 11,
    title: {"ru": "310 Алмазов", "tg": "310 Алмос"},
    subtitle: {"ru": "+31 в подарок • всего 341", "tg": "+31 туҳфа • ҳамагӣ 341"},
    description: {"ru": "Пополнение Free Fire на ваш Player ID: 310 алмазов и бонус +31 (10%). Пароль от аккаунта не нужен.", "tg": "Пур кардани Free Fire ба Player ID-и шумо: 310 алмос ва бонуси +31 (10%). Рамзи ҳисоб лозим нест."},
    perks: {"ru": ["Бонус +31 алмазов включён", "Выдача на Player ID без входа в аккаунт", "Статус заказа — по коду"], "tg": ["Бонуси +31 алмос дохил аст", "Ирсол ба Player ID бе даромад ба ҳисоб", "Ҳолати фармоиш — бо рамз"]},
  },
  {
    id: "d520",
    category: "diamonds",
    image: "/images/d3.svg",
    price: 44.5,
    amount: "520 +52",
    needsPlayerId: true,
    popularity: 8,
    title: {"ru": "520 Алмазов", "tg": "520 Алмос"},
    subtitle: {"ru": "+52 в подарок • всего 572", "tg": "+52 туҳфа • ҳамагӣ 572"},
    description: {"ru": "Пополнение Free Fire на ваш Player ID: 520 алмазов и бонус +52 (10%). Пароль от аккаунта не нужен.", "tg": "Пур кардани Free Fire ба Player ID-и шумо: 520 алмос ва бонуси +52 (10%). Рамзи ҳисоб лозим нест."},
    perks: {"ru": ["Бонус +52 алмазов включён", "Выдача на Player ID без входа в аккаунт", "Статус заказа — по коду"], "tg": ["Бонуси +52 алмос дохил аст", "Ирсол ба Player ID бе даромад ба ҳисоб", "Ҳолати фармоиш — бо рамз"]},
  },
  {
    id: "d1060",
    category: "diamonds",
    image: "/images/d4.svg",
    price: 84,
    amount: "1060 +106",
    needsPlayerId: true,
    popularity: 7,
    title: {"ru": "1060 Алмазов", "tg": "1060 Алмос"},
    subtitle: {"ru": "+106 в подарок • всего 1166", "tg": "+106 туҳфа • ҳамагӣ 1166"},
    description: {"ru": "Пополнение Free Fire на ваш Player ID: 1060 алмазов и бонус +106 (10%). Пароль от аккаунта не нужен.", "tg": "Пур кардани Free Fire ба Player ID-и шумо: 1060 алмос ва бонуси +106 (10%). Рамзи ҳисоб лозим нест."},
    perks: {"ru": ["Бонус +106 алмазов включён", "Выдача на Player ID без входа в аккаунт", "Статус заказа — по коду"], "tg": ["Бонуси +106 алмос дохил аст", "Ирсол ба Player ID бе даромад ба ҳисоб", "Ҳолати фармоиш — бо рамз"]},
  },
  {
    id: "d2180",
    category: "diamonds",
    image: "/images/d5.svg",
    price: 169.5,
    amount: "2180 +218",
    needsPlayerId: true,
    popularity: 6,
    title: {"ru": "2180 Алмазов", "tg": "2180 Алмос"},
    subtitle: {"ru": "+218 в подарок • всего 2398", "tg": "+218 туҳфа • ҳамагӣ 2398"},
    description: {"ru": "Пополнение Free Fire на ваш Player ID: 2180 алмазов и бонус +218 (10%). Пароль от аккаунта не нужен.", "tg": "Пур кардани Free Fire ба Player ID-и шумо: 2180 алмос ва бонуси +218 (10%). Рамзи ҳисоб лозим нест."},
    perks: {"ru": ["Бонус +218 алмазов включён", "Выдача на Player ID без входа в аккаунт", "Статус заказа — по коду"], "tg": ["Бонуси +218 алмос дохил аст", "Ирсол ба Player ID бе даромад ба ҳисоб", "Ҳолати фармоиш — бо рамз"]},
  },
  {
    id: "d5600",
    category: "diamonds",
    image: "/images/d6.svg",
    price: 411,
    amount: "5600 +560",
    needsPlayerId: true,
    popularity: 5,
    title: {"ru": "5600 Алмазов", "tg": "5600 Алмос"},
    subtitle: {"ru": "+560 в подарок • всего 6160", "tg": "+560 туҳфа • ҳамагӣ 6160"},
    description: {"ru": "Пополнение Free Fire на ваш Player ID: 5600 алмазов и бонус +560 (10%). Пароль от аккаунта не нужен.", "tg": "Пур кардани Free Fire ба Player ID-и шумо: 5600 алмос ва бонуси +560 (10%). Рамзи ҳисоб лозим нест."},
    perks: {"ru": ["Бонус +560 алмазов включён", "Выдача на Player ID без входа в аккаунт", "Статус заказа — по коду"], "tg": ["Бонуси +560 алмос дохил аст", "Ирсол ба Player ID бе даромад ба ҳисоб", "Ҳолати фармоиш — бо рамз"]},
  },
  {
    id: "v-week-lite",
    category: "vouchers",
    image: "/images/v-lite.svg",
    price: 4.5,
    needsPlayerId: true,
    popularity: 5,
    title: {"ru": "Недельный ваучер Lite", "tg": "Ҳафтаинаи Lite"},
    subtitle: {"ru": "90 алмазов за 7 дн.", "tg": "90 алмос барои 7 рӯз"},
    description: {"ru": "Игра выдаёт ваучер не каждому аккаунту. Перед покупкой проверьте в игре, доступен ли он вам.", "tg": "Бозӣ ваучерро ба ҳамаи ҳисобҳо намедиҳад. Пеш аз харид дар бозӣ санҷед, ки он барои шумо дастрас аст."},
    perks: {"ru": ["Выдача на ваш Player ID", "Алмазы приходят в течение срока действия", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Алмосҳо дар давоми мӯҳлат мерасанд", "Дастрасиро дар бозӣ санҷед"]},
  },
  {
    id: "v-week",
    category: "vouchers",
    image: "/images/v-week.svg",
    price: 16.9,
    needsPlayerId: true,
    popularity: 4,
    title: {"ru": "Ваучер на неделю", "tg": "Ваучер барои ҳафта"},
    subtitle: {"ru": "450 алмазов за 7 дн.", "tg": "450 алмос барои 7 рӯз"},
    description: {"ru": "Игра выдаёт ваучер не каждому аккаунту. Перед покупкой проверьте в игре, доступен ли он вам.", "tg": "Бозӣ ваучерро ба ҳамаи ҳисобҳо намедиҳад. Пеш аз харид дар бозӣ санҷед, ки он барои шумо дастрас аст."},
    perks: {"ru": ["Выдача на ваш Player ID", "Алмазы приходят в течение срока действия", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Алмосҳо дар давоми мӯҳлат мерасанд", "Дастрасиро дар бозӣ санҷед"]},
  },
  {
    id: "v-month",
    category: "vouchers",
    image: "/images/v-month.svg",
    price: 61.5,
    needsPlayerId: true,
    popularity: 3,
    title: {"ru": "Ваучер на месяц", "tg": "Ваучер барои моҳ"},
    subtitle: {"ru": "2600 алмазов за 30 дн.", "tg": "2600 алмос барои 30 рӯз"},
    description: {"ru": "Игра выдаёт ваучер не каждому аккаунту. Перед покупкой проверьте в игре, доступен ли он вам.", "tg": "Бозӣ ваучерро ба ҳамаи ҳисобҳо намедиҳад. Пеш аз харид дар бозӣ санҷед, ки он барои шумо дастрас аст."},
    perks: {"ru": ["Выдача на ваш Player ID", "Алмазы приходят в течение срока действия", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Алмосҳо дар давоми мӯҳлат мерасанд", "Дастрасиро дар бозӣ санҷед"]},
  },
  {
    id: "lv6",
    category: "levelup",
    image: "/images/lv6.svg",
    price: 4,
    needsPlayerId: true,
    popularity: 5,
    title: {"ru": "Уровень 6", "tg": "Сатҳи 6"},
    subtitle: {"ru": "Пропуск прокачки до 6 уровня", "tg": "Равонаки сатҳ то 6"},
    description: {"ru": "Игра даёт это не каждому аккаунту. Перед покупкой проверьте в игре.", "tg": "Бозӣ инро ба ҳар ҳисоб намедиҳад. Пеш аз харид дар бозӣ санҷед."},
    perks: {"ru": ["Выдача на ваш Player ID", "Без пароля от аккаунта", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Бе рамзи ҳисоб", "Дастрасиро дар бозӣ санҷед"]},
  },
  {
    id: "lv10",
    category: "levelup",
    image: "/images/lv10.svg",
    price: 7,
    needsPlayerId: true,
    popularity: 4,
    title: {"ru": "Уровень 10", "tg": "Сатҳи 10"},
    subtitle: {"ru": "Пропуск прокачки до 10 уровня", "tg": "Равонаки сатҳ то 10"},
    description: {"ru": "Игра даёт это не каждому аккаунту. Перед покупкой проверьте в игре.", "tg": "Бозӣ инро ба ҳар ҳисоб намедиҳад. Пеш аз харид дар бозӣ санҷед."},
    perks: {"ru": ["Выдача на ваш Player ID", "Без пароля от аккаунта", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Бе рамзи ҳисоб", "Дастрасиро дар бозӣ санҷед"]},
  },
  {
    id: "lv15",
    category: "levelup",
    image: "/images/lv15.svg",
    price: 7,
    needsPlayerId: true,
    popularity: 3,
    title: {"ru": "Уровень 15", "tg": "Сатҳи 15"},
    subtitle: {"ru": "Пропуск прокачки до 15 уровня", "tg": "Равонаки сатҳ то 15"},
    description: {"ru": "Игра даёт это не каждому аккаунту. Перед покупкой проверьте в игре.", "tg": "Бозӣ инро ба ҳар ҳисоб намедиҳад. Пеш аз харид дар бозӣ санҷед."},
    perks: {"ru": ["Выдача на ваш Player ID", "Без пароля от аккаунта", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Бе рамзи ҳисоб", "Дастрасиро дар бозӣ санҷед"]},
  },
  {
    id: "lv20",
    category: "levelup",
    image: "/images/lv20.svg",
    price: 7,
    needsPlayerId: true,
    popularity: 2,
    title: {"ru": "Уровень 20", "tg": "Сатҳи 20"},
    subtitle: {"ru": "Пропуск прокачки до 20 уровня", "tg": "Равонаки сатҳ то 20"},
    description: {"ru": "Игра даёт это не каждому аккаунту. Перед покупкой проверьте в игре.", "tg": "Бозӣ инро ба ҳар ҳисоб намедиҳад. Пеш аз харид дар бозӣ санҷед."},
    perks: {"ru": ["Выдача на ваш Player ID", "Без пароля от аккаунта", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Бе рамзи ҳисоб", "Дастрасиро дар бозӣ санҷед"]},
  },
  {
    id: "lv25",
    category: "levelup",
    image: "/images/lv25.svg",
    price: 7,
    needsPlayerId: true,
    popularity: 1,
    title: {"ru": "Уровень 25", "tg": "Сатҳи 25"},
    subtitle: {"ru": "Пропуск прокачки до 25 уровня", "tg": "Равонаки сатҳ то 25"},
    description: {"ru": "Игра даёт это не каждому аккаунту. Перед покупкой проверьте в игре.", "tg": "Бозӣ инро ба ҳар ҳисоб намедиҳад. Пеш аз харид дар бозӣ санҷед."},
    perks: {"ru": ["Выдача на ваш Player ID", "Без пароля от аккаунта", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Бе рамзи ҳисоб", "Дастрасиро дар бозӣ санҷед"]},
  },
  {
    id: "lv30",
    category: "levelup",
    image: "/images/lv30.svg",
    price: 9.5,
    needsPlayerId: true,
    popularity: 0,
    title: {"ru": "Уровень 30", "tg": "Сатҳи 30"},
    subtitle: {"ru": "Пропуск прокачки до 30 уровня", "tg": "Равонаки сатҳ то 30"},
    description: {"ru": "Игра даёт это не каждому аккаунту. Перед покупкой проверьте в игре.", "tg": "Бозӣ инро ба ҳар ҳисоб намедиҳад. Пеш аз харид дар бозӣ санҷед."},
    perks: {"ru": ["Выдача на ваш Player ID", "Без пароля от аккаунта", "Проверьте доступность в игре"], "tg": ["Ирсол ба Player ID-и шумо", "Бе рамзи ҳисоб", "Дастрасиро дар бозӣ санҷед"]},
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
