import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery } from "./middleware";
import {
  PAYMENT_IDS,
  findUsersByIds,
  getPaymentInfos,
  listUsers,
  addChatMessage,
  listChat,
  listChatThreads,
  markChatRead,
  savePaymentInfo,
} from "./queries/extras";
import {
  listAllOrders,
  updateOrderStatusById,
  findOrderByCode,
  addItemDelivered,
} from "./queries/shop";
import { supplierConfigured, supplierProductId, supplierTopUp } from "./lib/supplier";

const statusEnum = z.enum([
  "new",
  "awaiting_payment",
  "processing",
  "completed",
  "cancelled",
]);

// No built-in default: without ADMIN_PASSCODE the panel stays locked.
const expectedPasscode = () => process.env.ADMIN_PASSCODE ?? "";

function assertAdmin(passcode: string) {
  const expected = expectedPasscode();
  if (!expected || passcode !== expected) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "ADMIN_WRONG_PASSCODE" });
  }
}

const delivering = new Set<number>();

export const adminRouter = createRouter({
  chatThreads: publicQuery
    .input(z.object({ passcode: z.string().min(1).max(120) }))
    .query(async ({ input }) => {
      assertAdmin(input.passcode);
      const threads = await listChatThreads();
      const people = await findUsersByIds(threads.map((t) => t.userId));
      return threads.map((t) => {
        const u = people.find((p) => p.id === t.userId);
        return { ...t, name: u?.name ?? "", email: u?.email ?? t.userId };
      });
    }),

  chatMessages: publicQuery
    .input(z.object({ passcode: z.string().min(1).max(120), userId: z.string().min(1).max(64) }))
    .query(async ({ input }) => {
      assertAdmin(input.passcode);
      await markChatRead(input.userId);
      return (await listChat(input.userId, 0)).map((m) => ({
        id: m.id,
        fromAdmin: m.fromAdmin === 1,
        text: m.text,
        createdAt: m.createdAt,
      }));
    }),

  chatReply: publicQuery
    .input(
      z.object({
        passcode: z.string().min(1).max(120),
        userId: z.string().min(1).max(64),
        text: z.string().trim().min(1).max(1000),
      }),
    )
    .mutation(async ({ input }) => {
      assertAdmin(input.passcode);
      await addChatMessage(input.userId, true, input.text);
      return { ok: true as const };
    }),

  listUsers: publicQuery
    .input(z.object({ passcode: z.string().min(1).max(120) }))
    .query(async ({ input }) => {
      assertAdmin(input.passcode);
      const [rows, orders] = await Promise.all([listUsers(), listAllOrders()]);
      const counts = new Map<string, number>();
      for (const o of orders) if (o.userId) counts.set(o.userId, (counts.get(o.userId) ?? 0) + 1);
      return rows.map((u) => ({ ...u, orders: counts.get(u.id) ?? 0 }));
    }),

  supplierStatus: publicQuery
    .input(z.object({ passcode: z.string().min(1).max(120) }))
    .query(({ input }) => {
      assertAdmin(input.passcode);
      return { configured: supplierConfigured() };
    }),

  autoDeliver: publicQuery
    .input(z.object({ passcode: z.string().min(1).max(120), orderId: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      assertAdmin(input.passcode);
      if (!supplierConfigured()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "SUPPLIER_OFF" });
      }
      if (delivering.has(input.orderId)) {
        throw new TRPCError({ code: "CONFLICT", message: "DELIVERY_BUSY" });
      }
      delivering.add(input.orderId);
      try {
        const order = (await listAllOrders()).find((o) => o.id === input.orderId);
        if (!order) throw new TRPCError({ code: "NOT_FOUND", message: "ORDER_NOT_FOUND" });
        if (order.status === "completed" || order.status === "cancelled") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "ORDER_CLOSED" });
        }
        if (!order.playerId || !/^\d{6,12}$/.test(order.playerId)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "NO_PLAYER_ID" });
        }
        for (const item of order.items) {
          if (!supplierProductId(item.productId)) {
            throw new TRPCError({ code: "BAD_REQUEST", message: `NO_MAPPING:${item.productId}` });
          }
        }
        let sent = 0;
        for (const item of order.items) {
          const sid = supplierProductId(item.productId)!;
          for (let n = item.delivered ?? 0; n < item.qty; n++) {
            const r = await supplierTopUp(sid, order.playerId);
            if (!r.ok) {
              await updateOrderStatusById(order.id, "processing");
              return { ok: false as const, sent, error: r.detail };
            }
            await addItemDelivered(item.id);
            sent++;
          }
        }
        await updateOrderStatusById(order.id, "completed");
        return { ok: true as const, sent, error: "" };
      } finally {
        delivering.delete(input.orderId);
      }
    }),

  login: publicQuery
    .input(z.object({ passcode: z.string().min(1).max(120) }))
    .mutation(({ input }) => {
      assertAdmin(input.passcode);
      return { ok: true as const };
    }),

  listOrders: publicQuery
    .input(z.object({ passcode: z.string().min(1).max(120) }))
    .query(async ({ input }) => {
      assertAdmin(input.passcode);
      const rows = await listAllOrders();
      const customers = await findUsersByIds(
        Array.from(new Set(rows.map((o) => o.userId).filter((v): v is string => Boolean(v)))),
      );
      const withCustomer = rows.map((o) => {
        const u = customers.find((c) => c.id === o.userId);
        return { ...o, customer: u ? { name: u.name, email: u.email } : null };
      });
      const stats = {
        total: rows.length,
        newCount: rows.filter((o) => o.status === "new").length,
        activeCount: rows.filter(
          (o) => o.status === "awaiting_payment" || o.status === "processing",
        ).length,
        completedCount: rows.filter((o) => o.status === "completed").length,
        revenue: rows
          .filter((o) => o.status !== "cancelled")
          .reduce((sum, o) => Math.round((sum + o.total) * 100) / 100, 0),
      };
      return { orders: withCustomer, stats };
    }),

  updateStatus: publicQuery
    .input(
      z.object({
        passcode: z.string().min(1).max(120),
        orderCode: z.string().min(4).max(20),
        status: statusEnum,
      }),
    )
    .mutation(async ({ input }) => {
      assertAdmin(input.passcode);
      const existing = await findOrderByCode(input.orderCode);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "ORDER_NOT_FOUND" });
      return updateOrderStatusById(existing.id, input.status);
    }),

  getPayments: publicQuery
    .input(z.object({ passcode: z.string().min(1).max(120) }))
    .query(async ({ input }) => {
      assertAdmin(input.passcode);
      return getPaymentInfos();
    }),

  savePayment: publicQuery
    .input(
      z.object({
        passcode: z.string().min(1).max(120),
        method: z.enum(PAYMENT_IDS),
        account: z.string().trim().max(160),
        holder: z.string().trim().max(160),
        note: z.string().trim().max(500),
        enabled: z.boolean(),
      }),
    )
    .mutation(async ({ input }) => {
      assertAdmin(input.passcode);
      await savePaymentInfo(input.method, {
        account: input.account,
        holder: input.holder,
        note: input.note,
        enabled: input.enabled,
      });
      return { ok: true as const };
    }),
});
