import { NextResponse } from "next/server";

import { demoRequestNote, writeAttioNote, type AttioResult } from "@/lib/attio-demo-request";
import { alertDemoReview } from "@/lib/demo-alert";
import {
  DEMO_BODY_MAX,
  DEMO_HONEYPOT,
  DEMO_PAGE_URL,
  demoReviewReason,
  demoRoute,
  parseQualification,
  type DemoField,
  type DemoQualification,
  type DemoResponse,
  type DemoRoute,
} from "@/lib/demo-qualification";
import { demoDetailsToken } from "@/lib/demo-details-token";
import { queueDemoReview } from "@/lib/demo-queue";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { hasApprovedOrigin } from "@/lib/request-origin";
import { isTeamEmail } from "@/lib/white-glove-demo";

/**
 * POST /api/demo-request: the /demo card (DemoRequestFlow). Routes one request
 * (lib/demo-qualification.ts demoRoute; docs/demo-policy.md):
 *   - book: the person goes to Attio and the page opens the calendar, with the
 *     token that lets the questions after the booking reach Attio
 *     (lib/demo-details-token.ts);
 *   - review: handed to the team's queue first (lib/demo-queue.ts), where a
 *     teammate sends the calendar link from Slack, then Attio. When the queue
 *     cannot show it in Slack, the team gets the alert (lib/demo-alert.ts)
 *     instead. A success means the team has it: in the queue, or by the alert.
 * Team addresses (pancake.ai) get the same answers and write nothing.
 * Guards: origin, size, honeypot, rate limits. The same submission sent again
 * (a retry after a timeout) gets the same answer and is announced once.
 */

export const runtime = "nodejs";
export const maxDuration = 30;

/** The options are buttons and lists: a bad one comes from a page loaded before an update. */
const RELOAD = "Please reload the page and try again.";
const FIELD_ERRORS: Readonly<Record<DemoField, string>> = {
  goal: RELOAD,
  role: RELOAD,
  business: RELOAD,
  size: RELOAD,
  email: "Enter your work email.",
  submissionId: RELOAD,
};
const PERSONAL_EMAIL_ERROR = "Use your work email. Personal addresses can't book a demo.";
const SAVE_ERROR = "We could not save your request. Please try again.";

/** The token for the questions after the booking, when DEMO_DETAILS_SECRET is set. */
function withDetails(id: string, email: string): { detailsToken?: string } {
  const detailsToken = demoDetailsToken(id, email);
  return detailsToken ? { detailsToken } : {};
}

/** The person, the company and a note in Attio. Null without a token. */
async function toCrm(a: DemoQualification, route: DemoRoute): Promise<AttioResult | null> {
  const token = process.env.ATTIO_API_KEY;
  if (!token) return null;
  return writeAttioNote(token, a.email, demoRequestNote(a, route, new Date().toISOString()), "Demo request");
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
  if (isTeamEmail(a.email)) return reply({ ok: true, route, ...(route === "book" ? withDetails(id, a.email) : {}) });
  if (!rateLimit("demo-review:global", 600, 600_000).ok) {
    return reply({ ok: false, error: "Please try again shortly." }, 503);
  }

  // The calendar opens on the page: only the CRM to write (five seconds at most).
  if (route === "book") {
    await toCrm(a, route);
    return reply({ ok: true, route, ...withDetails(id, a.email) });
  }

  const reason = demoReviewReason(a);
  const facts = [`Goal: ${a.goal}`, `Role: ${a.role}`, `Company type: ${a.business}`, `Company size: ${a.size}`];
  const queued = await queueDemoReview({ id, email: a.email, page: DEMO_PAGE_URL, reason, facts });
  if (queued.state === "again") return reply({ ok: true, route });
  if (queued.state === "failed") {
    // No queue: the team hears it by email instead, or nothing is written and the visitor tries again.
    if ((await alertDemoReview({ email: a.email, reason, facts })) === "none") {
      return reply({ ok: false, error: SAVE_ERROR }, 503);
    }
    await toCrm(a, route);
    return reply({ ok: true, route });
  }
  await Promise.all([toCrm(a, route), queued.card ? null : alertDemoReview({ email: a.email, reason, facts })]);
  return reply({ ok: true, route });
}
