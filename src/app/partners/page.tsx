import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Handshake } from "lucide-react";
import { getSiteBundle } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { AnimatedHeadline, MotionReveal, TiltStage } from "@/components/MotionPrimitives";
import { SpotlightCard } from "@/components/SpotlightCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Explore the Forge Partner Network — technology integrations, engineering studio alliances, and ecosystem collaborators.",
};

export default async function PartnersPage() {
  const { partners: cfg, branding } = await getSiteBundle();
  const activePartners = (cfg?.partners || []).filter((p) => p.active);
  const tracks = cfg?.tracks || [];

  return (
    <PublicShell>
      {/* CINEMATIC HERO */}
      <section className="hero" style={{ paddingBottom: 56 }}>
        <div className="hero-spotlight" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <Handshake size={12} />
              {cfg?.eyebrow || "Forge Partner Network"}
            </span>
            <AnimatedHeadline
              text={
                cfg?.headline ||
                "Building the next generation of developer software together."
              }
              className="h1 pro-titanium-text"
              as="h1"
            />
            <MotionReveal delay={0.2} y={14}>
              <p className="lead" style={{ marginTop: 18, maxWidth: 650 }}>
                {cfg?.description}
              </p>
            </MotionReveal>
            <MotionReveal delay={0.28} y={14}>
              <div className="hero-actions">
                <Link
                  href="/contact?type=Partnership"
                  className="btn btn-primary"
                >
                  Become a Partner
                  <ArrowRight size={15} className="arrow-right" />
                </Link>
                <Link href="/advertise" className="btn btn-secondary">
                  Sponsorships & Ad Spots
                </Link>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* ACTIVE PARTNERS DIRECTORY */}
      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container">
          <MotionReveal>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: 20,
                flexWrap: "wrap",
                marginBottom: 42,
              }}
            >
              <div style={{ maxWidth: 620 }}>
                <span className="eyebrow">Ecosystem Directory</span>
                <h2 className="h2 pro-titanium-text">
                  {activePartners.length > 0
                    ? `Companies partnering with ${branding.company_name}.`
                    : "Founding Partner Spots Open."}
                </h2>
              </div>
              <Link href="/contact?type=Partnership" className="btn btn-secondary btn-sm">
                Apply to Join
                <ArrowRight size={14} className="arrow-right" />
              </Link>
            </div>
          </MotionReveal>

          {activePartners.length === 0 ? (
            <MotionReveal delay={0.08}>
              <TiltStage maxTilt={2.5}>
                <SpotlightCard
                  style={{
                    padding: "56px 36px",
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <span className="status-badge status-live">
                    <span className="status-dot" />
                    Accepting Founding Partners
                  </span>
                  <h3 className="h2 pro-titanium-text" style={{ fontSize: "1.85rem", maxWidth: 560 }}>
                    Be among the first technology & studio partners in the {branding.company_name} ecosystem.
                  </h3>
                  <p className="lead" style={{ maxWidth: 540, fontSize: "1rem" }}>
                    Add partners anytime from the Admin CMS (`/admin/partners`) or reach out to co-engineer an integration across Forge ADE, Forge Desktop AI, and Forge IDE.
                  </p>
                  <Link
                    href="/contact?type=Partnership&project=Founding+Partner"
                    className="btn btn-primary"
                    style={{ marginTop: 6 }}
                  >
                    Start a Partnership Conversation
                    <ArrowRight size={15} className="arrow-right" />
                  </Link>
                </SpotlightCard>
              </TiltStage>
            </MotionReveal>
          ) : (
            <div className="grid-3">
              {activePartners.map((partner, idx) => (
                <MotionReveal key={partner.id} delay={idx * 0.06}>
                  <a
                    href={partner.website_url || "#"}
                    target={partner.website_url?.startsWith("http") ? "_blank" : undefined}
                    rel={partner.website_url?.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    <SpotlightCard
                      style={{
                        padding: 28,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        gap: 14,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                        {partner.logo_url ? (
                          <img
                            src={partner.logo_url}
                            alt={partner.name}
                            style={{ height: 30, width: "auto", maxWidth: 150, objectFit: "contain" }}
                          />
                        ) : (
                          <h3 className="h3">{partner.name}</h3>
                        )}
                        <ArrowUpRight size={16} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                      </div>
                      <span className="tag mono" style={{ alignSelf: "flex-start" }}>
                        {partner.category}
                      </span>
                      <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                        {partner.description}
                      </p>
                    </SpotlightCard>
                  </a>
                </MotionReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PARTNERSHIP TRACKS */}
      {tracks.length > 0 && (
        <section className="section">
          <div className="container">
            <MotionReveal>
              <div style={{ maxWidth: 640, marginBottom: 48 }}>
                <span className="eyebrow">Ways to Collaborate</span>
                <h2 className="h2 pro-titanium-text">Partnership Tracks</h2>
                <p className="lead" style={{ marginTop: 12 }}>
                  Structured collaboration models built for toolmakers, cloud providers, and engineering-led agencies.
                </p>
              </div>
            </MotionReveal>

            <div className="grid-3">
              {tracks.map((track, idx) => (
                <MotionReveal key={idx} delay={idx * 0.08}>
                  <SpotlightCard
                    style={{
                      padding: 32,
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      gap: 16,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                        TRACK {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="tag mono">{track.tag}</span>
                    </div>

                    <h3 className="h3" style={{ fontSize: "1.3rem" }}>
                      {track.title}
                    </h3>

                    <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                      {track.description}
                    </p>

                    {track.perks.length > 0 && (
                      <ul
                        style={{
                          listStyle: "none",
                          padding: 0,
                          margin: "4px 0 0",
                          display: "flex",
                          flexDirection: "column",
                          gap: 9,
                        }}
                      >
                        {track.perks.map((perk, i) => (
                          <li
                            key={i}
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 9,
                              fontSize: 13.5,
                              color: "var(--text-secondary)",
                            }}
                          >
                            <Check size={14} style={{ color: "var(--titanium)", marginTop: 3, flexShrink: 0 }} />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div style={{ marginTop: "auto", paddingTop: 14 }}>
                      <Link
                        href={`/contact?type=Partnership&project=${encodeURIComponent(track.title)}`}
                        className="btn btn-secondary btn-sm"
                        style={{ width: "100%" }}
                      >
                        Apply for {track.title}
                        <ArrowRight size={14} className="arrow-right" />
                      </Link>
                    </div>
                  </SpotlightCard>
                </MotionReveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
