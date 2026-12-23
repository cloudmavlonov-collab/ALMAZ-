import {
  mysqlTable,
  mysqlEnum,
  serial,
  bigint,
  varchar,
  int,
  decimal,
  timestamp,
  index,
} from "drizzle-orm/mysql-core";

export const ORDER_STATUSES = [
  "new",
  "awaiting_payment",
  "processing",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const orders = mysqlTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 20 }).notNull().unique(),
    playerId: varchar("player_id", { length: 32 }),
    region: varchar("region", { length: 32 }),
    contact: varchar("contact", { length: 160 }).notNull(),
    paymentMethod: varchar("payment_method", { length: 24 }).notNull(),
    promoCode: varchar("promo_code", { length: 32 }),
    subtotal: decimal("subtotal", { precision: 10, scale: 2, mode: "number" }).notNull(),
    discount: decimal("discount", { precision: 10, scale: 2, mode: "number" }).notNull().default(0),
    total: decimal("total", { precision: 10, scale: 2, mode: "number" }).notNull(),
    currency: varchar("currency", { length: 8 }).notNull().default("TJS"),
    status: mysqlEnum("status", ORDER_STATUSES).notNull().default("new"),
    comment: varchar("comment", { length: 600 }),
    userId: varchar("user_id", { length: 64 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => ({
    codeIdx: index("orders_code_idx").on(table.code),
    statusIdx: index("orders_status_idx").on(table.status),
  }),
);

export const orderItems = mysqlTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: bigint("order_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: varchar("product_id", { length: 64 }).notNull(),
    titleRu: varchar("title_ru", { length: 200 }).notNull(),
    titleTg: varchar("title_tg", { length: 200 }).notNull(),
    unitPrice: decimal("unit_price", { precision: 10, scale: 2, mode: "number" }).notNull(),
    qty: int("qty").notNull(),
    delivered: int("delivered").notNull().default(0),
  },
  (table) => ({
    orderIdx: index("order_items_order_idx").on(table.orderId),
  }),
);

export const reviews = mysqlTable("reviews", {
  id: serial("id").primaryKey(),
  author: varchar("author", { length: 80 }).notNull(),
  rating: int("rating").notNull(),
  text: varchar("text", { length: 600 }).notNull(),
  tag: varchar("tag", { length: 80 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Review = typeof reviews.$inferSelect;

export const paymentSettings = mysqlTable("payment_settings", {
  method: varchar("method", { length: 16 }).primaryKey(),
  account: varchar("account", { length: 160 }).notNull().default(""),
  holder: varchar("holder", { length: 160 }).notNull().default(""),
  note: varchar("note", { length: 500 }).notNull().default(""),
  enabled: int("enabled").notNull().default(1),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const users = mysqlTable("users", {
  id: varchar("id", { length: 64 }).primaryKey(),
  email: varchar("email", { length: 200 }).notNull(),
  name: varchar("name", { length: 200 }).notNull().default(""),
  picture: varchar("picture", { length: 500 }),
  passwordHash: varchar("password_hash", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at").notNull().defaultNow(),
});

export const chatMessages = mysqlTable(
  "chat_messages",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id", { length: 64 }).notNull(),
    fromAdmin: int("from_admin").notNull().default(0),
    text: varchar("text", { length: 1000 }).notNull(),
    readByAdmin: int("read_by_admin").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    userIdx: index("chat_user_idx").on(table.userId, table.id),
  }),
);

export type ChatMessage = typeof chatMessages.$inferSelect;
export type PaymentSetting = typeof paymentSettings.$inferSelect;
export type User = typeof users.$inferSelect;
