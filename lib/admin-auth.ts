import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "mawa_admin_session";
export const ADMIN_SESSION_SECONDS = 8 * 60 * 60;

function authConfig() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.AUTH_SECRET;
  if (!email || !password || password.length < 12 || !secret || secret.length < 32) return null;
  return { email, password, secret };
}

export function isAdminAuthConfigured() {
  return authConfig() !== null;
}

export function verifyAdminCredentials(email: string, password: string) {
  const config = authConfig();
  if (!config) return false;
  const submittedPasswordHash = createHash("sha256").update(password).digest();
  const configuredPasswordHash = createHash("sha256").update(config.password).digest();
  return email.trim().toLowerCase() === config.email
    && timingSafeEqual(submittedPasswordHash, configuredPasswordHash);
}

export function createAdminSession(email: string) {
  const config = authConfig();
  if (!config || email.trim().toLowerCase() !== config.email) {
    throw new Error("Admin authentication is not configured for this account.");
  }

  const payload = Buffer.from(JSON.stringify({
    email: config.email,
    expiresAt: Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS,
  })).toString("base64url");
  const signature = createHmac("sha256", config.secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function isValidAdminSession(token: string | undefined) {
  const config = authConfig();
  if (!config || !token) return false;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return false;

  const expected = createHmac("sha256", config.secret).update(payload).digest();
  const supplied = Buffer.from(signature, "base64url");
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return false;

  try {
    const data: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data || typeof data !== "object") return false;
    const session = data as { email?: unknown; expiresAt?: unknown };
    return session.email === config.email
      && typeof session.expiresAt === "number"
      && session.expiresAt > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  return isValidAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}
