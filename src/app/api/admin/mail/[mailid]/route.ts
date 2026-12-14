import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteMailMessage,
  getMailMessageById,
  getMailThread,
  updateMailMessage,
} from "@/lib/db";
import type { MailFolder } from "@/lib/types";

const ALLOWED_FOLDERS = new Set<MailFolder>(["inbox", "sent", "drafts", "archive", "trash"]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ mailid: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { mailid } = await context.params;
  const message = await getMailMessageById(mailid);
  if (!message) {
    return NextResponse.json({ error: "Email not found" }, { status: 404 });
  }

  const thread = await getMailThread(message.thread_id || message.id);
  return NextResponse.json({ message, thread });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ mailid: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { mailid } = await context.params;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const patch: { folder?: MailFolder; is_read?: boolean; is_starred?: boolean } = {};
  if (body.folder !== undefined) {
    const f = String(body.folder) as MailFolder;
    if (!ALLOWED_FOLDERS.has(f)) {
      return NextResponse.json({ error: "Invalid mail folder" }, { status: 400 });
    }
    patch.folder = f;
  }
  if (body.is_read !== undefined) patch.is_read = Boolean(body.is_read);
  if (body.is_starred !== undefined) patch.is_starred = Boolean(body.is_starred);

  const updated = await updateMailMessage(mailid, patch);
  if (!updated) {
    return NextResponse.json({ error: "Email not found" }, { status: 404 });
  }

  revalidatePath("/admin/mail", "layout");
  return NextResponse.json({ ok: true, message: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ mailid: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { mailid } = await context.params;
  const deleted = await deleteMailMessage(mailid);
  if (!deleted) {
    return NextResponse.json({ error: "Email not found" }, { status: 404 });
  }

  revalidatePath("/admin/mail", "layout");
  return NextResponse.json({ ok: true });
}
