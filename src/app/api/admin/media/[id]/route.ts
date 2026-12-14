import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDb, logActivity, mapMediaRow, STORAGE_MEDIA_DIR } from "@/lib/db";
import { ALLOWED_IMAGE_MIMES, MAX_IMAGE_SIZE } from "@/lib/validation";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM media WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
  }

  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const file = formData.get("file");
    const altText = formData.get("alt_text");
    const category = formData.get("category");

    if (file && file instanceof File && file.size > 0) {
      if (file.size > MAX_IMAGE_SIZE) {
        return NextResponse.json({ error: "Image exceeds 10MB limit" }, { status: 400 });
      }
      const ext = ALLOWED_IMAGE_MIMES[file.type];
      if (!ext) {
        return NextResponse.json({ error: "Unsupported image format" }, { status: 400 });
      }
      const bytes = Buffer.from(await file.arrayBuffer());
      if (file.type === "image/svg+xml") {
        const svgText = bytes.toString("utf8");
        if (/<script[\s>]/i.test(svgText) || /on\w+\s*=/i.test(svgText)) {
          return NextResponse.json(
            { error: "SVG files containing scripts are not allowed." },
            { status: 400 }
          );
        }
      }

      const oldPath = path.join(STORAGE_MEDIA_DIR, path.basename(String(existing.filename)));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);

      const newFilename = `${id}${ext}`;
      fs.writeFileSync(path.join(STORAGE_MEDIA_DIR, newFilename), bytes);

      db.prepare(
        `UPDATE media SET filename = ?, original_name = ?, mime_type = ?, size_bytes = ?, alt_text = ?, category = ? WHERE id = ?`
      ).run(
        newFilename,
        path.basename(file.name || newFilename),
        file.type,
        bytes.length,
        typeof altText === "string" ? altText.trim() : String(existing.alt_text),
        typeof category === "string" ? category.trim() : String(existing.category),
        id
      );
    } else {
      db.prepare("UPDATE media SET alt_text = ?, category = ? WHERE id = ?").run(
        typeof altText === "string" ? altText.trim() : String(existing.alt_text),
        typeof category === "string" ? category.trim() : String(existing.category),
        id
      );
    }
  } else {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    db.prepare("UPDATE media SET alt_text = ?, category = ? WHERE id = ?").run(
      typeof body.alt_text === "string" ? body.alt_text.trim() : String(existing.alt_text),
      typeof body.category === "string" ? body.category.trim() : String(existing.category),
      id
    );
  }

  const updated = db.prepare("SELECT * FROM media WHERE id = ?").get(id) as Record<string, unknown>;
  logActivity("updated", "media", String(updated.original_name), auth.user.email);
  return NextResponse.json({ media: mapMediaRow(updated) });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM media WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
  }

  const filePath = path.join(STORAGE_MEDIA_DIR, path.basename(String(existing.filename)));
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // ignore
    }
  }

  db.prepare("DELETE FROM media WHERE id = ?").run(id);
  logActivity("deleted", "media", String(existing.original_name), auth.user.email);
  return NextResponse.json({ ok: true });
}
