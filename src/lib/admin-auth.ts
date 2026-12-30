import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Admin session: password from the ADMIN_PASSWORD environment variable
 * (set in Vercel project settings — never hardcoded). A correct login
 * sets an httpOnly cookie holding an expiry plus an HMAC of it keyed
 * by the password, so sessions survive restarts and rotating the
 * password invalidates every session.
 */
export const ADMIN_COOKIE = "sipurei-dod-admin";
export const ADMIN_SESSION_DAYS = 7;

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function sign(payload: string): string {
  return createHmac("sha256", process.env.ADMIN_PASSWORD ?? "")
    .update(payload)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function checkAdminPassword(candidate: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof candidate !== "string" || candidate === "") {
    return false;
  }
  // Compare HMACs so length differences don't leak through timing.
  return safeEqual(sign(candidate), sign(expected));
}

export function createAdminSession(): string {
  const expires = Date.now() + ADMIN_SESSION_DAYS * 24 * 60 * 60 * 1000;
  return `${expires}.${sign(String(expires))}`;
}

export function isValidAdminSession(cookie: string | undefined): boolean {
  if (!cookie || !adminConfigured()) return false;
  const [expires, signature] = cookie.split(".");
  if (!expires || !signature) return false;
  if (!safeEqual(signature, sign(expires))) return false;
  return Number(expires) > Date.now();
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_DAYS * 24 * 60 * 60,
  };
}
