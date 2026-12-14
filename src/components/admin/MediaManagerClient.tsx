"use client";

import { useState } from "react";
import { Check, Copy, RefreshCw, Trash2, Upload } from "lucide-react";
import type { MediaAsset, MediaCategory } from "@/lib/types";

const CATEGORIES: { value: "all" | MediaCategory; label: string }[] = [
  { value: "all", label: "All Assets" },
  { value: "company_logo", label: "Company Logos" },
  { value: "project_logo", label: "Project Logos" },
  { value: "cover", label: "Cover Images" },
  { value: "screenshot", label: "Screenshots" },
  { value: "promotional", label: "Promotional" },
  { value: "other", label: "Other" },
];

export function MediaManagerClient({ initialMedia }: { initialMedia: MediaAsset[] }) {
  const [assets, setAssets] = useState<MediaAsset[]>(initialMedia);
  const [filter, setFilter] = useState<"all" | MediaCategory>("all");
  const [uploadCat, setUploadCat] = useState<MediaCategory>("screenshot");
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const visible = filter === "all" ? assets : assets.filter((a) => a.category === filter);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", uploadCat);
      fd.append("alt_text", uploadAlt || file.name);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Upload failed" });
      } else {
        setAssets((prev) => [data.media, ...prev]);
        setUploadAlt("");
        setNotice({ type: "success", text: `Uploaded "${data.media.original_name}".` });
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleReplace(id: string, file: File) {
    setNotice(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/admin/media/${id}`, { method: "PUT", body: fd });
    const data = await res.json();
    if (res.ok) {
      setAssets((prev) => prev.map((a) => (a.id === id ? data.media : a)));
      setNotice({ type: "success", text: `Replaced image "${data.media.original_name}".` });
    } else {
      setNotice({ type: "error", text: data.error || "Replacement failed" });
    }
  }

  async function handleDelete(asset: MediaAsset) {
    if (!window.confirm(`Delete "${asset.original_name}" permanently?`)) return;
    const res = await fetch(`/api/admin/media/${asset.id}`, { method: "DELETE" });
    if (res.ok) {
      setAssets((prev) => prev.filter((a) => a.id !== asset.id));
      setNotice({ type: "success", text: `Deleted "${asset.original_name}".` });
    }
  }

  function copyUrl(asset: MediaAsset) {
    navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Assets
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Media Library
          </h1>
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

      {/* Upload Bar */}
      <div
        className="surface-card"
        style={{
          marginBottom: 24,
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "flex-end",
        }}
      >
        <div className="field-group" style={{ minWidth: 180 }}>
          <label className="field-label">Category</label>
          <select
            className="select"
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value as MediaCategory)}
          >
            {CATEGORIES.filter((c) => c.value !== "all").map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group" style={{ flex: "1 1 220px" }}>
          <label className="field-label">Alt Text / Description</label>
          <input
            className="input"
            placeholder="Describe this image for accessibility & SEO"
            value={uploadAlt}
            onChange={(e) => setUploadAlt(e.target.value)}
          />
        </div>

        <label className="btn btn-primary" style={{ cursor: "pointer" }}>
          <Upload size={15} />
          {uploading ? "Uploading..." : "Upload Image"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/gif"
            onChange={handleUpload}
            disabled={uploading}
            style={{ display: "none" }}
          />
        </label>
      </div>

      {/* Category Filter */}
      <div className="filter-pills" style={{ marginBottom: 20 }}>
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            type="button"
            className={`filter-pill ${filter === c.value ? "active" : ""}`}
            onClick={() => setFilter(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Asset Grid */}
      <div className="grid-3">
        {visible.map((asset) => (
          <div
            key={asset.id}
            className="surface-card"
            style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}
          >
            <div
              style={{
                aspectRatio: "16 / 10",
                background: "#08090c",
                borderRadius: 6,
                border: "1px solid var(--border)",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={`${asset.url}?v=${asset.size_bytes}`}
                alt={asset.alt_text || asset.original_name}
                style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
              />
            </div>

            <div>
              <div
                style={{
                  fontWeight: 500,
                  fontSize: 13.5,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {asset.original_name}
              </div>
              <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                {asset.category} · {(asset.size_bytes / 1024).toFixed(1)} KB
              </div>
            </div>

            <div style={{ display: "flex", gap: 6, marginTop: "auto" }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                onClick={() => copyUrl(asset)}
              >
                {copiedId === asset.id ? <Check size={13} /> : <Copy size={13} />}
                {copiedId === asset.id ? "Copied" : "Copy URL"}
              </button>
              <label className="btn btn-secondary btn-sm" style={{ cursor: "pointer" }} title="Replace image">
                <RefreshCw size={13} />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/gif"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleReplace(asset.id, f);
                    e.target.value = "";
                  }}
                />
              </label>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => handleDelete(asset)}
                title="Delete asset"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
