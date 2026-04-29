import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import * as authService from "../auth";
import * as db from "../db";
import { COOKIE_NAME } from "@shared/const";
import { parse as parseCookieHeader } from "cookie";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Fallback: autenticar via JWT de e-mail/senha (formato com userId/email)
    try {
      const cookieHeader = opts.req.headers.cookie;
      if (cookieHeader) {
        const cookies = parseCookieHeader(cookieHeader);
        const sessionCookie = cookies[COOKIE_NAME];
        if (sessionCookie) {
          const decoded = authService.verifyToken(sessionCookie);
          if (decoded?.userId) {
            user = (await db.getUserById(decoded.userId)) ?? null;
          }
        }
      }
    } catch {
      user = null;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
