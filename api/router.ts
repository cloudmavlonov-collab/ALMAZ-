import { createRouter, publicQuery } from "./middleware";
import { shopRouter } from "./shopRouter";
import { adminRouter } from "./adminRouter";
import { authRouter } from "./authRouter";
import { chatRouter } from "./chatRouter";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  shop: shopRouter,
  admin: adminRouter,
  auth: authRouter,
  chat: chatRouter,
});

export type AppRouter = typeof appRouter;
