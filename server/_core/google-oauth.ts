import { ENV } from "./env";
import jwt from "jsonwebtoken"

interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
  id_token: string;
}

interface GoogleUserInfo {
  id: string;
  email: string;
  verified_email: boolean;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
}

export const googleOAuthService = {
  getAuthorizationUrl(state: string): string {
    const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";

    const options = {
      redirect_uri: ENV.googleRedirectUri,
      client_id: ENV.googleClientId,
      access_type: "offline",
      response_type: "code",
      prompt: "consent",
      scope: [
        "https://www.googleapis.com/auth/userinfo.profile",
        "https://www.googleapis.com/auth/userinfo.email",
      ].join(" "),
      state: state, // Proteção CSRF
    };

    const qs = new URLSearchParams(options);
    return `${rootUrl}?${qs.toString()}`;
  },

  async exchangeCodeForToken(code: string): Promise<{ accessToken: string }> {
    const url = "https://oauth2.googleapis.com/token";

    const values = {
      code,
      client_id: ENV.googleClientId,
      client_secret: ENV.googleClientSecret,
      redirect_uri: ENV.googleRedirectUri,
      grant_type: "authorization_code",
    };

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(values),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("[Google OAuth] Token exchange error details:", errorData);
      throw new Error("Failed to exchange code for token");
    }

    const data = (await response.json()) as GoogleTokenResponse;
    return { accessToken: data.access_token };
  },

  async getUserInfo(accessToken: string) {
    const url = `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${accessToken}`;

    const response = await fetch(url, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch user info from Google");
    }

    const data = (await response.json()) as GoogleUserInfo;

    return {
      openId: data.id,
      name: data.name,
      email: data.email,
      loginMethod: "google",
    };
  },

  async createSessionToken(
    openId: string,
    payload: { name: string; expiresInMs: number }
  ): Promise<string> {

    const expiresInSeconds = Math.floor(payload.expiresInMs / 1000);

    const jwtPayload = {
      sub: openId,
      name: payload.name,
    };

    if (!ENV.jwtSecret) {
      throw new Error("JWT_SECRET está faltando nas variáveis de ambiente (.env)");
    }
    const token = jwt.sign(jwtPayload, ENV.jwtSecret, {
      expiresIn: expiresInSeconds,
    });

    return token;
  }
};
