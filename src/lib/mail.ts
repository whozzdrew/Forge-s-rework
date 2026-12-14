import crypto from "crypto";
import type { NextRequest } from "next/server";

export const MAILBOX_ADDRESS = (
  process.env.MAIL_FROM_EMAIL || "hello@forgeapi.org"
).trim().toLowerCase();

export const MAILBOX_NAME = (process.env.MAIL_FROM_NAME || "Forge").trim();

export function isMailSendConfigured(): boolean {
  return Boolean((process.env.RESEND_API_KEY || "").trim());
}

export function isMailWebhookConfigured(): boolean {
  return Boolean(
    (process.env.MAIL_WEBHOOK_SECRET || "").trim() ||
      (process.env.RESEND_WEBHOOK_SECRET || "").trim()
  );
}

export function parseEmailAddress(raw: string): { name: string; email: string } {
  const trimmed = (raw || "").trim();
  const angleMatch = trimmed.match(/^(?:"?([^"]*)"?\s*)?<([^>]+)>$/);
  if (angleMatch) {
    return {
      name: (angleMatch[1] || "").trim(),
      email: angleMatch[2].trim().toLowerCase(),
    };
  }
  return { name: "", email: trimmed.toLowerCase() };
}

export function stripHtml(html: string): string {
  return (html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function makeSnippet(text: string, html: string): string {
  const source = (text || "").trim() || stripHtml(html || "");
  const collapsed = source.replace(/\s+/g, " ").trim();
  if (collapsed.length <= 160) return collapsed;
  return collapsed.slice(0, 157).trimEnd() + "...";
}

export function sanitizeMailHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/<form[\s\S]*?<\/form>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "blocked:");
}

export function textToSimpleHtml(text: string): string {
  const escaped = (text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br />");
  return `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; font-size: 14px; line-height: 1.6; color: #111113;">${escaped}</div>`;
}

export interface SendMailInput {
  to: string[];
  cc?: string[];
  bcc?: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
  inReplyTo?: string;
}

export interface SendMailResult {
  ok: boolean;
  providerId?: string;
  error?: string;
}

export async function sendViaResend(input: SendMailInput): Promise<SendMailResult> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) {
    return {
      ok: false,
      error:
        "RESEND_API_KEY is not configured. Add RESEND_API_KEY in Vercel Environment Variables to send live emails from " +
        MAILBOX_ADDRESS +
        ".",
    };
  }

  const headers: Record<string, string> = {};
  if (input.inReplyTo) {
    headers["In-Reply-To"] = input.inReplyTo;
    headers["References"] = input.inReplyTo;
  }

  const payload: Record<string, unknown> = {
    from: `${MAILBOX_NAME} <${MAILBOX_ADDRESS}>`,
    to: input.to,
    subject: input.subject || "(No subject)",
    text: input.text,
    html: input.html || textToSimpleHtml(input.text),
    reply_to: input.replyTo || MAILBOX_ADDRESS,
  };

  if (input.cc && input.cc.length > 0) payload.cc = input.cc;
  if (input.bcc && input.bcc.length > 0) payload.bcc = input.bcc;
  if (Object.keys(headers).length > 0) payload.headers = headers;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        error: data.message || data.error || `Resend returned HTTP ${res.status}`,
      };
    }

    return {
      ok: true,
      providerId: data.id || "",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error sending email via Resend",
    };
  }
}

export interface ResendReceivedEmailData {
  from?: string;
  to?: string[];
  cc?: string[];
  subject?: string;
  text?: string | null;
  html?: string | null;
  message_id?: string;
  headers?: Record<string, string>;
}

export async function fetchResendReceivedEmail(emailId: string): Promise<{
  ok: boolean;
  data?: ResendReceivedEmailData;
  error?: string;
}> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) {
    return {
      ok: false,
      error: "RESEND_API_KEY is not set in Vercel Environment Variables.",
    };
  }
  if (!emailId || emailId === "webhook" || emailId === "system-seed") {
    return { ok: false, error: "No Resend email ID available for this message." };
  }

  let lastError = "Could not fetch email body from Resend.";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(
        `https://api.resend.com/emails/receiving/${encodeURIComponent(emailId)}`,
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const json = (await res.json()) as ResendReceivedEmailData & {
          data?: ResendReceivedEmailData;
        };
        return { ok: true, data: json.data || json };
      }

      const errBody = (await res.json().catch(() => ({}))) as {
        message?: string;
        name?: string;
        error?: string;
      };
      const detail = errBody.message || errBody.error || `HTTP ${res.status}`;
      lastError =
        res.status === 401 || res.status === 403
          ? `Resend API ${res.status} (${detail}). Make sure your RESEND_API_KEY in Vercel has "Full access" permission (not "Sending access" only).`
          : `Resend API ${res.status}: ${detail}`;

      // Retry once if Resend hasn't finished indexing the received email yet
      if ((res.status === 404 || res.status >= 500) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 700));
        continue;
      }
      return { ok: false, error: lastError };
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error fetching received email";
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 500));
        continue;
      }
    }
  }
  return { ok: false, error: lastError };
}

function timingSafeStrEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * Verifies inbound mail webhook authenticity:
 * 1) Bearer / x-webhook-secret matching MAIL_WEBHOOK_SECRET (Cloudflare Email Worker / custom)
 * 2) Svix HMAC-SHA256 signature matching RESEND_WEBHOOK_SECRET (Resend Inbound Webhooks)
 */
export function verifyMailWebhook(req: NextRequest, rawBody: string): boolean {
  const bearerSecret = (process.env.MAIL_WEBHOOK_SECRET || "").trim();
  const resendSecret = (process.env.RESEND_WEBHOOK_SECRET || "").trim();

  // Check Bearer / x-webhook-secret
  if (bearerSecret) {
    const authHeader = (req.headers.get("authorization") || "").trim();
    const token = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const headerSecret = (req.headers.get("x-webhook-secret") || "").trim();
    if (
      (token && timingSafeStrEqual(token, bearerSecret)) ||
      (headerSecret && timingSafeStrEqual(headerSecret, bearerSecret))
    ) {
      return true;
    }
  }

  // Check Resend Svix webhook signature
  if (resendSecret) {
    const svixId = req.headers.get("svix-id") || "";
    const svixTimestamp = req.headers.get("svix-timestamp") || "";
    const svixSignature = req.headers.get("svix-signature") || "";

    if (svixId && svixTimestamp && svixSignature) {
      // Reject timestamps older than 10 minutes
      const tsNum = Number(svixTimestamp);
      if (Number.isFinite(tsNum) && Math.abs(Math.floor(Date.now() / 1000) - tsNum) <= 600) {
        const secretBytes = Buffer.from(
          resendSecret.startsWith("whsec_") ? resendSecret.slice(6) : resendSecret,
          "base64"
        );
        const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`;
        const expected = crypto
          .createHmac("sha256", secretBytes)
          .update(signedContent)
          .digest("base64");

        const signatures = svixSignature.split(" ");
        for (const sig of signatures) {
          const parts = sig.split(",");
          const val = parts.length === 2 ? parts[1] : parts[0];
          if (val && timingSafeStrEqual(val, expected)) {
            return true;
          }
        }
      }
    }
  }

  return false;
}
