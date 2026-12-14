import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb, logActivity } from "@/lib/db";
import { checkRateLimit } from "@/lib/auth";
import { contactSubmissionSchema, hashIp } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const ipHash = hashIp(ip);

  const limit = checkRateLimit(`contact:${ipHash}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Please wait ${limit.retryAfterSec} seconds before submitting another inquiry.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request format." }, { status: 400 });
  }

  const parsed = contactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your form fields." },
      { status: 400 }
    );
  }

  // Spam protection: honeypot & instant bot submission check
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, id: "accepted" });
  }
  if (
    parsed.data.form_started_at &&
    Date.now() - parsed.data.form_started_at < 1500
  ) {
    return NextResponse.json(
      { error: "Please take a moment to review your inquiry before submitting." },
      { status: 400 }
    );
  }

  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO contact_submissions (
      id, name, email, company, project_type, budget, description, status, ip_hash, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`
  ).run(
    id,
    parsed.data.name,
    parsed.data.email,
    parsed.data.company || "",
    parsed.data.project_type,
    parsed.data.budget || "",
    parsed.data.description,
    ipHash,
    now,
    now
  );

  logActivity("received inquiry", "contact", `${parsed.data.name} (${parsed.data.project_type})`, parsed.data.email);

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
