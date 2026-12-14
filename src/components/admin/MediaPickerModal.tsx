"use client";

import { useEffect, useState } from "react";
import { Upload, X } from "lucide-react";
import type { MediaAsset, MediaCategory } from "@/lib/types";

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  defaultCategory = "other",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string, asset?: MediaAsset) => void;
  defaultCategory?: MediaCategory;
}) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function loadMedia() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      if (res.ok) setAssets(data.media || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) loadMedia();
  }, [open]);

  if (!open) return null;

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", defaultCategory);
      fd.append("alt_text", file.name);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
      } else {
        setAssets((prev) => [data.media, ...prev]);
        onSelect(data.media.url, data.media);
        onClose();
      }
    } catch {
      setError("Network error while uploading");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Select media asset">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
            paddingBottom: 14,
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div>
            <h3 className="h3">Media Library</h3>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
              Choose an existing asset or upload a new image.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <label className="btn btn-primary btn-sm" style={{ cursor: "pointer" }}>
              <Upload size={14} />
              {uploading ? "Uploading..." : "Upload New"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/gif"
                onChange={handleUpload}
                style={{ display: "none" }}
                disabled={uploading}
              />
            </label>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
              <X size={16} />
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        {loading ? (
          <p style={{ color: "var(--text-muted)", padding: 24, textAlign: "center" }}>Loading media...</p>
        ) : assets.length === 0 ? (
          <p style={{ color: "var(--text-muted)", padding: 24, textAlign: "center" }}>
            No media assets uploaded yet.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: 12,
            }}
          >
            {assets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => {
                  onSelect(asset.url, asset);
                  onClose();
                }}
                style={{
                  background: "#0c0e12",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  padding: 8,
                  cursor: "pointer",
                  textAlign: "left",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    aspectRatio: "16 / 10",
                    background: "#08090c",
                    borderRadius: 4,
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src={asset.url}
                    alt={asset.alt_text || asset.original_name}
                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  />
                </div>
                <span
                  style={{
                    fontSize: 12,
                    color: "var(--text-secondary)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    width: "100%",
                  }}
                >
                  {asset.original_name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
