import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery } from "./middleware";
import {
  PAYMENT_IDS,
  findUsersByIds,
  getPaymentInfos,
  savePaymentInfo,
} from "./queries/extras";
import {
  listAllOrders,
  updateOrderStatusById,
  findOrderByCode,
} from "./queries/shop";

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

export const adminRouter = createRouter({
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
