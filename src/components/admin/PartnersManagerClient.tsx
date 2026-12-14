"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Image as ImageIcon, Plus, Save, Trash2 } from "lucide-react";
import type { PartnerEntry, PartnersSettings } from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

export function PartnersManagerClient({
  initialPartners,
}: {
  initialPartners: PartnersSettings;
}) {
  const [cfg, setCfg] = useState<PartnersSettings>(initialPartners);
  const [pickerIdx, setPickerIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSave() {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings/partners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Could not save partners" });
      } else {
        setNotice({ type: "success", text: "Partners page updated live." });
      }
    } finally {
      setSaving(false);
    }
  }

  function addPartner() {
    const next: PartnerEntry = {
      id: `partner-${Date.now()}`,
      name: "New Partner",
      category: "Technology Partner",
      description: "Describe the integration or partnership with Forge.",
      logo_url: "",
      website_url: "https://",
      featured: false,
      active: true,
    };
    setCfg({ ...cfg, partners: [...(cfg.partners || []), next] });
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Ecosystem
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Partners Directory
          </h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/partners" target="_blank" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} />
            View /partners
          </Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
            <Save size={14} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`alert ${notice.type === "error" ? "alert-error" : "alert-success"}`}
          style={{ marginBottom: 18 }}
        >
          {notice.text}
        </div>
      )}

      {/* Page Header */}
      <div className="surface-card" style={{ marginBottom: 22, display: "flex", flexDirection: "column", gap: 14 }}>
        <h2 className="h3">Page Header</h2>
        <div className="grid-2" style={{ gap: 14 }}>
          <div className="field-group">
            <label className="field-label">Eyebrow</label>
            <input
              className="input"
              value={cfg.eyebrow || ""}
              onChange={(e) => setCfg({ ...cfg, eyebrow: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Headline</label>
            <input
              className="input"
              value={cfg.headline || ""}
              onChange={(e) => setCfg({ ...cfg, headline: e.target.value })}
            />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">Description</label>
          <textarea
            className="textarea"
            rows={2}
            value={cfg.description || ""}
            onChange={(e) => setCfg({ ...cfg, description: e.target.value })}
          />
        </div>
      </div>

      {/* Partners List */}
      <div className="surface-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 className="h3">Partners ({(cfg.partners || []).length})</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addPartner}>
            <Plus size={14} />
            Add Partner
          </button>
        </div>

        {(cfg.partners || []).length === 0 ? (
          <p style={{ color: "var(--text-muted)", margin: 0, fontSize: 14 }}>
            No partners added yet. Click &quot;Add Partner&quot; to list technology or agency partners on /partners.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {cfg.partners.map((p, idx) => (
              <div
                key={p.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  background: "#08090c",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div className="grid-3" style={{ gap: 10 }}>
                  <input
                    className="input"
                    placeholder="Partner name"
                    value={p.name}
                    onChange={(e) => {
                      const next = [...cfg.partners];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setCfg({ ...cfg, partners: next });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Category (e.g. Technology Partner)"
                    value={p.category}
                    onChange={(e) => {
                      const next = [...cfg.partners];
                      next[idx] = { ...next[idx], category: e.target.value };
                      setCfg({ ...cfg, partners: next });
                    }}
                  />
                  <input
                    className="input mono"
                    placeholder="https://partner.com"
                    value={p.website_url}
                    onChange={(e) => {
                      const next = [...cfg.partners];
                      next[idx] = { ...next[idx], website_url: e.target.value };
                      setCfg({ ...cfg, partners: next });
                    }}
                  />
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <input
                    className="input"
                    placeholder="Short partnership description"
                    value={p.description}
                    onChange={(e) => {
                      const next = [...cfg.partners];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setCfg({ ...cfg, partners: next });
                    }}
                  />
                  <div style={{ display: "flex", gap: 6 }}>
                    <input
                      className="input mono"
                      placeholder="Logo URL (/api/media/...)"
                      value={p.logo_url}
                      onChange={(e) => {
                        const next = [...cfg.partners];
                        next[idx] = { ...next[idx], logo_url: e.target.value };
                        setCfg({ ...cfg, partners: next });
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setPickerIdx(idx)}
                    >
                      <ImageIcon size={13} />
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={p.active}
                      onChange={(e) => {
                        const next = [...cfg.partners];
                        next[idx] = { ...next[idx], active: e.target.checked };
                        setCfg({ ...cfg, partners: next });
                      }}
                    />
                    Visible on /partners
                  </label>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      setCfg({ ...cfg, partners: cfg.partners.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <MediaPickerModal
        open={pickerIdx !== null}
        onClose={() => setPickerIdx(null)}
        defaultCategory="promotional"
        onSelect={(url) => {
          if (pickerIdx === null) return;
          const next = [...cfg.partners];
          next[pickerIdx] = { ...next[pickerIdx], logo_url: url };
          setCfg({ ...cfg, partners: next });
        }}
      />
    </div>
  );
}
