import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery } from "./middleware";
import { addChatMessage, listChat } from "./queries/extras";

const lastSent = new Map<string, number>();

function requireUser(user: { id: string } | null | undefined): { id: string } {
  if (!user) throw new TRPCError({ code: "UNAUTHORIZED", message: "LOGIN_REQUIRED" });
  return user;
}

// Customer side of the support chat. The admin side lives in adminRouter.
export const chatRouter = createRouter({
  list: publicQuery
    .input(z.object({ afterId: z.number().int().min(0).default(0) }))
    .query(async ({ input, ctx }) => {
      const user = requireUser(ctx.user);
      return (await listChat(user.id, input.afterId)).map((m) => ({
        id: m.id,
        fromAdmin: m.fromAdmin === 1,
        text: m.text,
        createdAt: m.createdAt,
      }));
    }),

  send: publicQuery
    .input(z.object({ text: z.string().trim().min(1).max(1000) }))
    .mutation(async ({ input, ctx }) => {
      const user = requireUser(ctx.user);
      const now = Date.now();
      if (now - (lastSent.get(user.id) ?? 0) < 1000) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "SLOW_DOWN" });
      }
      lastSent.set(user.id, now);
      await addChatMessage(user.id, false, input.text);
      return { ok: true as const };
    }),
});
