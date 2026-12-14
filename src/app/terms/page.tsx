import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Terms of Service" };

export default async function TermsPage() {
  const { branding, footer } = await getSiteBundle();
  return (
    <PublicShell>
      <section className="section-tight" style={{ paddingTop: 64, paddingBottom: 96 }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <span className="eyebrow">Legal</span>
          <h1 className="h1" style={{ fontSize: "2.3rem", marginBottom: 24 }}>
            Terms of Service
          </h1>
          <div style={{ color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: 18 }}>
            <p>
              By accessing the {branding.company_name} website and downloading software products distributed here, you agree to use our software and services in compliance with applicable laws and each product&apos;s accompanying license.
            </p>
            <p>
              Software releases marked as Beta or Pre-release are provided for evaluation and testing. Custom engineering services are governed by separate written statements of work.
            </p>
            <p>
              Questions regarding these terms may be directed to{" "}
              <a href={`mailto:${footer.contact_email}`} style={{ color: "var(--text)", textDecoration: "underline" }}>
                {footer.contact_email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
