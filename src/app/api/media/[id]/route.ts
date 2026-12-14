import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getDb, STORAGE_MEDIA_DIR } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || id.includes("..") || id.includes("/") || id.includes("\\")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const db = getDb();
  const row = db
    .prepare("SELECT filename, mime_type FROM media WHERE id = ?")
    .get(id) as { filename: string; mime_type: string } | undefined;

  if (!row) {
    return new NextResponse("Not found", { status: 404 });
  }

  const safeName = path.basename(row.filename);
  const filePath = path.join(STORAGE_MEDIA_DIR, safeName);
  if (!fs.existsSync(filePath)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  const etag = `"${safeName}-${buffer.length}"`;
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": row.mime_type || "application/octet-stream",
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-cache, must-revalidate",
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
