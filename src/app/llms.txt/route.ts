import { NextResponse } from "next/server";
import { getProjects, getServices, getSiteBundle } from "@/lib/db";
import { PROJECT_STATUS_META } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const { branding, footer, seo } = getSiteBundle();
  const projects = getProjects({ publishedOnly: true });
  const services = getServices(true);
  const baseUrl = (seo.canonical_base_url || "https://forgeapi.org").replace(/\/$/, "");

  const lines: string[] = [
    `# ${branding.company_name}`,
    "",
    `> ${branding.company_description}`,
    "",
    `Official Website: ${baseUrl}`,
    `Contact: ${footer.contact_email || "hello@forgeapi.org"}`,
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

  lines.push("", "## Development & Agency Services", "");
  for (const s of services) {
    lines.push(`- [${s.name}](${baseUrl}/services#${s.slug}): ${s.description}`);
  }

  lines.push(
    "",
    "## Public Resources",
    "",
    `- [Homepage](${baseUrl}/)`,
    `- [Projects Directory](${baseUrl}/projects)`,
    `- [Development Services](${baseUrl}/services)`,
    `- [Contact & Project Inquiries](${baseUrl}/contact)`,
    `- [Full LLM Reference](${baseUrl}/llms-full.txt)`,
    `- [XML Sitemap](${baseUrl}/sitemap.xml)`,
    ""
  );

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
