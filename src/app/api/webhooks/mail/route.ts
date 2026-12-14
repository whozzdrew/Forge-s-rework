import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import {
  createMailMessage,
  findThreadIdForInbound,
  logActivity,
} from "@/lib/db";
import {
  fetchResendReceivedEmail,
  isMailWebhookConfigured,
  MAILBOX_ADDRESS,
  makeSnippet,
  parseEmailAddress,
  sanitizeMailHtml,
  stripHtml,
  verifyMailWebhook,
} from "@/lib/mail";

export const dynamic = "force-dynamic";

/**
 * Inbound email webhook for hello@forgeapi.org.
 * Supports:
 * 1) Resend Receiving Webhooks (`type: "email.received"`, verified via RESEND_WEBHOOK_SECRET Svix signature)
 * 2) Cloudflare Email Routing Worker or generic JSON forwarder (verified via Bearer MAIL_WEBHOOK_SECRET)
 */
export async function POST(req: NextRequest) {
  if (!isMailWebhookConfigured()) {
    return NextResponse.json(
      {
        error:
          "Inbound mail webhook secret is not configured. Set RESEND_WEBHOOK_SECRET or MAIL_WEBHOOK_SECRET.",
      },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  if (!verifyMailWebhook(req, rawBody)) {
    return NextResponse.json({ error: "Invalid webhook signature or secret" }, { status: 401 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let payload: any;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  let fromRaw = "";
  let toRaw = MAILBOX_ADDRESS;
  let ccRaw = "";
  let subject = "(No subject)";
  let bodyText = "";
  let bodyHtml = "";
  let messageIdHeader = "";
  let inReplyTo = "";
  let providerId = "";
  let fetchError = "";

  // Case 1: Resend `email.received` webhook event
  if (payload?.type === "email.received" && payload?.data) {
    const data = payload.data;
    providerId = String(data.email_id || "");
    fromRaw = String(data.from || "");
    toRaw = Array.isArray(data.to) ? data.to.join(", ") : String(data.to || MAILBOX_ADDRESS);
    ccRaw = Array.isArray(data.cc) ? data.cc.join(", ") : String(data.cc || "");
    subject = String(data.subject || "(No subject)");
    messageIdHeader = String(data.message_id || "");

    // Resend's webhook payload contains metadata; fetch full text/html body via Resend Receiving API
    if (providerId) {
      const fetched = await fetchResendReceivedEmail(providerId);
      if (fetched.ok && fetched.data) {
        const full = fetched.data;
        bodyText = String(full.text || "");
        bodyHtml = String(full.html || "");
        if (!fromRaw && full.from) fromRaw = full.from;
        if (full.subject) subject = full.subject;
        if (full.message_id) messageIdHeader = full.message_id;
        if (full.headers) {
          const replyHeader =
            full.headers["in-reply-to"] || full.headers["In-Reply-To"] || "";
          if (replyHeader) inReplyTo = String(replyHeader);
        }
      } else if (fetched.error) {
        fetchError = fetched.error;
      }
    }
  } else {
    // Case 2: Cloudflare Email Routing Worker or direct JSON forwarder
    fromRaw = String(payload?.from || "");
    toRaw = Array.isArray(payload?.to)
      ? payload.to.join(", ")
      : String(payload?.to || MAILBOX_ADDRESS);
    ccRaw = Array.isArray(payload?.cc) ? payload.cc.join(", ") : String(payload?.cc || "");
    subject = String(payload?.subject || "(No subject)");
    bodyText = String(payload?.text || payload?.body_text || "");
    bodyHtml = String(payload?.html || payload?.body_html || "");
    messageIdHeader = String(payload?.messageId || payload?.message_id || "");
    inReplyTo = String(payload?.inReplyTo || payload?.in_reply_to || "");
    providerId = String(payload?.provider_id || "webhook");
  }

  const parsedFrom = parseEmailAddress(fromRaw);
  if (!parsedFrom.email) {
    return NextResponse.json({ error: "Missing sender 'from' address" }, { status: 400 });
  }

  const safeHtml = sanitizeMailHtml(bodyHtml);
  const finalText = bodyText.trim() || stripHtml(safeHtml);
  const snippet = makeSnippet(finalText, safeHtml);

  const id = `msg_${crypto.randomBytes(6).toString("hex")}`;
  const existingThreadId = await findThreadIdForInbound(inReplyTo, subject);
  const threadId = existingThreadId || id;

  const saved = await createMailMessage({
    id,
    mailbox: MAILBOX_ADDRESS,
    folder: "inbox",
    direction: "inbound",
    from_email: parsedFrom.email,
    from_name: parsedFrom.name,
    to_email: toRaw || MAILBOX_ADDRESS,
    cc: ccRaw,
    bcc: "",
    reply_to: parsedFrom.email,
    subject,
    body_text: finalText,
    body_html: safeHtml,
    snippet,
    is_read: false,
    is_starred: false,
    thread_id: threadId,
    message_id_header: messageIdHeader || `<${id}@inbound.forgeapi.org>`,
    in_reply_to: inReplyTo,
    provider_id: providerId,
    delivery_status: "received",
    error_message: fetchError,
  });

  await logActivity("received_email", "mail", `${subject} ← ${parsedFrom.email}`, "webhook");
  revalidatePath("/admin/mail", "layout");

  return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
}
