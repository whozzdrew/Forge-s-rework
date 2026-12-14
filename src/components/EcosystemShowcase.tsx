"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

const APPLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function EcosystemShowcase({ projects }: { projects: Project[] }) {
  const items = projects.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;
  const current = items[activeIndex] || items[0];

  return (
    <div className="showcase-shell">
      <div className="showcase-tabs" role="tablist" aria-label="Forge product ecosystem">
        <div className="showcase-tab-group">
          {items.map((proj, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={proj.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className="showcase-tab"
                style={{
                  position: "relative",
                  color: isActive ? "#000000" : "var(--text-secondary)",
                }}
                onClick={() => setActiveIndex(idx)}
              >
                {isActive && (
                  <motion.span
                    layoutId="ecosystem-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 9999,
                      background: "#f5f5f7",
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: "relative", zIndex: 1 }}>{proj.name}</span>
                {proj.release_version && (
                  <span
                    className="mono"
                    style={{
                      position: "relative",
                      zIndex: 1,
                      fontSize: 11,
                      color: isActive ? "rgba(0,0,0,0.6)" : "var(--text-muted)",
                    }}
                  >
                    {proj.release_version}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <span
          className="mono"
          style={{ fontSize: 11, color: "var(--text-muted)", paddingRight: 6 }}
        >
          ECOSYSTEM · {String(activeIndex + 1).padStart(2, "0")}/
          {String(items.length).padStart(2, "0")}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          className="showcase-stage"
          initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
          transition={{ duration: 0.36, ease: APPLE_EASE }}
        >
          <div className="showcase-media">
            {current.cover_url ? (
              <motion.img
                src={current.cover_url}
                alt={`${current.name} interface preview`}
                initial={{ scale: 1.04 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.55, ease: APPLE_EASE }}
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

          <div className="showcase-info">
            <div>
              <div className="showcase-meta-row" style={{ marginBottom: 14 }}>
                <StatusBadge status={current.status} />
                <span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                  {current.category}
                </span>
              </div>

              <h2 className="h3" style={{ fontSize: "1.45rem", marginBottom: 8 }}>
                {current.name}
              </h2>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, margin: 0 }}>
                {current.short_description}
              </p>

              {current.features.length > 0 && (
                <ul className="showcase-feature-list">
                  {current.features.slice(0, 3).map((feat, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.32, delay: 0.08 + i * 0.06, ease: APPLE_EASE }}
                    >
                      {feat.title}
                    </motion.li>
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
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
