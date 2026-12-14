import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getServices } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Development Services",
  description:
    "Forge engineering studio services: custom web applications, software development, AI integrations, automation systems, and production websites.",
};

export default function ServicesPage() {
  const services = getServices(true);

  return (
    <PublicShell>
      <section className="section-tight" style={{ paddingTop: 64 }}>
        <div className="container">
          <div style={{ maxWidth: 720, marginBottom: 48 }}>
            <span className="eyebrow">Engineering Studio & Agency</span>
            <h1 className="h1" style={{ fontSize: "clamp(2rem, 4.2vw, 3.2rem)" }}>
              Software engineering and AI systems built for production.
            </h1>
            <p className="lead" style={{ marginTop: 16 }}>
              We bring the same systems discipline behind Forge API and Forge ADE to client engagements—shipping maintainable websites, web applications, desktop software, and AI integrations.
            </p>
          </div>

          <div className="grid-2" style={{ gap: 24 }}>
            {services.map((svc, idx) => (
              <Reveal key={svc.id} delay={idx * 55}>
                <article
                  id={svc.slug}
                  className="surface-card"
                  style={{ height: "100%", display: "flex", flexDirection: "column", gap: 16 }}
                >
                  {svc.cover_url && (
                    <div
                      style={{
                        borderRadius: "var(--radius-sm)",
                        overflow: "hidden",
                        border: "1px solid var(--border)",
                        aspectRatio: "16 / 9",
                      }}
                    >
                      <img
                        src={svc.cover_url}
                        alt={svc.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                    <h2 className="h3" style={{ fontSize: "1.28rem" }}>
                      {svc.name}
                    </h2>
                    {svc.starting_price && (
                      <span className="mono" style={{ fontSize: 12, color: "var(--accent)", whiteSpace: "nowrap" }}>
                        {svc.starting_price}
                      </span>
                    )}
                  </div>

                  <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14.5 }}>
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
                        gap: 8,
                      }}
                    >
                      {svc.features.map((feat, i) => (
                        <li
                          key={i}
                          style={{
                            fontSize: 13.5,
                            color: "var(--text-secondary)",
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 9,
                          }}
                        >
                          <Check size={15} style={{ color: "var(--accent)", marginTop: 3, flexShrink: 0 }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div style={{ marginTop: "auto", paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                    <Link
                      href={svc.cta_url || `#inquiry`}
                      className="btn btn-secondary btn-sm"
                    >
                      {svc.cta_label || "Discuss this service"}
                      <ArrowRight size={14} className="arrow-right" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* INQUIRY SECTION */}
      <section className="section" id="inquiry">
        <div className="container">
          <div className="grid-2" style={{ gap: 48, alignItems: "start" }}>
            <Reveal>
              <span className="eyebrow">Start an Engagement</span>
              <h2 className="h2">Tell us what you are building.</h2>
              <p className="lead" style={{ marginTop: 14 }}>
                Share your goals, technical stack, and timeline. An engineer from Forge will review your brief and follow up directly—no sales scripts.
              </p>
              <div
                style={{
                  marginTop: 28,
                  paddingTop: 24,
                  borderTop: "1px solid var(--border)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  fontSize: 14,
                  color: "var(--text-secondary)",
                }}
              >
                <div>
                  <strong style={{ color: "var(--text)" }}>Direct engineering communication</strong> — work directly with the engineers writing and shipping the code.
                </div>
                <div>
                  <strong style={{ color: "var(--text)" }}>Clear scope & milestones</strong> — structured deliverables, staging previews, and full source ownership.
                </div>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <ContactForm serviceNames={services.map((s) => s.name)} />
            </Reveal>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
