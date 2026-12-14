import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getDb, getSiteBundle, STORAGE_DOWNLOADS_DIR } from "@/lib/db";
import { resolveStatusMeta, type ProjectStatus } from "@/lib/types";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || id.includes("..") || id.includes("/") || id.includes("\\")) {
    return NextResponse.json({ error: "Download not found" }, { status: 404 });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT d.*, p.published as project_published, p.status as project_status
       FROM project_downloads d
       JOIN projects p ON p.id = d.project_id
       WHERE d.id = ?`
    )
    .get(id) as
    | {
        id: string;
        source_type: string;
        storage_filename: string | null;
        original_filename: string | null;
        external_url: string | null;
        enabled: number;
        project_published: number;
        project_status: ProjectStatus;
      }
    | undefined;

  if (!row || !row.enabled || !row.project_published) {
    return NextResponse.json({ error: "Download unavailable" }, { status: 404 });
  }

  const statusMeta = resolveStatusMeta(row.project_status, getSiteBundle().statuses);
  if (!statusMeta.downloadable) {
    return NextResponse.json(
      { error: "Downloads are not available while this project is in its current status." },
      { status: 403 }
    );
  }

  db.prepare(
    "UPDATE project_downloads SET download_count = download_count + 1 WHERE id = ?"
  ).run(row.id);

  if (row.source_type === "external" && row.external_url) {
    if (
      !row.external_url.startsWith("https://") &&
      !row.external_url.startsWith("http://")
    ) {
      return NextResponse.json({ error: "Invalid external download URL" }, { status: 400 });
    }
    return NextResponse.redirect(row.external_url, { status: 302 });
  }

  if (row.source_type === "file" && row.storage_filename) {
    const safeName = path.basename(row.storage_filename);
    const filePath = path.join(STORAGE_DOWNLOADS_DIR, safeName);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "File not found on server" }, { status: 404 });
    }
    const downloadName = (row.original_filename || safeName).replace(/["\r\n]/g, "");
    const buffer = fs.readFileSync(filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "Content-Length": String(buffer.length),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({ error: "Download source not configured" }, { status: 404 });
}
