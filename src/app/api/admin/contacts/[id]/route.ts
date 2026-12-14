import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { ensureDb, execute, logActivity, queryOne } from "@/lib/db";

const VALID_STATUSES = new Set(["pending", "contacted", "completed"]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const body = await req.json().catch(() => null);
  const status = typeof body?.status === "string" ? body.status : "";
  if (!VALID_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
  }

  await ensureDb();
  const existing = await queryOne<{ name: string }>(
    "SELECT name FROM contact_submissions WHERE id = ?",
    [id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  await execute("UPDATE contact_submissions SET status = ?, updated_at = ? WHERE id = ?", [
    status,
    new Date().toISOString(),
    id,
  ]);

  await logActivity(`marked ${status}`, "contact", existing.name, auth.user.email);
  revalidatePath("/admin", "layout");
  return NextResponse.json({ ok: true, status });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  await ensureDb();
  const existing = await queryOne<{ name: string }>(
    "SELECT name FROM contact_submissions WHERE id = ?",
    [id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  await execute("DELETE FROM contact_submissions WHERE id = ?", [id]);
  await logActivity("deleted", "contact", existing.name, auth.user.email);
  revalidatePath("/admin", "layout");
  return NextResponse.json({ ok: true });
}
