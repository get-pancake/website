import { NextResponse } from "next/server";

import { writeAttioWhiteGloveRequest } from "@/lib/attio-white-glove";
import { alertDemoReview } from "@/lib/demo-alert";
import { queueDemoReview } from "@/lib/demo-queue";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { wgCaller, wgCorsHeaders, wgPageUrlFor, wgPreflight } from "@/lib/white-glove-cors";
import {
  WG_BODY_MAX,
  WG_BUDGET_DEMO_TEXT,
  WG_HONEYPOT,
  isTeamEmail,
  parseWgRequest,
  wgReviewReason,
  wgRoute,
  type WgAnswers,
  type WgField,
  type WgResponse,
} from "@/lib/white-glove-demo";

/**
 * POST /api/white-glove/demo — the "Book a demo" card on pancake.ai/white-glove
 * (WgBookDemo.tsx) and on brain.pancake.ai/white-glove (the campaign page,
 * cross-origin: lib/white-glove-cors.ts). Routes one request
 * (lib/white-glove-demo.ts wgRoute):
 *   - self_serve: answered at once, nothing stored (= /demo's self-serve path):
 *     a company of 1–2, or a budget that does not stretch to White Glove;
 *   - review: handed to the team's queue (lib/demo-queue.ts), where a
 *     teammate sends the calendar link from Slack, then the person and company
 *     go to Attio. When the queue cannot show it in Slack, the team gets the
 *     alert (lib/demo-alert.ts) instead. A success means the team has it;
 *   - book: the person and company go to Attio, then the page shows the demo
 *     call's calendar (lib/booking.ts DEMO_CALL). The deal is opened outside this
 *     site once the visitor books (lib/attio-white-glove.ts).
 * Team addresses (pancake.ai) get the same answers and write nothing.
 * Guards as /api/demo-request: origin, size, honeypot, rate limits. The CRM
 * notes and the queue say which page the visitor used.
 */

export const runtime = "nodejs";
export const maxDuration = 30;

const FIELD_ERRORS: Record<WgField, string> = {
  email: "Enter your work email.",
  size: "Pick your company size.",
  country: "Pick your country.",
  gtmTeam: "Tell us if you have a GTM team.",
  budget: "Tell us if the budget works for you.",
  submissionId: "Please reload the page and try again.",
};
const PERSONAL_EMAIL_ERROR = "Use your work email. Personal addresses can't book a demo.";
const SAVE_ERROR = "We could not save your request. Please try again.";

/** The brain.pancake.ai page asks the same routes from another origin. */
export function OPTIONS(request: Request) {
  return wgPreflight(request);
}

/** Every answer, one per line, for the team's card in Slack. */
function reviewFacts(a: WgAnswers): string[] {
  return [
    "Asked for: White Glove",
    `Company size: ${a.size}`,
    `Country: ${a.country}`,
    `GTM team: ${a.gtmTeam === "yes" ? "in place" : "not yet"}`,
    `Budget: ${WG_BUDGET_DEMO_TEXT[a.budget]}`,
  ];
}

export async function POST(request: Request) {
  const { allowed, brainOrigin: brain } = wgCaller(request);
  if (!allowed) {
    return NextResponse.json({ ok: false, error: "Request not allowed." } satisfies WgResponse, { status: 403 });
  }
  const cors = wgCorsHeaders(brain);
  const pageUrl = wgPageUrlFor(brain);
  const reply = (body: WgResponse, status = 200, headers?: Record<string, string>) =>
    NextResponse.json(body, { status, headers: { ...cors, ...headers } });

  if (Number(request.headers.get("content-length")) > WG_BODY_MAX) {
    return reply({ ok: false, error: "Request too large." }, 413);
  }
  const text = await request.text();
  if (text.length > WG_BODY_MAX) return reply({ ok: false, error: "Request too large." }, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply({ ok: false, error: "Invalid request." }, 400);
  }
  // A bot that filled the hidden field is told "we'll be in touch"; nothing is stored.
  if (body && typeof body === "object" && (body as Record<string, unknown>)[WG_HONEYPOT]) {
    return reply({ ok: true, route: "review" });
  }
  const limit = rateLimit(`white-glove-demo:${getClientIp(request)}`, 5, 600_000);
  if (!limit.ok) {
    return reply({ ok: false, error: "Too many attempts. Please try again in a few minutes." }, 429, {
      "Retry-After": String(limit.retryAfter),
    });
  }
  const parsed = parseWgRequest(body);
  if (!parsed.ok) {
    return reply(
      {
        ok: false,
        error: parsed.reason === "personal_email" ? PERSONAL_EMAIL_ERROR : FIELD_ERRORS[parsed.field],
        field: parsed.field,
        ...(parsed.reason ? { reason: parsed.reason } : {}),
      },
      400,
    );
  }
  const a = parsed.value;
  const route = wgRoute(a);
  // No meeting, no CRM write and no queue row for a solo or duo company.
  if (route === "self_serve") return reply({ ok: true, route });

  const capacity = rateLimit("white-glove-demo:global", 300, 600_000);
  if (!capacity.ok) return reply({ ok: false, error: "Please try again shortly." }, 503);
  const token = process.env.ATTIO_API_KEY;
  const test = isTeamEmail(a.email);
  const submittedAt = new Date().toISOString();

  if (route === "review") {
    if (test) return reply({ ok: true, route });
    const reason = wgReviewReason(a);
    const facts = reviewFacts(a);
    const alert = () => alertDemoReview({ email: a.email, reason, facts: [...facts, `Page: ${pageUrl}`] });
    const toCrm = () => (token ? writeAttioWhiteGloveRequest(token, a, "review", submittedAt, pageUrl) : null);
    const queued = await queueDemoReview({ id: parsed.submissionId, email: a.email, page: pageUrl, reason, facts });
    // The same submission again (a retry after a timeout): the team already has it.
    if (queued.state === "again") return reply({ ok: true, route });
    if (queued.state === "failed") {
      // No queue: the team hears it by email instead, or nothing is written and the visitor tries again.
      if ((await alert()) === "none") return reply({ ok: false, error: SAVE_ERROR }, 503);
      await toCrm();
      return reply({ ok: true, route });
    }
    await Promise.all([toCrm(), queued.card ? null : alert()]);
    return reply({ ok: true, route });
  }

  if (token && !test) await writeAttioWhiteGloveRequest(token, a, "book", submittedAt, pageUrl);
  return reply({ ok: true, route });
}
