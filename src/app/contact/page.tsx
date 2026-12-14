import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, ShieldCheck } from "lucide-react";
import { getServices, getSiteBundle } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { ContactEmailCopy } from "@/components/ContactEmailCopy";
import { ContactForm } from "@/components/ContactForm";
import { AnimatedHeadline, MotionReveal } from "@/components/MotionPrimitives";
import { SpotlightCard } from "@/components/SpotlightCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Forge for custom software development, AI integrations, web applications, or product inquiries.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; project?: string }>;
}) {
  const sp = await searchParams;
  const { footer, branding } = await getSiteBundle();
  const services = await getServices(true);
  const defaultNote = sp.project ? `Interested in ${sp.project}: ` : "";

  return (
    <PublicShell>
      {/* CINEMATIC CONTACT HERO */}
      <section className="hero" style={{ paddingBottom: 40 }}>
        <div className="hero-spotlight" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="status-badge status-live" style={{ marginBottom: 18 }}>
              <span className="status-dot" />
              Accepting New Engineering Engagements
            </span>
            <AnimatedHeadline
              text="Start a technical conversation with Forge."
              className="h1 pro-titanium-text"
              as="h1"
            />
            <MotionReveal delay={0.18} y={12}>
              <p className="lead" style={{ marginTop: 18, maxWidth: 620 }}>
                Scoping custom software, integrating AI infrastructure, or requesting early access to a Forge product? Build your brief below.
              </p>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* STUDIO BRIEF BUILDER + DIRECT CHANNELS */}
      <section className="section" style={{ paddingTop: 56 }}>
        <div className="container">
          <div className="contact-layout-grid">
            <MotionReveal>
              <ContactForm
                defaultType={sp.type || ""}
                defaultNote={defaultNote}
                serviceNames={services.map((s) => s.name)}
              />
            </MotionReveal>

            <MotionReveal delay={0.1}>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <SpotlightCard style={{ padding: 28 }}>
                  <span className="eyebrow" style={{ marginBottom: 10 }}>
                    Direct Channel
                  </span>
                  <h2 className="h3" style={{ marginBottom: 8 }}>
                    Prefer email directly?
                  </h2>
                  <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--text-secondary)" }}>
                    Send technical specs, RFP documents, or partnership notes straight to our team.
                  </p>
                  {footer.contact_email && <ContactEmailCopy email={footer.contact_email} />}
                  {branding.social_links?.discord && (
                    <a
                      href={branding.social_links.discord}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ marginTop: 12, width: "100%", justifyContent: "center" }}
                    >
                      Join Forge Discord Community →
                    </a>
                  )}

                  <div
                    style={{
                      marginTop: 22,
                      paddingTop: 18,
                      borderTop: "1px solid rgba(255,255,255,0.08)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                      fontSize: 13.5,
                      color: "var(--text-secondary)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Clock size={15} style={{ color: "var(--titanium)" }} />
                      <span>Typical response within 1 business day</span>
                    </div>
                    {footer.location && (
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <MapPin size={15} style={{ color: "var(--titanium)" }} />
                        <span>{footer.location}</span>
                      </div>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <ShieldCheck size={15} style={{ color: "var(--titanium)" }} />
                      <span>NDA available upon request</span>
                    </div>
                  </div>
                </SpotlightCard>

                <SpotlightCard style={{ padding: 28 }}>
                  <span className="eyebrow" style={{ marginBottom: 10 }}>
                    What Happens Next
                  </span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {[
                      ["01", "Technical Review", "An engineer reads your brief and identifies key architectural questions."],
                      ["02", "Discovery Call", "A focused 30-minute engineering session—no sales fluff."],
                      ["03", "Clear Proposal", "Defined scope, architecture plan, timeline, and pricing."],
                    ].map(([num, title, desc]) => (
                      <div key={num} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                        <span className="mono" style={{ fontSize: 11.5, color: "var(--titanium)", marginTop: 2 }}>
                          {num}
                        </span>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500, color: "var(--text)" }}>
                            {title}
                          </div>
                          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </SpotlightCard>

                <SpotlightCard style={{ padding: 24 }}>
                  <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 12 }}>
                    LOOKING FOR {branding.company_name.toUpperCase()} PRODUCTS?
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Link href="/projects/forge-ade" className="btn btn-secondary btn-sm">
                      Forge ADE <ArrowUpRight size={13} />
                    </Link>
                    <Link href="/projects/forge-desktop-ai" className="btn btn-secondary btn-sm">
                      Forge Desktop AI <ArrowUpRight size={13} />
                    </Link>
                    <Link href="/projects/forge-ide" className="btn btn-secondary btn-sm">
                      Forge IDE <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </SpotlightCard>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
