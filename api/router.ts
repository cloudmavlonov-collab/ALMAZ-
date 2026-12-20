import { createRouter, publicQuery } from "./middleware";
import { shopRouter } from "./shopRouter";
import { adminRouter } from "./adminRouter";
import { authRouter } from "./authRouter";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  shop: shopRouter,
  admin: adminRouter,
  auth: authRouter,
});

export type AppRouter = typeof appRouter;
