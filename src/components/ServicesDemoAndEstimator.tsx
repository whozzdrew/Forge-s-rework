"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  Clock,
  ExternalLink,
  Layers,
  Sparkles,
} from "lucide-react";
import { MotionReveal } from "@/components/MotionPrimitives";
import { SpotlightCard } from "@/components/SpotlightCard";

const LIVE_DEMOS = [
  {
    id: "aurelia-clinic",
    href: "/demos/aurelia-clinic",
    title: "Aurelia Dental & Aesthetics",
    category: "Business Website + Live Booking",
    timeline: "4–5 days",
    budget: "$249 – $600",
    accent: "#D9A86C",
    description:
      "Warm luxury editorial website for a modern medical/service brand featuring transparent treatment pricing and a working 30-second appointment slot booker.",
    stack: ["Next.js", "Responsive UI", "Live Booking Flow", "SEO Ready"],
  },
  {
    id: "kestrel-saas",
    href: "/demos/kestrel-saas",
    title: "Kestrel Cloud Telemetry",
    category: "Custom Web App / SaaS",
    timeline: "1–2 weeks",
    budget: "$899 – $3,000",
    accent: "#60A5FA",
    description:
      "Production-grade B2B SaaS analytics dashboard with interactive timeframe switching, live SVG throughput curves, searchable workspace tables, and real-time webhook streaming.",
    stack: ["TypeScript", "Postgres", "Real-Time Charts", "Auth & Billing"],
  },
  {
    id: "vektor-ai",
    href: "/demos/vektor-ai",
    title: "Vektor AI Ops Pipeline",
    category: "AI Integration & Automation",
    timeline: "5–10 days",
    budget: "$499 – $2,500",
    accent: "#34D399",
    description:
      "Interactive AI triage workbench that classifies incoming emails/tickets, extracts structured JSON fields, routes alerts to CRM/Slack, and auto-drafts accurate responses.",
    stack: ["LLM Pipelines", "Structured JSON", "Webhooks", "CRM / Slack"],
  },
];

const PROJECT_BASES = [
  {
    id: "website",
    label: "Business / Landing Website",
    serviceType: "Website Development",
    min: 199,
    max: 499,
    days: "3–5 days",
  },
  {
    id: "webapp",
    label: "Custom Web App / SaaS",
    serviceType: "Custom Web Applications",
    min: 899,
    max: 1900,
    days: "1–3 weeks",
  },
  {
    id: "ai",
    label: "AI Integration / Automation",
    serviceType: "AI Integrations",
    min: 499,
    max: 1400,
    days: "5–10 days",
  },
  {
    id: "software",
    label: "Desktop Software / Dev Tool",
    serviceType: "Software Development",
    min: 1200,
    max: 2600,
    days: "2–4 weeks",
  },
];

const ADDONS = [
  { id: "cms", label: "Admin CMS & Content Panel", addMin: 200, addMax: 450 },
  { id: "payments", label: "Stripe Payments / Subscriptions", addMin: 150, addMax: 350 },
  { id: "auth", label: "User Accounts & Roles", addMin: 200, addMax: 400 },
  { id: "ai-feat", label: "AI Chat / Extraction Workflow", addMin: 250, addMax: 600 },
  { id: "rush", label: "Priority Rush Delivery", addMin: 150, addMax: 350 },
];

export function ServicesDemoAndEstimator() {
  const [baseId, setBaseId] = useState(PROJECT_BASES[0].id);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(["cms"]);

  const base = PROJECT_BASES.find((b) => b.id === baseId) || PROJECT_BASES[0];

  function toggleAddon(id: string) {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const addonMin = ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
    (sum, a) => sum + a.addMin,
    0
  );
  const addonMax = ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
    (sum, a) => sum + a.addMax,
    0
  );

  const totalMin = Math.min(5000, base.min + addonMin);
  const totalMax = Math.min(5000, base.max + addonMax);

  const chosenAddonLabels = ADDONS.filter((a) => selectedAddons.includes(a.id)).map(
    (a) => a.label
  );
  const summaryNote = `Instant Quote Estimate: ${base.label} (${chosenAddonLabels.length ? chosenAddonLabels.join(", ") : "Core scope"}) — Est. $${totalMin.toLocaleString()}–$${totalMax.toLocaleString()} (${base.days})`;

  return (
    <>
      {/* LIVE INTERACTIVE CLIENT DEMOS */}
      <section className="section" id="demos" style={{ paddingTop: 24 }}>
        <div className="container">
          <MotionReveal>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: 20,
                flexWrap: "wrap",
                marginBottom: 40,
              }}
            >
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow">
                  <Layers size={12} />
                  Live Interactive Demos
                </span>
                <h2 className="h2 pro-titanium-text">
                  Click through real builds before you hire us.
                </h2>
                <p className="lead" style={{ marginTop: 10 }}>
                  Not static mockups—launch any of these live interactive demos to experience our
                  speed, craft, and engineering quality firsthand.
                </p>
              </div>
            </div>
          </MotionReveal>

          <div className="grid-3">
            {LIVE_DEMOS.map((demo, idx) => (
              <MotionReveal key={demo.id} delay={idx * 0.08}>
                <SpotlightCard
                  style={{
                    padding: 28,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span
                      className="mono"
                      style={{
                        fontSize: 11,
                        color: demo.accent,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {demo.category}
                    </span>
                    <span
                      className="mono"
                      style={{
                        fontSize: 11,
                        padding: "2px 8px",
                        borderRadius: 999,
                        background: "rgba(48, 209, 88, 0.12)",
                        color: "#30D158",
                      }}
                    >
                      LIVE
                    </span>
                  </div>

                  <div>
                    <h3 className="h3" style={{ fontSize: "1.3rem", marginBottom: 8 }}>
                      {demo.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                      {demo.description}
                    </p>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {demo.stack.map((t) => (
                      <span key={t} className="tag mono">
                        {t}
                      </span>
                    ))}
                  </div>

                  <div
                    className="mono"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid var(--border)",
                      fontSize: 12,
                      color: "var(--text-secondary)",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <Clock size={12} /> {demo.timeline}
                    </span>
                    <strong style={{ color: "var(--text-primary)" }}>{demo.budget}</strong>
                  </div>

                  <div style={{ marginTop: "auto", paddingTop: 6, display: "flex", gap: 8 }}>
                    <Link
                      href={demo.href}
                      className="btn btn-primary"
                      style={{ flex: 1, justifyContent: "center" }}
                    >
                      Launch Live Demo
                      <ExternalLink size={14} />
                    </Link>
                  </div>
                </SpotlightCard>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* INSTANT PROJECT QUOTE ESTIMATOR */}
      <section className="section" id="estimator">
        <div className="container">
          <MotionReveal>
            <SpotlightCard style={{ padding: "34px 30px" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                  gap: 32,
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  <div>
                    <span className="eyebrow" style={{ marginBottom: 10 }}>
                      <Calculator size={12} />
                      Instant Scope Estimator
                    </span>
                    <h2 className="h2 pro-titanium-text" style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
                      Estimate your build in 10 seconds.
                    </h2>
                  </div>

                  <div>
                    <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)", marginBottom: 10 }}>
                      1. WHAT ARE YOU BUILDING?
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      {PROJECT_BASES.map((b) => {
                        const active = b.id === baseId;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setBaseId(b.id)}
                            style={{
                              textAlign: "left",
                              padding: "11px 13px",
                              borderRadius: 10,
                              border: active
                                ? "1.5px solid var(--text-primary)"
                                : "1px solid var(--border)",
                              background: active ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.02)",
                              color: "var(--text-primary)",
                              fontSize: 13,
                              fontWeight: active ? 600 : 400,
                              cursor: "pointer",
                            }}
                          >
                            <div>{b.label}</div>
                            <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>
                              From ${b.min.toLocaleString()} · {b.days}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)", marginBottom: 10 }}>
                      2. OPTIONAL FEATURES
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {ADDONS.map((a) => {
                        const on = selectedAddons.includes(a.id);
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => toggleAddon(a.id)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                              padding: "8px 13px",
                              borderRadius: 999,
                              border: on
                                ? "1px solid rgba(48, 209, 88, 0.65)"
                                : "1px solid var(--border)",
                              background: on
                                ? "rgba(48, 209, 88, 0.14)"
                                : "rgba(255,255,255,0.02)",
                              color: on ? "#30D158" : "var(--text-secondary)",
                              fontSize: 12.5,
                              cursor: "pointer",
                            }}
                          >
                            {on && <Check size={13} />}
                            {a.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Quote Readout */}
                <div
                  style={{
                    padding: 26,
                    borderRadius: 16,
                    background: "rgba(255,255,255,0.035)",
                    border: "1px solid var(--border)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  <div
                    className="mono"
                    style={{
                      fontSize: 11,
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Sparkles size={12} color="#30D158" />
                    Estimated Investment
                  </div>
                  <div
                    className="mono pro-titanium-text"
                    style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.6rem)", fontWeight: 600, letterSpacing: "-0.04em" }}
                  >
                    ${totalMin.toLocaleString()} – ${totalMax.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Typical turnaround: <strong style={{ color: "var(--text-primary)" }}>{base.days}</strong>.
                    Includes production deployment, responsive design, and full source-code ownership.
                  </div>

                  <div style={{ paddingTop: 6, display: "flex", flexDirection: "column", gap: 10 }}>
                    <Link
                      href={`/contact?type=${encodeURIComponent(base.serviceType)}&project=${encodeURIComponent(summaryNote)}`}
                      className="btn btn-primary"
                      style={{ width: "100%", justifyContent: "center" }}
                    >
                      Lock In This Estimate
                      <ArrowRight size={15} className="arrow-right" />
                    </Link>
                    <Link
                      href="/demos/aurelia-clinic"
                      className="btn btn-secondary"
                      style={{ width: "100%", justifyContent: "center", fontSize: 13 }}
                    >
                      Or preview a live demo first
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </MotionReveal>
        </div>
      </section>
    </>
  );
}
