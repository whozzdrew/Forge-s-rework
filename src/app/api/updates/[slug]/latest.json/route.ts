import { NextRequest, NextResponse } from "next/server";
import { getProjectBySlug, getSiteBundle } from "@/lib/db";
import { resolveStatusMeta } from "@/lib/types";

export const dynamic = "force-dynamic";

function mapPlatformKeys(platform: string, arch: string): string[] {
  const p = (platform || "").toLowerCase();
  const a = (arch || "").toLowerCase();
  const keys = new Set<string>();

  if (p === "windows") {
    keys.add("windows");
    if (a.includes("arm")) keys.add("windows-aarch64");
    else keys.add("windows-x86_64");
  } else if (p === "macos") {
    keys.add("macos");
    if (a.includes("universal") || a.includes("arm")) keys.add("darwin-aarch64");
    if (a.includes("universal") || a.includes("x64") || a.includes("intel")) {
      keys.add("darwin-x86_64");
    }
  } else if (p === "linux") {
    keys.add("linux");
    if (a.includes("arm")) keys.add("linux-aarch64");
    else keys.add("linux-x86_64");
  } else {
    keys.add(p || "cross-platform");
  }
  return Array.from(keys);
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const project = await getProjectBySlug(slug, true);
  if (!project) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const { seo, statuses } = await getSiteBundle();
  const statusMeta = resolveStatusMeta(project.status, statuses);
  const enabledDownloads = (project.downloads || []).filter((d) => d.enabled);

  // Standard auto-updater behavior: 204 when product is not yet released/downloadable
  if (!statusMeta.downloadable || enabledDownloads.length === 0) {
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    });
  }

  const origin =
    (seo.canonical_base_url || req.nextUrl.origin || "https://forgeapi.org").replace(/\/$/, "");

  const platforms: Record<
    string,
    {
      url: string;
      tracked_url: string;
      version: string;
      architecture: string;
      notes: string;
    }
  > = {};

  for (const dl of enabledDownloads) {
    const trackedUrl = `${origin}/api/downloads/${dl.id}`;
    // Point directly to external CDN (e.g. GitHub Releases .exe) for 0-byte Vercel egress,
    // or fallback to tracked URL for uploaded files.
    const directUrl =
      dl.source_type === "external" && dl.external_url ? dl.external_url : trackedUrl;

    const entry = {
      url: directUrl,
      tracked_url: trackedUrl,
      version: dl.version || project.release_version || "0.0.0",
      architecture: dl.architecture || "universal",
      notes: dl.release_notes || dl.description || "",
    };

    for (const key of mapPlatformKeys(dl.platform, dl.architecture)) {
      if (!platforms[key]) {
        platforms[key] = entry;
      }
    }
  }

  const cleanVersion = (project.release_version || enabledDownloads[0]?.version || "0.0.0").replace(
    /^v/i,
    ""
  );

  return NextResponse.json(
    {
      product: project.name,
      slug: project.slug,
      version: cleanVersion,
      tag: project.release_version || `v${cleanVersion}`,
      status: statusMeta.label,
      pub_date: project.updated_at,
      notes: project.changelog || project.short_description,
      platforms,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}
