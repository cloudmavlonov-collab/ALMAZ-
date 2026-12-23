import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";
import { getDb } from "./connection";
import { chatMessages, paymentSettings, users, type ChatMessage, type PaymentSetting, type User } from "@db/schema";

export const PAYMENT_IDS = ["alif", "dc", "eskhata", "card"] as const;
export type PaymentId = (typeof PAYMENT_IDS)[number];

export type PaymentInfo = {
  method: string;
  account: string;
  holder: string;
  note: string;
  enabled: boolean;
};

function toInfo(row: PaymentSetting): PaymentInfo {
  return {
    method: row.method,
    account: row.account,
    holder: row.holder,
    note: row.note,
    enabled: row.enabled === 1,
  };
}

// Always returns one entry per known method; unset ones are enabled but empty,
// so the shop keeps working before the owner fills anything in.
export async function getPaymentInfos(): Promise<PaymentInfo[]> {
  const rows = await getDb().select().from(paymentSettings);
  return PAYMENT_IDS.map((id) => {
    const row = rows.find((r) => r.method === id);
    return row
      ? toInfo(row)
      : { method: id, account: "", holder: "", note: "", enabled: true };
  });
}

export async function savePaymentInfo(
  method: PaymentId,
  data: { account: string; holder: string; note: string; enabled: boolean },
): Promise<void> {
  const values = {
    method,
    account: data.account,
    holder: data.holder,
    note: data.note,
    enabled: data.enabled ? 1 : 0,
  };
  await getDb()
    .insert(paymentSettings)
    .values(values)
    .onDuplicateKeyUpdate({
      set: {
        account: values.account,
        holder: values.holder,
        note: values.note,
        enabled: values.enabled,
      },
    });
}

export async function upsertUser(input: {
  id: string;
  email: string;
  name: string;
  picture: string | null;
}): Promise<void> {
  await getDb()
    .insert(users)
    .values(input)
    .onDuplicateKeyUpdate({
      set: {
        email: input.email,
        name: input.name,
        picture: input.picture,
        lastLoginAt: new Date(),
      },
    });
}

export async function findUsersByIds(ids: string[]): Promise<User[]> {
  if (ids.length === 0) return [];
  return getDb().select().from(users).where(inArray(users.id, ids));
}

export async function countUsers(): Promise<number> {
  const rows = await getDb().select({ id: users.id }).from(users);
  return rows.length;
}

export async function getUserById(id: string): Promise<User | null> {
  const rows = await getDb().select().from(users).where(eq(users.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function findUserByLogin(login: string): Promise<User | null> {
  const rows = await getDb().select().from(users).where(eq(users.email, login)).limit(1);
  return rows[0] ?? null;
}

export async function createPasswordUser(input: {
  id: string;
  login: string;
  passwordHash: string;
}): Promise<void> {
  await getDb().insert(users).values({
    id: input.id,
    email: input.login,
    name: input.login,
    picture: null,
    passwordHash: input.passwordHash,
  });
}

export async function touchUser(id: string): Promise<void> {
  await getDb().update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, id));
}

export async function listUsers(): Promise<
  Array<{ id: string; email: string; name: string; method: "google" | "password"; createdAt: Date; lastLoginAt: Date }>
> {
  const rows = await getDb().select().from(users).orderBy(desc(users.createdAt)).limit(1000);
  return rows.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    method: u.passwordHash ? "password" : "google",
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt,
  }));
}

export async function addChatMessage(userId: string, fromAdmin: boolean, text: string): Promise<void> {
  await getDb().insert(chatMessages).values({
    userId,
    fromAdmin: fromAdmin ? 1 : 0,
    text,
    readByAdmin: fromAdmin ? 1 : 0,
  });
}

export async function listChat(userId: string, afterId = 0): Promise<ChatMessage[]> {
  return getDb()
    .select()
    .from(chatMessages)
    .where(and(eq(chatMessages.userId, userId), gt(chatMessages.id, afterId)))
    .orderBy(asc(chatMessages.id))
    .limit(300);
}

export async function markChatRead(userId: string): Promise<void> {
  await getDb()
    .update(chatMessages)
    .set({ readByAdmin: 1 })
    .where(and(eq(chatMessages.userId, userId), eq(chatMessages.fromAdmin, 0)));
}

export async function listChatThreads(): Promise<
  Array<{ userId: string; last: string; lastAt: Date; unread: number; fromAdmin: boolean }>
> {
  const db = getDb();
  const lastIds = await db
    .select({ userId: chatMessages.userId, lastId: sql<number>`MAX(${chatMessages.id})`, unread: sql<number>`SUM(CASE WHEN ${chatMessages.fromAdmin} = 0 AND ${chatMessages.readByAdmin} = 0 THEN 1 ELSE 0 END)` })
    .from(chatMessages)
    .groupBy(chatMessages.userId)
    .orderBy(desc(sql`MAX(${chatMessages.id})`))
    .limit(200);
  if (lastIds.length === 0) return [];
  const msgs = await db
    .select()
    .from(chatMessages)
    .where(inArray(chatMessages.id, lastIds.map((l) => Number(l.lastId))));
  return lastIds.map((l) => {
    const m = msgs.find((x) => x.id === Number(l.lastId));
    return {
      userId: l.userId,
      last: m?.text ?? "",
      lastAt: m?.createdAt ?? new Date(),
      unread: Number(l.unread ?? 0),
      fromAdmin: m?.fromAdmin === 1,
    };
  });
}
