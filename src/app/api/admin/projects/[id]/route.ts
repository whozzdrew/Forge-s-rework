import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  ensureDb,
  execute,
  getProjectById,
  logActivity,
  queryOne,
  STORAGE_DOWNLOADS_DIR,
} from "@/lib/db";
import { projectInputSchema } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;
  const project = await getProjectById(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  return NextResponse.json({ project });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const existing = await getProjectById(id);
  if (!existing) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const merged = {
    name: existing.name,
    slug: existing.slug,
    tagline: existing.tagline,
    short_description: existing.short_description,
    about_overview: existing.about_overview,
    about_problem: existing.about_problem,
    about_audience: existing.about_audience,
    about_why: existing.about_why,
    category: existing.category,
    status: existing.status,
    published: existing.published,
    featured: existing.featured,
    display_order: existing.display_order,
    release_version: existing.release_version,
    logo_url: existing.logo_url,
    cover_url: existing.cover_url,
    tags: existing.tags,
    features: existing.features,
    screenshots: existing.screenshots,
    tech_os: existing.tech_os,
    tech_stack: existing.tech_stack,
    tech_requirements: existing.tech_requirements,
    tech_compatibility: existing.tech_compatibility,
    changelog: existing.changelog,
    ctas: existing.ctas,
    seo_title: existing.seo_title,
    seo_description: existing.seo_description,
    seo_og_image: existing.seo_og_image,
    seo_canonical: existing.seo_canonical,
    seo_noindex: existing.seo_noindex,
    seo_keywords: existing.seo_keywords,
    ...body,
  };

  const parsed = projectInputSchema.safeParse(merged);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  await ensureDb();
  const slugConflict = await queryOne("SELECT id FROM projects WHERE slug = ? AND id != ?", [
    parsed.data.slug,
    id,
  ]);
  if (slugConflict) {
    return NextResponse.json(
      { error: "Another project already uses this slug." },
      { status: 409 }
    );
  }

  const d = parsed.data;
  const now = new Date().toISOString();

  await execute(
    `UPDATE projects SET
      slug = ?, name = ?, tagline = ?, short_description = ?,
      about_overview = ?, about_problem = ?, about_audience = ?, about_why = ?,
      category = ?, status = ?, published = ?, featured = ?, display_order = ?, release_version = ?,
      logo_url = ?, cover_url = ?, tags_json = ?, features_json = ?, screenshots_json = ?,
      tech_os_json = ?, tech_stack_json = ?, tech_requirements = ?, tech_compatibility = ?, changelog = ?,
      ctas_json = ?, seo_title = ?, seo_description = ?, seo_og_image = ?, seo_canonical = ?, seo_noindex = ?, seo_keywords = ?,
      updated_at = ?
    WHERE id = ?`,
    [
      d.slug,
      d.name,
      d.tagline,
      d.short_description,
      d.about_overview,
      d.about_problem,
      d.about_audience,
      d.about_why,
      d.category,
      d.status,
      d.published ? 1 : 0,
      d.featured ? 1 : 0,
      d.display_order,
      d.release_version,
      d.logo_url,
      d.cover_url,
      JSON.stringify(d.tags),
      JSON.stringify(d.features),
      JSON.stringify(d.screenshots),
      JSON.stringify(d.tech_os),
      JSON.stringify(d.tech_stack),
      d.tech_requirements,
      d.tech_compatibility,
      d.changelog,
      JSON.stringify(d.ctas),
      d.seo_title,
      d.seo_description,
      d.seo_og_image,
      d.seo_canonical,
      d.seo_noindex ? 1 : 0,
      d.seo_keywords,
      now,
      id,
    ]
  );

  await logActivity("updated", "project", d.name, auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ project: await getProjectById(id) });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const existing = await getProjectById(id);
  if (!existing) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  for (const dl of existing.downloads || []) {
    if (dl.source_type === "file" && dl.storage_filename) {
      const p = path.join(STORAGE_DOWNLOADS_DIR, path.basename(dl.storage_filename));
      if (fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
        } catch {
          // ignore
        }
      }
    }
  }

  await ensureDb();
  await execute("DELETE FROM projects WHERE id = ?", [id]);
  await logActivity("deleted", "project", existing.name, auth.user.email);
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true });
}
