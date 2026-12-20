import { createRouter, publicQuery } from "./middleware";
import { shopRouter } from "./shopRouter";
import { adminRouter } from "./adminRouter";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  shop: shopRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
