import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";

const SALT_ROUNDS = 10;
const JWT_SECRET = ENV.jwtSecret;
const JWT_EXPIRES_IN = "7d"; // Token expira em 7 dias

/**
 * Gera hash da senha usando bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verifica se a senha corresponde ao hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Gera token JWT para o usuário
 */
export function generateToken(userId: number, email: string): string {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Verifica e decodifica token JWT
 */
export function verifyToken(token: string): { sub: string; name: string } | { userId: number; email: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.sub) {
      return decoded as {userId: number, email: string}
    }
    if (decoded.sub) {
      return decoded as {sub: string, name: string};
    }
    return null
  } catch (error) {
    return null;
  }
}

/**
 * Gera token aleatório para recuperação de senha
 */
export function generateResetToken(email: string): string {
  return jwt.sign(
    { purpose: "password-reset", email, timestamp: Date.now() },
    JWT_SECRET,
    { expiresIn: "1h" } // Token de reset expira em 1 hora
  );
}

/**
 * Verifica token de recuperação de senha
 */
export function verifyResetToken(token: string): { email: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { purpose: string; email: string };
    if (decoded.purpose === "password-reset") {
      return { email: decoded.email };
    }
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Gera token para verificação de e-mail
 */
export function generateVerificationToken(email: string): string {
  return jwt.sign(
    { purpose: "email-verification", email, timestamp: Date.now() },
    JWT_SECRET,
    { expiresIn: "24h" } // Token de verificação expira em 24 horas
  );
}

/**
 * Verifica token de verificação de e-mail
 */
export function verifyVerificationToken(token: string): { email: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { purpose: string; email: string };
    if (decoded.purpose === "email-verification") {
      return { email: decoded.email };
    }
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Valida força da senha
 * - Mínimo 8 caracteres
 * - Pelo menos uma letra maiúscula
 * - Pelo menos uma letra minúscula
 * - Pelo menos um número
 */
export function validatePasswordStrength(password: string): { valid: boolean; message?: string } {
  if (password.length < 8) {
    return { valid: false, message: "A senha deve ter no mínimo 8 caracteres" };
  }

  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: "A senha deve conter pelo menos uma letra maiúscula" };
  }

  if (!/[a-z]/.test(password)) {
    return { valid: false, message: "A senha deve conter pelo menos uma letra minúscula" };
  }

  if (!/[0-9]/.test(password)) {
    return { valid: false, message: "A senha deve conter pelo menos um número" };
  }

  return { valid: true };
}

/**
 * Valida formato de e-mail
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
