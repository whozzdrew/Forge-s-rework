import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Heart, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { getSiteBundle } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import {
  AnimatedHeadline,
  FloatingLogoMark,
  MotionReveal,
  TiltStage,
} from "@/components/MotionPrimitives";
import { SpotlightCard } from "@/components/SpotlightCard";

export const dynamic = "force-dynamic";

const STRIPE_DONATE_URL = "https://buy.stripe.com/aFa9AT5EteYNfiYaMV3F607";

export const metadata: Metadata = {
  title: "Donate & Support Forge",
  description:
    "Support independent software engineering at Forge. Contributions directly fund Forge ADE, Forge Desktop AI, and Forge IDE development.",
};

const IMPACT_AREAS = [
  {
    num: "01",
    title: "Independent Product Engineering",
    desc: "Keeps Forge ADE, Forge Desktop AI, and Forge IDE fast, local-first, and focused on engineers rather than ad-driven bloat.",
  },
  {
    num: "02",
    title: "Code Signing & Release Infrastructure",
    desc: "Funds Apple notarization, Windows code-signing certificates, CI build runners, and zero-friction cross-platform releases.",
  },
  {
    num: "03",
    title: "Open Documentation & Community Tools",
    desc: "Supports faster release cadence, open starter templates, and long-term maintenance across the Forge ecosystem.",
  },
];

export default async function DonatePage() {
  const { branding } = await getSiteBundle();

  return (
    <PublicShell>
      {/* HERO */}
      <section className="hero" style={{ paddingBottom: 48 }}>
        <div className="hero-spotlight" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            {branding.main_logo_url && (
              <FloatingLogoMark
                src={branding.main_logo_url}
                alt={branding.company_name}
                size={60}
              />
            )}
            <span className="eyebrow">
              <Heart size={12} />
              Support {branding.company_name}
            </span>
            <AnimatedHeadline
              text="Back independent developer software built for speed."
              className="h1 pro-titanium-text"
              as="h1"
            />
            <MotionReveal delay={0.2} y={14}>
              <p className="lead" style={{ marginTop: 18, maxWidth: 630 }}>
                Every contribution directly supports engineering, code-signed releases, and ongoing R&amp;D across Forge ADE, Forge Desktop AI, and Forge IDE.
              </p>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* PRIMARY STRIPE CHECKOUT STAGE */}
      <section className="section" style={{ paddingTop: 48, paddingBottom: 80 }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <MotionReveal>
            <TiltStage maxTilt={2.5}>
              <SpotlightCard
                style={{
                  padding: "52px 40px",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 20,
                  borderColor: "rgba(255,255,255,0.22)",
                }}
              >
                <span className="status-badge status-live">
                  <span className="status-dot" />
                  Direct Contribution via Stripe
                </span>

                <h2
                  className="h2 pro-titanium-text"
                  style={{ fontSize: "clamp(1.7rem, 3vw, 2.35rem)", maxWidth: 560 }}
                >
                  Fuel the next release of {branding.company_name}.
                </h2>

                <p className="lead" style={{ maxWidth: 520, fontSize: "1rem" }}>
                  Choose any amount on our secure Stripe Checkout page. No account required, instant receipt, and 100% goes directly toward building and shipping Forge software.
                </p>

                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginTop: 6 }}>
                  <a
                    href={STRIPE_DONATE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ padding: "0 28px", height: 50, fontSize: 15 }}
                  >
                    <Heart size={16} />
                    Donate with Stripe
                    <ArrowUpRight size={16} />
                  </a>
                  <Link href="/advertise" className="btn btn-secondary" style={{ height: 50 }}>
                    Sponsor as a Company
                  </Link>
                </div>

                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 20,
                    borderTop: "1px solid var(--border)",
                    width: "100%",
                    display: "flex",
                    justifyContent: "center",
                    flexWrap: "wrap",
                    gap: 24,
                    fontSize: 13,
                    color: "var(--text-secondary)",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                    <Lock size={14} style={{ color: "var(--titanium)" }} />
                    Encrypted Stripe Checkout
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                    <ShieldCheck size={14} style={{ color: "var(--titanium)" }} />
                    No account required
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                    <Sparkles size={14} style={{ color: "var(--titanium)" }} />
                    100% goes to Forge R&amp;D
                  </span>
                </div>
              </SpotlightCard>
            </TiltStage>
          </MotionReveal>
        </div>
      </section>

      {/* WHERE YOUR SUPPORT GOES */}
      <section className="section">
        <div className="container">
          <MotionReveal>
            <div style={{ maxWidth: 620, marginBottom: 44 }}>
              <span className="eyebrow">Where It Goes</span>
              <h2 className="h2 pro-titanium-text">How your support accelerates Forge.</h2>
            </div>
          </MotionReveal>

          <div className="grid-3">
            {IMPACT_AREAS.map((item, idx) => (
              <MotionReveal key={item.num} delay={idx * 0.08}>
                <SpotlightCard style={{ padding: 30, height: "100%" }}>
                  <span
                    className="mono"
                    style={{
                      fontSize: 11.5,
                      color: "var(--text-muted)",
                      display: "block",
                      marginBottom: 14,
                    }}
                  >
                    {item.num}
                  </span>
                  <h3 className="h3" style={{ marginBottom: 10 }}>
                    {item.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                    {item.desc}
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
