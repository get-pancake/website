import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

import { demoRequestNote, writeAttioNote } from "@/lib/attio-demo-request";
import { alertDemoReview } from "@/lib/demo-alert";
import {
  DEMO_BODY_MAX,
  DEMO_HONEYPOT,
  DEMO_PAGE_URL,
  demoReviewReason,
  demoRoute,
  emailWebsite,
  parseQualification,
  type DemoAnswers,
  type DemoField,
  type DemoQualification,
  type DemoResponse,
  type DemoRoute,
} from "@/lib/demo-qualification";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { hasApprovedOrigin } from "@/lib/request-origin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isTeamEmail } from "@/lib/white-glove-demo";

/**
 * POST /api/demo-request: the /demo card (DemoRequestFlow). Routes one request
 * (lib/demo-qualification.ts demoRoute; docs/demo-policy.md):
 *   - book: the answers are saved as already handled, the person goes to Attio,
 *     and the page opens the calendar. A failed save never costs a
 *     visitor the calendar;
 *   - review: saved to the team's queue (/demo/review) first, then Attio and
 *     the alert. A success means the queue has it, even when both are down.
 * Team addresses (pancake.ai) get the same answers and write nothing.
 * Guards: origin, size, honeypot, rate limits. The same submission sent again
 * (a retry after a timeout) gets the same answer and is not announced twice.
 */

export const runtime = "nodejs";
export const maxDuration = 30;

/** The options are buttons: a bad one comes from a page loaded before an update. */
const RELOAD = "Please reload the page and try again.";
const FIELD_ERRORS: Readonly<Record<DemoField, string>> = {
  goal: RELOAD,
  role: RELOAD,
  size: RELOAD,
  email: "Enter your work email.",
  submissionId: RELOAD,
};
const PERSONAL_EMAIL_ERROR = "Use your work email. Personal addresses can't book a demo.";
const SAVE_ERROR = "We could not save your request. Please try again.";

/** The queue row: what the visitor answered, and what the page did with it. */
function storedAnswers(a: DemoQualification, route: DemoRoute): DemoAnswers {
  return {
    name: "",
    email: a.email,
    website: emailWebsite(a.email) ?? "",
    role: a.role,
    size: a.size,
    goal: a.goal,
    source: DEMO_PAGE_URL,
    ...(route === "review"
      ? { reviewReason: demoReviewReason(a) }
      : { route: "The calendar opened on the page" }),
  };
}

type Db = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

/** new: stored now. again: this very submission is already stored. */
async function save(db: Db | null, id: string, answers: DemoAnswers, route: DemoRoute): Promise<"new" | "again" | "failed"> {
  if (!db) return "failed";
  const hash = createHash("sha256").update(JSON.stringify(answers)).digest("hex");
  try {
    const { error } = await db.from("demo_requests").insert({
      id,
      answers,
      request_hash: hash,
      // Nothing left to approve: the visitor already has the calendar.
      ...(route === "book"
        ? { status: "approved", reviewed_by: "calendar (automatic)", reviewed_at: new Date().toISOString() }
        : {}),
    });
    if (!error) return "new";
    if (error.code === "23505") {
      const { data } = await db.from("demo_requests").select("request_hash").eq("id", id).single();
      if (data?.request_hash === hash) return "again";
    }
  } catch {
    // reported as a failed save below
  }
  console.error("Demo request could not be stored", { route });
  return "failed";
}

/** The person, the company and a note in Attio; the queue row keeps the outcome. */
async function toCrm(db: Db | null, id: string, a: DemoQualification, route: DemoRoute) {
  const token = process.env.ATTIO_API_KEY;
  if (!token) return;
  const result = await writeAttioNote(token, a.email, demoRequestNote(a, route, new Date().toISOString()), "Demo request");
  try {
    await db?.from("demo_requests").update({ crm_state: result }).eq("id", id);
  } catch {
    // the request and the note are in place: only the queue's CRM label is behind
  }
}

export async function POST(request: Request) {
  const reply = (body: DemoResponse, status = 200, headers?: Record<string, string>) =>
    NextResponse.json(body, { status, headers });

  if (!hasApprovedOrigin(request)) return reply({ ok: false, error: "Request not allowed." }, 403);
  if (Number(request.headers.get("content-length")) > DEMO_BODY_MAX) {
    return reply({ ok: false, error: "Request too large." }, 413);
  }
  const text = await request.text();
  if (text.length > DEMO_BODY_MAX) return reply({ ok: false, error: "Request too large." }, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply({ ok: false, error: "Invalid request." }, 400);
  }
  // A bot that filled the hidden field is told "we'll be in touch"; nothing is stored.
  if (body && typeof body === "object" && (body as Record<string, unknown>)[DEMO_HONEYPOT]) {
    return reply({ ok: true, route: "review" });
  }
  const limit = rateLimit(`demo-review:${getClientIp(request)}`, 5, 600_000);
  if (!limit.ok) {
    return reply({ ok: false, error: "Too many attempts. Please try again later." }, 429, {
      "Retry-After": String(limit.retryAfter),
    });
  }
  const parsed = parseQualification(body);
  if (!parsed.ok) {
    const error = parsed.reason === "personal_email" ? PERSONAL_EMAIL_ERROR : FIELD_ERRORS[parsed.field];
    return reply({ ok: false, error, field: parsed.field }, 400);
  }
  const { id, value: a } = parsed;
  const route = demoRoute(a);
  if (isTeamEmail(a.email)) return reply({ ok: true, route });
  if (!rateLimit("demo-review:global", 600, 600_000).ok) {
    return reply({ ok: false, error: "Please try again shortly." }, 503);
  }

  const db = createSupabaseAdminClient();
  const saved = await save(db, id, storedAnswers(a, route), route);
  if (saved === "again") return reply({ ok: true, route });
  if (saved === "failed" && route === "review") return reply({ ok: false, error: SAVE_ERROR }, 503);

  await Promise.all([
    toCrm(saved === "new" ? db : null, id, a, route),
    route === "review"
      ? alertDemoReview({
          email: a.email,
          reason: demoReviewReason(a),
          facts: [`Goal: ${a.goal}`, `Role: ${a.role}`, `Company size: ${a.size}`],
        })
      : null,
  ]);
  return reply({ ok: true, route });
}
