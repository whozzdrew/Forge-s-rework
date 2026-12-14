import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureDb, queryOne, verifyPassword } from "@/lib/db";
import {
  checkRateLimit,
  createSessionToken,
  getExpectedAdminCredentials,
  isAdminConfigured,
  setSessionCookie,
  timingSafeStringEqual,
} from "@/lib/auth";
import { hashIp } from "@/lib/validation";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  accessKey: z.string().optional().default(""),
});

async function delay(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: NextRequest) {
  if (!isAdminConfigured()) {
    await delay(450);
    return NextResponse.json(
      {
        error:
          "Admin access is locked. Configure ADMIN_EMAIL and ADMIN_PASSWORD (10+ chars) in your Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`login:${hashIp(ip)}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many failed attempts. Locked for ${Math.ceil(limit.retryAfterSec / 60)} minutes.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    await delay(450);
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const expected = getExpectedAdminCredentials();
  const submittedEmail = parsed.data.email.toLowerCase();
  const submittedPassword = parsed.data.password;
  const submittedKey = (parsed.data.accessKey || "").trim();

  // 1. Verify optional 3rd-factor Admin Access Key if configured in environment
  const keyOk = expected.accessKey
    ? timingSafeStringEqual(submittedKey, expected.accessKey)
    : true;

  // 2. Verify email & password against environment credentials OR local DB user
  const envEmailOk = Boolean(expected.email) && timingSafeStringEqual(submittedEmail, expected.email);
  const envPasswordOk =
    Boolean(expected.password) && timingSafeStringEqual(submittedPassword, expected.password);

  let authenticatedUser: { id: string; email: string; name: string; role: string } | null = null;

  if (keyOk && envEmailOk && envPasswordOk) {
    authenticatedUser = {
      id: "admin-env",
      email: expected.email,
      name: "Forge Admin",
      role: "admin",
    };
  } else if (keyOk && process.env.VERCEL !== "1") {
    // Allow locally changed DB password in self-hosted/local mode
    try {
      await ensureDb();
      const user = await queryOne<{
        id: string;
        email: string;
        name: string;
        role: string;
        password_hash: string;
      }>("SELECT id, email, name, role, password_hash FROM users WHERE email = ?", [
        submittedEmail,
      ]);
      if (user && verifyPassword(submittedPassword, user.password_hash)) {
        authenticatedUser = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      }
    } catch {
      authenticatedUser = null;
    }
  }

  if (!authenticatedUser) {
    await delay(450);
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const { token, expiresAt } = createSessionToken(authenticatedUser);
  const res = NextResponse.json({ user: authenticatedUser });
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";
  setSessionCookie(res, token, expiresAt, isHttps);
  return res;
}
