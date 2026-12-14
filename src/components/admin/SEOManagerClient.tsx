"use client";

import { useState } from "react";
import { ExternalLink, Image as ImageIcon, Save } from "lucide-react";
import type { SEOSettings } from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

export function SEOManagerClient({ initialSeo }: { initialSeo: SEOSettings }) {
  const [seo, setSeo] = useState<SEOSettings>(initialSeo);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seo),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Could not save SEO settings" });
      } else {
        setNotice({ type: "success", text: "SEO & discoverability settings updated." });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Discoverability
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            SEO & AI Crawler Configuration
          </h1>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
          <Save size={14} />
          {saving ? "Saving..." : "Save SEO Settings"}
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

      <div className="grid-2" style={{ gap: 22, alignItems: "start" }}>
        <form onSubmit={handleSave} className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 className="h3">Global Metadata</h2>

          <div className="field-group">
            <label className="field-label">Default Site Title</label>
            <input
              className="input"
              value={seo.site_title}
              onChange={(e) => setSeo({ ...seo, site_title: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Page Title Template</label>
            <input
              className="input mono"
              value={seo.title_template}
              onChange={(e) => setSeo({ ...seo, title_template: e.target.value })}
              placeholder="%s — Forge"
            />
          </div>

          <div className="field-group">
            <label className="field-label">Default Meta Description</label>
            <textarea
              className="textarea"
              rows={3}
              value={seo.meta_description}
              onChange={(e) => setSeo({ ...seo, meta_description: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Canonical Base URL</label>
            <input
              className="input mono"
              value={seo.canonical_base_url}
              onChange={(e) => setSeo({ ...seo, canonical_base_url: e.target.value })}
              placeholder="https://forgeapi.org"
            />
          </div>

          <div className="field-group">
            <label className="field-label">Default Open Graph Image</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                className="input mono"
                value={seo.og_image_url}
                onChange={(e) => setSeo({ ...seo, og_image_url: e.target.value })}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPickerOpen(true)}
              >
                <ImageIcon size={14} />
                Pick
              </button>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Global Keywords (comma-separated)</label>
            <input
              className="input"
              value={seo.keywords}
              onChange={(e) => setSeo({ ...seo, keywords: e.target.value })}
            />
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
            <input
              type="checkbox"
              checked={seo.allow_indexing}
              onChange={(e) => setSeo({ ...seo, allow_indexing: e.target.checked })}
            />
            Allow search engine & AI crawler indexing (robots.txt)
          </label>
        </form>

        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 className="h3">Dynamic AI & Search Endpoints</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)" }}>
            These endpoints are generated dynamically from your published database entries—any change to projects, statuses, or services reflects here automatically.
          </p>

          {[
            { path: "/llms.txt", desc: "Concise Markdown summary of Forge, products, and services for AI systems." },
            { path: "/llms-full.txt", desc: "Comprehensive Markdown reference including features, specs, and download endpoints." },
            { path: "/sitemap.xml", desc: "Dynamic XML sitemap listing public routes and published project pages." },
            { path: "/robots.txt", desc: "Crawler rules automatically disallowing /admin and /api/admin." },
          ].map((ep) => (
            <a
              key={ep.path}
              href={ep.path}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: "13px 14px",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border)",
                background: "#0c0e12",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: 13.5, color: "var(--accent)" }}>
                  {ep.path}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }}>
                  {ep.desc}
                </div>
              </div>
              <ExternalLink size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            </a>
          ))}
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        defaultCategory="promotional"
        onSelect={(url) => setSeo({ ...seo, og_image_url: url })}
      />
    </div>
  );
}
