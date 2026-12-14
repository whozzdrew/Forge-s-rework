import { NextResponse } from "next/server";
import { getProjects, getServices, getSiteBundle } from "@/lib/db";
import { PROJECT_STATUS_META } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const { branding, footer, seo } = await getSiteBundle();
  const projects = await getProjects({ publishedOnly: true });
  const services = await getServices(true);
  const baseUrl = (seo.canonical_base_url || "https://forgeapi.org").replace(/\/$/, "");

  const lines: string[] = [
    `# ${branding.company_name}`,
    "",
    `> ${branding.company_description}`,
    "",
    `${branding.company_name} also operates as a freelance software engineering studio and development agency—building custom websites, web applications, desktop software, AI integrations, and automation systems for individuals, startups, and businesses.`,
    "",
    `Official Website: ${baseUrl}`,
    `Contact & Hire Forge: ${baseUrl}/contact (${footer.contact_email || "hello@forgeapi.org"})`,
    ...(branding.social_links?.discord
      ? [`Discord Community: ${branding.social_links.discord}`]
      : []),
    `Full Documentation for LLMs: ${baseUrl}/llms-full.txt`,
    "",
    "## Products & Software Ecosystem",
    "",
  ];

  for (const p of projects) {
    const statusLabel = PROJECT_STATUS_META[p.status]?.label || p.status;
    const extWebsite = p.ctas.find((c) => c.type === "website")?.url;
    const extDocs = p.ctas.find((c) => c.type === "docs")?.url;
    lines.push(
      `- [${p.name}](${baseUrl}/projects/${p.slug}) (${p.category} · ${statusLabel}${p.release_version ? ` · ${p.release_version}` : ""}): ${p.short_description}`
    );
    if (extWebsite) lines.push(`  - Product Website: ${extWebsite}`);
    if (extDocs) lines.push(`  - Documentation: ${extDocs}`);
  }

  lines.push(
    "",
    "## Freelance & Custom Software Development Services",
    "",
    "Forge builds custom software for clients—from business websites and full-stack web apps to desktop software, AI integrations, and custom digital solutions:",
    ""
  );
  for (const s of services) {
    lines.push(
      `- [${s.name}](${baseUrl}/services#${s.slug})${s.starting_price ? ` (${s.starting_price})` : ""}: ${s.description}`
    );
  }

  lines.push(
    "",
    "## Public Resources",
    "",
    `- [Homepage](${baseUrl}/)`,
    `- [Projects Directory](${baseUrl}/projects)`,
    `- [Freelance & Development Services](${baseUrl}/services)`,
    `- [Partner Network](${baseUrl}/partners)`,
    `- [Advertise & Sponsor](${baseUrl}/advertise)`,
    `- [Donate & Support Forge](${baseUrl}/donate)`,
    `- [Contact & Project Inquiries](${baseUrl}/contact)`,
    `- [Full LLM Reference](${baseUrl}/llms-full.txt)`,
    `- [XML Sitemap](${baseUrl}/sitemap.xml)`,
    ""
  );

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
      "Access-Control-Allow-Origin": "*",
      "X-Robots-Tag": "all",
    },
  });
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
      "Access-Control-Allow-Origin": "*",
      "X-Robots-Tag": "all",
    },
  });
}
