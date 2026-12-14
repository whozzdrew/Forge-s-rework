import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/db";
import { LegalLayout, type LegalSection } from "@/components/LegalLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Forge collects, uses, protects, and deletes personal information across our website, contact forms, and software products.",
};

export default async function PrivacyPage() {
  const { branding, footer } = await getSiteBundle();
  const company = branding.company_name || "Forge";
  const email = footer.contact_email || "hello@forgeapi.org";

  const sections: LegalSection[] = [
    {
      id: "overview",
      title: "Privacy First Overview",
      paragraphs: [
        `${company} respects developer and visitor privacy. We collect only the minimum information necessary to operate our website, respond to project inquiries, process voluntary donations, and deliver software updates.`,
        "We do not sell personal information, rent mailing lists, or run third-party behavioral advertising trackers across our website.",
      ],
    },
    {
      id: "what-we-collect",
      title: "Information We Collect",
      paragraphs: ["Depending on how you interact with Forge, we may collect:"],
      bullets: [
        "Contact & Project Inquiries: Name, email address, optional company name, project type, budget range, and message content you submit through /contact.",
        "Direct Email Correspondence: Emails you send to hello@forgeapi.org (sender address, subject, message body, and reply headers) so we can respond to you.",
        "Abuse Prevention & Security Logs: Salted, one-way hashed IP identifiers used strictly for rate-limiting contact forms and preventing spam or brute-force attempts.",
        "Donations & Billing: Payments made via /donate are processed directly by Stripe. We never see or store your full credit card number.",
      ],
    },
    {
      id: "how-we-use",
      title: "How We Use Information",
      paragraphs: ["We use collected information solely to:"],
      bullets: [
        "Respond to your inquiries, freelance/agency project requests, partnership proposals, or support emails.",
        "Deliver software releases, download counts (aggregate non-personal counters), and auto-update metadata.",
        "Protect the security and availability of our platform against spam and unauthorized access.",
        "Comply with applicable legal and accounting obligations.",
      ],
    },
    {
      id: "infrastructure",
      title: "Infrastructure & Subprocessors",
      paragraphs: [
        "We rely on trusted infrastructure providers to run Forge reliably. Data may be processed by:",
      ],
      bullets: [
        "Vercel — web hosting and serverless edge delivery.",
        "Neon (Serverless Postgres) — encrypted database storage for website content and inquiries.",
        "Resend — transactional and admin email delivery for hello@forgeapi.org.",
        "Stripe — secure payment processing for donations and invoices.",
        "GitHub — hosting public software releases and installer binaries.",
      ],
    },
    {
      id: "retention",
      title: "Data Retention",
      paragraphs: [
        "We retain contact inquiries and email correspondence only for as long as needed to communicate with you, fulfill active client engagements, or satisfy legal obligations. You may request deletion at any time.",
      ],
    },
    {
      id: "your-rights",
      title: "Your Privacy Rights",
      paragraphs: [
        "Regardless of your location (including the EU/EEA under GDPR, California under CCPA/CPRA, and Mexico under LFPDPPP), you have the right to request:",
      ],
      bullets: [
        "Access to a copy of the personal data we hold about you.",
        "Correction of inaccurate contact or inquiry information.",
        "Permanent deletion of your contact submissions or email threads.",
      ],
    },
    {
      id: "contact",
      title: "Contact & Deletion Requests",
      paragraphs: [
        `To exercise any privacy right or ask questions about this policy, email us at ${email}. We respond to verified requests within 15 business days.`,
      ],
    },
  ];

  return (
    <LegalLayout
      activeHref="/privacy"
      title="Privacy Policy"
      subtitle={`How ${company} handles your data—plainly, transparently, and without third-party ad trackers.`}
      contactEmail={email}
      sections={sections}
    />
  );
}
