import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, requireAdminApi } from "@/lib/auth";
import { ensureDb, execute, hashPassword, queryOne, verifyPassword } from "@/lib/db";

export async function GET() {
  const user = await getAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  return NextResponse.json({ user });
}

const pwSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, "New password must be at least 10 characters"),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = pwSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  await ensureDb();
  const row = await queryOne<{ password_hash: string }>(
    "SELECT password_hash FROM users WHERE email = ?",
    [auth.user.email]
  );

  if (!row || !verifyPassword(parsed.data.currentPassword, row.password_hash)) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  }

  await execute("UPDATE users SET password_hash = ? WHERE email = ?", [
    hashPassword(parsed.data.newPassword),
    auth.user.email,
  ]);
  return NextResponse.json({ ok: true });
}
