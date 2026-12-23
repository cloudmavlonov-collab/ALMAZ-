import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery } from "./middleware";
import { REGIONS, getProduct } from "@contracts/catalog";
import { computeTotals, findPromo, normalizePromo } from "@contracts/promos";
import { getPaymentInfos } from "./queries/extras";
import {
  findOrderByCode,
  insertOrder,
  insertReview,
  listOrdersByUser,
  listReviews,
  type NewOrderLine,
} from "./queries/shop";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateOrderCode(): string {
  const bytes = new Uint32Array(6);
  crypto.getRandomValues(bytes);
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `ALMZ-${suffix}`;
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

export const shopRouter = createRouter({
  // Which payment methods the owner has switched on. No account numbers here:
  // those are only revealed to the customer after the order is created.
  paymentMethods: publicQuery.query(async () => {
    const infos = await getPaymentInfos();
    return infos.filter((i) => i.enabled).map((i) => i.method);
  }),

  validatePromo: publicQuery
    .input(
      z.object({
        code: z.string().max(32),
        subtotal: z.number().int().min(0).max(1_000_000),
      }),
    )
    .query(({ input }) => {
      const rule = findPromo(input.code);
      if (!rule) return { valid: false, discount: 0, code: null };
      const totals = computeTotals([{ price: input.subtotal, qty: 1 }], rule.code);
      return { valid: true, discount: totals.discount, code: rule.code };
    }),

  createOrder: publicQuery
    .input(
      z.object({
        items: z
          .array(
            z.object({
              productId: z.string().min(1).max(64),
              qty: z.number().int().min(1).max(20),
            }),
          )
          .min(1)
          .max(40),
        playerId: z.string().max(32).optional().nullable(),
        region: z.string().max(32).optional().nullable(),
        paymentMethod: z.enum(["alif", "dc", "eskhata", "card"]),
        promoCode: z.string().max(32).optional().nullable(),
        comment: z.string().max(600).optional().nullable(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // Once Google sign-in is configured, only signed-in customers can order.
      if (!ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "LOGIN_REQUIRED" });
      }
      const infos = await getPaymentInfos();
      const chosen = infos.find((i) => i.method === input.paymentMethod);
      if (chosen && !chosen.enabled) badRequest("PAYMENT_DISABLED");

      const merged = new Map<string, number>();
      for (const item of input.items) {
        merged.set(item.productId, Math.min(20, (merged.get(item.productId) ?? 0) + item.qty));
      }

      const lines: NewOrderLine[] = [];
      let needsPlayerId = false;
      for (const [productId, qty] of merged) {
        const product = getProduct(productId);
        if (!product) badRequest("PRODUCT_UNKNOWN");
        if (product.needsPlayerId) needsPlayerId = true;
        lines.push({
          productId: product.id,
          titleRu: product.title.ru,
          titleTg: product.title.tg,
          unitPrice: product.price,
          qty,
        });
      }
      if (lines.length === 0) badRequest("CART_EMPTY");

      const rawPlayerId = (input.playerId ?? "").replace(/[\s-]/g, "");
      if (needsPlayerId) {
        if (!rawPlayerId) badRequest("PLAYER_ID_REQUIRED");
        if (!/^\d{6,12}$/.test(rawPlayerId)) badRequest("PLAYER_ID_INVALID");
      }

      // The checkout has no contact field: the signed-in account identifies the customer.
      const contact = (ctx.user.email || ctx.user.name || `user ${ctx.user.id}`).slice(0, 160);

      const region = REGIONS.some((r) => r.code === input.region)
        ? (input.region as string)
        : "cis";

      const totals = computeTotals(
        lines.map((l) => ({ price: l.unitPrice, qty: l.qty })),
        input.promoCode,
      );
      if (normalizePromo(input.promoCode) && !totals.promoCode) {
        badRequest("PROMO_INVALID");
      }

      let created = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          created = await insertOrder(
            {
              code: generateOrderCode(),
              playerId: rawPlayerId ? rawPlayerId : null,
              region: rawPlayerId ? region : null,
              contact,
              paymentMethod: input.paymentMethod,
              promoCode: totals.promoCode,
              subtotal: totals.subtotal,
              discount: totals.discount,
              total: totals.total,
              userId: ctx.user?.id ?? null,
            },
            lines,
          );
          break;
        } catch (err) {
          const message = err instanceof Error ? err.message : "";
          if (message.includes("Duplicate") && attempt < 4) continue;
          throw err;
        }
      }
      if (!created) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "ORDER_CREATE_FAILED" });
      return {
        ...created,
        paymentInfo: chosen
          ? { account: chosen.account, holder: chosen.holder, note: chosen.note }
          : { account: "", holder: "", note: "" },
      };
    }),

  myOrders: publicQuery.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({ code: "UNAUTHORIZED", message: "LOGIN_REQUIRED" });
    }
    return listOrdersByUser(ctx.user.id);
  }),

  trackOrder: publicQuery
    .input(z.object({ code: z.string().min(4).max(24) }))
    .query(async ({ input }) => {
      const order = await findOrderByCode(input.code);
      if (!order) {
        throw new TRPCError({ code: "NOT_FOUND", message: "ORDER_NOT_FOUND" });
      }
      const infos = await getPaymentInfos();
      const chosen = infos.find((i) => i.method === order.paymentMethod);
      return {
        ...order,
        paymentInfo: chosen
          ? { account: chosen.account, holder: chosen.holder, note: chosen.note }
          : { account: "", holder: "", note: "" },
      };
    }),

  listReviews: publicQuery
    .input(z.object({ limit: z.number().int().min(1).max(2000) }))
    .query(async ({ input }) => listReviews(input.limit)),

  createReview: publicQuery
    .input(
      z.object({
        author: z.string().trim().min(2).max(80),
        rating: z.number().int().min(1).max(5),
        text: z.string().trim().min(6).max(600),
        tag: z.string().max(80).optional().nullable(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "LOGIN_REQUIRED" });
      }
      return insertReview({
        author: input.author.slice(0, 80),
        rating: input.rating,
        text: input.text.slice(0, 600),
        tag: input.tag ?? "Отзыв клиента",
      });
    }),
});
