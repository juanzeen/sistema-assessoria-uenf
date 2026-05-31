import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { googleOAuthService } from "./google-oauth"; // Importando o novo serviço
import { nanoid } from "nanoid"; // Boa prática para o State
import {parse as parseCookieHeader} from "cookie"

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/google", (req: Request, res: Response) => {
    // O state é uma string aleatória para evitar ataques CSRF
    const state = nanoid ? nanoid() : Math.random().toString(36).substring(2);

    // Salva o state nos cookies temporários do usuário para checar no callback depois
    res.cookie("oauth_state", state, { maxAge: 10 * 60 * 1000, httpOnly: true });

    const googleAuthUrl = googleOAuthService.getAuthorizationUrl(state);
    res.redirect(googleAuthUrl);
  });

  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");


    const cookieHeader = req.headers.cookie;
    const cookies = cookieHeader ? parseCookieHeader(cookieHeader) : {};
    const savedState = cookies["oauth_state"]; // Lê o state temporário

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    // Validação extra de segurança: Garante que a requisição veio do seu próprio fluxo
    if (!savedState || state !== savedState) {
      res.status(400).json({ error: "Anti-CSRF state token mismatch" });
      return;
    }

    try {
      const tokenResponse = await googleOAuthService.exchangeCodeForToken(code);
      const userInfo = await googleOAuthService.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.email) {
        res.status(400).json({ error: "E-mail missing from user info" });
        return;
      }

      if (!userInfo.email.endsWith("@uenf.br")) {
        console.warn(`[OAuth Security] Tentativa de login bloqueada para o e-mail ${userInfo.email}`)
        res.status(403).json({ error: "Acesso restrito para e-mails institucionais." });
        return;
      }

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      // Faz o Upsert no seu Postgres via Drizzle
      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod,
        lastSignedIn: new Date(),
      });

      // Cria a sessão com a sua lógica local herdada
      const sessionToken = await googleOAuthService.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      // Limpa o cookie temporário do state
      res.clearCookie("oauth_state", {httpOnly: true});

      // Define o cookie de login final do usuário
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      // Sucesso! Manda o usuário para a Dashboard inicial do sistema
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}
