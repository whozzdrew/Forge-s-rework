import crypto from "crypto";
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
  mapDownloadRow,
  queryOne,
  STORAGE_DOWNLOADS_DIR,
} from "@/lib/db";
import {
  ALLOWED_DOWNLOAD_EXTENSIONS,
  downloadExternalSchema,
  MAX_DOWNLOAD_SIZE,
} from "@/lib/validation";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const { id: projectId } = await context.params;

  const project = await getProjectById(projectId);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  await ensureDb();
  const contentType = req.headers.get("content-type") || "";
  const now = new Date().toISOString();
  const dlId = crypto.randomUUID();

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const file = formData.get("file");
    const label = String(formData.get("label") || "").trim();
    const version = String(formData.get("version") || project.release_version || "1.0.0").trim();
    const platform = String(formData.get("platform") || "cross-platform").trim();
    const architecture = String(formData.get("architecture") || "universal").trim();
    const description = String(formData.get("description") || "").trim();
    const releaseNotes = String(formData.get("release_notes") || "").trim();
    const enabled = String(formData.get("enabled") ?? "true") !== "false";

    if (!file || !(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please select a file to upload." }, { status: 400 });
    }
    if (file.size > MAX_DOWNLOAD_SIZE) {
      return NextResponse.json({ error: "File exceeds maximum allowed size (250MB)." }, { status: 400 });
    }

    const originalName = path.basename(file.name || "download.bin");
    const ext = path.extname(originalName).toLowerCase();
    if (!ALLOWED_DOWNLOAD_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: `File extension "${ext || "none"}" is not permitted for downloads.` },
        { status: 400 }
      );
    }

    const storageFilename = `${dlId}${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    fs.mkdirSync(STORAGE_DOWNLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(STORAGE_DOWNLOADS_DIR, storageFilename), bytes);

    await execute(
      `INSERT INTO project_downloads (
        id, project_id, label, version, platform, architecture, description,
        source_type, storage_filename, original_filename, file_size_bytes, external_url,
        enabled, download_count, release_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'file', ?, ?, ?, NULL, ?, 0, ?, ?, ?)`,
      [
        dlId,
        projectId,
        label || originalName,
        version,
        platform,
        architecture,
        description,
        storageFilename,
        originalName,
        bytes.length,
        enabled ? 1 : 0,
        releaseNotes,
        now,
        now,
      ]
    );

    const created = (await queryOne("SELECT * FROM project_downloads WHERE id = ?", [
      dlId,
    ])) as Record<string, unknown>;
    await logActivity(
      "uploaded download",
      "download",
      `${project.name} (${label || originalName})`,
      auth.user.email
    );
    revalidatePath("/", "layout");
    return NextResponse.json({ download: mapDownloadRow(created) }, { status: 201 });
  }

  const body = await req.json().catch(() => null);
  const parsed = downloadExternalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid download configuration" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  await execute(
    `INSERT INTO project_downloads (
      id, project_id, label, version, platform, architecture, description,
      source_type, storage_filename, original_filename, file_size_bytes, external_url,
      enabled, download_count, release_notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'external', NULL, NULL, NULL, ?, ?, 0, ?, ?, ?)`,
    [
      dlId,
      projectId,
      d.label,
      d.version,
      d.platform,
      d.architecture,
      d.description,
      d.external_url,
      d.enabled ? 1 : 0,
      d.release_notes,
      now,
      now,
    ]
  );

  const created = (await queryOne("SELECT * FROM project_downloads WHERE id = ?", [
    dlId,
  ])) as Record<string, unknown>;
  await logActivity("added download link", "download", `${project.name} (${d.label})`, auth.user.email);
  revalidatePath("/", "layout");
  return NextResponse.json({ download: mapDownloadRow(created) }, { status: 201 });
}
