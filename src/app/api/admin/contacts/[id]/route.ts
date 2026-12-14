import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDb, logActivity } from "@/lib/db";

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

  const db = getDb();
  const existing = db
    .prepare("SELECT name FROM contact_submissions WHERE id = ?")
    .get(id) as { name: string } | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  db.prepare(
    "UPDATE contact_submissions SET status = ?, updated_at = ? WHERE id = ?"
  ).run(status, new Date().toISOString(), id);

  logActivity(`marked ${status}`, "contact", existing.name, auth.user.email);
  return NextResponse.json({ ok: true, status });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const db = getDb();
  const existing = db
    .prepare("SELECT name FROM contact_submissions WHERE id = ?")
    .get(id) as { name: string } | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  db.prepare("DELETE FROM contact_submissions WHERE id = ?").run(id);
  logActivity("deleted", "contact", existing.name, auth.user.email);
  return NextResponse.json({ ok: true });
}
