import { desc, eq, inArray, sql, notInArray } from "drizzle-orm";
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

export async function listOrdersByUser(userId: string): Promise<OrderWithItems[]> {
  const rows = await getDb()
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt), desc(orders.id))
    .limit(50);
  return attachItems(rows);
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

// Sample texts that earlier versions inserted into an empty table. No customer
// wrote them, so they are never shown or counted.
const SAMPLE_TEXTS = [
  "Заказал 341 алмаз через Alif Mobi. После оплаты пришли на ID буквально за 5 минут. Промокод ALMAZ10 реально работает.",
  "Боялся впервые покупать тут, но пароль не спрашивали — только ID. Booyah Pass активировали чисто, всё пришло.",
  "Покупала сет «Уличный стиль» в подарок другу. Менеджер помог с сервером, подарок пришёл без проблем.",
  "Взял подписку на 7 дней — алмазы упали сразу, потом ежедневные награды приходили. Удобно платить через Dushanbe City.",
];

const realReview = notInArray(reviews.text, SAMPLE_TEXTS);

export async function listReviews(limit: number) {
  const db = getDb();
  const items = await db.select().from(reviews).where(realReview).orderBy(desc(reviews.id)).limit(limit);
  const [stats] = await db
    .select({ total: sql<number>`count(*)`, average: sql<number>`coalesce(avg(${reviews.rating}), 0)` })
    .from(reviews)
    .where(realReview);
  return { items, total: Number(stats.total), average: Number(stats.average) };
}

export async function insertReview(input: {
  author: string;
  rating: number;
  text: string;
  tag?: string | null;
}): Promise<Review> {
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
