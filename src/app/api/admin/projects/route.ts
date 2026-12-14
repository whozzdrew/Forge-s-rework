import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  ensureDb,
  execute,
  getProjectById,
  getProjects,
  logActivity,
  queryOne,
} from "@/lib/db";
import { projectInputSchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const projects = await getProjects({ includeDownloads: true });
  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = projectInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid project data", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  await ensureDb();
  const existing = await queryOne("SELECT id FROM projects WHERE slug = ?", [parsed.data.slug]);
  if (existing) {
    return NextResponse.json(
      { error: "A project with this slug already exists." },
      { status: 409 }
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const d = parsed.data;

  await execute(
    `INSERT INTO projects (
      id, slug, name, tagline, short_description,
      about_overview, about_problem, about_audience, about_why,
      category, status, published, featured, display_order, release_version,
      logo_url, cover_url, tags_json, features_json, screenshots_json,
      tech_os_json, tech_stack_json, tech_requirements, tech_compatibility, changelog,
      ctas_json, seo_title, seo_description, seo_og_image, seo_canonical, seo_noindex, seo_keywords,
      created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?
    )`,
    [
      id,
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
      now,
    ]
  );

  await logActivity("created", "project", d.name, auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ project: await getProjectById(id) }, { status: 201 });
}
