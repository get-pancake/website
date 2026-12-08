import { NextResponse } from "next/server";

import { writeAttioNote } from "@/lib/attio-demo-request";
import {
  DEMO_BODY_MAX,
  DEMO_DETAIL_LABELS,
  parseDemoDetails,
  type DemoDetailKey,
  type DemoDetails,
} from "@/lib/demo-qualification";
import { isDemoDetailsToken } from "@/lib/demo-details-token";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { hasApprovedOrigin } from "@/lib/request-origin";
import { isTeamEmail } from "@/lib/white-glove-demo";

/**
 * POST /api/demo-request/details: the optional questions /demo asks once the
 * call is booked (DemoDetailsForm): CRM, outbound tool, volume and timing. They
 * become a note on the person in Attio, next to the request's own note, only
 * with the token /api/demo-request gave for this submission and email
 * (lib/demo-details-token.ts): nobody else can write on that person. Skipping
 * them changes nothing. Team addresses write nothing. Guards as
 * /api/demo-request.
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
  if (!isDemoDetailsToken((body as Record<string, unknown>).detailsToken, id, email)) return refuse(FAILED, 403);
  if (isTeamEmail(email)) return NextResponse.json({ ok: true });

  const token = process.env.ATTIO_API_KEY;
  if (!token) return refuse(FAILED, 503);
  const content = ["Answered on pancake.ai/demo after booking", ...detailLines(details)].join("\n");
  const saved = await writeAttioNote(token, email, { title: "Demo request: more details", content }, "Demo details");
  if (saved !== "sent") return refuse(FAILED, 503);
  return NextResponse.json({ ok: true });
}
