"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

export function EcosystemShowcase({ projects }: { projects: Project[] }) {
  const items = projects.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;
  const current = items[activeIndex] || items[0];

  return (
    <div className="showcase-shell">
      <div className="showcase-tabs" role="tablist" aria-label="Forge product ecosystem">
        <div className="showcase-tab-group">
          {items.map((proj, idx) => (
            <button
              key={proj.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`showcase-tab ${idx === activeIndex ? "active" : ""}`}
              onClick={() => setActiveIndex(idx)}
            >
              <span>{proj.name}</span>
              {proj.release_version && (
                <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                  {proj.release_version}
                </span>
              )}
            </button>
          ))}
        </div>
        <span
          className="mono"
          style={{ fontSize: 11, color: "var(--text-muted)", paddingRight: 6 }}
        >
          ECOSYSTEM · {String(activeIndex + 1).padStart(2, "0")}/
          {String(items.length).padStart(2, "0")}
        </span>
      </div>

      <div className="showcase-stage" key={current.id}>
        <div className="showcase-media">
          {current.cover_url ? (
            <img
              src={current.cover_url}
              alt={`${current.name} interface preview`}
              className="page-enter"
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text-muted)",
              }}
            >
              {current.name}
            </div>
          )}
        </div>

        <div className="showcase-info page-enter">
          <div>
            <div className="showcase-meta-row" style={{ marginBottom: 14 }}>
              <StatusBadge status={current.status} />
              <span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                {current.category}
              </span>
            </div>

            <h2 className="h3" style={{ fontSize: "1.35rem", marginBottom: 8 }}>
              {current.name}
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 14, margin: 0 }}>
              {current.short_description}
            </p>

            {current.features.length > 0 && (
              <ul className="showcase-feature-list">
                {current.features.slice(0, 3).map((feat, i) => (
                  <li key={i}>{feat.title}</li>
                ))}
              </ul>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              paddingTop: 16,
              borderTop: "1px solid var(--border)",
            }}
          >
            <Link href={`/projects/${current.slug}`} className="btn btn-primary btn-sm">
              Inspect {current.name}
              <ArrowUpRight size={14} />
            </Link>
            {current.tech_os.length > 0 && (
              <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                {current.tech_os.slice(0, 3).join(" · ")}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
