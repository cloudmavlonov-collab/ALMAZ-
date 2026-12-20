import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import {
  SESSION_COOKIE,
  parseCookies,
  readSessionToken,
  type SessionUser,
} from "./lib/session";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user: SessionUser | null;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const cookies = parseCookies(opts.req.headers.get("cookie"));
  return {
    req: opts.req,
    resHeaders: opts.resHeaders,
    user: readSessionToken(cookies[SESSION_COOKIE]),
  };
}
