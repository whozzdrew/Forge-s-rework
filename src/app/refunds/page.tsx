import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/db";
import { LegalLayout, type LegalSection } from "@/components/LegalLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Refund & Billing Policy",
  description:
    "Clear billing, cancellation, and refund terms for Forge freelance development services, sponsorships, and donations.",
};

export default async function RefundsPage() {
  const { branding, footer } = await getSiteBundle();
  const company = branding.company_name || "Forge";
  const email = footer.contact_email || "hello@forgeapi.org";

  const sections: LegalSection[] = [
    {
      id: "services",
      title: "Freelance & Custom Development Projects",
      paragraphs: [
        `Custom software, websites, and engineering engagements with ${company} are billed according to the milestones agreed upon in your written proposal or Statement of Work (SOW).`,
      ],
      bullets: [
        "Initial project deposits reserve dedicated engineering time and are non-refundable once kickoff work has begun.",
        "Completed and approved milestones are non-refundable after delivery.",
        "If a project is paused or cancelled mid-engagement, you are only billed for work completed up to the cancellation date; any unused prepaid milestone balance will be refunded within 10 business days.",
      ],
    },
    {
      id: "donations",
      title: "Voluntary Donations",
      paragraphs: [
        "Contributions made through /donate (via Stripe) are voluntary tips supporting independent software development and are generally non-refundable.",
        `If you made an accidental duplicate charge or entered the wrong amount, email ${email} within 14 days with your Stripe receipt and we will gladly refund it.`,
      ],
    },
    {
      id: "sponsorships",
      title: "Sponsorships & Advertising Placements",
      paragraphs: [
        "Sponsorship spots reserved through /advertise may be cancelled for a full refund at least 72 hours before the scheduled placement start date.",
        "Once a sponsorship placement is live on the website or published in a release changelog, fees for that billing period are non-refundable.",
      ],
    },
    {
      id: "requests",
      title: "How to Request a Refund or Billing Review",
      paragraphs: [
        `Email ${email} with your name, invoice or Stripe receipt reference, and a brief explanation. Approved refunds are issued back to the original payment method within 5–10 business days depending on your bank.`,
      ],
    },
  ];

  return (
    <LegalLayout
      activeHref="/refunds"
      title="Refund & Billing Policy"
      subtitle={`Transparent billing and refund terms for ${company} client projects, sponsorships, and voluntary donations.`}
      contactEmail={email}
      sections={sections}
    />
  );
}
