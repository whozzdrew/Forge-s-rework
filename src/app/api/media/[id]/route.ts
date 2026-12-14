import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { ensureDb, queryOne, resolveMediaFile } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || id.includes("..") || id.includes("/") || id.includes("\\")) {
    return new NextResponse("Not found", { status: 404 });
  }

  await ensureDb();
  const row = await queryOne<{
    filename: string;
    mime_type: string;
    data_base64: string | null;
  }>("SELECT filename, mime_type, data_base64 FROM media WHERE id = ?", [id]);

  if (!row) {
    return new NextResponse("Not found", { status: 404 });
  }

  let buffer: Buffer;
  if (row.data_base64) {
    buffer = Buffer.from(row.data_base64, "base64");
  } else {
    const filePath = resolveMediaFile(row.filename);
    if (!filePath) {
      return new NextResponse("Not found", { status: 404 });
    }
    buffer = fs.readFileSync(filePath);
  }

  const safeName = path.basename(row.filename);
  const etag = `"${safeName}-${buffer.length}"`;
  return new NextResponse(new Uint8Array(buffer), {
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
