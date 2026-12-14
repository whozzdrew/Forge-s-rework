import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/db";
import { LegalLayout, type LegalSection } from "@/components/LegalLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Cookies & Security",
  description:
    "Forge cookie usage, zero-tracker commitment, and responsible security vulnerability disclosure policy.",
};

export default async function CookiesSecurityPage() {
  const { branding, footer } = await getSiteBundle();
  const company = branding.company_name || "Forge";
  const email = footer.contact_email || "hello@forgeapi.org";

  const sections: LegalSection[] = [
    {
      id: "cookies",
      title: "Minimal, Strictly Necessary Cookies",
      paragraphs: [
        `${company} does not use third-party advertising cookies, retargeting pixels, or cross-site behavioral tracking scripts.`,
        "Public visitors can browse our homepage, project directory, services, partners, and documentation with zero tracking cookies.",
      ],
      bullets: [
        "forge_admin_session (HttpOnly, Secure, SameSite=Strict): Used exclusively for authenticated administrators signing into the private CMS console.",
        "Stripe Checkout cookies: Set by Stripe only if you choose to visit the external Stripe checkout page from /donate.",
      ],
    },
    {
      id: "security",
      title: "Platform Security Practices",
      paragraphs: [
        "We design our web platform and software products with defense-in-depth:",
      ],
      bullets: [
        "HTTPS / HSTS enforced across all public and administrative endpoints.",
        "Strict security headers (X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy).",
        "Cryptographically signed stateless sessions, constant-time secret verification, and brute-force rate limiting on protected endpoints.",
        "Sanitized rendering of untrusted content and strict upload validation.",
      ],
    },
    {
      id: "disclosure",
      title: "Responsible Vulnerability Disclosure",
      paragraphs: [
        `If you discover a security vulnerability in any ${company} website, API, or desktop application, please report it responsibly by emailing ${email} with reproduction steps.`,
        "Please do not publicly disclose a vulnerability before giving us a reasonable window to investigate and patch it, and do not access or modify data belonging to other users during testing.",
      ],
    },
  ];

  return (
    <LegalLayout
      activeHref="/cookies"
      title="Cookies & Security"
      subtitle={`Zero ad trackers, strictly necessary cookies only, and how to report security issues to ${company}.`}
      contactEmail={email}
      sections={sections}
    />
  );
}
