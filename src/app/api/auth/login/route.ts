import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, verifyPassword } from "@/lib/db";
import { checkRateLimit, createSession, setSessionCookie } from "@/lib/auth";
import { hashIp } from "@/lib/validation";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`login:${hashIp(ip)}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${limit.retryAfterSec}s.` },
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
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const db = getDb();
  const user = db
    .prepare("SELECT id, email, name, role, password_hash FROM users WHERE email = ?")
    .get(parsed.data.email.toLowerCase()) as
    | { id: string; email: string; name: string; role: string; password_hash: string }
    | undefined;

  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const { token, expiresAt } = createSession(user.id);
  const res = NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";
  setSessionCookie(res, token, expiresAt, isHttps);
  return res;
}
