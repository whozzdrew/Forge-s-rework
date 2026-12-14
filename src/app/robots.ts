import type { MetadataRoute } from "next";
import { getSiteBundle } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSiteBundle();
  const baseUrl = (seo.canonical_base_url || "https://forgeapi.org").replace(/\/$/, "");

  if (!seo.allow_indexing) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  const publicAllow = [
    "/",
    "/projects",
    "/projects/",
    "/services",
    "/partners",
    "/advertise",
    "/donate",
    "/contact",
    "/llms.txt",
    "/llms-full.txt",
  ];
  const privateDisallow = ["/admin", "/admin/", "/api/admin/"];

  return {
    rules: [
      {
        userAgent: [
          "GPTBot",
          "ChatGPT-User",
          "OAI-SearchBot",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
        ],
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: "*",
        allow: publicAllow,
        disallow: privateDisallow,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
