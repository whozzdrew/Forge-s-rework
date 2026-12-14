"use client";

import { useState } from "react";
import { Maximize2, X } from "lucide-react";
import type { ProjectScreenshot } from "@/lib/types";

export function ProjectGallery({
  coverUrl,
  projectName,
  screenshots,
}: {
  coverUrl: string;
  projectName: string;
  screenshots: ProjectScreenshot[];
}) {
  const allItems: ProjectScreenshot[] = [];
  if (coverUrl) {
    const coverAlreadyIn = screenshots.some((s) => s.url === coverUrl);
    if (!coverAlreadyIn) {
      allItems.push({ url: coverUrl, caption: `${projectName} primary interface`, kind: "image" });
    }
  }
  for (const s of screenshots) {
    if (s.url) allItems.push(s);
  }

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (allItems.length === 0) return null;
  const active = allItems[selectedIdx] || allItems[0];

  return (
    <div>
      <div
        className="showcase-shell"
        style={{ position: "relative", cursor: "pointer" }}
        onClick={() => setLightboxOpen(true)}
      >
        <div style={{ aspectRatio: "16 / 9", background: "#08090c", position: "relative" }}>
          <img
            key={active.url}
            src={active.url}
            alt={active.caption || projectName}
            className="page-enter"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        <div
          style={{
            padding: "11px 18px",
            borderTop: "1px solid var(--border)",
            fontSize: 13,
            color: "var(--text-secondary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <span>{active.caption || `${projectName} preview`}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
            {allItems.length > 1 && (
              <span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                {selectedIdx + 1} / {allItems.length}
              </span>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ height: 30, padding: "0 10px", fontSize: 12 }}
              onClick={(e) => {
                e.stopPropagation();
                setLightboxOpen(true);
              }}
              aria-label="Inspect full size preview"
            >
              <Maximize2 size={12} />
              Inspect
            </button>
          </div>
        </div>
      </div>

      {allItems.length > 1 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
            gap: 12,
            marginTop: 14,
          }}
        >
          {allItems.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              style={{
                padding: 0,
                border:
                  idx === selectedIdx
                    ? "1.5px solid var(--accent)"
                    : "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                overflow: "hidden",
                background: "#08090c",
                cursor: "pointer",
                aspectRatio: "16 / 9",
                opacity: idx === selectedIdx ? 1 : 0.72,
                transition: "opacity 160ms ease, border-color 160ms ease",
              }}
              aria-label={`View preview ${idx + 1}`}
            >
              <img
                src={item.url}
                alt={item.caption || `${projectName} preview ${idx + 1}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Full screen image preview"
        >
          <div
            style={{
              maxWidth: 1120,
              width: "100%",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-strong)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>
                {active.caption || projectName}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={active.url}
              alt={active.caption || projectName}
              style={{ width: "100%", maxHeight: "78vh", objectFit: "contain", background: "#050608" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
