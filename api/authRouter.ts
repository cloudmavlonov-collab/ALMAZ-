import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery } from "./middleware";
import { upsertUser } from "./queries/extras";
import { clearSessionCookie, createSessionToken, sessionCookie } from "./lib/session";

export const googleClientId = () => process.env.GOOGLE_CLIENT_ID?.trim() || "";

type TokenInfo = {
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: string | boolean;
  name?: string;
  picture?: string;
  exp?: string;
  iss?: string;
};

async function verifyGoogleToken(idToken: string): Promise<TokenInfo> {
  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
  );
  if (!res.ok) throw new TRPCError({ code: "UNAUTHORIZED", message: "GOOGLE_TOKEN_INVALID" });
  const info = (await res.json()) as TokenInfo;
  const okIssuer = info.iss === "accounts.google.com" || info.iss === "https://accounts.google.com";
  const expired = !info.exp || Number(info.exp) < Math.floor(Date.now() / 1000);
  if (info.aud !== googleClientId() || !okIssuer || expired || !info.sub || !info.email) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "GOOGLE_TOKEN_INVALID" });
  }
  return info;
}

export const authRouter = createRouter({
  // The browser needs the client id to draw the Google button. It is public by
  // design, so it is served from the environment instead of being built in.
  config: publicQuery.query(() => ({ googleClientId: googleClientId() || null })),

  me: publicQuery.query(({ ctx }) => ctx.user),

  google: publicQuery
    .input(z.object({ credential: z.string().min(20).max(4000) }))
    .mutation(async ({ input, ctx }) => {
      if (!googleClientId()) {
        throw new TRPCError({ code: "PRECONDITION_FAILED", message: "GOOGLE_NOT_CONFIGURED" });
      }
      const info = await verifyGoogleToken(input.credential);
      const user = {
        id: info.sub as string,
        email: (info.email as string).slice(0, 200),
        name: (info.name ?? (info.email as string).split("@")[0]).slice(0, 200),
        picture: info.picture ? info.picture.slice(0, 500) : null,
      };
      await upsertUser(user);
      ctx.resHeaders.append("Set-Cookie", sessionCookie(createSessionToken(user)));
      return user;
    }),

  logout: publicQuery.mutation(({ ctx }) => {
    ctx.resHeaders.append("Set-Cookie", clearSessionCookie());
    return { ok: true as const };
  }),
});
