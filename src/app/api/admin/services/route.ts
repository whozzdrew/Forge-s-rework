import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  ensureDb,
  execute,
  getServices,
  logActivity,
  mapServiceRow,
  queryOne,
} from "@/lib/db";
import { serviceInputSchema, slugify } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json({ services: await getServices(false) });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = await req.json().catch(() => null);
  if (body && typeof body === "object" && !body.slug && typeof body.name === "string") {
    body.slug = slugify(body.name);
  }
  const parsed = serviceInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service data" },
      { status: 400 }
    );
  }

  await ensureDb();
  const d = parsed.data;
  const conflict = await queryOne("SELECT id FROM services WHERE slug = ?", [d.slug]);
  if (conflict) {
    return NextResponse.json({ error: "A service with this slug already exists." }, { status: 409 });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await execute(
    `INSERT INTO services (
      id, name, slug, description, cover_url, features_json,
      starting_price, cta_label, cta_url, visible, display_order,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      d.name,
      d.slug,
      d.description,
      d.cover_url,
      JSON.stringify(d.features),
      d.starting_price,
      d.cta_label,
      d.cta_url,
      d.visible ? 1 : 0,
      d.display_order,
      now,
      now,
    ]
  );

  const row = (await queryOne("SELECT * FROM services WHERE id = ?", [id])) as Record<
    string,
    unknown
  >;
  await logActivity("created", "service", d.name, auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ service: mapServiceRow(row) }, { status: 201 });
}
