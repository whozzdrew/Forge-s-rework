import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getContacts } from "@/lib/db";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json({ contacts: await getContacts() });
}
