import Link from "next/link";
import type { BrandingSettings, FooterSettings, Project, ServiceItem } from "@/lib/types";

export function SiteFooter({
  branding,
  footer,
  projects,
  services,
}: {
  branding: BrandingSettings;
  footer: FooterSettings;
  projects: Project[];
  services: ServiceItem[];
}) {
  const socials = [
    { label: "GitHub", url: branding.social_links?.github },
    { label: "X / Twitter", url: branding.social_links?.twitter },
    { label: "LinkedIn", url: branding.social_links?.linkedin },
    { label: "Discord", url: branding.social_links?.discord },
    { label: "YouTube", url: branding.social_links?.youtube },
  ].filter((s) => s.url && s.url.trim().length > 0);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-link" style={{ marginBottom: 14 }}>
              {branding.main_logo_url && (
                <img
                  src={branding.main_logo_url}
                  alt={branding.company_name}
                  style={{ height: 28, width: 28, objectFit: "contain" }}
                />
              )}
              <span style={{ fontWeight: 600, fontSize: 16, letterSpacing: "-0.03em" }}>
                {branding.company_name}
              </span>
            </Link>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: 13.5,
                maxWidth: 320,
                margin: "12px 0 16px",
              }}
            >
              {footer.company_summary || branding.company_description}
            </p>
            {footer.contact_email && (
              <a
                href={`mailto:${footer.contact_email}`}
                className="mono"
                style={{ fontSize: 12.5, color: "var(--text)" }}
              >
                {footer.contact_email}
              </a>
            )}
            {footer.location && (
              <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 6 }}>
                {footer.location}
              </div>
            )}
          </div>

          <div>
            <h3 className="footer-col-title">Products</h3>
            <ul className="footer-links">
              {projects.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <Link href={`/projects/${p.slug}`}>{p.name}</Link>
                </li>
              ))}
              <li>
                <Link href="/projects" style={{ color: "var(--text)" }}>
                  All Projects →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Services</h3>
            <ul className="footer-links">
              {services.slice(0, 6).map((s) => (
                <li key={s.id}>
                  <Link href={`/services#${s.slug}`}>{s.name}</Link>
                </li>
              ))}
              <li>
                <Link href="/contact" style={{ color: "var(--text)" }}>
                  Start a Project →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Company & Resources</h3>
            <ul className="footer-links">
              <li>
                <Link href="/partners">Partners</Link>
              </li>
              <li>
                <Link href="/advertise">Advertise</Link>
              </li>
              <li>
                <Link href="/donate">Donate</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
              <li>
                <Link href="/privacy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms">Terms of Service</Link>
              </li>
              <li>
                <Link href="/refunds">Refund &amp; Billing</Link>
              </li>
              <li>
                <Link href="/cookies">Cookies &amp; Security</Link>
              </li>
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{footer.copyright}</span>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/refunds">Refunds</Link>
            <Link href="/cookies">Cookies &amp; Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
