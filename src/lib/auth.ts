import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "./db";

export const SESSION_COOKIE_NAME = "forge_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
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

export function createSession(userId: string): { token: string; expiresAt: Date } {
  const db = getDb();
  // Prune expired sessions occasionally
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  db.prepare(
    "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).run(token, userId, expiresAt.toISOString(), new Date().toISOString());

  return { token, expiresAt };
}

export function deleteSession(token: string) {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export async function getAdminSession(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token || token.length !== 64) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as
    | { id: string; email: string; name: string; role: string; expires_at: string }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
  };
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
    sameSite: "lax",
    secure: isHttps || process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse, isHttps = false) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps || process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: new Date(0),
  });
}
