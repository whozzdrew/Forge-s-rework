"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { TiltStage } from "./MotionPrimitives";

const APPLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ServicesExplorerClient({
  services,
  onSelectService,
}: {
  services: ServiceItem[];
  onSelectService?: (serviceName: string) => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  if (services.length === 0) return null;
  const active = services[activeIdx] || services[0];

  return (
    <div className="services-stage-grid">
      {/* Left Interactive Index Rail */}
      <div className="services-rail" role="tablist" aria-label="Forge engineering services">
        {services.map((svc, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={svc.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIdx(idx)}
              className={`services-rail-item ${isActive ? "active" : ""}`}
            >
              {isActive && (
                <motion.span
                  layoutId="service-rail-highlight"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="services-rail-bg"
                />
              )}
              <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 14, flex: 1 }}>
                <span
                  className="mono"
                  style={{
                    fontSize: 11.5,
                    color: isActive ? "#f5f5f7" : "var(--text-muted)",
                  }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? "#ffffff" : "var(--text-secondary)",
                    textAlign: "left",
                  }}
                >
                  {svc.name}
                </span>
              </div>
              {svc.starting_price && (
                <span
                  className="mono"
                  style={{
                    position: "relative",
                    zIndex: 1,
                    fontSize: 11,
                    color: isActive ? "var(--titanium)" : "var(--text-muted)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {svc.starting_price}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right Animated Detail Stage */}
      <TiltStage maxTilt={3.2}>
        <div className="services-detail-panel">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 14, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
              transition={{ duration: 0.34, ease: APPLE_EASE }}
              style={{ display: "flex", flexDirection: "column", height: "100%", gap: 22 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <span className="status-badge status-beta">
                  <span className="status-dot" />
                  SERVICE {String(activeIdx + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                </span>
                {active.starting_price && (
                  <span
                    className="mono"
                    style={{
                      fontSize: 13,
                      color: "#f5f5f7",
                      padding: "5px 12px",
                      borderRadius: 9999,
                      border: "1px solid rgba(255,255,255,0.16)",
                      background: "rgba(255,255,255,0.05)",
                    }}
                  >
                    {active.starting_price}
                  </span>
                )}
              </div>

              {active.cover_url && (
                <div
                  style={{
                    borderRadius: 12,
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.1)",
                    aspectRatio: "16 / 8",
                  }}
                >
                  <img
                    src={active.cover_url}
                    alt={active.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
              )}

              <div>
                <h2
                  className="h2 pro-titanium-text"
                  style={{ fontSize: "clamp(1.7rem, 2.8vw, 2.35rem)", marginBottom: 12 }}
                >
                  {active.name}
                </h2>
                <p className="lead" style={{ fontSize: "1.02rem" }}>
                  {active.description}
                </p>
              </div>

              {active.features.length > 0 && (
                <div
                  style={{
                    paddingTop: 18,
                    borderTop: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <div
                    className="mono"
                    style={{
                      fontSize: 11,
                      color: "var(--text-muted)",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      marginBottom: 14,
                    }}
                  >
                    What&apos;s Included
                  </div>
                  <div className="grid-2" style={{ gap: 12 }}>
                    {active.features.map((feat, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.05 + i * 0.05, ease: APPLE_EASE }}
                        style={{
                          padding: "12px 14px",
                          borderRadius: 10,
                          background: "rgba(255,255,255,0.03)",
                          border: "1px solid rgba(255,255,255,0.07)",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 10,
                          fontSize: 13.5,
                          color: "var(--text-secondary)",
                        }}
                      >
                        <Check size={14} style={{ color: "#f5f5f7", marginTop: 3, flexShrink: 0 }} />
                        <span>{feat}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              <div
                style={{
                  marginTop: "auto",
                  paddingTop: 20,
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <span className="mono" style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  Direct senior engineering · Full source ownership
                </span>
                <a
                  href="#inquiry"
                  onClick={() => onSelectService?.(active.name)}
                  className="btn btn-primary btn-sm"
                >
                  {active.cta_label || `Scope ${active.name}`}
                  <ArrowRight size={14} className="arrow-right" />
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </TiltStage>
    </div>
  );
}
