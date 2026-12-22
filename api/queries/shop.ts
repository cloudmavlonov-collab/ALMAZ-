import { desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "./connection";
import {
  orders,
  orderItems,
  reviews,
  type Order,
  type OrderItem,
  type OrderStatus,
  type Review,
} from "@db/schema";

export type OrderWithItems = Order & { items: OrderItem[] };

export type NewOrderInput = {
  code: string;
  playerId: string | null;
  region: string | null;
  contact: string;
  paymentMethod: string;
  promoCode: string | null;
  subtotal: number;
  discount: number;
  total: number;
  userId?: string | null;
};

export type NewOrderLine = {
  productId: string;
  titleRu: string;
  titleTg: string;
  unitPrice: number;
  qty: number;
};

async function attachItems(rows: Order[]): Promise<OrderWithItems[]> {
  if (rows.length === 0) return [];
  const db = getDb();
  const ids = rows.map((r) => r.id);
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, ids));
  return rows.map((order) => ({
    ...order,
    items: items.filter((it) => it.orderId === order.id),
  }));
}

export async function insertOrder(
  data: NewOrderInput,
  lines: NewOrderLine[],
): Promise<OrderWithItems> {
  const db = getDb();
  const orderId = await db.transaction(async (tx) => {
    const inserted = await tx.insert(orders).values(data).$returningId();
    const id = inserted[0].id;
    await tx.insert(orderItems).values(
      lines.map((line) => ({
        orderId: id,
        ...line,
      })),
    );
    return id;
  });

  const found = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  const result = await attachItems(found);
  return result[0];
}

export async function findOrderByCode(code: string): Promise<OrderWithItems | null> {
  const db = getDb();
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.code, code.trim().toUpperCase()))
    .limit(1);
  const withItems = await attachItems(rows);
  return withItems[0] ?? null;
}

export async function listAllOrders(): Promise<OrderWithItems[]> {
  const db = getDb();
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt), desc(orders.id)).limit(300);
  return attachItems(rows);
}

export async function addItemDelivered(itemId: number): Promise<void> {
  await getDb()
    .update(orderItems)
    .set({ delivered: sql`${orderItems.delivered} + 1` })
    .where(eq(orderItems.id, itemId));
}

export async function updateOrderStatusById(
  orderId: number,
  status: OrderStatus,
): Promise<OrderWithItems | null> {
  const db = getDb();
  await db.update(orders).set({ status }).where(eq(orders.id, orderId));
  const rows = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  const withItems = await attachItems(rows);
  return withItems[0] ?? null;
}

const DEFAULT_REVIEWS = [
  {
    author: "Sherali_99",
    rating: 5,
    text: "Заказал 341 алмаз через Alif Mobi. После оплаты пришли на ID буквально за 5 минут. Промокод ALMAZ10 реально работает.",
    tag: "341 алмаз",
  },
  {
    author: "Jaloliddin",
    rating: 5,
    text: "Боялся впервые покупать тут, но пароль не спрашивали — только ID. Booyah Pass активировали чисто, всё пришло.",
    tag: "Booyah Pass",
  },
  {
    author: "Rukhshona",
    rating: 5,
    text: "Покупала сет «Уличный стиль» в подарок другу. Менеджер помог с сервером, подарок пришёл без проблем.",
    tag: "Сет «Уличный стиль»",
  },
  {
    author: "Farhod_FF",
    rating: 5,
    text: "Взял подписку на 7 дней — алмазы упали сразу, потом ежедневные награды приходили. Удобно платить через Dushanbe City.",
    tag: "Подписка на 7 дней",
  },
];

let seedPromise: Promise<void> | null = null;

async function seedReviewsOnce(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const db = getDb();
      const existing = await db.select({ id: reviews.id }).from(reviews).limit(1);
      if (existing.length === 0) {
        await db.insert(reviews).values(DEFAULT_REVIEWS);
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

export async function listReviews(): Promise<Review[]> {
  await seedReviewsOnce();
  const db = getDb();
  return db.select().from(reviews).orderBy(desc(reviews.id)).limit(24);
}

export async function insertReview(input: {
  author: string;
  rating: number;
  text: string;
  tag?: string | null;
}): Promise<Review> {
  await seedReviewsOnce();
  const db = getDb();
  const inserted = await db.insert(reviews).values({
    author: input.author,
    rating: input.rating,
    text: input.text,
    tag: input.tag ?? null,
  }).$returningId();
  const rows = await db
    .select()
    .from(reviews)
    .where(eq(reviews.id, inserted[0].id))
    .limit(1);
  return rows[0];
}
