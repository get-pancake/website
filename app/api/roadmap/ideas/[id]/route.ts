import { NextResponse } from "next/server";

import { isAdmin } from "@/lib/auth/admin";
import { hasApprovedOrigin } from "@/lib/request-origin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isServiceConfigured } from "@/lib/supabase/env";

export const runtime = "nodejs";

/**
 * Delete an idea. Admin-only: requires a valid admin cookie (set after Google
 * sign-in by an allow-listed company email). Enforced server-side via isAdmin().
 * See lib/auth/admin.ts. The origin allow-list comes first, like every roadmap write.
 */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasApprovedOrigin(request)) {
    return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  }
  if (!isServiceConfigured()) {
    return NextResponse.json({ error: "Roadmap backend is not configured." }, { status: 503 });
  }

  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Roadmap backend is not configured." }, { status: 503 });
  }

  const { error } = await admin.from("ideas").delete().eq("id", (await params).id);
  if (error) {
    return NextResponse.json({ error: "Could not delete the idea." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
