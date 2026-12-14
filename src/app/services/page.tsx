import type { Metadata } from "next";
import { getServices } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { AnimatedHeadline, MotionReveal } from "@/components/MotionPrimitives";
import { ServicesPageClient } from "@/components/ServicesPageClient";
import { ServicesDemoAndEstimator } from "@/components/ServicesDemoAndEstimator";
import { SpotlightCard } from "@/components/SpotlightCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Development Services",
  description:
    "Forge engineering studio services: custom web applications, software development, AI integrations, automation systems, live interactive demos, and instant project estimates.",
};

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Architecture & Spec",
    desc: "We align on domain requirements, data models, technical boundaries, and milestone deliverables before writing production code.",
  },
  {
    step: "02",
    title: "Engineering Sprints",
    desc: "Weekly deployable builds with clean TypeScript/Rust/Go engineering, automated verification, and direct access to the engineers.",
  },
  {
    step: "03",
    title: "Production Launch & Ownership",
    desc: "Full source ownership, deployment configuration, observability, and clean handoff so your team can operate confidently.",
  },
];

export default async function ServicesPage() {
  const services = await getServices(true);

  return (
    <PublicShell>
      {/* CINEMATIC SERVICES HERO */}
      <section className="hero" style={{ paddingBottom: 56 }}>
        <div className="hero-spotlight" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Forge Engineering Studio</span>
            <AnimatedHeadline
              text="Production software & AI systems engineered to last."
              className="h1 pro-titanium-text"
              as="h1"
            />
            <MotionReveal delay={0.2} y={14}>
              <p className="lead" style={{ marginTop: 18, maxWidth: 650 }}>
                The same systems discipline powering Forge ADE and Forge Desktop AI—available directly to founders, businesses, and teams shipping ambitious software.
              </p>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* INTERACTIVE STUDIO SERVICES EXPLORER + INQUIRY */}
      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container">
          <ServicesPageClient services={services} />
        </div>
      </section>

      {/* LIVE INTERACTIVE CLIENT DEMOS + INSTANT QUOTE ESTIMATOR */}
      <ServicesDemoAndEstimator />

      {/* HOW WE SHIP */}
      <section className="section">
        <div className="container">
          <MotionReveal>
            <div style={{ maxWidth: 620, marginBottom: 44 }}>
              <span className="eyebrow">Delivery Process</span>
              <h2 className="h2 pro-titanium-text">How we take systems from spec to production.</h2>
            </div>
          </MotionReveal>

          <div className="grid-3">
            {PROCESS_STEPS.map((p, idx) => (
              <MotionReveal key={p.step} delay={idx * 0.08}>
                <SpotlightCard style={{ padding: 30, height: "100%" }}>
                  <span
                    className="mono"
                    style={{
                      fontSize: 12,
                      color: "var(--titanium)",
                      display: "inline-block",
                      padding: "4px 10px",
                      borderRadius: 9999,
                      border: "1px solid rgba(255,255,255,0.14)",
                      marginBottom: 18,
                    }}
                  >
                    PHASE {p.step}
                  </span>
                  <h3 className="h3" style={{ marginBottom: 10 }}>
                    {p.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                    {p.desc}
                  </p>
                </SpotlightCard>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
