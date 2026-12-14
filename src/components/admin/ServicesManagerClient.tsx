"use client";

import { useState } from "react";
import { Image as ImageIcon, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

export function ServicesManagerClient({ initialServices }: { initialServices: ServiceItem[] }) {
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);
  const [featuresText, setFeaturesText] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function openNew() {
    setEditing({
      name: "",
      slug: "",
      description: "",
      cover_url: "",
      starting_price: "",
      cta_label: "Discuss project",
      cta_url: "/contact",
      visible: true,
      display_order: services.length + 1,
    });
    setFeaturesText("");
  }

  function openEdit(s: ServiceItem) {
    setEditing({ ...s });
    setFeaturesText(s.features.join("\n"));
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);

    const features = featuresText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const payload = { ...editing, features };
    const isUpdate = Boolean(editing.id);
    const url = isUpdate ? `/api/admin/services/${editing.id}` : "/api/admin/services";
    const method = isUpdate ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Could not save service" });
      } else {
        if (isUpdate) {
          setServices((prev) => prev.map((s) => (s.id === data.service.id ? data.service : s)));
        } else {
          setServices((prev) => [...prev, data.service]);
        }
        setEditing(null);
        setNotice({ type: "success", text: `Saved service "${data.service.name}".` });
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisible(s: ServiceItem) {
    const res = await fetch(`/api/admin/services/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visible: !s.visible }),
    });
    const data = await res.json();
    if (res.ok) {
      setServices((prev) => prev.map((x) => (x.id === s.id ? data.service : x)));
    }
  }

  async function removeService(s: ServiceItem) {
    if (!window.confirm(`Delete service "${s.name}"?`)) return;
    const res = await fetch(`/api/admin/services/${s.id}`, { method: "DELETE" });
    if (res.ok) {
      setServices((prev) => prev.filter((x) => x.id !== s.id));
      setNotice({ type: "success", text: `Deleted "${s.name}".` });
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Agency
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Development Services
          </h1>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
          <Plus size={15} />
          New Service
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

      <div className="surface-card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Starting Price</th>
              <th>Features</th>
              <th>Visibility</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td>
                  <div style={{ fontWeight: 500 }}>{s.name}</div>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)", maxWidth: 420 }}>
                    {s.description.slice(0, 100)}
                    {s.description.length > 100 ? "..." : ""}
                  </div>
                </td>
                <td>
                  <input
                    className="input mono"
                    style={{ height: 34, padding: "4px 10px", fontSize: 12.5, maxWidth: 150 }}
                    defaultValue={s.starting_price || ""}
                    placeholder="Custom scope"
                    aria-label={`Price for ${s.name}`}
                    onBlur={async (e) => {
                      const nextPrice = e.target.value.trim();
                      if (nextPrice === (s.starting_price || "")) return;
                      const res = await fetch(`/api/admin/services/${s.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ starting_price: nextPrice }),
                      });
                      const data = await res.json();
                      if (res.ok) {
                        setServices((prev) => prev.map((x) => (x.id === s.id ? data.service : x)));
                        setNotice({ type: "success", text: `Updated price for ${s.name} to "${nextPrice || "unset"}".` });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    }}
                  />
                </td>
                <td className="mono" style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                  {s.features.length} items
                </td>
                <td>
                  <button
                    type="button"
                    className={`btn btn-sm ${s.visible ? "btn-secondary" : "btn-ghost"}`}
                    onClick={() => toggleVisible(s)}
                  >
                    {s.visible ? "Visible" : "Hidden"}
                  </button>
                </td>
                <td>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>
                      <Pencil size={13} />
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => removeService(s)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <form
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveService}
            style={{ display: "flex", flexDirection: "column", gap: 15 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 className="h3">{editing.id ? "Edit Service" : "Create Service"}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              <div className="field-group">
                <label className="field-label">Service Name *</label>
                <input
                  className="input"
                  required
                  value={editing.name || ""}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Starting Price (optional)</label>
                <input
                  className="input"
                  placeholder="From $6,000"
                  value={editing.starting_price || ""}
                  onChange={(e) => setEditing({ ...editing, starting_price: e.target.value })}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Description *</label>
              <textarea
                className="textarea"
                required
                rows={3}
                value={editing.description || ""}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div className="field-group">
              <label className="field-label">Features (one per line)</label>
              <textarea
                className="textarea"
                rows={4}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="Custom architecture&#10;Production deployment"
              />
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              <div className="field-group">
                <label className="field-label">CTA Label</label>
                <input
                  className="input"
                  value={editing.cta_label || ""}
                  onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">CTA Destination URL</label>
                <input
                  className="input mono"
                  value={editing.cta_url || ""}
                  onChange={(e) => setEditing({ ...editing, cta_url: e.target.value })}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Cover Image (optional)</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="input mono"
                  value={editing.cover_url || ""}
                  onChange={(e) => setEditing({ ...editing, cover_url: e.target.value })}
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

            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
              <input
                type="checkbox"
                checked={editing.visible ?? true}
                onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
              />
              Visible on public website
            </label>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                <Save size={14} />
                {saving ? "Saving..." : "Save Service"}
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        defaultCategory="cover"
        onSelect={(url) => setEditing((prev) => (prev ? { ...prev, cover_url: url } : prev))}
      />
    </div>
  );
}
