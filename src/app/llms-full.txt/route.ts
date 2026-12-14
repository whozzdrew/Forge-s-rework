import { NextResponse } from "next/server";
import { getProjects, getServices, getSiteBundle } from "@/lib/db";
import { PROJECT_STATUS_META } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const { branding, homepage, footer, seo } = await getSiteBundle();
  const projects = await getProjects({ publishedOnly: true, includeDownloads: true });
  const services = await getServices(true);
  const baseUrl = (seo.canonical_base_url || "https://forgeapi.org").replace(/\/$/, "");

  const lines: string[] = [
    `# ${branding.company_name} — Complete Technical & Product Reference`,
    "",
    `> ${branding.company_description}`,
    "",
    `${branding.company_name} develops its own software products and also works as a freelance software development studio—building custom websites, web applications, desktop apps, AI integrations, and tailored software for clients.`,
    "",
    `- **Company Name**: ${branding.company_name}`,
    `- **Tagline**: ${branding.company_tagline}`,
    `- **Website**: ${baseUrl}`,
    `- **Contact Email**: ${footer.contact_email || "hello@forgeapi.org"}`,
    `- **Location**: ${footer.location || "Remote-first"}`,
    "",
    "## Company Overview",
    "",
    homepage.intro_body,
    "",
    "### Engineering Capabilities",
    "",
    ...(homepage.capabilities || []).map((c) => `- **${c.title}**: ${c.description}`),
    "",
    "---",
    "",
    "## Product Ecosystem (Detailed)",
    "",
  ];

  for (const p of projects) {
    const statusMeta = PROJECT_STATUS_META[p.status] || PROJECT_STATUS_META.in_development;
    lines.push(`### ${p.name}`);
    lines.push("");
    lines.push(`- **Page URL**: ${baseUrl}/projects/${p.slug}`);
    lines.push(`- **Category**: ${p.category}`);
    lines.push(`- **Status**: ${statusMeta.label}`);
    if (p.release_version) lines.push(`- **Release Version**: ${p.release_version}`);
    if (p.tagline) lines.push(`- **Tagline**: ${p.tagline}`);
    lines.push(`- **Summary**: ${p.short_description}`);
    if (p.tags.length > 0) lines.push(`- **Tags**: ${p.tags.join(", ")}`);
    lines.push("");

    if (p.about_overview) {
      lines.push("#### Overview", p.about_overview, "");
    }
    if (p.about_problem) {
      lines.push("#### Problem Solved", p.about_problem, "");
    }
    if (p.about_audience) {
      lines.push("#### Target Audience", p.about_audience, "");
    }
    if (p.about_why) {
      lines.push("#### Key Differentiators", p.about_why, "");
    }

    if (p.features.length > 0) {
      lines.push("#### Features");
      for (const f of p.features) {
        lines.push(`- **${f.title}**: ${f.description}`);
      }
      lines.push("");
    }

    lines.push("#### Technical Information");
    if (p.tech_os.length > 0) lines.push(`- **Supported Operating Systems**: ${p.tech_os.join(", ")}`);
    if (p.tech_stack.length > 0) lines.push(`- **Technologies**: ${p.tech_stack.join(", ")}`);
    if (p.tech_requirements) lines.push(`- **Requirements**: ${p.tech_requirements}`);
    if (p.tech_compatibility) lines.push(`- **Compatibility**: ${p.tech_compatibility}`);
    lines.push("");

    const enabledDownloads = (p.downloads || []).filter((d) => d.enabled);
    if (statusMeta.downloadable && enabledDownloads.length > 0) {
      lines.push("#### Available Downloads");
      for (const dl of enabledDownloads) {
        lines.push(
          `- **${dl.label}** (${dl.platform} / ${dl.architecture}${dl.version ? ` / ${dl.version}` : ""}): ${baseUrl}/api/downloads/${dl.id}`
        );
      }
      lines.push("");
    } else {
      lines.push(`#### Downloads`, `Downloads are not currently active (Status: ${statusMeta.label}).`, "");
    }

    if (p.ctas.length > 0) {
      lines.push("#### Official Links");
      for (const c of p.ctas) {
        const resolved = c.url.startsWith("http") ? c.url : `${baseUrl}${c.url}`;
        lines.push(`- ${c.label}: ${resolved}`);
      }
      lines.push("");
    }
  }

  lines.push("---", "", "## Development & Agency Services", "");
  for (const s of services) {
    lines.push(`### ${s.name}`);
    lines.push("");
    lines.push(s.description);
    if (s.starting_price) lines.push(`- **Pricing**: ${s.starting_price}`);
    for (const f of s.features) {
      lines.push(`- ${f}`);
    }
    lines.push(`- **Service URL**: ${baseUrl}/services#${s.slug}`);
    lines.push("");
  }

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
