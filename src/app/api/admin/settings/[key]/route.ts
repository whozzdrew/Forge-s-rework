import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getSetting, logActivity, saveSetting } from "@/lib/db";
import { isSafeHexColor } from "@/lib/validation";

const ALLOWED_KEYS = new Set([
  "branding",
  "homepage",
  "navigation",
  "footer",
  "seo",
  "statuses",
  "advertising",
  "partners",
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { key } = await context.params;
  if (!ALLOWED_KEYS.has(key)) {
    return NextResponse.json({ error: "Unknown settings key" }, { status: 404 });
  }
  return NextResponse.json({ key, value: await getSetting(key) });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { key } = await context.params;
  if (!ALLOWED_KEYS.has(key)) {
    return NextResponse.json({ error: "Unknown settings key" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  if (key === "branding") {
    if (body.primary_color && !isSafeHexColor(String(body.primary_color))) {
      return NextResponse.json(
        { error: "Primary color must be a valid 6-digit hex color (e.g. #F5F5F7)" },
        { status: 400 }
      );
    }
    if (body.secondary_color && !isSafeHexColor(String(body.secondary_color))) {
      return NextResponse.json(
        { error: "Secondary color must be a valid 6-digit hex color" },
        { status: 400 }
      );
    }
  }

  await saveSetting(key, body);
  await logActivity("updated", "settings", key, auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, key, value: body });
}
