import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Megaphone } from "lucide-react";
import { getSiteBundle } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { AnimatedHeadline, MotionReveal } from "@/components/MotionPrimitives";
import { SpotlightCard } from "@/components/SpotlightCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Advertise & Sponsor",
  description:
    "Sponsor Forge products, developer tools, and release channels. High-craft, developer-native ad spots and partner placements.",
};

export default async function AdvertisePage() {
  const { advertising, branding } = await getSiteBundle();
  const activeSponsors = (advertising?.sponsors || []).filter((s) => s.active);
  const packages = advertising?.packages || [];

  return (
    <PublicShell>
      {/* HERO */}
      <section className="hero" style={{ paddingBottom: 56 }}>
        <div className="hero-spotlight" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <Megaphone size={12} />
              {advertising?.eyebrow || "Sponsors & Ad Spots"}
            </span>
            <AnimatedHeadline
              text={
                advertising?.headline ||
                "Put your developer product in front of engineers building with Forge."
              }
              className="h1 pro-titanium-text"
              as="h1"
            />
            <MotionReveal delay={0.2} y={14}>
              <p className="lead" style={{ marginTop: 18, maxWidth: 650 }}>
                {advertising?.description}
              </p>
            </MotionReveal>
            <MotionReveal delay={0.28} y={14}>
              <div className="hero-actions">
                <a href="#packages" className="btn btn-primary">
                  View Sponsorship Tiers
                  <ArrowRight size={15} className="arrow-right" />
                </a>
                <Link
                  href="/contact?type=Sponsorship+%2F+Advertising"
                  className="btn btn-secondary"
                >
                  Reserve a Spot
                </Link>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* AUDIENCE HIGHLIGHTS */}
      {advertising?.audience_highlights && advertising.audience_highlights.length > 0 && (
        <section className="section" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <div className="container">
            <div className="grid-3">
              {advertising.audience_highlights.map((h, idx) => (
                <MotionReveal key={idx} delay={idx * 0.08}>
                  <SpotlightCard style={{ padding: 28, height: "100%" }}>
                    <div
                      className="mono"
                      style={{
                        fontSize: 11,
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.12em",
                      }}
                    >
                      {h.label}
                    </div>
                    <div
                      className="pro-titanium-text"
                      style={{
                        fontSize: "1.55rem",
                        fontWeight: 600,
                        letterSpacing: "-0.03em",
                        margin: "12px 0 10px",
                      }}
                    >
                      {h.value}
                    </div>
                    <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                      {h.detail}
                    </p>
                  </SpotlightCard>
                </MotionReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SPONSORSHIP & AD PACKAGES */}
      <section className="section" id="packages">
        <div className="container">
          <MotionReveal>
            <div style={{ maxWidth: 640, marginBottom: 48 }}>
              <span className="eyebrow">Transparent Pricing</span>
              <h2 className="h2 pro-titanium-text">Sponsorship & Ad Spot Packages</h2>
              <p className="lead" style={{ marginTop: 12 }}>
                Every placement is designed to blend seamlessly into the {branding.company_name} experience—fast, respectful, and high-visibility.
              </p>
            </div>
          </MotionReveal>

          <div className="grid-3">
            {packages.map((pkg, idx) => (
              <MotionReveal key={pkg.id} delay={idx * 0.08}>
                <SpotlightCard
                  style={{
                    padding: 32,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: 18,
                    borderColor: pkg.highlighted
                      ? "rgba(255,255,255,0.32)"
                      : undefined,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      {pkg.placement}
                    </span>
                    <span className={`status-badge ${pkg.available ? "status-live" : "status-soon"}`}>
                      <span className="status-dot" />
                      {pkg.available ? "Open" : "Booked"}
                    </span>
                  </div>

                  <div>
                    <h3 className="h3" style={{ fontSize: "1.3rem", marginBottom: 10 }}>
                      {pkg.name}
                    </h3>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                      <span
                        className="mono pro-titanium-text"
                        style={{ fontSize: "2.1rem", fontWeight: 600, letterSpacing: "-0.04em" }}
                      >
                        {pkg.price}
                      </span>
                      <span className="mono" style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                        {pkg.cadence}
                      </span>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                    {pkg.description}
                  </p>

                  {pkg.features.length > 0 && (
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
                      {pkg.features.map((f, i) => (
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
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div style={{ marginTop: "auto", paddingTop: 16 }}>
                    <Link
                      href={`/contact?type=Sponsorship+%2F+Advertising&project=${encodeURIComponent(pkg.name)}`}
                      className={`btn ${pkg.highlighted ? "btn-primary" : "btn-secondary"}`}
                      style={{ width: "100%" }}
                    >
                      {pkg.available ? "Reserve This Spot" : "Join Waitlist"}
                      <ArrowRight size={14} className="arrow-right" />
                    </Link>
                  </div>
                </SpotlightCard>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CURRENT SPONSORS (if any configured in admin) */}
      {activeSponsors.length > 0 && (
        <section className="section">
          <div className="container">
            <MotionReveal>
              <span className="eyebrow">Current Partners</span>
              <h2 className="h2 pro-titanium-text" style={{ marginBottom: 36 }}>
                Featured Sponsors
              </h2>
            </MotionReveal>
            <div className="grid-3">
              {activeSponsors.map((sp) => (
                <a
                  key={sp.id}
                  href={sp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <SpotlightCard style={{ padding: 26, height: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      {sp.logo_url ? (
                        <img src={sp.logo_url} alt={sp.name} style={{ height: 28, width: "auto", objectFit: "contain" }} />
                      ) : (
                        <strong style={{ fontSize: 16 }}>{sp.name}</strong>
                      )}
                      <ArrowUpRight size={15} style={{ color: "var(--text-muted)" }} />
                    </div>
                    <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)" }}>
                      {sp.tagline}
                    </p>
                    <span className="tag mono" style={{ alignSelf: "flex-start" }}>
                      {sp.tier}
                    </span>
                  </SpotlightCard>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
