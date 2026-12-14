"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { FooterSettings, HomepageContent, NavigationSettings } from "@/lib/types";

export function ContentManagerClient({
  initialHomepage,
  initialNavigation,
  initialFooter,
}: {
  initialHomepage: HomepageContent;
  initialNavigation: NavigationSettings;
  initialFooter: FooterSettings;
}) {
  const [tab, setTab] = useState<"hero" | "sections" | "nav" | "footer">("hero");
  const [hp, setHp] = useState<HomepageContent>(initialHomepage);
  const [nav, setNav] = useState<NavigationSettings>(initialNavigation);
  const [footer, setFooter] = useState<FooterSettings>(initialFooter);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function saveKey(key: string, value: unknown, label: string) {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/settings/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || `Could not save ${label}` });
      } else {
        setNotice({ type: "success", text: `Saved ${label}. Changes are live on the public website.` });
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
            CMS
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Website Content Management
          </h1>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={saving}
          onClick={() => {
            if (tab === "nav") saveKey("navigation", nav, "navigation settings");
            else if (tab === "footer") saveKey("footer", footer, "footer settings");
            else saveKey("homepage", hp, "homepage content");
          }}
        >
          <Save size={14} />
          {saving ? "Saving..." : "Save Current Tab"}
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

      <div className="tabs-bar">
        <button type="button" className={`tab-btn ${tab === "hero" ? "active" : ""}`} onClick={() => setTab("hero")}>
          Hero & Intro
        </button>
        <button type="button" className={`tab-btn ${tab === "sections" ? "active" : ""}`} onClick={() => setTab("sections")}>
          Capabilities, Philosophy & CTA
        </button>
        <button type="button" className={`tab-btn ${tab === "nav" ? "active" : ""}`} onClick={() => setTab("nav")}>
          Navigation Links
        </button>
        <button type="button" className={`tab-btn ${tab === "footer" ? "active" : ""}`} onClick={() => setTab("footer")}>
          Footer & Contact Info
        </button>
      </div>

      {tab === "hero" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 15 }}>
            <h2 className="h3">Homepage Hero</h2>
            <div className="field-group">
              <label className="field-label">Headline</label>
              <input
                className="input"
                value={hp.hero_headline}
                onChange={(e) => setHp({ ...hp, hero_headline: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Description</label>
              <textarea
                className="textarea"
                rows={3}
                value={hp.hero_description}
                onChange={(e) => setHp({ ...hp, hero_description: e.target.value })}
              />
            </div>
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="field-group">
                <label className="field-label">Primary CTA Label</label>
                <input
                  className="input"
                  value={hp.hero_primary_cta_label}
                  onChange={(e) => setHp({ ...hp, hero_primary_cta_label: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Primary CTA URL</label>
                <input
                  className="input mono"
                  value={hp.hero_primary_cta_url}
                  onChange={(e) => setHp({ ...hp, hero_primary_cta_url: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Secondary CTA Label</label>
                <input
                  className="input"
                  value={hp.hero_secondary_cta_label}
                  onChange={(e) => setHp({ ...hp, hero_secondary_cta_label: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Secondary CTA URL</label>
                <input
                  className="input mono"
                  value={hp.hero_secondary_cta_url}
                  onChange={(e) => setHp({ ...hp, hero_secondary_cta_url: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 15 }}>
            <h2 className="h3">Company Introduction</h2>
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="field-group">
                <label className="field-label">Eyebrow</label>
                <input
                  className="input"
                  value={hp.intro_eyebrow}
                  onChange={(e) => setHp({ ...hp, intro_eyebrow: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Heading</label>
                <input
                  className="input"
                  value={hp.intro_heading}
                  onChange={(e) => setHp({ ...hp, intro_heading: e.target.value })}
                />
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">Company Description Body</label>
              <textarea
                className="textarea"
                rows={4}
                value={hp.intro_body}
                onChange={(e) => setHp({ ...hp, intro_body: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {tab === "sections" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 className="h3">What We Do (Capabilities)</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setHp({
                    ...hp,
                    capabilities: [...(hp.capabilities || []), { title: "", description: "" }],
                  })
                }
              >
                <Plus size={14} />
                Add Area
              </button>
            </div>
            {(hp.capabilities || []).map((cap, idx) => (
              <div
                key={idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1.7fr auto",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <input
                  className="input"
                  value={cap.title}
                  placeholder="Domain title"
                  onChange={(e) => {
                    const next = [...hp.capabilities];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setHp({ ...hp, capabilities: next });
                  }}
                />
                <input
                  className="input"
                  value={cap.description}
                  placeholder="Description"
                  onChange={(e) => {
                    const next = [...hp.capabilities];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setHp({ ...hp, capabilities: next });
                  }}
                />
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() =>
                    setHp({
                      ...hp,
                      capabilities: hp.capabilities.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 className="h3">Engineering Philosophy</h2>
            <div className="field-group">
              <label className="field-label">Heading</label>
              <input
                className="input"
                value={hp.philosophy_heading}
                onChange={(e) => setHp({ ...hp, philosophy_heading: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Intro Copy</label>
              <textarea
                className="textarea"
                rows={2}
                value={hp.philosophy_body}
                onChange={(e) => setHp({ ...hp, philosophy_body: e.target.value })}
              />
            </div>
          </div>

          <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 className="h3">Final Call to Action</h2>
            <div className="field-group">
              <label className="field-label">Heading</label>
              <input
                className="input"
                value={hp.final_cta_heading}
                onChange={(e) => setHp({ ...hp, final_cta_heading: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Description</label>
              <textarea
                className="textarea"
                rows={2}
                value={hp.final_cta_description}
                onChange={(e) => setHp({ ...hp, final_cta_description: e.target.value })}
              />
            </div>
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="field-group">
                <label className="field-label">Primary Button Label</label>
                <input
                  className="input"
                  value={hp.final_cta_primary_label}
                  onChange={(e) => setHp({ ...hp, final_cta_primary_label: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Secondary Button Label</label>
                <input
                  className="input"
                  value={hp.final_cta_secondary_label}
                  onChange={(e) => setHp({ ...hp, final_cta_secondary_label: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "nav" && (
        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 className="h3">Header Navigation Links</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setNav({ ...nav, links: [...(nav.links || []), { label: "", href: "/" }] })
              }
            >
              <Plus size={14} />
              Add Link
            </button>
          </div>
          {(nav.links || []).map((link, idx) => (
            <div
              key={idx}
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 10, alignItems: "center" }}
            >
              <input
                className="input"
                placeholder="Label"
                value={link.label}
                onChange={(e) => {
                  const next = [...nav.links];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setNav({ ...nav, links: next });
                }}
              />
              <input
                className="input mono"
                placeholder="/projects"
                value={link.href}
                onChange={(e) => {
                  const next = [...nav.links];
                  next[idx] = { ...next[idx], href: e.target.value };
                  setNav({ ...nav, links: next });
                }}
              />
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setNav({ ...nav, links: nav.links.filter((_, i) => i !== idx) })}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}

          <div className="grid-2" style={{ gap: 14, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
            <div className="field-group">
              <label className="field-label">Header CTA Button Label</label>
              <input
                className="input"
                value={nav.cta_label}
                onChange={(e) => setNav({ ...nav, cta_label: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Header CTA Button Link</label>
              <input
                className="input mono"
                value={nav.cta_href}
                onChange={(e) => setNav({ ...nav, cta_href: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {tab === "footer" && (
        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 className="h3">Footer & Contact Details</h2>
          <div className="field-group">
            <label className="field-label">Company Summary</label>
            <textarea
              className="textarea"
              rows={3}
              value={footer.company_summary}
              onChange={(e) => setFooter({ ...footer, company_summary: e.target.value })}
            />
          </div>
          <div className="grid-2" style={{ gap: 14 }}>
            <div className="field-group">
              <label className="field-label">Public Contact Email</label>
              <input
                className="input mono"
                value={footer.contact_email}
                onChange={(e) => setFooter({ ...footer, contact_email: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Location / Studio Line</label>
              <input
                className="input"
                value={footer.location}
                onChange={(e) => setFooter({ ...footer, location: e.target.value })}
              />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">Copyright Line</label>
            <input
              className="input"
              value={footer.copyright}
              onChange={(e) => setFooter({ ...footer, copyright: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
