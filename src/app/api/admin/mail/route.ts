import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  createMailMessage,
  getMailCounts,
  getMailMessages,
  logActivity,
} from "@/lib/db";
import {
  isMailSendConfigured,
  isMailWebhookConfigured,
  MAILBOX_ADDRESS,
  MAILBOX_NAME,
  makeSnippet,
  sendViaResend,
  textToSimpleHtml,
} from "@/lib/mail";
import type { MailFolder } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email) && email.length <= 254;
}

const VALID_FOLDERS = new Set(["inbox", "sent", "drafts", "archive", "trash", "starred", "all"]);

function parseRecipientList(raw: string): string[] {
  return (raw || "")
    .split(/[,;\s]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const folderParam = (req.nextUrl.searchParams.get("folder") || "inbox").toLowerCase();
  const folder = (VALID_FOLDERS.has(folderParam) ? folderParam : "inbox") as
    | MailFolder
    | "starred"
    | "all";
  const q = req.nextUrl.searchParams.get("q") || "";

  const [messages, counts] = await Promise.all([
    getMailMessages({ folder, q }),
    getMailCounts(),
  ]);

  return NextResponse.json({
    mailbox: MAILBOX_ADDRESS,
    mailboxName: MAILBOX_NAME,
    sendConfigured: isMailSendConfigured(),
    webhookConfigured: isMailWebhookConfigured(),
    counts,
    messages,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const action = body.action === "draft" ? "draft" : "send";
  const toList = parseRecipientList(String(body.to || ""));
  const ccList = parseRecipientList(String(body.cc || ""));
  const bccList = parseRecipientList(String(body.bcc || ""));
  const subject = String(body.subject || "").trim() || "(No subject)";
  const text = String(body.body_text || "").trim();
  const threadId = String(body.thread_id || "").trim();
  const inReplyTo = String(body.in_reply_to || "").trim();

  if (action === "send") {
    if (toList.length === 0) {
      return NextResponse.json(
        { error: "At least one recipient email address is required." },
        { status: 400 }
      );
    }
    const invalid = [...toList, ...ccList, ...bccList].find((e) => !isValidEmail(e));
    if (invalid) {
      return NextResponse.json(
        { error: `Invalid email address: ${invalid}` },
        { status: 400 }
      );
    }
    if (!text) {
      return NextResponse.json({ error: "Message body cannot be empty." }, { status: 400 });
    }
  }

  const id = `msg_${crypto.randomBytes(6).toString("hex")}`;
  const html = textToSimpleHtml(text);
  const snippet = makeSnippet(text, html);
  const messageIdHeader = `<${id}@${MAILBOX_ADDRESS.split("@")[1] || "forgeapi.org"}>`;

  if (action === "draft") {
    const saved = await createMailMessage({
      id,
      mailbox: MAILBOX_ADDRESS,
      folder: "drafts",
      direction: "outbound",
      from_email: MAILBOX_ADDRESS,
      from_name: MAILBOX_NAME,
      to_email: toList.join(", "),
      cc: ccList.join(", "),
      bcc: bccList.join(", "),
      reply_to: MAILBOX_ADDRESS,
      subject,
      body_text: text,
      body_html: html,
      snippet,
      is_read: true,
      is_starred: false,
      thread_id: threadId || id,
      message_id_header: messageIdHeader,
      in_reply_to: inReplyTo,
      provider_id: "",
      delivery_status: "draft",
      error_message: "",
    });
    revalidatePath("/admin/mail", "layout");
    return NextResponse.json({ ok: true, message: saved }, { status: 201 });
  }

  const sendResult = await sendViaResend({
    to: toList,
    cc: ccList.length > 0 ? ccList : undefined,
    bcc: bccList.length > 0 ? bccList : undefined,
    replyTo: MAILBOX_ADDRESS,
    subject,
    text,
    html,
    inReplyTo: inReplyTo || undefined,
  });

  if (!sendResult.ok) {
    return NextResponse.json(
      {
        error: sendResult.error || "Failed to send email.",
        sendConfigured: isMailSendConfigured(),
      },
      { status: isMailSendConfigured() ? 502 : 503 }
    );
  }

  const saved = await createMailMessage({
    id,
    mailbox: MAILBOX_ADDRESS,
    folder: "sent",
    direction: "outbound",
    from_email: MAILBOX_ADDRESS,
    from_name: MAILBOX_NAME,
    to_email: toList.join(", "),
    cc: ccList.join(", "),
    bcc: bccList.join(", "),
    reply_to: MAILBOX_ADDRESS,
    subject,
    body_text: text,
    body_html: html,
    snippet,
    is_read: true,
    is_starred: false,
    thread_id: threadId || id,
    message_id_header: messageIdHeader,
    in_reply_to: inReplyTo,
    provider_id: sendResult.providerId || "",
    delivery_status: "sent",
    error_message: "",
  });

  await logActivity("sent_email", "mail", `${subject} → ${toList.join(", ")}`, auth.user.email);
  revalidatePath("/admin/mail", "layout");

  return NextResponse.json({ ok: true, message: saved }, { status: 201 });
}
