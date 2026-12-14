import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import { getServices, getSiteBundle } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";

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
  const { footer, branding } = getSiteBundle();
  const services = getServices(true);
  const defaultNote = sp.project ? `Interested in ${sp.project}: ` : "";

  return (
    <PublicShell>
      <section className="section-tight" style={{ paddingTop: 64, paddingBottom: 96 }}>
        <div className="container">
          <div className="grid-2" style={{ gap: 56, alignItems: "start" }}>
            <div>
              <span className="eyebrow">Contact {branding.company_name}</span>
              <h1 className="h1" style={{ fontSize: "clamp(2rem, 4vw, 3.1rem)" }}>
                Start a technical conversation.
              </h1>
              <p className="lead" style={{ marginTop: 16 }}>
                Whether you are scoping custom software, integrating AI infrastructure, or inquiring about early access to a Forge product, send us a brief below.
              </p>

              <div
                style={{
                  marginTop: 32,
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  paddingTop: 24,
                  borderTop: "1px solid var(--border)",
                }}
              >
                {footer.contact_email && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Mail size={16} style={{ color: "var(--accent)" }} />
                    <a href={`mailto:${footer.contact_email}`} className="mono" style={{ fontSize: 13.5 }}>
                      {footer.contact_email}
                    </a>
                  </div>
                )}
                {footer.location && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-secondary)" }}>
                    <MapPin size={16} style={{ color: "var(--text-muted)" }} />
                    <span style={{ fontSize: 14 }}>{footer.location}</span>
                  </div>
                )}
              </div>
            </div>

            <ContactForm
              defaultType={sp.type || ""}
              defaultNote={defaultNote}
              serviceNames={services.map((s) => s.name)}
            />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
