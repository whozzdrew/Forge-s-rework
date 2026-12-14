"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PROJECT_STATUS_META, type Project } from "@/lib/types";
import { MotionReveal, ScrollParallaxFrame, TiltStage } from "./MotionPrimitives";
import { StatusBadge } from "./StatusBadge";

export function ProjectCinematicShowcase({ projects }: { projects: Project[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 92 }}>
      {projects.map((project, idx) => {
        const reversed = idx % 2 === 1;
        const meta = PROJECT_STATUS_META[project.status];

        return (
          <MotionReveal key={project.id} delay={0.05}>
            <div
              className={`cinema-row ${reversed ? "cinema-row-reversed" : ""}`}
            >
              {/* Floating 3D Titanium Product Visual */}
              <div className="cinema-visual-col">
                <ScrollParallaxFrame>
                  <TiltStage maxTilt={4.5}>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="cinema-frame"
                      aria-label={`Inspect ${project.name}`}
                    >
                      <div className="cinema-frame-bar">
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span className="cinema-dot" />
                          <span className="cinema-dot" />
                          <span className="cinema-dot" />
                          <span
                            className="mono"
                            style={{
                              fontSize: 11,
                              color: "var(--text-muted)",
                              marginLeft: 6,
                            }}
                          >
                            {project.slug}
                            {project.release_version ? ` · ${project.release_version}` : ""}
                          </span>
                        </div>
                        <StatusBadge status={project.status} />
                      </div>
                      <div className="cinema-frame-img-wrap">
                        {project.cover_url ? (
                          <img src={project.cover_url} alt={project.name} />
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
                            {project.name}
                          </div>
                        )}
                      </div>
                    </Link>
                  </TiltStage>
                </ScrollParallaxFrame>
              </div>

              {/* Editorial Specs & Copy */}
              <div className="cinema-copy-col">
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <span
                    className="mono"
                    style={{
                      fontSize: 11.5,
                      color: "var(--text-muted)",
                      letterSpacing: "0.12em",
                    }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    style={{
                      width: 24,
                      height: 1,
                      background: "rgba(255,255,255,0.2)",
                    }}
                  />
                  <span
                    className="mono"
                    style={{
                      fontSize: 11.5,
                      color: "var(--titanium)",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                    }}
                  >
                    {project.category}
                  </span>
                </div>

                <h3
                  className="h2 pro-titanium-text"
                  style={{ fontSize: "clamp(1.75rem, 3vw, 2.45rem)", marginBottom: 14 }}
                >
                  {project.name}
                </h3>

                <p className="lead" style={{ fontSize: "1.02rem", marginBottom: 22 }}>
                  {project.short_description}
                </p>

                {project.features.length > 0 && (
                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: "0 0 26px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {project.features.slice(0, 3).map((feat, i) => (
                      <li
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 10,
                          fontSize: 14,
                          color: "var(--text-secondary)",
                        }}
                      >
                        <Check
                          size={15}
                          style={{ color: "#f5f5f7", marginTop: 3, flexShrink: 0 }}
                        />
                        <span>
                          <strong style={{ color: "var(--text)", fontWeight: 500 }}>
                            {feat.title}
                          </strong>
                          {" — "}
                          {feat.description.slice(0, 86)}
                          {feat.description.length > 86 ? "..." : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {project.tech_os.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 26 }}>
                    {project.tech_os.slice(0, 5).map((os) => (
                      <span key={os} className="tag mono">
                        {os}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <Link href={`/projects/${project.slug}`} className="btn btn-primary btn-sm">
                    Explore {project.name}
                    <ArrowRight size={14} className="arrow-right" />
                  </Link>
                  {meta?.downloadable && (
                    <Link
                      href={`/projects/${project.slug}#downloads`}
                      className="btn btn-secondary btn-sm"
                    >
                      Downloads
                      <ArrowUpRight size={14} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </MotionReveal>
        );
      })}
    </div>
  );
}
