import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery } from "./middleware";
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

const expectedPasscode = () => process.env.ADMIN_PASSCODE || "almaz2026";

function assertAdmin(passcode: string) {
  if (passcode !== expectedPasscode()) {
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
      const stats = {
        total: rows.length,
        newCount: rows.filter((o) => o.status === "new").length,
        activeCount: rows.filter(
          (o) => o.status === "awaiting_payment" || o.status === "processing",
        ).length,
        completedCount: rows.filter((o) => o.status === "completed").length,
        revenue: rows
          .filter((o) => o.status !== "cancelled")
          .reduce((sum, o) => sum + o.total, 0),
      };
      return { orders: rows, stats };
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
});
