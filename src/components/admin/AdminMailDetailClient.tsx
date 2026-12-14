"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Archive,
  ArrowLeft,
  Inbox,
  Mail,
  Reply,
  Send,
  Star,
  Trash2,
} from "lucide-react";
import type { MailFolder, MailMessage } from "@/lib/types";

interface Props {
  mailbox: string;
  mailboxName: string;
  sendConfigured: boolean;
  initialMessage: MailMessage;
  initialThread: MailMessage[];
}

function formatFullDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function initialsOf(name: string, email: string): string {
  const src = (name || email || "F").trim();
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export function AdminMailDetailClient({
  mailbox,
  mailboxName,
  sendConfigured,
  initialMessage,
  initialThread,
}: Props) {
  const router = useRouter();
  const [message, setMessage] = useState<MailMessage>(initialMessage);
  const [thread, setThread] = useState<MailMessage[]>(
    initialThread.length > 0 ? initialThread : [initialMessage]
  );

  // Determine default reply recipient
  const lastInbound = [...thread].reverse().find((m) => m.direction === "inbound");
  const defaultReplyTo = lastInbound
    ? lastInbound.reply_to || lastInbound.from_email
    : message.direction === "outbound"
      ? message.to_email
      : message.from_email;

  const [replyTo, setReplyTo] = useState(defaultReplyTo);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function toggleStar() {
    const next = !message.is_starred;
    setMessage((m) => ({ ...m, is_starred: next }));
    await fetch(`/api/admin/mail/${message.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_starred: next }),
    });
  }

  async function moveTo(folder: MailFolder) {
    await fetch(`/api/admin/mail/${message.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder }),
    });
    router.push("/admin/mail");
    router.refresh();
  }

  async function markUnread() {
    await fetch(`/api/admin/mail/${message.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_read: false }),
    });
    router.push("/admin/mail");
    router.refresh();
  }

  async function deleteMessage() {
    if (message.folder !== "trash") {
      await moveTo("trash");
      return;
    }
    if (!confirm("Permanently delete this email?")) return;
    await fetch(`/api/admin/mail/${message.id}`, { method: "DELETE" });
    router.push("/admin/mail");
    router.refresh();
  }

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSending(true);
    setStatusMsg(null);
    try {
      const baseSubject = message.subject.replace(/^re:\s*/i, "").trim();
      const latestMsg = thread[thread.length - 1] || message;
      const res = await fetch("/api/admin/mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send",
          to: replyTo,
          subject: `Re: ${baseSubject}`,
          body_text: replyText,
          thread_id: message.thread_id || message.id,
          in_reply_to: latestMsg.message_id_header || "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Failed to send reply." });
        return;
      }
      if (data.message) {
        setThread((prev) => [...prev, data.message]);
      }
      setReplyText("");
      setStatusMsg({ type: "ok", text: `Reply sent from ${mailbox} to ${replyTo}.` });
      router.refresh();
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 960 }}>
      {/* Top Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <Link href="/admin/mail" className="btn btn-secondary" style={{ fontSize: 13 }}>
          <ArrowLeft size={15} />
          Back to {mailbox}
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={toggleStar}
            style={{ fontSize: 13 }}
          >
            <Star
              size={14}
              fill={message.is_starred ? "#F5B841" : "none"}
              color={message.is_starred ? "#F5B841" : "currentColor"}
            />
            {message.is_starred ? "Starred" : "Star"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={markUnread}
            style={{ fontSize: 13 }}
          >
            <Mail size={14} />
            Mark Unread
          </button>
          {message.folder !== "inbox" && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => moveTo("inbox")}
              style={{ fontSize: 13 }}
            >
              <Inbox size={14} />
              Move to Inbox
            </button>
          )}
          {message.folder !== "archive" && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => moveTo("archive")}
              style={{ fontSize: 13 }}
            >
              <Archive size={14} />
              Archive
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={deleteMessage}
            style={{ fontSize: 13, color: "#FF6B6B" }}
          >
            <Trash2 size={14} />
            {message.folder === "trash" ? "Delete Forever" : "Trash"}
          </button>
        </div>
      </div>

      {/* Subject Header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>
            {message.subject}
          </h1>
          <span
            className="mono"
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              padding: "2px 8px",
              borderRadius: 4,
              background: "rgba(255,255,255,0.07)",
              color: "var(--text-secondary)",
            }}
          >
            {message.folder}
          </span>
          <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
            ID: {message.id}
          </span>
        </div>
      </div>

      {/* Thread Messages */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {thread.map((item) => {
          const isOutbound = item.direction === "outbound";
          return (
            <article
              key={item.id}
              className="card"
              style={{
                padding: 22,
                borderColor:
                  item.id === message.id ? "rgba(255,255,255,0.18)" : "var(--border)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 12,
                  paddingBottom: 14,
                  borderBottom: "1px solid var(--border)",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    className="mono"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 999,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 600,
                      background: isOutbound
                        ? "rgba(48, 209, 88, 0.14)"
                        : "rgba(255,255,255,0.08)",
                      color: isOutbound ? "#30D158" : "var(--text-primary)",
                      border: "1px solid var(--border)",
                      flexShrink: 0,
                    }}
                  >
                    {initialsOf(item.from_name, item.from_email)}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>
                      {item.from_name ? `${item.from_name} ` : ""}
                      <span style={{ fontWeight: 400, color: "var(--text-secondary)" }}>
                        &lt;{item.from_email}&gt;
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>
                      To: {item.to_email}
                      {item.cc ? ` · CC: ${item.cc}` : ""}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                    {formatFullDate(item.created_at)}
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: 10.5,
                      marginTop: 3,
                      textTransform: "uppercase",
                      color:
                        item.delivery_status === "sent" || item.delivery_status === "received"
                          ? "#30D158"
                          : item.delivery_status === "failed"
                            ? "#FF6B6B"
                            : "var(--text-muted)",
                    }}
                  >
                    {item.delivery_status}
                  </div>
                </div>
              </div>

              <div style={{ paddingTop: 16 }}>
                {item.body_html ? (
                  <div
                    style={{
                      background: "#ffffff",
                      color: "#111113",
                      borderRadius: 10,
                      padding: 20,
                      fontSize: 14.5,
                      lineHeight: 1.65,
                      overflowX: "auto",
                    }}
                    dangerouslySetInnerHTML={{ __html: item.body_html }}
                  />
                ) : item.body_text ? (
                  <pre
                    style={{
                      margin: 0,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      fontFamily: "inherit",
                      fontSize: 14.5,
                      lineHeight: 1.7,
                      color: "var(--text-primary)",
                    }}
                  >
                    {item.body_text}
                  </pre>
                ) : (
                  <div
                    style={{
                      padding: 16,
                      borderRadius: 10,
                      background: "rgba(255, 180, 60, 0.08)",
                      border: "1px solid rgba(255, 180, 60, 0.3)",
                      color: "#FFB43C",
                      fontSize: 13.5,
                      lineHeight: 1.6,
                    }}
                  >
                    <strong>Email body could not be loaded yet.</strong>
                    <div style={{ marginTop: 6, color: "var(--text-secondary)" }}>
                      {item.error_message ||
                        "Resend's webhook only sends metadata — Forge fetches the full email body using RESEND_API_KEY. Make sure your RESEND_API_KEY in Vercel has \"Full access\" permission (not \"Sending access\" only), then refresh this page."}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Inline Reply Box */}
      <form
        onSubmit={handleReply}
        className="card"
        style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 500 }}>
            <Reply size={15} />
            Reply from {mailboxName} &lt;{mailbox}&gt;
          </div>
          {!sendConfigured && (
            <span className="mono" style={{ fontSize: 11.5, color: "#FFB43C" }}>
              Add RESEND_API_KEY in Vercel to send live replies
            </span>
          )}
        </div>

        <div>
          <label className="field-label">To</label>
          <input
            className="input"
            type="text"
            value={replyTo}
            onChange={(e) => setReplyTo(e.target.value)}
            placeholder="recipient@example.com"
          />
        </div>

        <textarea
          className="input"
          rows={5}
          placeholder={`Write a reply as ${mailbox}...`}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          style={{ resize: "vertical", fontFamily: "inherit" }}
        />

        {statusMsg && (
          <div
            style={{
              fontSize: 13,
              color: statusMsg.type === "ok" ? "#30D158" : "#FF6B6B",
            }}
          >
            {statusMsg.text}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={sending || !replyText.trim()}
          >
            <Send size={14} />
            {sending ? "Sending..." : "Send Reply"}
          </button>
        </div>
      </form>
    </div>
  );
}
