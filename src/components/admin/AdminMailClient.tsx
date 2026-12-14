"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Archive,
  CheckCircle2,
  Copy,
  FileEdit,
  Inbox,
  Mail,
  MailOpen,
  PenSquare,
  RefreshCw,
  Search,
  Send,
  Settings2,
  Star,
  Trash2,
  X,
  AlertCircle,
} from "lucide-react";
import type { MailCounts, MailFolder, MailMessage } from "@/lib/types";

type ActiveFolder = MailFolder | "starred";

interface Props {
  mailbox: string;
  mailboxName: string;
  siteUrl: string;
  sendConfigured: boolean;
  webhookConfigured: boolean;
  initialFolder: ActiveFolder;
  initialCounts: MailCounts;
  initialMessages: MailMessage[];
  initialCompose?: {
    open: boolean;
    to?: string;
    subject?: string;
    body?: string;
  };
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function AdminMailClient({
  mailbox,
  mailboxName,
  siteUrl,
  sendConfigured,
  webhookConfigured,
  initialFolder,
  initialCounts,
  initialMessages,
  initialCompose,
}: Props) {
  const router = useRouter();
  const [folder, setFolder] = useState<ActiveFolder>(initialFolder);
  const [counts, setCounts] = useState<MailCounts>(initialCounts);
  const [messages, setMessages] = useState<MailMessage[]>(initialMessages);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCompose, setShowCompose] = useState(Boolean(initialCompose?.open));
  const [showSetup, setShowSetup] = useState(!sendConfigured || !webhookConfigured);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Compose state
  const [to, setTo] = useState(initialCompose?.to || "");
  const [cc, setCc] = useState("");
  const [showCc, setShowCc] = useState(false);
  const [subject, setSubject] = useState(initialCompose?.subject || "");
  const [bodyText, setBodyText] = useState(initialCompose?.body || "");
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const webhookUrl = `${siteUrl.replace(/\/$/, "")}/api/webhooks/mail`;

  async function loadFolder(nextFolder: ActiveFolder, q = search) {
    setLoading(true);
    setFolder(nextFolder);
    try {
      const params = new URLSearchParams({ folder: nextFolder });
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/admin/mail?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        if (data.counts) setCounts(data.counts);
      }
    } finally {
      setLoading(false);
    }
  }

  async function toggleStar(e: React.MouseEvent, msg: MailMessage) {
    e.preventDefault();
    e.stopPropagation();
    const next = !msg.is_starred;
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, is_starred: next } : m)));
    await fetch(`/api/admin/mail/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_starred: next }),
    });
    loadFolder(folder);
  }

  async function toggleRead(e: React.MouseEvent, msg: MailMessage) {
    e.preventDefault();
    e.stopPropagation();
    const next = !msg.is_read;
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, is_read: next } : m)));
    await fetch(`/api/admin/mail/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_read: next }),
    });
    loadFolder(folder);
  }

  async function moveFolder(e: React.MouseEvent, msg: MailMessage, target: MailFolder) {
    e.preventDefault();
    e.stopPropagation();
    await fetch(`/api/admin/mail/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder: target }),
    });
    loadFolder(folder);
  }

  async function handleDelete(e: React.MouseEvent, msg: MailMessage) {
    e.preventDefault();
    e.stopPropagation();
    if (msg.folder !== "trash") {
      await fetch(`/api/admin/mail/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "trash" }),
      });
    } else {
      if (!confirm("Permanently delete this email? This cannot be undone.")) return;
      await fetch(`/api/admin/mail/${msg.id}`, { method: "DELETE" });
    }
    loadFolder(folder);
  }

  async function handleComposeSubmit(action: "send" | "draft") {
    setToast(null);
    setSending(true);
    try {
      const res = await fetch("/api/admin/mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          to,
          cc,
          subject,
          body_text: bodyText,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: "err", text: data.error || "Failed to send email." });
        return;
      }
      setTo("");
      setCc("");
      setSubject("");
      setBodyText("");
      setShowCompose(false);
      setToast({
        type: "ok",
        text:
          action === "draft"
            ? "Saved to Drafts."
            : `Email sent from ${mailbox} to ${data.message?.to_email || to}.`,
      });
      await loadFolder(action === "draft" ? "drafts" : "sent");
      router.refresh();
    } finally {
      setSending(false);
    }
  }

  const folders: { key: ActiveFolder; label: string; icon: typeof Inbox; count?: number }[] = [
    { key: "inbox", label: "Inbox", icon: Inbox, count: counts.unread || counts.inbox },
    { key: "starred", label: "Starred", icon: Star, count: counts.starred },
    { key: "sent", label: "Sent", icon: Send, count: counts.sent },
    { key: "drafts", label: "Drafts", icon: FileEdit, count: counts.drafts },
    { key: "archive", label: "Archive", icon: Archive, count: counts.archive },
    { key: "trash", label: "Trash", icon: Trash2, count: counts.trash },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.025em", margin: 0 }}>
              Forge Mail
            </h1>
            <span
              className="mono"
              style={{
                fontSize: 12,
                padding: "3px 10px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
              }}
            >
              {mailbox}
            </span>
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: 13.5, marginTop: 4 }}>
            Official admin mailbox for receiving &amp; sending live emails as {mailboxName} &lt;
            {mailbox}&gt;.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowSetup((s) => !s)}
            style={{ fontSize: 13 }}
          >
            <Settings2 size={15} />
            {sendConfigured && webhookConfigured ? "Mail Connected" : "Connect Domain / DNS"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadFolder(folder)}
            disabled={loading}
            title="Refresh inbox"
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setToast(null);
              setShowCompose(true);
            }}
          >
            <PenSquare size={15} />
            Compose
          </button>
        </div>
      </div>

      {/* Status & Setup Banner */}
      {showSetup && (
        <div
          className="card"
          style={{
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            borderColor:
              sendConfigured && webhookConfigured
                ? "rgba(48, 209, 88, 0.35)"
                : "rgba(255, 180, 60, 0.35)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <span
                className="mono"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  color: sendConfigured ? "#30D158" : "#FFB43C",
                }}
              >
                {sendConfigured ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                OUTBOUND ({mailbox}): {sendConfigured ? "LIVE (RESEND)" : "ADD RESEND_API_KEY"}
              </span>
              <span
                className="mono"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  color: webhookConfigured ? "#30D158" : "#FFB43C",
                }}
              >
                {webhookConfigured ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                INBOUND WEBHOOK:{" "}
                {webhookConfigured ? "CONFIGURED" : "ADD RESEND_WEBHOOK_SECRET / MAIL_WEBHOOK_SECRET"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowSetup(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--text-muted)",
                cursor: "pointer",
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
            <div>
              <strong>1. Outbound sending (Free):</strong> Verify <code>forgeapi.org</code> in{" "}
              <strong>Resend</strong> (adds SPF/DKIM DNS records) and set{" "}
              <code>RESEND_API_KEY</code> in Vercel Environment Variables.
            </div>
            <div style={{ marginTop: 4 }}>
              <strong>2. Inbound receiving (Free):</strong> Point Resend Inbound Webhooks (
              <code>email.received</code>) or a Cloudflare Email Routing Worker to:
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 8,
                padding: "8px 12px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid var(--border)",
              }}
            >
              <code className="mono" style={{ fontSize: 12, flex: 1, overflowX: "auto" }}>
                POST {webhookUrl}
              </code>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: "4px 10px", fontSize: 12 }}
                onClick={() => {
                  navigator.clipboard?.writeText(webhookUrl);
                  setCopiedWebhook(true);
                  setTimeout(() => setCopiedWebhook(false), 1800);
                }}
              >
                <Copy size={13} />
                {copiedWebhook ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          className="card"
          style={{
            padding: "12px 16px",
            borderColor:
              toast.type === "ok" ? "rgba(48, 209, 88, 0.4)" : "rgba(255, 69, 58, 0.45)",
            color: toast.type === "ok" ? "#30D158" : "#FF6B6B",
            fontSize: 13.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            style={{ background: "none", border: "none", color: "inherit", cursor: "pointer" }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Main Mail Workspace */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "210px 1fr",
          gap: 16,
          alignItems: "start",
        }}
      >
        {/* Folder Rail */}
        <div className="card" style={{ padding: 10, display: "flex", flexDirection: "column", gap: 4 }}>
          {folders.map((f) => {
            const Icon = f.icon;
            const active = folder === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => loadFolder(f.key)}
                className={`admin-nav-link ${active ? "active" : ""}`}
                style={{
                  width: "100%",
                  border: "none",
                  background: active ? "rgba(255,255,255,0.08)" : "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <Icon size={15} />
                <span style={{ flex: 1 }}>{f.label}</span>
                {typeof f.count === "number" && f.count > 0 && (
                  <span
                    className="mono"
                    style={{
                      fontSize: 11,
                      padding: "1px 6px",
                      borderRadius: 4,
                      background:
                        f.key === "inbox" && counts.unread > 0
                          ? "rgba(48, 209, 88, 0.2)"
                          : "rgba(255,255,255,0.08)",
                      color:
                        f.key === "inbox" && counts.unread > 0 ? "#30D158" : "var(--text-secondary)",
                    }}
                  >
                    {f.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Message List */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadFolder(folder, search);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 16px",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <Search size={15} style={{ color: "var(--text-muted)" }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${folder}...`}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "var(--text-primary)",
                fontSize: 13.5,
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  loadFolder(folder, "");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                }}
              >
                <X size={14} />
              </button>
            )}
          </form>

          {messages.length === 0 ? (
            <div style={{ padding: "56px 24px", textAlign: "center", color: "var(--text-muted)" }}>
              <Mail size={28} style={{ margin: "0 auto 12px", opacity: 0.5 }} />
              <div style={{ fontSize: 15, color: "var(--text-primary)", fontWeight: 500 }}>
                No emails in {folder}
              </div>
              <div style={{ fontSize: 13, marginTop: 4 }}>
                {folder === "inbox"
                  ? `Emails sent to ${mailbox} will appear here automatically.`
                  : `You don't have any messages in ${folder} yet.`}
              </div>
            </div>
          ) : (
            <div>
              {messages.map((msg) => {
                const peer =
                  msg.direction === "outbound"
                    ? `To: ${msg.to_email || "(No recipient)"}`
                    : msg.from_name
                      ? `${msg.from_name} <${msg.from_email}>`
                      : msg.from_email;

                return (
                  <Link
                    key={msg.id}
                    href={`/admin/mail/${msg.id}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "28px 210px 1fr auto auto",
                      alignItems: "center",
                      gap: 12,
                      padding: "13px 16px",
                      borderBottom: "1px solid var(--border)",
                      background: msg.is_read ? "transparent" : "rgba(255,255,255,0.035)",
                      textDecoration: "none",
                      color: "inherit",
                      transition: "background 0.15s ease",
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => toggleStar(e, msg)}
                      title={msg.is_starred ? "Unstar" : "Star"}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: msg.is_starred ? "#F5B841" : "var(--text-muted)",
                        padding: 0,
                        display: "flex",
                      }}
                    >
                      <Star size={15} fill={msg.is_starred ? "#F5B841" : "none"} />
                    </button>

                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: msg.is_read ? 400 : 600,
                        color: "var(--text-primary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {peer}
                    </div>

                    <div
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontSize: 13.5,
                      }}
                    >
                      <span
                        style={{
                          fontWeight: msg.is_read ? 400 : 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        {msg.subject}
                      </span>
                      {msg.snippet && (
                        <span style={{ color: "var(--text-muted)", marginLeft: 8 }}>
                          — {msg.snippet}
                        </span>
                      )}
                    </div>

                    <span
                      className="mono"
                      style={{ fontSize: 11.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}
                    >
                      {formatDateShort(msg.created_at)}
                    </span>

                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        onClick={(e) => toggleRead(e, msg)}
                        title={msg.is_read ? "Mark as unread" : "Mark as read"}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "var(--text-muted)",
                          padding: 4,
                        }}
                      >
                        {msg.is_read ? <Mail size={14} /> : <MailOpen size={14} />}
                      </button>
                      {msg.folder !== "archive" && (
                        <button
                          type="button"
                          onClick={(e) => moveFolder(e, msg, "archive")}
                          title="Archive"
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "var(--text-muted)",
                            padding: 4,
                          }}
                        >
                          <Archive size={14} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, msg)}
                        title={msg.folder === "trash" ? "Delete permanently" : "Move to trash"}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "var(--text-muted)",
                          padding: 4,
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "rgba(0,0,0,0.68)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            className="card"
            style={{
              width: "100%",
              maxWidth: 640,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              gap: 14,
              background: "var(--surface)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>New Email</h2>
                <div className="mono" style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                  From: {mailboxName} &lt;{mailbox}&gt;
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCompose(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <label className="field-label" style={{ margin: 0 }}>
                    To
                  </label>
                  {!showCc && (
                    <button
                      type="button"
                      onClick={() => setShowCc(true)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--text-muted)",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      + Add CC
                    </button>
                  )}
                </div>
                <input
                  className="input"
                  type="text"
                  placeholder="client@company.com"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </div>

              {showCc && (
                <div>
                  <label className="field-label">CC</label>
                  <input
                    className="input"
                    type="text"
                    placeholder="team@company.com"
                    value={cc}
                    onChange={(e) => setCc(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="field-label">Subject</label>
                <input
                  className="input"
                  type="text"
                  placeholder="Project inquiry follow-up"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label">Message</label>
                <textarea
                  className="input"
                  rows={8}
                  placeholder="Write your email..."
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  style={{ resize: "vertical", fontFamily: "inherit" }}
                />
              </div>
            </div>

            {toast && toast.type === "err" && (
              <div style={{ color: "#FF6B6B", fontSize: 13 }}>{toast.text}</div>
            )}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                paddingTop: 6,
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                disabled={sending}
                onClick={() => handleComposeSubmit("draft")}
              >
                Save Draft
              </button>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCompose(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={sending}
                  onClick={() => handleComposeSubmit("send")}
                >
                  <Send size={14} />
                  {sending ? "Sending..." : "Send Email"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
