import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy Policy" };

export default async function PrivacyPage() {
  const { branding, footer } = await getSiteBundle();
  return (
    <PublicShell>
      <section className="section-tight" style={{ paddingTop: 64, paddingBottom: 96 }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <span className="eyebrow">Legal</span>
          <h1 className="h1" style={{ fontSize: "2.3rem", marginBottom: 24 }}>
            Privacy Policy
          </h1>
          <div style={{ color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: 18 }}>
            <p>
              {branding.company_name} collects only the information you explicitly submit through our contact forms (such as your name, email address, company name, and project description) to respond to your inquiry.
            </p>
            <p>
              We do not sell personal data or share contact inquiries with third-party data brokers. Server logs and rate-limiting identifiers are stored using salted hashes solely to prevent abuse.
            </p>
            <p>
              To request deletion or export of any inquiry you have submitted, email{" "}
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
