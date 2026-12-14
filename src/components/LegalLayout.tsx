import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

const LEGAL_PAGES = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refunds", label: "Refund & Billing" },
  { href: "/cookies", label: "Cookies & Security" },
];

export function LegalLayout({
  activeHref,
  eyebrow = "Legal",
  title,
  subtitle,
  effectiveDate = "December 14, 2026",
  contactEmail,
  sections,
}: {
  activeHref: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  effectiveDate?: string;
  contactEmail: string;
  sections: LegalSection[];
}) {
  return (
    <PublicShell>
      <section className="section-tight" style={{ paddingTop: 120, paddingBottom: 100 }}>
        <div className="container" style={{ maxWidth: 1040 }}>
          {/* Header */}
          <div style={{ marginBottom: 42, maxWidth: 740 }}>
            <span className="eyebrow">{eyebrow}</span>
            <h1 className="h1 pro-titanium-text" style={{ fontSize: "clamp(2.1rem, 4vw, 3rem)", marginBottom: 14 }}>
              {title}
            </h1>
            <p className="lead" style={{ margin: 0, fontSize: "1.05rem" }}>
              {subtitle}
            </p>
            <div className="mono" style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 14 }}>
              LAST UPDATED: {effectiveDate.toUpperCase()} · CONTACT: {contactEmail}
            </div>
          </div>

          {/* Legal Document Switcher Pills */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 38,
              paddingBottom: 22,
              borderBottom: "1px solid var(--border)",
            }}
          >
            {LEGAL_PAGES.map((p) => {
              const active = p.href === activeHref;
              return (
                <Link
                  key={p.href}
                  href={p.href}
                  className={active ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm"}
                >
                  {p.label}
                </Link>
              );
            })}
          </div>

          {/* Two-column TOC + Content */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 220px) minmax(0, 1fr)",
              gap: 44,
              alignItems: "start",
            }}
          >
            {/* Table of Contents */}
            <aside
              style={{
                position: "sticky",
                top: 96,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
              aria-label="Table of contents"
            >
              <div
                className="mono"
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                On this page
              </div>
              {sections.map((s, idx) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  style={{
                    fontSize: 13,
                    color: "var(--text-secondary)",
                    lineHeight: 1.45,
                    padding: "3px 0",
                  }}
                >
                  {idx + 1}. {s.title}
                </a>
              ))}
            </aside>

            {/* Body */}
            <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
              {sections.map((s, idx) => (
                <section
                  key={s.id}
                  id={s.id}
                  style={{
                    scrollMarginTop: 100,
                    paddingBottom: 28,
                    borderBottom:
                      idx < sections.length - 1 ? "1px solid var(--border)" : "none",
                  }}
                >
                  <h2
                    className="h3"
                    style={{ fontSize: "1.28rem", marginBottom: 14, letterSpacing: "-0.02em" }}
                  >
                    {idx + 1}. {s.title}
                  </h2>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                      color: "var(--text-secondary)",
                      fontSize: 15,
                      lineHeight: 1.72,
                    }}
                  >
                    {s.paragraphs.map((para, i) => (
                      <p key={i} style={{ margin: 0 }}>
                        {para}
                      </p>
                    ))}
                    {s.bullets && s.bullets.length > 0 && (
                      <ul
                        style={{
                          margin: "4px 0 0",
                          paddingLeft: 20,
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        {s.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ))}

              {/* Footer Contact Callout */}
              <div
                className="surface-card"
                style={{
                  padding: 24,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 15 }}>Questions about these policies?</div>
                <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  Reach our team directly at{" "}
                  <a
                    href={`mailto:${contactEmail}`}
                    style={{ color: "var(--text)", textDecoration: "underline" }}
                  >
                    {contactEmail}
                  </a>{" "}
                  or via our{" "}
                  <Link href="/contact" style={{ color: "var(--text)", textDecoration: "underline" }}>
                    contact page
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
