import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "./connection";
import { paymentSettings, users, type PaymentSetting, type User } from "@db/schema";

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
