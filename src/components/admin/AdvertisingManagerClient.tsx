"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import type { AdPackage, AdvertisingSettings, SponsorEntry } from "@/lib/types";

export function AdvertisingManagerClient({
  initialAdvertising,
}: {
  initialAdvertising: AdvertisingSettings;
}) {
  const router = useRouter();
  const [adv, setAdv] = useState<AdvertisingSettings>(initialAdvertising);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSave() {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings/advertising", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adv),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Could not save advertising settings" });
      } else {
        setNotice({ type: "success", text: "Advertising packages, pricing, and sponsors saved live." });
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  function addPackage() {
    const next: AdPackage = {
      id: `ad-${Date.now()}`,
      name: "New Sponsor Package",
      placement: "Custom Placement",
      price: "$500",
      cadence: "/ month",
      description: "Describe the visibility and placement included in this sponsor tier.",
      features: ["Dedicated logo & tagline", "Direct partner link"],
      available: true,
      highlighted: false,
    };
    setAdv({ ...adv, packages: [...(adv.packages || []), next] });
  }

  function addSponsor() {
    const next: SponsorEntry = {
      id: `sp-${Date.now()}`,
      name: "Partner Name",
      tagline: "Short 1-line description of the sponsor",
      logo_url: "",
      url: "https://",
      tier: "Premier Sponsor",
      active: true,
    };
    setAdv({ ...adv, sponsors: [...(adv.sponsors || []), next] });
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Monetization
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Advertise & Sponsors
          </h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/advertise" target="_blank" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} />
            View /advertise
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

      {/* Hero Copy */}
      <div className="surface-card" style={{ marginBottom: 22, display: "flex", flexDirection: "column", gap: 14 }}>
        <h2 className="h3">Page Header</h2>
        <div className="grid-2" style={{ gap: 14 }}>
          <div className="field-group">
            <label className="field-label">Eyebrow</label>
            <input
              className="input"
              value={adv.eyebrow || ""}
              onChange={(e) => setAdv({ ...adv, eyebrow: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Headline</label>
            <input
              className="input"
              value={adv.headline || ""}
              onChange={(e) => setAdv({ ...adv, headline: e.target.value })}
            />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">Description</label>
          <textarea
            className="textarea"
            rows={2}
            value={adv.description || ""}
            onChange={(e) => setAdv({ ...adv, description: e.target.value })}
          />
        </div>
      </div>

      {/* Ad Packages & Pricing */}
      <div className="surface-card" style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 className="h3">Sponsorship Packages & Pricing ({(adv.packages || []).length})</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addPackage}>
            <Plus size={14} />
            Add Package
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {(adv.packages || []).map((pkg, idx) => (
            <div
              key={pkg.id}
              style={{
                padding: 18,
                borderRadius: 12,
                border: "1px solid var(--border)",
                background: "#08090c",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div className="grid-4" style={{ gap: 10 }}>
                <div className="field-group">
                  <label className="field-label">Package Name</label>
                  <input
                    className="input"
                    value={pkg.name}
                    onChange={(e) => {
                      const next = [...adv.packages];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setAdv({ ...adv, packages: next });
                    }}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Placement</label>
                  <input
                    className="input"
                    value={pkg.placement}
                    onChange={(e) => {
                      const next = [...adv.packages];
                      next[idx] = { ...next[idx], placement: e.target.value };
                      setAdv({ ...adv, packages: next });
                    }}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Price</label>
                  <input
                    className="input mono"
                    value={pkg.price}
                    onChange={(e) => {
                      const next = [...adv.packages];
                      next[idx] = { ...next[idx], price: e.target.value };
                      setAdv({ ...adv, packages: next });
                    }}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Cadence</label>
                  <input
                    className="input mono"
                    value={pkg.cadence}
                    onChange={(e) => {
                      const next = [...adv.packages];
                      next[idx] = { ...next[idx], cadence: e.target.value };
                      setAdv({ ...adv, packages: next });
                    }}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Description</label>
                <input
                  className="input"
                  value={pkg.description}
                  onChange={(e) => {
                    const next = [...adv.packages];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setAdv({ ...adv, packages: next });
                  }}
                />
              </div>

              <div className="field-group">
                <label className="field-label">Included Features (one per line)</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={(pkg.features || []).join("\n")}
                  onChange={(e) => {
                    const next = [...adv.packages];
                    next[idx] = {
                      ...next[idx],
                      features: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                    };
                    setAdv({ ...adv, packages: next });
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div style={{ display: "flex", gap: 18 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5 }}>
                    <input
                      type="checkbox"
                      checked={pkg.available}
                      onChange={(e) => {
                        const next = [...adv.packages];
                        next[idx] = { ...next[idx], available: e.target.checked };
                        setAdv({ ...adv, packages: next });
                      }}
                    />
                    Spot Available
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(pkg.highlighted)}
                      onChange={(e) => {
                        const next = [...adv.packages];
                        next[idx] = { ...next[idx], highlighted: e.target.checked };
                        setAdv({ ...adv, packages: next });
                      }}
                    />
                    Highlight Tier
                  </label>
                </div>

                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() =>
                    setAdv({
                      ...adv,
                      packages: adv.packages.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={13} />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Sponsors */}
      <div className="surface-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 className="h3">Active Sponsors ({(adv.sponsors || []).length})</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addSponsor}>
            <Plus size={14} />
            Add Sponsor
          </button>
        </div>

        {(adv.sponsors || []).length === 0 ? (
          <p style={{ color: "var(--text-muted)", margin: 0, fontSize: 14 }}>
            No sponsors listed yet. Add a sponsor here to display them on /advertise.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {adv.sponsors.map((sp, idx) => (
              <div
                key={sp.id}
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  background: "#08090c",
                  display: "grid",
                  gridTemplateColumns: "1fr 1.2fr 1fr auto auto",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <input
                  className="input"
                  placeholder="Sponsor name"
                  value={sp.name}
                  onChange={(e) => {
                    const next = [...adv.sponsors];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setAdv({ ...adv, sponsors: next });
                  }}
                />
                <input
                  className="input"
                  placeholder="Tagline"
                  value={sp.tagline}
                  onChange={(e) => {
                    const next = [...adv.sponsors];
                    next[idx] = { ...next[idx], tagline: e.target.value };
                    setAdv({ ...adv, sponsors: next });
                  }}
                />
                <input
                  className="input mono"
                  placeholder="https://..."
                  value={sp.url}
                  onChange={(e) => {
                    const next = [...adv.sponsors];
                    next[idx] = { ...next[idx], url: e.target.value };
                    setAdv({ ...adv, sponsors: next });
                  }}
                />
                <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12.5 }}>
                  <input
                    type="checkbox"
                    checked={sp.active}
                    onChange={(e) => {
                      const next = [...adv.sponsors];
                      next[idx] = { ...next[idx], active: e.target.checked };
                      setAdv({ ...adv, sponsors: next });
                    }}
                  />
                  Active
                </label>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() =>
                    setAdv({ ...adv, sponsors: adv.sponsors.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
