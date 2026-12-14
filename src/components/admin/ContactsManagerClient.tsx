"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, Trash2 } from "lucide-react";
import type { ContactStatus, ContactSubmission } from "@/lib/types";

export function ContactsManagerClient({
  initialContacts,
}: {
  initialContacts: ContactSubmission[];
}) {
  const [contacts, setContacts] = useState<ContactSubmission[]>(initialContacts);
  const [filter, setFilter] = useState<"all" | ContactStatus>("all");
  const [selected, setSelected] = useState<ContactSubmission | null>(initialContacts[0] || null);
  const [notice, setNotice] = useState<string>("");

  const visible = filter === "all" ? contacts : contacts.filter((c) => c.status === filter);

  async function updateStatus(id: string, status: ContactStatus) {
    const res = await fetch(`/api/admin/contacts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
      setSelected((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
      setNotice(`Marked inquiry as ${status}.`);
    }
  }

  async function deleteContact(c: ContactSubmission) {
    if (!window.confirm(`Delete inquiry from ${c.name}?`)) return;
    const res = await fetch(`/api/admin/contacts/${c.id}`, { method: "DELETE" });
    if (res.ok) {
      const next = contacts.filter((x) => x.id !== c.id);
      setContacts(next);
      if (selected?.id === c.id) setSelected(next[0] || null);
      setNotice(`Deleted inquiry from ${c.name}.`);
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Inbox
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Contact Submissions ({contacts.length})
          </h1>
        </div>
        <div className="filter-pills">
          {(["all", "pending", "contacted", "completed"] as const).map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-pill ${filter === st ? "active" : ""}`}
              onClick={() => setFilter(st)}
            >
              {st === "all" ? "All" : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="alert alert-success" style={{ marginBottom: 16 }}>
          {notice}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="surface-card" style={{ padding: 48, textAlign: "center" }}>
          <p style={{ color: "var(--text-muted)", margin: 0 }}>
            No contact inquiries in this view yet. Submissions from /services and /contact appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid-2" style={{ gap: 20, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {visible.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelected(c)}
                className="surface-card"
                style={{
                  textAlign: "left",
                  cursor: "pointer",
                  padding: 16,
                  borderColor:
                    selected?.id === c.id ? "var(--accent)" : "var(--border)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 6 }}>
                  <strong style={{ fontSize: 14.5 }}>{c.name}</strong>
                  <span className="tag mono">{c.status}</span>
                </div>
                <div className="mono" style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {c.project_type} {c.budget ? `· ${c.budget}` : ""}
                </div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 6 }}>
                  {c.description.slice(0, 110)}
                  {c.description.length > 110 ? "..." : ""}
                </div>
              </button>
            ))}
          </div>

          {selected && (
            <div className="surface-card" style={{ position: "sticky", top: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                <div>
                  <h2 className="h3" style={{ fontSize: "1.25rem" }}>
                    {selected.name}
                  </h2>
                  <div className="mono" style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 4 }}>
                    {selected.email}
                    {selected.company ? ` · ${selected.company}` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteContact(selected)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  marginTop: 16,
                  paddingBottom: 16,
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <span className="tag">{selected.project_type}</span>
                {selected.budget && <span className="tag mono">{selected.budget}</span>}
                <span className="tag mono">
                  {new Date(selected.created_at).toLocaleString()}
                </span>
              </div>

              <div style={{ marginTop: 18 }}>
                <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8 }}>
                  PROJECT DESCRIPTION
                </div>
                <p style={{ margin: 0, color: "var(--text)", whiteSpace: "pre-line", fontSize: 14.5 }}>
                  {selected.description}
                </p>
              </div>

              <div
                style={{
                  marginTop: 24,
                  paddingTop: 18,
                  borderTop: "1px solid var(--border)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", gap: 6 }}>
                  {(["pending", "contacted", "completed"] as ContactStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`btn btn-sm ${selected.status === st ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => updateStatus(selected.id, st)}
                    >
                      {st.charAt(0).toUpperCase() + st.slice(1)}
                    </button>
                  ))}
                </div>
                <Link
                  href={`/admin/mail?compose=1&to=${encodeURIComponent(selected.email)}&subject=${encodeURIComponent(`Re: ${selected.project_type || "Your Forge inquiry"}`)}&body=${encodeURIComponent(`Hi ${selected.name},\n\nThanks for reaching out to Forge regarding ${selected.project_type || "your project"}.\n\n`)}`}
                  className="btn btn-primary btn-sm"
                >
                  <Mail size={14} />
                  Reply via Forge Mail
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
