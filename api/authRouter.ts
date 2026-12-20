import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createRouter, publicQuery } from "./middleware";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { createPasswordUser, findUserByLogin, touchUser, upsertUser } from "./queries/extras";
import { clearSessionCookie, createSessionToken, sessionCookie } from "./lib/session";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

function checkPassword(password: string, stored: string | null): boolean {
  if (!stored) return false;
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(password, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

const loginSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "LOGIN_INVALID")
  .max(60, "LOGIN_INVALID")
  .regex(/^[a-z0-9@._-]+$/, "LOGIN_INVALID");
const passwordSchema = z.string().min(6, "PASSWORD_SHORT").max(100);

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

  register: publicQuery
    .input(z.object({ login: loginSchema, password: passwordSchema }))
    .mutation(async ({ input, ctx }) => {
      if (await findUserByLogin(input.login)) {
        throw new TRPCError({ code: "CONFLICT", message: "LOGIN_TAKEN" });
      }
      const id = `p_${randomBytes(12).toString("hex")}`;
      await createPasswordUser({ id, login: input.login, passwordHash: hashPassword(input.password) });
      const user = { id, email: input.login, name: input.login, picture: null };
      ctx.resHeaders.append("Set-Cookie", sessionCookie(createSessionToken(user)));
      return user;
    }),

  login: publicQuery
    .input(z.object({ login: loginSchema, password: z.string().min(1).max(100) }))
    .mutation(async ({ input, ctx }) => {
      const found = await findUserByLogin(input.login);
      if (!found || !checkPassword(input.password, found.passwordHash)) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "LOGIN_WRONG" });
      }
      await touchUser(found.id);
      const user = { id: found.id, email: found.email, name: found.name, picture: found.picture };
      ctx.resHeaders.append("Set-Cookie", sessionCookie(createSessionToken(user)));
      return user;
    }),

  logout: publicQuery.mutation(({ ctx }) => {
    ctx.resHeaders.append("Set-Cookie", clearSessionCookie());
    return { ok: true as const };
  }),
});
