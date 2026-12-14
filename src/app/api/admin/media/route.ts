import crypto from "crypto";
import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  ensureDb,
  execute,
  getMediaAssets,
  isPostgres,
  logActivity,
  mapMediaRow,
  queryOne,
  STORAGE_MEDIA_DIR,
} from "@/lib/db";
import { ALLOWED_IMAGE_MIMES, MAX_IMAGE_SIZE } from "@/lib/validation";

const VALID_CATEGORIES = new Set([
  "company_logo",
  "project_logo",
  "screenshot",
  "cover",
  "background",
  "promotional",
  "other",
]);

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const category = req.nextUrl.searchParams.get("category") || undefined;
  return NextResponse.json({ media: await getMediaAssets(category) });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 });
  }

  const file = formData.get("file");
  const categoryRaw = String(formData.get("category") || "other");
  const category = VALID_CATEGORIES.has(categoryRaw) ? categoryRaw : "other";
  const altText = String(formData.get("alt_text") || "").trim().slice(0, 240);

  if (!file || !(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please select an image file to upload." }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json({ error: "Image exceeds maximum allowed size (10MB)." }, { status: 400 });
  }

  const ext = ALLOWED_IMAGE_MIMES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Unsupported image type. Allowed: PNG, JPG, WebP, SVG, ICO, GIF." },
      { status: 400 }
    );
  }

  const id = crypto.randomUUID();
  const filename = `${id}${ext}`;
  const originalName = path.basename(file.name || `upload${ext}`);
  const bytes = Buffer.from(await file.arrayBuffer());

  if (file.type === "image/svg+xml") {
    const svgText = bytes.toString("utf8");
    if (/<script[\s>]/i.test(svgText) || /on\w+\s*=/i.test(svgText)) {
      return NextResponse.json(
        { error: "SVG files containing scripts or event handlers are not allowed." },
        { status: 400 }
      );
    }
  }

  const dataBase64 = isPostgres() || process.env.VERCEL === "1" ? bytes.toString("base64") : null;
  if (!dataBase64) {
    fs.mkdirSync(STORAGE_MEDIA_DIR, { recursive: true });
    fs.writeFileSync(path.join(STORAGE_MEDIA_DIR, filename), bytes);
  }

  await ensureDb();
  const now = new Date().toISOString();
  await execute(
    `INSERT INTO media (id, filename, original_name, mime_type, size_bytes, category, alt_text, data_base64, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, filename, originalName, file.type, bytes.length, category, altText || originalName, dataBase64, now]
  );

  const row = (await queryOne(
    "SELECT id, filename, original_name, mime_type, size_bytes, category, alt_text, created_at FROM media WHERE id = ?",
    [id]
  )) as Record<string, unknown>;
  await logActivity("uploaded", "media", originalName, auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ media: mapMediaRow(row) }, { status: 201 });
}
