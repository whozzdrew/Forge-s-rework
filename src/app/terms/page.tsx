import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/db";
import { LegalLayout, type LegalSection } from "@/components/LegalLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service governing Forge software products, downloads, freelance development services, sponsorships, and website usage.",
};

export default async function TermsPage() {
  const { branding, footer } = await getSiteBundle();
  const company = branding.company_name || "Forge";
  const email = footer.contact_email || "hello@forgeapi.org";

  const sections: LegalSection[] = [
    {
      id: "acceptance",
      title: "Acceptance of Terms",
      paragraphs: [
        `By accessing this website, downloading or installing software distributed by ${company}, engaging our freelance or agency development services, or purchasing a sponsorship placement, you agree to be bound by these Terms of Service ("Terms").`,
        "If you are using our software or services on behalf of a company or organization, you represent that you have the authority to bind that organization to these Terms.",
      ],
    },
    {
      id: "software-products",
      title: "Software Products, Downloads & Updates",
      paragraphs: [
        `${company} develops and distributes desktop applications, developer tools, and related software (including Forge ADE, Forge Desktop AI, Forge IDE, and future releases). Each software product is licensed—not sold—subject to these Terms and any specific license file included with that release.`,
      ],
      bullets: [
        "Pre-release, Alpha, and Beta software is provided for evaluation and testing and may contain bugs, incomplete features, or breaking changes.",
        "Desktop applications may check our update feed (/api/updates) or GitHub Releases for newer versions. You are responsible for reviewing release notes before installing updates in production environments.",
        "Where software integrates with third-party AI model providers or APIs, you are responsible for complying with those providers' terms and managing your own API keys and usage costs.",
      ],
    },
    {
      id: "agency-services",
      title: "Freelance & Custom Software Services",
      paragraphs: [
        `${company} provides freelance software engineering, web development, desktop software, AI integration, and automation services for individuals and businesses.`,
        "Every paid client project is governed by a written Statement of Work (SOW), proposal, or invoice specifying scope, milestones, pricing, and delivery timelines. Where a signed SOW conflicts with these general Terms, the SOW controls for that engagement.",
      ],
      bullets: [
        "Upon receipt of full payment for a custom client deliverable, ownership of bespoke code written specifically for the client transfers to the client as outlined in the SOW, excluding pre-existing libraries, open-source components, and general-purpose Forge tooling.",
        "Project timelines depend on timely client feedback, credentials, and required assets.",
      ],
    },
    {
      id: "payments-donations-sponsors",
      title: "Payments, Donations & Sponsorships",
      paragraphs: [
        "Voluntary donations submitted via /donate are processed securely by Stripe and support independent development of Forge software. Donations do not confer equity, ownership, or guaranteed feature prioritization.",
        "Sponsorships and advertising placements reserved via /advertise are subject to creative review to ensure relevance and quality for developer audiences. Pricing and billing terms are detailed in our Refund & Billing Policy (/refunds).",
      ],
    },
    {
      id: "acceptable-use",
      title: "Acceptable Use",
      paragraphs: ["When using our website, APIs, downloads, or software, you agree not to:"],
      bullets: [
        "Attempt unauthorized access to administrative consoles, databases, webhooks, or private infrastructure.",
        "Abuse, flood, or conduct denial-of-service attacks against our endpoints, contact forms, or update servers.",
        "Redistribute modified binaries impersonating official Forge releases or remove copyright and attribution notices.",
        "Use Forge software or services for unlawful, fraudulent, or malicious activity.",
      ],
    },
    {
      id: "intellectual-property",
      title: "Intellectual Property",
      paragraphs: [
        `All ${company} trademarks, logos, product names, website design, documentation, and proprietary source code remain the exclusive property of ${company} and its licensors.`,
        "Third-party open-source packages included in our software remain subject to their respective open-source licenses.",
      ],
    },
    {
      id: "disclaimers",
      title: "Disclaimers & Limitation of Liability",
      paragraphs: [
        'OUR WEBSITE AND SOFTWARE PRODUCTS ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.',
        `TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, ${company.toUpperCase()} SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF DATA, PROFITS, OR REVENUE ARISING FROM YOUR USE OF OUR WEBSITE OR SOFTWARE.`,
      ],
    },
    {
      id: "changes-contact",
      title: "Changes to These Terms & Contact",
      paragraphs: [
        "We may update these Terms from time to time as we release new products or services. The updated effective date at the top of this page reflects the latest revision. Continued use after changes take effect constitutes acceptance.",
        `For legal notices or questions about these Terms, contact us at ${email}.`,
      ],
    },
  ];

  return (
    <LegalLayout
      activeHref="/terms"
      title="Terms of Service"
      subtitle={`Clear terms governing ${company} software products, downloads, custom engineering services, sponsorships, and website usage.`}
      contactEmail={email}
      sections={sections}
    />
  );
}
