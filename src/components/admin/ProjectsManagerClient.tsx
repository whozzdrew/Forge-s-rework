"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import type { Project, ProjectStatus } from "@/lib/types";

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "published", label: "Published" },
  { value: "beta", label: "Beta" },
  { value: "in_development", label: "In Development" },
  { value: "coming_soon", label: "Coming Soon" },
  { value: "discontinued", label: "Discontinued" },
];

export function ProjectsManagerClient({ initialProjects }: { initialProjects: Project[] }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filtered = projects.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return `${p.name} ${p.slug} ${p.category}`.toLowerCase().includes(q);
    }
    return true;
  });

  async function quickPatch(id: string, patch: Partial<Project>, message: string) {
    setBusyId(id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Update failed" });
      } else {
        setProjects((prev) => prev.map((p) => (p.id === id ? data.project : p)));
        setNotice({ type: "success", text: message });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const res = await fetch(`/api/admin/projects/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
        setNotice({ type: "success", text: `Deleted "${deleteTarget.name}".` });
      } else {
        const d = await res.json();
        setNotice({ type: "error", text: d.error || "Could not delete project" });
      }
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            Catalog
          </span>
          <h1 className="h2" style={{ fontSize: "1.75rem" }}>
            Projects & Products
          </h1>
        </div>
        <Link href="/admin/projects/new" className="btn btn-primary btn-sm">
          <Plus size={15} />
          New Project
        </Link>
      </div>

      {notice && (
        <div
          className={`alert ${notice.type === "error" ? "alert-error" : "alert-success"}`}
          style={{ marginBottom: 18 }}
        >
          {notice.text}
        </div>
      )}

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <div style={{ position: "relative", flex: "1 1 240px", maxWidth: 340 }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: 11,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            className="input"
            style={{ paddingLeft: 34, height: 38 }}
            placeholder="Filter by name, slug, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="select"
          style={{ width: "auto", minWidth: 170, height: 38 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="surface-card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Category</th>
              <th>Status (Live)</th>
              <th>Visibility</th>
              <th>Featured</th>
              <th>Downloads</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: 36, color: "var(--text-muted)" }}>
                  No projects match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {p.cover_url ? (
                        <img
                          src={p.cover_url}
                          alt=""
                          style={{
                            width: 44,
                            height: 28,
                            borderRadius: 4,
                            objectFit: "cover",
                            border: "1px solid var(--border)",
                          }}
                        />
                      ) : null}
                      <div>
                        <div style={{ fontWeight: 500 }}>{p.name}</div>
                        <div
                          className="mono"
                          style={{ fontSize: 11.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}
                        >
                          /projects/{p.slug} {p.release_version ? `· ${p.release_version}` : ""}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: "var(--text-secondary)" }}>{p.category}</td>
                  <td>
                    <select
                      className="select"
                      style={{ width: "auto", padding: "5px 9px", fontSize: 12.5 }}
                      value={p.status}
                      disabled={busyId === p.id}
                      onChange={(e) =>
                        quickPatch(
                          p.id,
                          { status: e.target.value as ProjectStatus },
                          `Updated ${p.name} status to ${e.target.value.replace("_", " ")}.`
                        )
                      }
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`btn btn-sm ${p.published ? "btn-secondary" : "btn-ghost"}`}
                      disabled={busyId === p.id}
                      onClick={() =>
                        quickPatch(
                          p.id,
                          { published: !p.published },
                          `${p.name} is now ${!p.published ? "published" : "unpublished"}.`
                        )
                      }
                    >
                      {p.published ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busyId === p.id}
                      onClick={() =>
                        quickPatch(
                          p.id,
                          { featured: !p.featured },
                          `${p.name} ${!p.featured ? "added to" : "removed from"} featured.`
                        )
                      }
                      aria-label="Toggle featured"
                    >
                      <Star
                        size={15}
                        fill={p.featured ? "var(--accent)" : "none"}
                        color={p.featured ? "var(--accent)" : "var(--text-muted)"}
                      />
                    </button>
                  </td>
                  <td className="mono" style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                    {(p.downloads || []).length}
                  </td>
                  <td>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                      {p.published && (
                        <Link
                          href={`/projects/${p.slug}`}
                          target="_blank"
                          className="btn btn-ghost btn-sm"
                          title="View public page"
                        >
                          <ExternalLink size={14} />
                        </Link>
                      )}
                      <Link
                        href={`/admin/projects/${p.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <Pencil size={13} />
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeleteTarget(p)}
                        title="Delete project"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {deleteTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="modal-panel" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <h3 className="h3" style={{ marginBottom: 8 }}>
              Delete {deleteTarget.name}?
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 14, margin: "0 0 22px" }}>
              This permanently removes the project page and any uploaded release downloads attached to it. This cannot be undone.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={confirmDelete}
                disabled={busyId === deleteTarget.id}
              >
                {busyId === deleteTarget.id ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
