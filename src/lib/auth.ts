import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "forge_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface SignedSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
  iat: number;
  exp: number;
  v: number;
}

// In-memory rate limiter for login and public contact endpoints
const rateBucket = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  // Hash both to fixed 32-byte digests so length differences never leak via timing
  const hashA = crypto.createHash("sha256").update(bufA).digest();
  const hashB = crypto.createHash("sha256").update(bufB).digest();
  return crypto.timingSafeEqual(hashA, hashB) && bufA.length === bufB.length;
}

export function isAdminConfigured(): boolean {
  const isStrictEnv = process.env.VERCEL === "1";
  if (isStrictEnv) {
    return Boolean(
      process.env.ADMIN_EMAIL?.trim() &&
        process.env.ADMIN_PASSWORD?.trim() &&
        process.env.ADMIN_PASSWORD.trim().length >= 10
    );
  }
  return true;
}

export function getExpectedAdminCredentials(): {
  email: string;
  password: string;
  accessKey: string;
} {
  const isStrictEnv = process.env.VERCEL === "1";
  const email = (
    process.env.ADMIN_EMAIL ||
    (isStrictEnv ? "" : "admin@forgeapi.org")
  )
    .trim()
    .toLowerCase();
  const password = (
    process.env.ADMIN_PASSWORD ||
    (isStrictEnv ? "" : "ForgeAdmin2026!")
  ).trim();
  const accessKey = (process.env.ADMIN_ACCESS_KEY || "").trim();
  return { email, password, accessKey };
}

function getSigningSecret(): string {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) return explicit;
  const creds = getExpectedAdminCredentials();
  return crypto
    .createHash("sha256")
    .update(`forge-session-v2:${creds.email}:${creds.password}:${creds.accessKey}`)
    .digest("hex");
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: AdminUser): { token: string; expiresAt: Date } {
  const now = Date.now();
  const exp = now + SESSION_TTL_MS;
  const payload: SignedSessionPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    iat: now,
    exp,
    v: 1,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded);
  return {
    token: `${encoded}.${sig}`,
    expiresAt: new Date(exp),
  };
}

export function verifySessionToken(token: string | undefined | null): AdminUser | null {
  if (!token || typeof token !== "string") return null;
  if (!isAdminConfigured()) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded);
  if (!timingSafeStringEqual(providedSig, expectedSig)) return null;

  try {
    const raw = Buffer.from(encoded, "base64url").toString("utf8");
    const payload = JSON.parse(raw) as SignedSessionPayload;
    if (!payload || payload.v !== 1 || typeof payload.exp !== "number") return null;
    if (Date.now() > payload.exp) return null;

    // Ensure token email still matches configured admin email if env-enforced
    const expected = getExpectedAdminCredentials();
    if (expected.email && !timingSafeStringEqual(payload.email.toLowerCase(), expected.email)) {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdminApi(): Promise<
  { user: AdminUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getAdminSession();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please sign in as an administrator." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export function setSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: Date,
  isHttps = false
) {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttps || process.env.VERCEL === "1" || process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse, isHttps = false) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttps || process.env.VERCEL === "1" || process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: new Date(0),
  });
}
