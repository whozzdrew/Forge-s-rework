"use client";

import { useState } from "react";
import { Image as ImageIcon, KeyRound, Save } from "lucide-react";
import type { BrandingSettings } from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

export function BrandingManagerClient({
  initialBranding,
}: {
  initialBranding: BrandingSettings;
}) {
  const [b, setB] = useState<BrandingSettings>(initialBranding);
  const [pickerTarget, setPickerTarget] = useState<null | "main" | "alt" | "favicon">(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings/branding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(b),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Could not update branding" });
      } else {
        setNotice({
          type: "success",
          text: "Branding settings saved. Logo, favicon, and colors updated across the site.",
        });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/auth/me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Password update failed" });
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setNotice({ type: "success", text: "Administrator password updated." });
      }
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Identity
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Branding & Visual Settings
          </h1>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
          <Save size={14} />
          {saving ? "Saving..." : "Save Branding"}
        </button>
      </div>

      {notice && (
        <div
          className={`alert ${notice.type === "error" ? "alert-error" : "alert-success"}`}
          style={{ marginBottom: 18 }}
        >
          {notice.text}
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 className="h3">Company Identity</h2>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="field-group">
              <label className="field-label">Company Name</label>
              <input
                className="input"
                value={b.company_name}
                onChange={(e) => setB({ ...b, company_name: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Tagline</label>
              <input
                className="input"
                value={b.company_tagline}
                onChange={(e) => setB({ ...b, company_tagline: e.target.value })}
              />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">Company Description</label>
            <textarea
              className="textarea"
              rows={3}
              value={b.company_description}
              onChange={(e) => setB({ ...b, company_description: e.target.value })}
            />
          </div>
        </div>

        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 className="h3">Logos & Favicon</h2>
          <div className="grid-3" style={{ gap: 16 }}>
            {(
              [
                ["main", "Main Logo", b.main_logo_url],
                ["alt", "Alternative Logo / Mark", b.alt_logo_url],
                ["favicon", "Favicon", b.favicon_url],
              ] as ["main" | "alt" | "favicon", string, string][]
            ).map(([key, label, val]) => (
              <div key={key} className="field-group">
                <label className="field-label">{label}</label>
                <div
                  style={{
                    height: 68,
                    background: "#08090c",
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 8,
                    padding: 10,
                  }}
                >
                  {val ? (
                    <img src={val} alt={label} style={{ maxHeight: 42, maxWidth: "100%", objectFit: "contain" }} />
                  ) : (
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Not set</span>
                  )}
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <input
                    className="input mono"
                    style={{ fontSize: 12 }}
                    value={val}
                    onChange={(e) => {
                      if (key === "main") setB({ ...b, main_logo_url: e.target.value });
                      else if (key === "alt") setB({ ...b, alt_logo_url: e.target.value });
                      else setB({ ...b, favicon_url: e.target.value });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPickerTarget(key)}
                  >
                    <ImageIcon size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 className="h3">Brand Colors</h2>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="field-group">
              <label className="field-label">Primary Brand Color</label>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input
                  type="color"
                  value={b.primary_color}
                  onChange={(e) => setB({ ...b, primary_color: e.target.value })}
                  style={{ width: 44, height: 38, padding: 2, background: "transparent", border: "1px solid var(--border)", borderRadius: 6 }}
                />
                <input
                  className="input mono"
                  value={b.primary_color}
                  onChange={(e) => setB({ ...b, primary_color: e.target.value })}
                />
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">Secondary Brand Color</label>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input
                  type="color"
                  value={b.secondary_color}
                  onChange={(e) => setB({ ...b, secondary_color: e.target.value })}
                  style={{ width: 44, height: 38, padding: 2, background: "transparent", border: "1px solid var(--border)", borderRadius: 6 }}
                />
                <input
                  className="input mono"
                  value={b.secondary_color}
                  onChange={(e) => setB({ ...b, secondary_color: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 className="h3">Social Links</h2>
          <div className="grid-2" style={{ gap: 14 }}>
            {(["github", "twitter", "linkedin", "discord", "youtube"] as const).map((net) => (
              <div key={net} className="field-group">
                <label className="field-label" style={{ textTransform: "capitalize" }}>
                  {net}
                </label>
                <input
                  className="input mono"
                  placeholder={`https://${net}.com/...`}
                  value={b.social_links?.[net] || ""}
                  onChange={(e) =>
                    setB({
                      ...b,
                      social_links: { ...b.social_links, [net]: e.target.value },
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* Admin Security */}
      <form
        onSubmit={handleChangePassword}
        className="surface-card"
        style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 14 }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <KeyRound size={16} style={{ color: "var(--accent)" }} />
          <h2 className="h3">Change Administrator Password</h2>
        </div>
        <div className="grid-2" style={{ gap: 14 }}>
          <div className="field-group">
            <label className="field-label">Current Password</label>
            <input
              type="password"
              className="input"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label">New Password (min 10 chars)</label>
            <input
              type="password"
              className="input"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
        </div>
        <div>
          <button type="submit" className="btn btn-secondary btn-sm" disabled={pwSaving}>
            {pwSaving ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        defaultCategory="company_logo"
        onSelect={(url) => {
          if (pickerTarget === "main") setB({ ...b, main_logo_url: url });
          else if (pickerTarget === "alt") setB({ ...b, alt_logo_url: url });
          else if (pickerTarget === "favicon") setB({ ...b, favicon_url: url });
        }}
      />
    </div>
  );
}
