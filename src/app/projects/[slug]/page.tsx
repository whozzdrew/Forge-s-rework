import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Download,
  ExternalLink,
  HardDrive,
  Layers,
  Terminal,
} from "lucide-react";
import { getProjectBySlug, getSiteBundle } from "@/lib/db";
import { resolveStatusMeta } from "@/lib/types";
import { PublicShell } from "@/components/PublicShell";
import { ProjectGallery } from "@/components/ProjectGallery";
import { Reveal } from "@/components/Reveal";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isDirectAssetUrl(url: string | null): boolean {
  if (!url) return false;
  const lower = url.toLowerCase().split("?")[0];
  if (
    lower.includes("/releases/download/") ||
    lower.includes("/releases/latest/download/")
  ) {
    return true;
  }
  return /\.(exe|msi|dmg|pkg|appimage|deb|rpm|zip|tar\.gz|tgz|sh)$/.test(lower);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug, true);
  const { seo, branding } = await getSiteBundle();
  if (!project) return { title: "Project Not Found" };

  const title = project.seo_title || `${project.name} — ${project.category}`;
  const description = project.seo_description || project.short_description;
  const ogImage = project.seo_og_image || project.cover_url || seo.og_image_url;
  const baseUrl = (seo.canonical_base_url || "https://forgeapi.org").replace(/\/$/, "");
  const canonical = project.seo_canonical || `${baseUrl}/projects/${project.slug}`;

  return {
    title,
    description,
    keywords: project.seo_keywords
      ? project.seo_keywords.split(",").map((k) => k.trim()).filter(Boolean)
      : project.tags,
    alternates: { canonical },
    robots: project.seo_noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: branding.company_name,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug, true);
  if (!project) notFound();

  const { branding, seo, statuses } = await getSiteBundle();
  const statusMeta = resolveStatusMeta(project.status, statuses);
  const enabledDownloads = (project.downloads || []).filter((d) => d.enabled);
  const canDownload = statusMeta.downloadable && enabledDownloads.length > 0;

  const baseUrl = (seo.canonical_base_url || "https://forgeapi.org").replace(/\/$/, "");
  const pageUrl = `${baseUrl}/projects/${project.slug}`;

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    applicationCategory: project.category,
    operatingSystem: project.tech_os.join(", ") || "Cross-platform",
    softwareVersion: project.release_version || undefined,
    description: project.short_description,
    url: pageUrl,
    image: project.cover_url?.startsWith("http")
      ? project.cover_url
      : project.cover_url
      ? `${baseUrl}${project.cover_url}`
      : undefined,
    author: {
      "@type": "Organization",
      name: branding.company_name,
      url: baseUrl,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Projects", item: `${baseUrl}/projects` },
      { "@type": "ListItem", position: 3, name: project.name, item: pageUrl },
    ],
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* INTRO HEADER */}
      <section className="section-tight" style={{ paddingTop: 48 }}>
        <div className="container">
          <Link
            href="/projects"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              fontSize: 13,
              color: "var(--text-secondary)",
              marginBottom: 28,
            }}
          >
            <ArrowLeft size={14} />
            All Projects
          </Link>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
              maxWidth: 820,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              {project.logo_url && (
                <img
                  src={project.logo_url}
                  alt={`${project.name} logo`}
                  style={{ width: 34, height: 34, borderRadius: 6, objectFit: "contain" }}
                />
              )}
              <StatusBadge status={project.status} />
              <span className="mono" style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {project.category}
              </span>
              {project.release_version && (
                <span className="mono" style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                  · {project.release_version}
                </span>
              )}
            </div>

            <h1 className="h1" style={{ fontSize: "clamp(2.1rem, 4.4vw, 3.4rem)" }}>
              {project.name}
            </h1>

            {project.tagline && (
              <p
                style={{
                  fontSize: "1.2rem",
                  color: "var(--text)",
                  letterSpacing: "-0.015em",
                  margin: 0,
                }}
              >
                {project.tagline}
              </p>
            )}

            <p className="lead">{project.short_description}</p>

            {/* Configurable CTAs */}
            {project.ctas.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
                {project.ctas.map((cta, idx) => {
                  // If CTA is a download button but project is not downloadable, skip broken button
                  if (cta.type === "download" && !canDownload) return null;
                  const isExternal = cta.url.startsWith("http");
                  const cls = cta.primary ? "btn btn-primary" : "btn btn-secondary";
                  if (isExternal) {
                    return (
                      <a
                        key={idx}
                        href={cta.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cls}
                      >
                        {cta.label}
                        <ArrowUpRight size={15} />
                      </a>
                    );
                  }
                  return (
                    <Link key={idx} href={cta.url} className={cls}>
                      {cta.type === "download" && <Download size={15} />}
                      {cta.label}
                    </Link>
                  );
                })}
              </div>
            )}

            {project.tags.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                {project.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* VISUAL PRESENTATION */}
          <div style={{ marginTop: 42 }}>
            <Reveal>
              <ProjectGallery
                coverUrl={project.cover_url}
                projectName={project.name}
                screenshots={project.screenshots}
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ABOUT THE PROJECT */}
      {(project.about_overview ||
        project.about_problem ||
        project.about_audience ||
        project.about_why) && (
        <section className="section">
          <div className="container">
            <Reveal>
              <span className="eyebrow">Overview</span>
              <h2 className="h2" style={{ marginBottom: 32 }}>
                About {project.name}
              </h2>
            </Reveal>

            <div className="grid-2" style={{ gap: 24 }}>
              {project.about_overview && (
                <Reveal delay={40}>
                  <div className="surface-card" style={{ height: "100%" }}>
                    <h3 className="h3" style={{ marginBottom: 10 }}>
                      What it is
                    </h3>
                    <p style={{ margin: 0, color: "var(--text-secondary)", whiteSpace: "pre-line" }}>
                      {project.about_overview}
                    </p>
                  </div>
                </Reveal>
              )}
              {project.about_problem && (
                <Reveal delay={90}>
                  <div className="surface-card" style={{ height: "100%" }}>
                    <h3 className="h3" style={{ marginBottom: 10 }}>
                      Problem it solves
                    </h3>
                    <p style={{ margin: 0, color: "var(--text-secondary)", whiteSpace: "pre-line" }}>
                      {project.about_problem}
                    </p>
                  </div>
                </Reveal>
              )}
              {project.about_audience && (
                <Reveal delay={140}>
                  <div className="surface-card" style={{ height: "100%" }}>
                    <h3 className="h3" style={{ marginBottom: 10 }}>
                      Who it is for
                    </h3>
                    <p style={{ margin: 0, color: "var(--text-secondary)", whiteSpace: "pre-line" }}>
                      {project.about_audience}
                    </p>
                  </div>
                </Reveal>
              )}
              {project.about_why && (
                <Reveal delay={190}>
                  <div className="surface-card" style={{ height: "100%" }}>
                    <h3 className="h3" style={{ marginBottom: 10 }}>
                      Why {project.name}
                    </h3>
                    <p style={{ margin: 0, color: "var(--text-secondary)", whiteSpace: "pre-line" }}>
                      {project.about_why}
                    </p>
                  </div>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FEATURES */}
      {project.features.length > 0 && (
        <section className="section">
          <div className="container">
            <Reveal>
              <span className="eyebrow">Capabilities</span>
              <h2 className="h2" style={{ marginBottom: 32 }}>
                Key Features
              </h2>
            </Reveal>

            <div className="grid-3">
              {project.features.map((feat, idx) => (
                <Reveal key={idx} delay={idx * 50}>
                  <div className="surface-card" style={{ height: "100%" }}>
                    <span
                      className="mono"
                      style={{ fontSize: 11, color: "var(--text-muted)", display: "block", marginBottom: 12 }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="h3" style={{ marginBottom: 8 }}>
                      {feat.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                      {feat.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* DOWNLOADS SECTION */}
      <section className="section" id="downloads">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Distribution & Releases</span>
            <h2 className="h2" style={{ marginBottom: 12 }}>
              Download {project.name}
            </h2>
          </Reveal>

          {!statusMeta.downloadable ? (
            <div className="surface-card" style={{ marginTop: 24, padding: 32 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <Clock size={18} style={{ color: "var(--warning)" }} />
                <StatusBadge status={project.status} />
              </div>
              <h3 className="h3" style={{ marginBottom: 8 }}>
                {project.status === "in_development"
                  ? `${project.name} is currently in active development.`
                  : project.status === "coming_soon"
                  ? `${project.name} is coming soon.`
                  : `${project.name} is no longer actively distributed.`}
              </h3>
              <p style={{ color: "var(--text-secondary)", margin: "0 0 20px", maxWidth: 620 }}>
                {project.status === "discontinued"
                  ? "Public downloads have been retired for this product. Contact Forge if you need migration guidance."
                  : "Public installers and packages will appear here automatically as soon as this release moves to Beta or Available status."}
              </p>
              <Link
                href={`/contact?type=Product+Inquiry+%2F+Early+Access&project=${encodeURIComponent(project.name)}`}
                className="btn btn-secondary btn-sm"
              >
                Request early access or updates
              </Link>
            </div>
          ) : enabledDownloads.length === 0 ? (
            <div className="surface-card" style={{ marginTop: 24, padding: 28 }}>
              <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                No downloadable packages are currently attached to this release. Check the official links above or contact Forge for access.
              </p>
            </div>
          ) : (
            <div className="grid-2" style={{ marginTop: 28, gap: 18 }}>
              {enabledDownloads.map((dl) => (
                <div
                  key={dl.id}
                  className="surface-card"
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div>
                      <h3 className="h3">{dl.label}</h3>
                      <div className="mono" style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                        {dl.platform.toUpperCase()} · {dl.architecture}
                        {dl.version ? ` · ${dl.version}` : ""}
                        {dl.file_size_bytes ? ` · ${formatBytes(dl.file_size_bytes)}` : ""}
                      </div>
                    </div>
                    <span className="tag mono">
                      {dl.source_type === "file" ? "Direct File" : "Official Link"}
                    </span>
                  </div>

                  {dl.description && (
                    <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)" }}>
                      {dl.description}
                    </p>
                  )}

                  {dl.release_notes && (
                    <div
                      style={{
                        fontSize: 12.5,
                        color: "var(--text-muted)",
                        padding: "10px 12px",
                        borderRadius: "var(--radius-xs)",
                        background: "rgba(255,255,255,0.025)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      {dl.release_notes}
                    </div>
                  )}

                  <div style={{ marginTop: "auto", paddingTop: 8 }}>
                    {(() => {
                      const instant =
                        dl.source_type === "file" || isDirectAssetUrl(dl.external_url);
                      return (
                        <a
                          href={`/api/downloads/${dl.id}`}
                          target={instant ? undefined : "_blank"}
                          rel={instant ? undefined : "noopener noreferrer"}
                          className="btn btn-primary btn-sm"
                        >
                          {instant ? (
                            <>
                              <Download size={14} />
                              Download {dl.version || ""}
                            </>
                          ) : (
                            <>
                              <ExternalLink size={14} />
                              Open Official Download
                            </>
                          )}
                        </a>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TECHNICAL INFORMATION & CHANGELOG */}
      <section className="section">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Technical Specifications</span>
            <h2 className="h2" style={{ marginBottom: 32 }}>
              Architecture, Compatibility & Release Notes
            </h2>
          </Reveal>

          <div className="grid-3" style={{ gap: 20 }}>
            <div className="surface-card">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "var(--text-muted)" }}>
                <HardDrive size={15} />
                <span className="mono" style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Supported Platforms
                </span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {project.tech_os.length > 0 ? (
                  project.tech_os.map((os) => (
                    <span key={os} className="tag mono">
                      {os}
                    </span>
                  ))
                ) : (
                  <span style={{ color: "var(--text-muted)", fontSize: 13.5 }}>Cross-platform</span>
                )}
              </div>
              {project.tech_requirements && (
                <div style={{ marginTop: 18 }}>
                  <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>
                    REQUIREMENTS
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)" }}>
                    {project.tech_requirements}
                  </p>
                </div>
              )}
            </div>

            <div className="surface-card">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "var(--text-muted)" }}>
                <Layers size={15} />
                <span className="mono" style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Technologies & Compatibility
                </span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {project.tech_stack.length > 0 ? (
                  project.tech_stack.map((tech) => (
                    <span key={tech} className="tag mono">
                      {tech}
                    </span>
                  ))
                ) : (
                  <span style={{ color: "var(--text-muted)", fontSize: 13.5 }}>—</span>
                )}
              </div>
              {project.tech_compatibility && (
                <div style={{ marginTop: 18 }}>
                  <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>
                    COMPATIBILITY
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)" }}>
                    {project.tech_compatibility}
                  </p>
                </div>
              )}
            </div>

            <div className="surface-card">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "var(--text-muted)" }}>
                <Terminal size={15} />
                <span className="mono" style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Changelog {project.release_version ? `· ${project.release_version}` : ""}
                </span>
              </div>
              <div
                style={{
                  fontSize: 13,
                  lineHeight: 1.65,
                  color: "var(--text-secondary)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                {project.changelog ? (
                  project.changelog.split("\n").map((line, i) => {
                    const trimmed = line.trim();
                    if (!trimmed) return <div key={i} style={{ height: 4 }} />;
                    if (trimmed.startsWith("## ")) {
                      return (
                        <div
                          key={i}
                          className="mono"
                          style={{
                            color: "var(--text)",
                            fontSize: 12.5,
                            fontWeight: 600,
                            marginTop: i === 0 ? 0 : 6,
                          }}
                        >
                          {trimmed.replace(/^##\s+/, "")}
                        </div>
                      );
                    }
                    if (trimmed.startsWith("- ")) {
                      return (
                        <div key={i} style={{ display: "flex", gap: 8 }}>
                          <span style={{ color: "var(--accent)" }}>•</span>
                          <span>{trimmed.replace(/^-\s+/, "")}</span>
                        </div>
                      );
                    }
                    return <div key={i}>{trimmed}</div>;
                  })
                ) : (
                  <span>No changelog entries published yet.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
