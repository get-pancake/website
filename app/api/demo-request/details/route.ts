import { NextResponse } from "next/server";

import { writeAttioNote } from "@/lib/attio-demo-request";
import {
  DEMO_BODY_MAX,
  DEMO_DETAIL_LABELS,
  parseDemoDetails,
  type DemoAnswers,
  type DemoDetailKey,
  type DemoDetails,
} from "@/lib/demo-qualification";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { hasApprovedOrigin } from "@/lib/request-origin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isTeamEmail } from "@/lib/white-glove-demo";

/**
 * POST /api/demo-request/details: the optional questions /demo asks once the
 * call is booked (DemoDetailsForm): CRM, outbound tool, volume and timing. They
 * join the request they belong to, found by its id and its email together, and
 * a note on the person in Attio. Skipping them changes nothing. Team addresses
 * write nothing. Guards as /api/demo-request.
 */

export const runtime = "nodejs";
export const maxDuration = 30;

const FAILED = "We could not save this. Tell us on the call.";

/** "CRM: HubSpot", one per answer, in the form's order. */
function detailLines(details: DemoDetails): string[] {
  return (Object.keys(DEMO_DETAIL_LABELS) as DemoDetailKey[]).flatMap((key) =>
    details[key] ? [`${DEMO_DETAIL_LABELS[key]}: ${details[key]}`] : [],
  );
}

export async function POST(request: Request) {
  const refuse = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

  if (!hasApprovedOrigin(request)) return refuse("Request not allowed.", 403);
  if (Number(request.headers.get("content-length")) > DEMO_BODY_MAX) return refuse("Request too large.", 413);
  const text = await request.text();
  if (text.length > DEMO_BODY_MAX) return refuse("Request too large.", 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return refuse("Invalid request.", 400);
  }
  if (!rateLimit(`demo-details:${getClientIp(request)}`, 10, 600_000).ok) return refuse(FAILED, 429);
  const parsed = parseDemoDetails(body);
  if (!parsed.ok) return refuse("Pick at least one answer.", 400);
  const { id, email, details } = parsed;
  if (isTeamEmail(email)) return NextResponse.json({ ok: true });

  const db = createSupabaseAdminClient();
  if (!db) return refuse(FAILED, 503);
  try {
    const { data } = await db.from("demo_requests").select("answers").eq("id", id).maybeSingle();
    const answers = data?.answers as DemoAnswers | undefined;
    if (!answers || answers.email !== email) return refuse(FAILED, 404);
    const { error } = await db
      .from("demo_requests")
      .update({ answers: { ...answers, ...details } })
      .eq("id", id);
    if (error) return refuse(FAILED, 503);
  } catch {
    return refuse(FAILED, 503);
  }
  const token = process.env.ATTIO_API_KEY;
  if (token) {
    const content = ["Answered on pancake.ai/demo after booking", ...detailLines(details)].join("\n");
    await writeAttioNote(token, email, { title: "Demo request: more details", content }, "Demo details");
  }
  return NextResponse.json({ ok: true });
}
