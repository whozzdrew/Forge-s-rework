"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { type Project, type ProjectStatus } from "@/lib/types";
import { ProjectCinematicShowcase } from "./ProjectCinematicShowcase";

const STANDARD_CATEGORIES = [
  "All",
  "AI Infrastructure",
  "Developer Tools",
  "Desktop Applications",
  "AI Tools",
];

const STATUS_FILTERS: { key: "all" | ProjectStatus; label: string }[] = [
  { key: "all", label: "All statuses" },
  { key: "available", label: "Available" },
  { key: "beta", label: "Beta" },
  { key: "in_development", label: "In Development" },
  { key: "coming_soon", label: "Coming Soon" },
  { key: "discontinued", label: "Discontinued" },
];

export function ProjectsDirectoryClient({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState<"all" | ProjectStatus>("all");

  const categories = useMemo(() => {
    const set = new Set(STANDARD_CATEGORIES);
    for (const p of projects) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (status !== "all") {
        if (status === "available") {
          if (p.status !== "available" && p.status !== "published") return false;
        } else if (p.status !== status) {
          return false;
        }
      }
      if (q) {
        const hay = `${p.name} ${p.tagline} ${p.short_description} ${p.category} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, query, category, status]);

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-pills" role="group" aria-label="Filter by category">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                className="filter-pill"
                style={{
                  position: "relative",
                  color: active ? "#000000" : "var(--text-secondary)",
                  borderColor: active ? "transparent" : "var(--border)",
                  background: "transparent",
                }}
                onClick={() => setCategory(cat)}
              >
                {active && (
                  <motion.span
                    layoutId="projects-cat-pill"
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
                <span style={{ position: "relative", zIndex: 1 }}>{cat}</span>
              </button>
            );
          })}
        </div>

        <div style={{ position: "relative", minWidth: 240, flex: "0 1 280px" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: 13,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
              pointerEvents: "none",
            }}
          />
          <input
            type="search"
            className="input"
            placeholder="Search products, tags..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: 38, height: 40, borderRadius: 9999 }}
            aria-label="Search projects"
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 48,
        }}
      >
        <div className="filter-pills" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((sf) => (
            <button
              key={sf.key}
              type="button"
              className={`filter-pill ${status === sf.key ? "active" : ""}`}
              style={{ fontSize: 12, padding: "5px 12px" }}
              onClick={() => setStatus(sf.key)}
            >
              {sf.label}
            </button>
          ))}
        </div>
        <span className="mono" style={{ fontSize: 12, color: "var(--text-muted)" }}>
          Showing {filtered.length} of {projects.length} products
        </span>
      </div>

      <AnimatePresence mode="wait">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="surface-card"
            style={{ textAlign: "center", padding: 64 }}
          >
            <h3 className="h3" style={{ marginBottom: 8 }}>
              No matching projects
            </h3>
            <p style={{ color: "var(--text-secondary)", margin: "0 0 20px" }}>
              Try adjusting your category, status filter, or search terms.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setQuery("");
                setCategory("All");
                setStatus("all");
              }}
            >
              Reset filters
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={`${category}-${status}-${query}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            <ProjectCinematicShowcase projects={filtered} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
