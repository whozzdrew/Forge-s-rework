"use client";

import { useState } from "react";
import { Check, Image as ImageIcon, KeyRound, Plus, Save, Trash2 } from "lucide-react";
import type {
  BackgroundStyle,
  BrandingSettings,
  CustomStatusDefinition,
  LayoutVariant,
  SiteTheme,
  StatusTone,
} from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

const BACKGROUNDS: {
  id: BackgroundStyle;
  name: string;
  desc: string;
  tag: string;
}[] = [
  {
    id: "ash",
    name: "Drifting Ash & Embers",
    desc: "3D parallax ash flakes and glowing micro-embers drifting with cursor wind turbulence.",
    tag: "Particles",
  },
  {
    id: "aurora",
    name: "Liquid Silk Aurora",
    desc: "Volumetric multi-layer flowing aurora silk ribbons, ambient glows, and starlight shimmer.",
    tag: "Volumetric",
  },
  {
    id: "constellation",
    name: "Neural Mesh & Pulses",
    desc: "Glowing hub nodes with live traveling signal pulses and an interactive magnetic cursor web.",
    tag: "Interactive",
  },
  {
    id: "topography",
    name: "3D Flowing Topography",
    desc: "28-layer illuminated elevation terrain waves with mouse-reactive topographic ripples.",
    tag: "3D Waves",
  },
  {
    id: "radial-beams",
    name: "Light Shafts & Horizon Grid",
    desc: "Sweeping volumetric studio light beams over an animated receding perspective floor grid.",
    tag: "Cinematic",
  },
  {
    id: "minimal",
    name: "Interactive Dot Matrix",
    desc: "Precision architectural engineering dot grid that illuminates and ripples around your cursor.",
    tag: "Precision",
  },
];

const THEMES: {
  id: SiteTheme;
  name: string;
  desc: string;
  swatches: [string, string, string];
}[] = [
  {
    id: "apple-pro",
    name: "Apple Pro Titanium",
    desc: "Pitch black obsidian with brushed silver titanium and drifting ash.",
    swatches: ["#000000", "#14161D", "#F5F5F7"],
  },
  {
    id: "swiss-light",
    name: "Swiss Editorial Light",
    desc: "Gallery off-white canvas with stark jet-black ink and hairline borders.",
    swatches: ["#F8F8FA", "#FFFFFF", "#0A0B0E"],
  },
  {
    id: "midnight-cobalt",
    name: "Midnight Cobalt",
    desc: "Deep sapphire obsidian with crisp steel-blue studio illumination.",
    swatches: ["#03060F", "#0E162E", "#60A5FA"],
  },
  {
    id: "forged-ember",
    name: "Forged Ember",
    desc: "Matte warm carbon with molten copper highlights and ember ash.",
    swatches: ["#090706", "#1A1411", "#E57A44"],
  },
  {
    id: "emerald-terminal",
    name: "Emerald Precision",
    desc: "Deep dark graphite with crisp emerald technical accents.",
    swatches: ["#030907", "#0E1C17", "#34D399"],
  },
];

const VARIANTS: {
  id: LayoutVariant;
  name: string;
  desc: string;
  badge: string;
}[] = [
  {
    id: "cinematic",
    name: "Apple Pro Cinematic",
    desc: "Centered hero, frosted pill navigation, rounded 22px 3D hardware frames.",
    badge: "Default",
  },
  {
    id: "editorial",
    name: "Swiss Architectural",
    desc: "Full-width top bar, left-aligned editorial hero, crisp 4px architectural edges.",
    badge: "Sharp",
  },
  {
    id: "brutalist-tech",
    name: "Mono Technical",
    desc: "Monospace display headlines, zero-radius industrial frames, exposed technical borders.",
    badge: "0px Radius",
  },
  {
    id: "soft-glass",
    name: "Luminous Soft Glass",
    desc: "Ultra-rounded 28px frosted glass surfaces with elevated ambient translucency.",
    badge: "Frosted",
  },
];

export function BrandingManagerClient({
  initialBranding,
  initialStatuses,
}: {
  initialBranding: BrandingSettings;
  initialStatuses: CustomStatusDefinition[];
}) {
  const [b, setB] = useState<BrandingSettings>({
    ...initialBranding,
    theme: initialBranding.theme || "apple-pro",
    layout_variant: initialBranding.layout_variant || "cinematic",
    background_style: initialBranding.background_style || "ash",
    background_image_url: initialBranding.background_image_url || "",
  });
  const [statuses, setStatuses] = useState<CustomStatusDefinition[]>(initialStatuses);
  const [pickerTarget, setPickerTarget] = useState<null | "main" | "alt" | "favicon" | "bg">(null);
  const [saving, setSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  async function handleSave(e?: React.FormEvent) {
    if (e) e.preventDefault();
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
          text: `Saved! Theme "${b.theme}" and style variant "${b.layout_variant}" are now live across the public website.`,
        });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveStatuses() {
    setStatusSaving(true);
    setNotice(null);
    try {
      const cleaned = statuses
        .filter((s) => s.key.trim() && s.label.trim())
        .map((s) => ({
          ...s,
          key: s.key
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9_]+/g, "_"),
        }));
      const res = await fetch("/api/admin/settings/statuses", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleaned),
      });
      if (!res.ok) {
        setNotice({ type: "error", text: "Could not save custom statuses." });
      } else {
        setStatuses(cleaned);
        setNotice({ type: "success", text: "Custom project statuses saved." });
      }
    } finally {
      setStatusSaving(false);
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
            Appearance Studio
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Themes, Style Variants & Branding
          </h1>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSave()} disabled={saving}>
          <Save size={14} />
          {saving ? "Saving..." : "Save Appearance"}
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

      {/* 1. WEBSITE THEMES */}
      <div className="surface-card" style={{ marginBottom: 22 }}>
        <h2 className="h3" style={{ marginBottom: 6 }}>
          Website Color Theme
        </h2>
        <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--text-secondary)" }}>
          Switch the global visual atmosphere across all public pages instantly.
        </p>
        <div className="grid-3" style={{ gap: 12 }}>
          {THEMES.map((t) => {
            const active = b.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setB({ ...b, theme: t.id })}
                style={{
                  textAlign: "left",
                  padding: 16,
                  borderRadius: 12,
                  background: active ? "rgba(255,255,255,0.08)" : "#08090c",
                  border: active
                    ? "1.5px solid #f5f5f7"
                    : "1px solid var(--border)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    {t.swatches.map((hex, i) => (
                      <span
                        key={i}
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 999,
                          background: hex,
                          border: "1px solid rgba(255,255,255,0.22)",
                        }}
                      />
                    ))}
                  </div>
                  {active && <Check size={15} style={{ color: "#30d158" }} />}
                </div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
                <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{t.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. WEBSITE LAYOUT & STYLE VARIANTS */}
      <div className="surface-card" style={{ marginBottom: 22 }}>
        <h2 className="h3" style={{ marginBottom: 6 }}>
          Website Style Variant
        </h2>
        <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--text-secondary)" }}>
          Change the structural aesthetic, hero alignment, typography style, and surface geometry of the entire website.
        </p>
        <div className="grid-2" style={{ gap: 12 }}>
          {VARIANTS.map((v) => {
            const active = b.layout_variant === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setB({ ...b, layout_variant: v.id })}
                style={{
                  textAlign: "left",
                  padding: 18,
                  borderRadius: 12,
                  background: active ? "rgba(255,255,255,0.08)" : "#08090c",
                  border: active
                    ? "1.5px solid #f5f5f7"
                    : "1px solid var(--border)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 14.5 }}>{v.name}</strong>
                  <span className="tag mono">{active ? "Active" : v.badge}</span>
                </div>
                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{v.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2B. WEBSITE BACKGROUND STYLE */}
      <div className="surface-card" style={{ marginBottom: 22 }}>
        <h2 className="h3" style={{ marginBottom: 6 }}>
          Website Background
        </h2>
        <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--text-secondary)" }}>
          Choose the animated atmosphere or architectural backdrop rendered across the public website.
        </p>
        <div className="grid-3" style={{ gap: 12, marginBottom: 18 }}>
          {BACKGROUNDS.map((bg) => {
            const active = b.background_style === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => setB({ ...b, background_style: bg.id })}
                style={{
                  textAlign: "left",
                  padding: 16,
                  borderRadius: 12,
                  background: active ? "rgba(255,255,255,0.08)" : "#08090c",
                  border: active ? "1.5px solid #f5f5f7" : "1px solid var(--border)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 14 }}>{bg.name}</strong>
                  <span className="tag mono">{active ? "Active" : bg.tag}</span>
                </div>
                <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{bg.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="field-group">
          <label className="field-label">Optional Custom Background Image Overlay</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              className="input mono"
              placeholder="Leave blank for pure theme background, or pick an image"
              value={b.background_image_url || ""}
              onChange={(e) => setB({ ...b, background_image_url: e.target.value })}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setPickerTarget("bg")}
            >
              <ImageIcon size={14} />
              Pick
            </button>
            {b.background_image_url && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setB({ ...b, background_image_url: "" })}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. CUSTOMIZABLE PROJECT STATUSES */}
      <div className="surface-card" style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <div>
            <h2 className="h3">Customizable Project Statuses</h2>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
              Define custom status labels, badge colors, and whether each status unlocks public downloads.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setStatuses([
                  ...statuses,
                  { key: `custom_${statuses.length + 1}`, label: "Early Access", tone: "beta", downloadable: false },
                ])
              }
            >
              <Plus size={14} />
              Add Status
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveStatuses}
              disabled={statusSaving}
            >
              <Save size={14} />
              {statusSaving ? "Saving..." : "Save Statuses"}
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {statuses.map((st, idx) => (
            <div
              key={idx}
              style={{
                padding: 12,
                borderRadius: 10,
                border: "1px solid var(--border)",
                background: "#08090c",
                display: "grid",
                gridTemplateColumns: "1fr 1fr 140px auto auto",
                gap: 10,
                alignItems: "center",
              }}
            >
              <input
                className="input mono"
                placeholder="status_key"
                value={st.key}
                onChange={(e) => {
                  const next = [...statuses];
                  next[idx] = { ...next[idx], key: e.target.value };
                  setStatuses(next);
                }}
              />
              <input
                className="input"
                placeholder="Display Label"
                value={st.label}
                onChange={(e) => {
                  const next = [...statuses];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setStatuses(next);
                }}
              />
              <select
                className="select"
                value={st.tone}
                onChange={(e) => {
                  const next = [...statuses];
                  next[idx] = { ...next[idx], tone: e.target.value as StatusTone };
                  setStatuses(next);
                }}
              >
                <option value="live">Green (Live)</option>
                <option value="beta">Silver (Beta)</option>
                <option value="dev">Amber (Dev)</option>
                <option value="soon">Slate (Soon)</option>
                <option value="archived">Muted (Archived)</option>
              </select>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, whiteSpace: "nowrap" }}>
                <input
                  type="checkbox"
                  checked={st.downloadable}
                  onChange={(e) => {
                    const next = [...statuses];
                    next[idx] = { ...next[idx], downloadable: e.target.checked };
                    setStatuses(next);
                  }}
                />
                Allow Downloads
              </label>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setStatuses(statuses.filter((_, i) => i !== idx))}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. BRAND IDENTITY & LOGOS */}
      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 className="h3">Company Identity & Logos</h2>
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
              rows={2}
              value={b.company_description}
              onChange={(e) => setB({ ...b, company_description: e.target.value })}
            />
          </div>

          <div className="grid-3" style={{ gap: 16, paddingTop: 10 }}>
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
                    background: "#050608",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 8,
                    padding: 10,
                  }}
                >
                  {val ? (
                    <img src={val} alt={label} style={{ maxHeight: 44, maxWidth: "100%", objectFit: "contain" }} />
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
          <KeyRound size={16} />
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
        defaultCategory={pickerTarget === "bg" ? "background" : "company_logo"}
        onSelect={(url) => {
          if (pickerTarget === "main") setB({ ...b, main_logo_url: url });
          else if (pickerTarget === "alt") setB({ ...b, alt_logo_url: url });
          else if (pickerTarget === "favicon") setB({ ...b, favicon_url: url });
          else if (pickerTarget === "bg") setB({ ...b, background_image_url: url });
        }}
      />
    </div>
  );
}
