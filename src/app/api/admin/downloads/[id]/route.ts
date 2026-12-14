import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  ensureDb,
  execute,
  logActivity,
  mapDownloadRow,
  queryOne,
  STORAGE_DOWNLOADS_DIR,
} from "@/lib/db";
import { ALLOWED_DOWNLOAD_EXTENSIONS, MAX_DOWNLOAD_SIZE } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  await ensureDb();
  const existing = await queryOne<Record<string, unknown>>(
    "SELECT * FROM project_downloads WHERE id = ?",
    [id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Download not found" }, { status: 404 });
  }

  const now = new Date().toISOString();
  const contentType = req.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No replacement file provided" }, { status: 400 });
    }
    if (file.size > MAX_DOWNLOAD_SIZE) {
      return NextResponse.json({ error: "File exceeds 250MB limit" }, { status: 400 });
    }
    const originalName = path.basename(file.name || "download.bin");
    const ext = path.extname(originalName).toLowerCase();
    if (!ALLOWED_DOWNLOAD_EXTENSIONS.has(ext)) {
      return NextResponse.json({ error: `Extension "${ext}" not allowed` }, { status: 400 });
    }

    if (existing.storage_filename) {
      const oldPath = path.join(STORAGE_DOWNLOADS_DIR, path.basename(String(existing.storage_filename)));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const storageFilename = `${id}${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    fs.mkdirSync(STORAGE_DOWNLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(STORAGE_DOWNLOADS_DIR, storageFilename), bytes);

    await execute(
      `UPDATE project_downloads
       SET source_type = 'file', storage_filename = ?, original_filename = ?, file_size_bytes = ?, external_url = NULL, updated_at = ?
       WHERE id = ?`,
      [storageFilename, originalName, bytes.length, now, id]
    );
  } else {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const label = typeof body.label === "string" ? body.label.trim() : String(existing.label);
    const version = typeof body.version === "string" ? body.version.trim() : String(existing.version);
    const platform = typeof body.platform === "string" ? body.platform.trim() : String(existing.platform);
    const architecture =
      typeof body.architecture === "string" ? body.architecture.trim() : String(existing.architecture);
    const description =
      typeof body.description === "string" ? body.description.trim() : String(existing.description);
    const release_notes =
      typeof body.release_notes === "string"
        ? body.release_notes.trim()
        : String(existing.release_notes);
    const enabled =
      typeof body.enabled === "boolean" ? (body.enabled ? 1 : 0) : Number(existing.enabled);
    const external_url =
      typeof body.external_url === "string"
        ? body.external_url.trim()
        : existing.external_url
        ? String(existing.external_url)
        : null;

    await execute(
      `UPDATE project_downloads
       SET label = ?, version = ?, platform = ?, architecture = ?, description = ?, release_notes = ?, enabled = ?, external_url = ?, updated_at = ?
       WHERE id = ?`,
      [
        label,
        version,
        platform,
        architecture,
        description,
        release_notes,
        enabled,
        external_url,
        now,
        id,
      ]
    );
  }

  const updated = (await queryOne("SELECT * FROM project_downloads WHERE id = ?", [id])) as Record<
    string,
    unknown
  >;
  await logActivity("updated", "download", String(updated.label), auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ download: mapDownloadRow(updated) });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  await ensureDb();
  const existing = await queryOne<Record<string, unknown>>(
    "SELECT * FROM project_downloads WHERE id = ?",
    [id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Download not found" }, { status: 404 });
  }

  if (existing.source_type === "file" && existing.storage_filename) {
    const filePath = path.join(STORAGE_DOWNLOADS_DIR, path.basename(String(existing.storage_filename)));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  await execute("DELETE FROM project_downloads WHERE id = ?", [id]);
  await logActivity("deleted", "download", String(existing.label), auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
