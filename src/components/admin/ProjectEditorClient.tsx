"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  DownloadPlatform,
  Project,
  ProjectCTA,
  ProjectDownload,
  ProjectFeature,
  ProjectScreenshot,
  ProjectStatus,
} from "@/lib/types";
import { MediaPickerModal } from "./MediaPickerModal";

type TabId = "general" | "content" | "technical" | "downloads" | "seo";

const EMPTY_PROJECT: Omit<Project, "id" | "created_at" | "updated_at"> = {
  slug: "",
  name: "",
  tagline: "",
  short_description: "",
  about_overview: "",
  about_problem: "",
  about_audience: "",
  about_why: "",
  category: "Developer Tools",
  status: "in_development",
  published: true,
  featured: false,
  display_order: 10,
  release_version: "",
  logo_url: "/api/media/forge-mark",
  cover_url: "",
  tags: [],
  features: [],
  screenshots: [],
  tech_os: [],
  tech_stack: [],
  tech_requirements: "",
  tech_compatibility: "",
  changelog: "",
  ctas: [],
  seo_title: "",
  seo_description: "",
  seo_og_image: "",
  seo_canonical: "",
  seo_noindex: false,
  seo_keywords: "",
  downloads: [],
};

function makeSlug(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProjectEditorClient({
  initialProject,
  isNew = false,
}: {
  initialProject?: Project;
  isNew?: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("general");
  const [projectId, setProjectId] = useState<string | null>(initialProject?.id || null);

  const base = initialProject || EMPTY_PROJECT;
  const [name, setName] = useState(base.name);
  const [slug, setSlug] = useState(base.slug);
  const [tagline, setTagline] = useState(base.tagline);
  const [shortDesc, setShortDesc] = useState(base.short_description);
  const [category, setCategory] = useState(base.category);
  const [status, setStatus] = useState<ProjectStatus>(base.status);
  const [published, setPublished] = useState(base.published);
  const [featured, setFeatured] = useState(base.featured);
  const [displayOrder, setDisplayOrder] = useState(base.display_order);
  const [releaseVersion, setReleaseVersion] = useState(base.release_version);
  const [logoUrl, setLogoUrl] = useState(base.logo_url);
  const [coverUrl, setCoverUrl] = useState(base.cover_url);
  const [tagsText, setTagsText] = useState(base.tags.join(", "));

  // Content & Media
  const [aboutOverview, setAboutOverview] = useState(base.about_overview);
  const [aboutProblem, setAboutProblem] = useState(base.about_problem);
  const [aboutAudience, setAboutAudience] = useState(base.about_audience);
  const [aboutWhy, setAboutWhy] = useState(base.about_why);
  const [features, setFeatures] = useState<ProjectFeature[]>(base.features);
  const [screenshots, setScreenshots] = useState<ProjectScreenshot[]>(base.screenshots);

  // Technical & CTAs
  const [techOsText, setTechOsText] = useState(base.tech_os.join(", "));
  const [techStackText, setTechStackText] = useState(base.tech_stack.join(", "));
  const [techRequirements, setTechRequirements] = useState(base.tech_requirements);
  const [techCompatibility, setTechCompatibility] = useState(base.tech_compatibility);
  const [changelog, setChangelog] = useState(base.changelog);
  const [ctas, setCtas] = useState<ProjectCTA[]>(base.ctas);

  // SEO
  const [seoTitle, setSeoTitle] = useState(base.seo_title);
  const [seoDescription, setSeoDescription] = useState(base.seo_description);
  const [seoOgImage, setSeoOgImage] = useState(base.seo_og_image);
  const [seoCanonical, setSeoCanonical] = useState(base.seo_canonical);
  const [seoNoindex, setSeoNoindex] = useState(base.seo_noindex);
  const [seoKeywords, setSeoKeywords] = useState(base.seo_keywords);

  // Downloads
  const [downloads, setDownloads] = useState<ProjectDownload[]>(base.downloads || []);
  const [dlMode, setDlMode] = useState<"file" | "external">("file");
  const [dlLabel, setDlLabel] = useState("");
  const [dlVersion, setDlVersion] = useState(base.release_version || "v1.0.0");
  const [dlPlatform, setDlPlatform] = useState<DownloadPlatform>("macos");
  const [dlArch, setDlArch] = useState("arm64 / universal");
  const [dlDesc, setDlDesc] = useState("");
  const [dlNotes, setDlNotes] = useState("");
  const [dlExternalUrl, setDlExternalUrl] = useState("");
  const [dlFile, setDlFile] = useState<File | null>(null);
  const [dlBusy, setDlBusy] = useState(false);

  // Media picker state
  const [pickerTarget, setPickerTarget] = useState<
    null | "logo" | "cover" | "og" | "screenshot"
  >(null);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function parseList(text: string): string[] {
    return text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async function handleSave(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setSaving(true);
    setNotice(null);

    const payload = {
      name,
      slug: slug || makeSlug(name),
      tagline,
      short_description: shortDesc,
      about_overview: aboutOverview,
      about_problem: aboutProblem,
      about_audience: aboutAudience,
      about_why: aboutWhy,
      category,
      status,
      published,
      featured,
      display_order: Number(displayOrder) || 0,
      release_version: releaseVersion,
      logo_url: logoUrl,
      cover_url: coverUrl,
      tags: parseList(tagsText),
      features: features.filter((f) => f.title.trim() && f.description.trim()),
      screenshots: screenshots.filter((s) => s.url.trim()),
      tech_os: parseList(techOsText),
      tech_stack: parseList(techStackText),
      tech_requirements: techRequirements,
      tech_compatibility: techCompatibility,
      changelog,
      ctas: ctas.filter((c) => c.label.trim() && c.url.trim()),
      seo_title: seoTitle,
      seo_description: seoDescription,
      seo_og_image: seoOgImage,
      seo_canonical: seoCanonical,
      seo_noindex: seoNoindex,
      seo_keywords: seoKeywords,
    };

    try {
      const url = projectId ? `/api/admin/projects/${projectId}` : "/api/admin/projects";
      const method = projectId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Failed to save project" });
      } else {
        setNotice({ type: "success", text: "Project saved and published state updated." });
        if (!projectId && data.project?.id) {
          setProjectId(data.project.id);
          router.replace(`/admin/projects/${data.project.id}`);
        } else {
          router.refresh();
        }
      }
    } catch {
      setNotice({ type: "error", text: "Network error while saving project." });
    } finally {
      setSaving(false);
    }
  }

  async function handleAddDownload(e: React.FormEvent) {
    e.preventDefault();
    if (!projectId) {
      setNotice({ type: "error", text: "Save the project first before attaching downloads." });
      return;
    }
    setDlBusy(true);
    setNotice(null);
    try {
      let res: Response;
      if (dlMode === "file") {
        if (!dlFile) {
          setNotice({ type: "error", text: "Select a file to upload." });
          setDlBusy(false);
          return;
        }
        const fd = new FormData();
        fd.append("file", dlFile);
        fd.append("label", dlLabel || dlFile.name);
        fd.append("version", dlVersion);
        fd.append("platform", dlPlatform);
        fd.append("architecture", dlArch);
        fd.append("description", dlDesc);
        fd.append("release_notes", dlNotes);
        fd.append("enabled", "true");
        res = await fetch(`/api/admin/projects/${projectId}/downloads`, {
          method: "POST",
          body: fd,
        });
      } else {
        res = await fetch(`/api/admin/projects/${projectId}/downloads`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: dlLabel,
            version: dlVersion,
            platform: dlPlatform,
            architecture: dlArch,
            description: dlDesc,
            external_url: dlExternalUrl,
            release_notes: dlNotes,
            enabled: true,
          }),
        });
      }
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Could not add download" });
      } else {
        setDownloads((prev) => [...prev, data.download]);
        setDlLabel("");
        setDlDesc("");
        setDlNotes("");
        setDlExternalUrl("");
        setDlFile(null);
        setNotice({ type: "success", text: `Added download "${data.download.label}".` });
      }
    } finally {
      setDlBusy(false);
    }
  }

  async function toggleDownloadEnabled(dl: ProjectDownload) {
    const res = await fetch(`/api/admin/downloads/${dl.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !dl.enabled }),
    });
    const data = await res.json();
    if (res.ok) {
      setDownloads((prev) => prev.map((d) => (d.id === dl.id ? data.download : d)));
    }
  }

  async function replaceDownloadFile(dlId: string, file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/admin/downloads/${dlId}`, { method: "PATCH", body: fd });
    const data = await res.json();
    if (res.ok) {
      setDownloads((prev) => prev.map((d) => (d.id === dlId ? data.download : d)));
      setNotice({ type: "success", text: `Replaced file for "${data.download.label}".` });
    } else {
      setNotice({ type: "error", text: data.error || "Failed to replace file" });
    }
  }

  async function deleteDownload(dlId: string) {
    const res = await fetch(`/api/admin/downloads/${dlId}`, { method: "DELETE" });
    if (res.ok) {
      setDownloads((prev) => prev.filter((d) => d.id !== dlId));
      setNotice({ type: "success", text: "Download removed." });
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <Link
            href="/admin/projects"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}
          >
            <ArrowLeft size={14} />
            Back to Projects
          </Link>
          <h1 className="h2" style={{ fontSize: "1.65rem" }}>
            {isNew && !projectId ? "Create New Project" : `Edit: ${name || "Project"}`}
          </h1>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {projectId && published && slug && (
            <Link href={`/projects/${slug}`} target="_blank" className="btn btn-secondary btn-sm">
              <ExternalLink size={14} />
              View Live Page
            </Link>
          )}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSave()} disabled={saving}>
            <Save size={14} />
            {saving ? "Saving..." : "Save Project"}
          </button>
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

      <div className="tabs-bar" role="tablist">
        {(
          [
            ["general", "General & Assets"],
            ["content", "About, Features & Gallery"],
            ["technical", "Technical & CTAs"],
            ["downloads", `Downloads (${downloads.length})`],
            ["seo", "SEO Metadata"],
          ] as [TabId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`tab-btn ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* GENERAL TAB */}
      {tab === "general" && (
        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="field-group">
              <label className="field-label">Project Name *</label>
              <input
                className="input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (isNew && !projectId) setSlug(makeSlug(e.target.value));
                }}
                placeholder="Forge CLI"
              />
            </div>
            <div className="field-group">
              <label className="field-label">URL Slug *</label>
              <input
                className="input mono"
                value={slug}
                onChange={(e) => setSlug(makeSlug(e.target.value))}
                placeholder="forge-cli"
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Tagline</label>
            <input
              className="input"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="One-line technical positioning statement"
            />
          </div>

          <div className="field-group">
            <label className="field-label">Short Description *</label>
            <textarea
              className="textarea"
              rows={3}
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              placeholder="Concise summary displayed in cards, homepage, and metadata"
            />
          </div>

          <div className="grid-3" style={{ gap: 16 }}>
            <div className="field-group">
              <label className="field-label">Category</label>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="AI Infrastructure">AI Infrastructure</option>
                <option value="Developer Tools">Developer Tools</option>
                <option value="Desktop Applications">Desktop Applications</option>
                <option value="AI Tools">AI Tools</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Development Status (pick or type custom)</label>
              <input
                list="forge-status-options"
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                placeholder="available, beta, in_development, early_access..."
              />
              <datalist id="forge-status-options">
                <option value="available">Available</option>
                <option value="published">Published</option>
                <option value="beta">Beta</option>
                <option value="in_development">In Development</option>
                <option value="coming_soon">Coming Soon</option>
                <option value="discontinued">Discontinued</option>
              </datalist>
            </div>
            <div className="field-group">
              <label className="field-label">Release Version</label>
              <input
                className="input mono"
                value={releaseVersion}
                onChange={(e) => setReleaseVersion(e.target.value)}
                placeholder="v1.2.0"
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            <div className="field-group">
              <label className="field-label">Tags (comma-separated)</label>
              <input
                className="input"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="AI Gateway, Routing, TypeScript"
              />
            </div>
            <div className="field-group">
              <label className="field-label">Display Order</label>
              <input
                type="number"
                className="input mono"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 24, flexWrap: "wrap", padding: "6px 0" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Published on public website
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Featured on homepage
            </label>
          </div>

          <div className="grid-2" style={{ gap: 16, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
            <div className="field-group">
              <label className="field-label">Project Logo</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="input mono"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="/api/media/..."
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPickerTarget("logo")}
                >
                  <ImageIcon size={14} />
                  Pick
                </button>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Cover Image</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="input mono"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="/api/media/..."
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPickerTarget("cover")}
                >
                  <ImageIcon size={14} />
                  Pick
                </button>
              </div>
              {coverUrl && (
                <img
                  src={coverUrl}
                  alt="Cover preview"
                  style={{
                    marginTop: 10,
                    height: 110,
                    borderRadius: 6,
                    objectFit: "cover",
                    border: "1px solid var(--border)",
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* CONTENT & GALLERY TAB */}
      {tab === "content" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 className="h3">About the Project</h2>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="field-group">
                <label className="field-label">What the product is</label>
                <textarea className="textarea" value={aboutOverview} onChange={(e) => setAboutOverview(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">What problem it solves</label>
                <textarea className="textarea" value={aboutProblem} onChange={(e) => setAboutProblem(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Who it is for</label>
                <textarea className="textarea" value={aboutAudience} onChange={(e) => setAboutAudience(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Why someone should use it</label>
                <textarea className="textarea" value={aboutWhy} onChange={(e) => setAboutWhy(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="surface-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h2 className="h3">Features ({features.length})</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFeatures([...features, { title: "", description: "" }])}
              >
                <Plus size={14} />
                Add Feature
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {features.map((feat, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 14,
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)",
                    background: "#0c0e12",
                    display: "grid",
                    gridTemplateColumns: "1fr 1.6fr auto",
                    gap: 10,
                    alignItems: "start",
                  }}
                >
                  <input
                    className="input"
                    placeholder="Feature title"
                    value={feat.title}
                    onChange={(e) => {
                      const next = [...features];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setFeatures(next);
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Feature description"
                    value={feat.description}
                    onChange={(e) => {
                      const next = [...features];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setFeatures(next);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setFeatures(features.filter((_, i) => i !== idx))}
                    aria-label="Remove feature"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h2 className="h3">Screenshots & Previews ({screenshots.length})</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPickerTarget("screenshot")}
              >
                <Plus size={14} />
                Add from Media Library
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {screenshots.map((shot, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 12,
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)",
                    background: "#0c0e12",
                    display: "grid",
                    gridTemplateColumns: "72px 1fr 1fr auto",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <img
                    src={shot.url}
                    alt=""
                    style={{ width: 72, height: 44, objectFit: "cover", borderRadius: 4 }}
                  />
                  <input
                    className="input mono"
                    value={shot.url}
                    onChange={(e) => {
                      const next = [...screenshots];
                      next[idx] = { ...next[idx], url: e.target.value };
                      setScreenshots(next);
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Caption"
                    value={shot.caption}
                    onChange={(e) => {
                      const next = [...screenshots];
                      next[idx] = { ...next[idx], caption: e.target.value };
                      setScreenshots(next);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setScreenshots(screenshots.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TECHNICAL & CTAs TAB */}
      {tab === "technical" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 className="h3">Technical Information</h2>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="field-group">
                <label className="field-label">Supported Operating Systems (comma-separated)</label>
                <input
                  className="input"
                  value={techOsText}
                  onChange={(e) => setTechOsText(e.target.value)}
                  placeholder="macOS, Windows, Linux"
                />
              </div>
              <div className="field-group">
                <label className="field-label">Technologies (comma-separated)</label>
                <input
                  className="input"
                  value={techStackText}
                  onChange={(e) => setTechStackText(e.target.value)}
                  placeholder="Rust, TypeScript, SQLite"
                />
              </div>
              <div className="field-group">
                <label className="field-label">System Requirements</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={techRequirements}
                  onChange={(e) => setTechRequirements(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Compatibility Notes</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={techCompatibility}
                  onChange={(e) => setTechCompatibility(e.target.value)}
                />
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">Changelog</label>
              <textarea
                className="textarea mono"
                rows={5}
                value={changelog}
                onChange={(e) => setChangelog(e.target.value)}
                placeholder="## v1.0.0&#10;- Initial release"
              />
            </div>
          </div>

          <div className="surface-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h2 className="h3">Configurable CTA Buttons</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setCtas([...ctas, { type: "website", label: "Visit Website", url: "https://", primary: false }])
                }
              >
                <Plus size={14} />
                Add CTA Button
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {ctas.map((cta, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 12,
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)",
                    background: "#0c0e12",
                    display: "grid",
                    gridTemplateColumns: "130px 1fr 1.4fr auto auto",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <select
                    className="select"
                    value={cta.type}
                    onChange={(e) => {
                      const next = [...ctas];
                      next[idx] = { ...next[idx], type: e.target.value as ProjectCTA["type"] };
                      setCtas(next);
                    }}
                  >
                    <option value="website">Website</option>
                    <option value="download">Download</option>
                    <option value="docs">Docs</option>
                    <option value="github">GitHub</option>
                    <option value="waitlist">Waitlist</option>
                    <option value="contact">Contact</option>
                    <option value="custom">Custom</option>
                  </select>
                  <input
                    className="input"
                    placeholder="Button label"
                    value={cta.label}
                    onChange={(e) => {
                      const next = [...ctas];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setCtas(next);
                    }}
                  />
                  <input
                    className="input mono"
                    placeholder="https://... or #downloads"
                    value={cta.url}
                    onChange={(e) => {
                      const next = [...ctas];
                      next[idx] = { ...next[idx], url: e.target.value };
                      setCtas(next);
                    }}
                  />
                  <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12.5 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(cta.primary)}
                      onChange={(e) => {
                        const next = [...ctas];
                        next[idx] = { ...next[idx], primary: e.target.checked };
                        setCtas(next);
                      }}
                    />
                    Primary
                  </label>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setCtas(ctas.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DOWNLOADS TAB */}
      {tab === "downloads" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {!projectId ? (
            <div className="alert alert-info">
              Save this project first to attach downloadable files or external release links.
            </div>
          ) : (
            <>
              <form onSubmit={handleAddDownload} className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <h2 className="h3">Add Release Download</h2>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${dlMode === "file" ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => setDlMode("file")}
                    >
                      <Upload size={13} />
                      Upload File
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${dlMode === "external" ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => setDlMode("external")}
                    >
                      External URL
                    </button>
                  </div>
                </div>

                <div className="grid-3" style={{ gap: 14 }}>
                  <div className="field-group">
                    <label className="field-label">Download Label *</label>
                    <input
                      className="input"
                      required
                      placeholder="Forge ADE for macOS"
                      value={dlLabel}
                      onChange={(e) => setDlLabel(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Version *</label>
                    <input
                      className="input mono"
                      required
                      placeholder="v1.0.0"
                      value={dlVersion}
                      onChange={(e) => setDlVersion(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Platform</label>
                    <select
                      className="select"
                      value={dlPlatform}
                      onChange={(e) => setDlPlatform(e.target.value as DownloadPlatform)}
                    >
                      <option value="macos">macOS</option>
                      <option value="windows">Windows</option>
                      <option value="linux">Linux</option>
                      <option value="cross-platform">Cross-Platform</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 14 }}>
                  <div className="field-group">
                    <label className="field-label">Architecture</label>
                    <input
                      className="input mono"
                      value={dlArch}
                      onChange={(e) => setDlArch(e.target.value)}
                      placeholder="arm64, x64, universal"
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">
                      {dlMode === "file" ? "Release Package File *" : "External Download URL *"}
                    </label>
                    {dlMode === "file" ? (
                      <input
                        type="file"
                        className="input"
                        onChange={(e) => setDlFile(e.target.files?.[0] || null)}
                      />
                    ) : (
                      <input
                        type="url"
                        className="input mono"
                        required
                        placeholder="https://releases.forgeapi.org/..."
                        value={dlExternalUrl}
                        onChange={(e) => setDlExternalUrl(e.target.value)}
                      />
                    )}
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 14 }}>
                  <div className="field-group">
                    <label className="field-label">Description</label>
                    <input
                      className="input"
                      value={dlDesc}
                      onChange={(e) => setDlDesc(e.target.value)}
                      placeholder="Installer details or package summary"
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Release Notes</label>
                    <input
                      className="input"
                      value={dlNotes}
                      onChange={(e) => setDlNotes(e.target.value)}
                      placeholder="Short notes for this build"
                    />
                  </div>
                </div>

                <div>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={dlBusy}>
                    <Plus size={14} />
                    {dlBusy ? "Saving download..." : "Attach Download"}
                  </button>
                </div>
              </form>

              <div className="surface-card" style={{ padding: 0, overflowX: "auto" }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Label</th>
                      <th>Platform / Arch</th>
                      <th>Version</th>
                      <th>Source</th>
                      <th>Downloads</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {downloads.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: "center", padding: 28, color: "var(--text-muted)" }}>
                          No downloads configured for this project yet.
                        </td>
                      </tr>
                    ) : (
                      downloads.map((dl) => (
                        <tr key={dl.id}>
                          <td>
                            <div style={{ fontWeight: 500 }}>{dl.label}</div>
                            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                              {dl.original_filename || dl.external_url}
                            </div>
                          </td>
                          <td className="mono" style={{ fontSize: 12 }}>
                            {dl.platform} / {dl.architecture}
                          </td>
                          <td className="mono" style={{ fontSize: 12 }}>
                            {dl.version}
                          </td>
                          <td>
                            <span className="tag mono">{dl.source_type}</span>
                          </td>
                          <td className="mono">{dl.download_count}</td>
                          <td>
                            <button
                              type="button"
                              className={`btn btn-sm ${dl.enabled ? "btn-secondary" : "btn-ghost"}`}
                              onClick={() => toggleDownloadEnabled(dl)}
                            >
                              {dl.enabled ? "Enabled" : "Disabled"}
                            </button>
                          </td>
                          <td>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                              <label className="btn btn-secondary btn-sm" style={{ cursor: "pointer" }} title="Replace file">
                                <Upload size={13} />
                                Replace
                                <input
                                  type="file"
                                  style={{ display: "none" }}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) replaceDownloadFile(dl.id, f);
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => deleteDownload(dl.id)}
                                title="Delete download"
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
            </>
          )}
        </div>
      )}

      {/* SEO TAB */}
      {tab === "seo" && (
        <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 className="h3">Project SEO & Metadata</h2>
          <div className="field-group">
            <label className="field-label">SEO Page Title</label>
            <input
              className="input"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder={`${name || "Project"} — Forge`}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Meta Description</label>
            <textarea
              className="textarea"
              rows={3}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="field-group">
              <label className="field-label">Open Graph Image</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="input mono"
                  value={seoOgImage}
                  onChange={(e) => setSeoOgImage(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPickerTarget("og")}
                >
                  Pick
                </button>
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">Canonical URL Override</label>
              <input
                className="input mono"
                value={seoCanonical}
                onChange={(e) => setSeoCanonical(e.target.value)}
                placeholder="Leave blank for automatic canonical URL"
              />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">Keywords (comma-separated)</label>
            <input
              className="input"
              value={seoKeywords}
              onChange={(e) => setSeoKeywords(e.target.value)}
            />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
            <input
              type="checkbox"
              checked={seoNoindex}
              onChange={(e) => setSeoNoindex(e.target.checked)}
            />
            Exclude from search engine indexing (noindex)
          </label>
        </div>
      )}

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        defaultCategory={
          pickerTarget === "logo"
            ? "project_logo"
            : pickerTarget === "cover"
            ? "cover"
            : "screenshot"
        }
        onSelect={(url) => {
          if (pickerTarget === "logo") setLogoUrl(url);
          else if (pickerTarget === "cover") setCoverUrl(url);
          else if (pickerTarget === "og") setSeoOgImage(url);
          else if (pickerTarget === "screenshot") {
            setScreenshots((prev) => [...prev, { url, caption: "", kind: "image" }]);
          }
        }}
      />
    </div>
  );
}
