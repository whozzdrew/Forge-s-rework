import type { MetadataRoute } from "next";
import { getSiteBundle } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const { seo } = getSiteBundle();
  const baseUrl = (seo.canonical_base_url || "https://forgeapi.org").replace(/\/$/, "");

  if (!seo.allow_indexing) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/projects", "/projects/", "/services", "/contact", "/llms.txt", "/llms-full.txt"],
        disallow: ["/admin", "/admin/", "/api/admin/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
