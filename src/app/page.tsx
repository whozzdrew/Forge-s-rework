import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getProjects, getServices, getSiteBundle } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { EcosystemShowcase } from "@/components/EcosystemShowcase";
import { LiveApiPlayground } from "@/components/LiveApiPlayground";
import { Reveal } from "@/components/Reveal";
import { ScrollPerspectiveStage } from "@/components/ScrollPerspectiveStage";
import { SpotlightCard } from "@/components/SpotlightCard";
import { StatusBadge } from "@/components/StatusBadge";
import { TechMarquee } from "@/components/TechMarquee";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { branding, homepage, footer, seo } = getSiteBundle();
  const featuredProjects = getProjects({ publishedOnly: true, featuredOnly: true });
  const allPublished = getProjects({ publishedOnly: true });
  const showcaseProjects = featuredProjects.length > 0 ? featuredProjects : allPublished;
  const services = getServices(true);

  const baseUrl = (seo.canonical_base_url || "https://forgeapi.org").replace(/\/$/, "");
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: branding.company_name,
    url: baseUrl,
    description: branding.company_description,
    logo: branding.main_logo_url?.startsWith("http")
      ? branding.main_logo_url
      : `${baseUrl}${branding.main_logo_url || ""}`,
    email: footer.contact_email || undefined,
    sameAs: Object.values(branding.social_links || {}).filter(Boolean),
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* APPLE PRO CINEMATIC HERO */}
      <section className="hero">
        <div className="hero-spotlight" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              {branding.company_name} · {branding.company_tagline}
            </span>
            <h1 className="h1 pro-titanium-text">{homepage.hero_headline}</h1>
            <p className="lead" style={{ marginTop: 20, maxWidth: 660 }}>
              {homepage.hero_description}
            </p>
            <div className="hero-actions">
              <Link href={homepage.hero_primary_cta_url || "/projects"} className="btn btn-primary">
                {homepage.hero_primary_cta_label || "Explore Projects"}
                <ArrowRight size={15} className="arrow-right" />
              </Link>
              <Link href={homepage.hero_secondary_cta_url || "/services"} className="btn btn-secondary">
                {homepage.hero_secondary_cta_label || "Development Services"}
              </Link>
            </div>
          </div>

          <ScrollPerspectiveStage>
            <EcosystemShowcase projects={showcaseProjects} />
          </ScrollPerspectiveStage>
        </div>
      </section>

      {/* INFINITE CAPABILITY MARQUEE */}
      <TechMarquee />

      {/* COMPANY INTRODUCTION */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div style={{ maxWidth: 780, marginBottom: 56 }}>
              <span className="eyebrow">{homepage.intro_eyebrow}</span>
              <h2 className="h2 pro-titanium-text">{homepage.intro_heading}</h2>
              <p className="lead" style={{ marginTop: 18 }}>
                {homepage.intro_body}
              </p>
            </div>
          </Reveal>

          {homepage.intro_highlights && homepage.intro_highlights.length > 0 && (
            <div className="grid-3">
              {homepage.intro_highlights.map((item, idx) => (
                <Reveal key={idx} delay={idx * 80}>
                  <SpotlightCard style={{ padding: 30, height: "100%" }}>
                    <div
                      className="mono"
                      style={{
                        fontSize: 11,
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.12em",
                      }}
                    >
                      {item.label}
                    </div>
                    <div
                      className="pro-titanium-text"
                      style={{
                        fontSize: "1.65rem",
                        fontWeight: 600,
                        letterSpacing: "-0.03em",
                        margin: "12px 0 10px",
                      }}
                    >
                      {item.value}
                    </div>
                    <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                      {item.detail}
                    </p>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED PROJECTS — ASYMMETRIC APPLE PRO BENTO */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: 24,
                flexWrap: "wrap",
                marginBottom: 48,
              }}
            >
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow">{homepage.featured_eyebrow}</span>
                <h2 className="h2 pro-titanium-text">{homepage.featured_heading}</h2>
                <p className="lead" style={{ marginTop: 14 }}>
                  {homepage.featured_description}
                </p>
              </div>
              <Link href="/projects" className="btn btn-secondary">
                All products
                <ArrowRight size={15} className="arrow-right" />
              </Link>
            </div>
          </Reveal>

          {featuredProjects.length === 0 ? (
            <SpotlightCard style={{ textAlign: "center", padding: 52 }}>
              <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                No featured projects configured yet. Mark projects as featured in the Admin Dashboard.
              </p>
            </SpotlightCard>
          ) : (
            <div className="bento-projects">
              {featuredProjects.map((project, idx) => {
                const spanClass =
                  idx % 4 === 0 || idx % 4 === 3 ? "bento-span-7" : "bento-span-5";
                return (
                  <Reveal key={project.id} delay={idx * 75} className={spanClass}>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="project-card"
                      style={{ height: "100%" }}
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
                                style={{
                                  width: 22,
                                  height: 22,
                                  borderRadius: 5,
                                  objectFit: "contain",
                                }}
                              />
                            )}
                            <h3 className="h3">{project.name}</h3>
                          </div>
                          <StatusBadge status={project.status} />
                        </div>

                        <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                          {project.category}
                          {project.release_version ? ` · ${project.release_version}` : ""}
                        </div>

                        <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                          {project.short_description}
                        </p>

                        <div className="project-card-footer">
                          <span>Inspect architecture & releases</span>
                          <ArrowUpRight size={15} />
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* INTERACTIVE LIVE API PLAYGROUND */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div style={{ maxWidth: 680, marginBottom: 42 }}>
              <span className="eyebrow">Interactive Infrastructure</span>
              <h2 className="h2 pro-titanium-text">
                Test multi-model routing and failover live.
              </h2>
              <p className="lead" style={{ marginTop: 14 }}>
                Switch policies below to simulate how Forge API routes traffic across providers with sub-12ms gateway overhead and zero client errors on 429 rate limits.
              </p>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <LiveApiPlayground />
          </Reveal>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div style={{ maxWidth: 660, marginBottom: 48 }}>
              <span className="eyebrow">{homepage.capabilities_eyebrow}</span>
              <h2 className="h2 pro-titanium-text">{homepage.capabilities_heading}</h2>
            </div>
          </Reveal>

          <div className="grid-3">
            {(homepage.capabilities || []).map((cap, idx) => (
              <Reveal key={idx} delay={idx * 55}>
                <SpotlightCard style={{ padding: 28, height: "100%" }}>
                  <span
                    className="mono"
                    style={{
                      fontSize: 11,
                      color: "var(--text-muted)",
                      display: "block",
                      marginBottom: 16,
                    }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="h3" style={{ marginBottom: 10 }}>
                    {cap.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                    {cap.description}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AGENCY SERVICES */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: 24,
                flexWrap: "wrap",
                marginBottom: 48,
              }}
            >
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow">{homepage.services_eyebrow}</span>
                <h2 className="h2 pro-titanium-text">{homepage.services_heading}</h2>
                <p className="lead" style={{ marginTop: 14 }}>
                  {homepage.services_description}
                </p>
              </div>
              <Link href="/services" className="btn btn-secondary">
                Explore all services
                <ArrowRight size={15} className="arrow-right" />
              </Link>
            </div>
          </Reveal>

          <div className="grid-3">
            {services.slice(0, 6).map((svc, idx) => (
              <Reveal key={svc.id} delay={idx * 55}>
                <SpotlightCard
                  style={{
                    padding: 28,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: 10,
                    }}
                  >
                    <h3 className="h3">{svc.name}</h3>
                    {svc.starting_price && (
                      <span
                        className="mono"
                        style={{ fontSize: 11.5, color: "var(--titanium)", whiteSpace: "nowrap" }}
                      >
                        {svc.starting_price}
                      </span>
                    )}
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)" }}>
                    {svc.description}
                  </p>
                  {svc.features.length > 0 && (
                    <ul
                      style={{
                        listStyle: "none",
                        padding: 0,
                        margin: "4px 0 0",
                        display: "flex",
                        flexDirection: "column",
                        gap: 7,
                      }}
                    >
                      {svc.features.slice(0, 3).map((f, i) => (
                        <li
                          key={i}
                          style={{
                            fontSize: 13,
                            color: "var(--text-secondary)",
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 8,
                          }}
                        >
                          <Check
                            size={14}
                            style={{ color: "var(--titanium)", marginTop: 3, flexShrink: 0 }}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div
                    style={{
                      marginTop: "auto",
                      paddingTop: 14,
                      borderTop: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <Link
                      href={svc.cta_url || `/services#${svc.slug}`}
                      style={{
                        fontSize: 13,
                        color: "var(--text)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      {svc.cta_label || "Learn more"}
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ENGINEERING PHILOSOPHY */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div style={{ maxWidth: 680, marginBottom: 48 }}>
              <span className="eyebrow">{homepage.philosophy_eyebrow}</span>
              <h2 className="h2 pro-titanium-text">{homepage.philosophy_heading}</h2>
              <p className="lead" style={{ marginTop: 14 }}>
                {homepage.philosophy_body}
              </p>
            </div>
          </Reveal>

          <div className="grid-4">
            {(homepage.philosophy_pillars || []).map((pillar, idx) => (
              <Reveal key={idx} delay={idx * 65}>
                <div
                  style={{
                    borderTop: "1px solid rgba(255,255,255,0.16)",
                    paddingTop: 22,
                  }}
                >
                  <h3 className="h3" style={{ fontSize: "1.05rem", marginBottom: 10 }}>
                    {pillar.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)" }}>
                    {pillar.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section">
        <div className="container">
          <Reveal>
            <SpotlightCard
              style={{
                padding: "72px 40px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
              }}
            >
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                Built by {branding.company_name}
              </span>
              <h2 className="h2 pro-titanium-text" style={{ maxWidth: 660 }}>
                {homepage.final_cta_heading}
              </h2>
              <p className="lead" style={{ maxWidth: 560 }}>
                {homepage.final_cta_description}
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
                <Link href={homepage.final_cta_primary_url || "/projects"} className="btn btn-primary">
                  {homepage.final_cta_primary_label || "Browse All Projects"}
                  <ArrowRight size={15} className="arrow-right" />
                </Link>
                <Link href={homepage.final_cta_secondary_url || "/contact"} className="btn btn-secondary">
                  {homepage.final_cta_secondary_label || "Start a Project"}
                </Link>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
