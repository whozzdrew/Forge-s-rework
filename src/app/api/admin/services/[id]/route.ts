import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { ensureDb, execute, logActivity, mapServiceRow, queryOne } from "@/lib/db";
import { serviceInputSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  await ensureDb();
  const existingRow = await queryOne<Record<string, unknown>>(
    "SELECT * FROM services WHERE id = ?",
    [id]
  );
  if (!existingRow) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const existing = mapServiceRow(existingRow);
  const body = await req.json().catch(() => null);
  const merged = {
    name: existing.name,
    slug: existing.slug,
    description: existing.description,
    cover_url: existing.cover_url,
    features: existing.features,
    starting_price: existing.starting_price,
    cta_label: existing.cta_label,
    cta_url: existing.cta_url,
    visible: existing.visible,
    display_order: existing.display_order,
    ...(body || {}),
  };

  const parsed = serviceInputSchema.safeParse(merged);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const now = new Date().toISOString();
  await execute(
    `UPDATE services SET
      name = ?, slug = ?, description = ?, cover_url = ?, features_json = ?,
      starting_price = ?, cta_label = ?, cta_url = ?, visible = ?, display_order = ?,
      updated_at = ?
    WHERE id = ?`,
    [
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
      id,
    ]
  );

  const updated = (await queryOne("SELECT * FROM services WHERE id = ?", [id])) as Record<
    string,
    unknown
  >;
  await logActivity("updated", "service", d.name, auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ service: mapServiceRow(updated) });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  await ensureDb();
  const row = await queryOne<{ name: string }>("SELECT name FROM services WHERE id = ?", [id]);
  if (!row) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  await execute("DELETE FROM services WHERE id = ?", [id]);
  await logActivity("deleted", "service", row.name, auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
