"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { PROJECT_STATUS_META, type Project, type ProjectStatus } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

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
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${category === cat ? "active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", minWidth: 240, flex: "0 1 280px" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: 12,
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
            style={{ paddingLeft: 36, height: 38 }}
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
          marginBottom: 28,
        }}
      >
        <div className="filter-pills" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((sf) => (
            <button
              key={sf.key}
              type="button"
              className={`filter-pill ${status === sf.key ? "active" : ""}`}
              style={{ fontSize: 12, padding: "4px 10px" }}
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

      {filtered.length === 0 ? (
        <div className="surface-card" style={{ textAlign: "center", padding: 56 }}>
          <h3 className="h3" style={{ marginBottom: 8 }}>
            No matching projects
          </h3>
          <p style={{ color: "var(--text-secondary)", margin: "0 0 18px" }}>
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
        </div>
      ) : (
        <div className="grid-2" style={{ gap: 24 }}>
          {filtered.map((project) => {
            const meta = PROJECT_STATUS_META[project.status];
            return (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="project-card page-enter"
              >
                <div className="project-card-cover">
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

                <div className="project-card-body">
                  <div className="project-card-top">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {project.logo_url && (
                        <img
                          src={project.logo_url}
                          alt=""
                          style={{ width: 24, height: 24, borderRadius: 4, objectFit: "contain" }}
                        />
                      )}
                      <div>
                        <h2 className="h3">{project.name}</h2>
                      </div>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>

                  <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                    {project.category}
                    {project.release_version ? ` · ${project.release_version}` : ""}
                    {project.featured ? " · Featured" : ""}
                  </div>

                  <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                    {project.short_description}
                  </p>

                  {project.tags.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                      {project.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="project-card-footer">
                    <span>
                      {meta?.downloadable ? "View details & downloads" : "View product details"}
                    </span>
                    <ArrowUpRight size={15} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
