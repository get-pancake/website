import "server-only";

import { writeAttioNote, type AttioNote, type AttioResult } from "@/lib/attio-demo-request";
import { WG_PAGE_URL, isTeamEmail, wgContextLine, wgReviewReason, type WgAnswers, type WgRoute } from "@/lib/white-glove-demo";

/**
 * /white-glove demo requests into Attio, the CRM. Server only: the token is a
 * secret. Flow and reasons: docs/white-glove-demo.md.
 *
 * The White Glove campaign is measured from Attio (the 2026-10-27 call:
 * "demo bookings for White Glove must create a deal in Attio with company
 * name and website linked"; the deals' companies are matched to LinkedIn ad
 * engagement). Every request that is not self-serve lands on the Person (by
 * email) and the Company (by the email's domain; Attio's enrichment adds the
 * name), with a note holding the answers and the page used: the same path as
 * /demo (lib/attio-demo-request.ts writeAttioNote).
 *
 * The site opens no Deal. Since 2026-12-02 the form books the demo call
 * (lib/booking.ts DEMO_CALL), and a team service outside this repo opens a deal
 * for every demo booked on Calendly, linked to the company and the person,
 * wherever the booking was made (this page, a review invitation, calendly.com).
 * A second writer here would only duplicate it. That deal is named like any
 * demo's: the note below and the calendar's prep line are what say White Glove.
 *
 * Addresses on Pancake's own domains are team tests and never reach Attio.
 */

const ROUTE_TEXT: Record<Exclude<WgRoute, "self_serve">, string> = {
  book: "Qualified: the calendar opened on the page",
  review: "Pending François's review at https://pancake.ai/demo/review (no calendar shown)",
};

/** The note on the person: the answers, in plain text so no answer can format it. Pure. */
export function wgRequestNote(
  a: WgAnswers,
  route: Exclude<WgRoute, "self_serve">,
  submittedAt: string,
  pageUrl: string = WG_PAGE_URL,
): AttioNote {
  const lines = [
    `Status: ${ROUTE_TEXT[route]}`,
    ...(route === "review" ? [`Why: ${wgReviewReason(a)}`] : []),
    wgContextLine(a, pageUrl),
    `Work email: ${a.email}`,
    `Page: ${pageUrl}`,
    `Submitted: ${submittedAt}`,
  ];
  return { title: "White Glove demo request", content: lines.join("\n") };
}

/** A request that is not self-serve: Company, Person and a note with the answers. */
export function writeAttioWhiteGloveRequest(
  token: string,
  a: WgAnswers,
  route: Exclude<WgRoute, "self_serve">,
  submittedAt: string,
  pageUrl: string = WG_PAGE_URL,
): Promise<AttioResult | "skipped"> {
  if (isTeamEmail(a.email)) return Promise.resolve("skipped");
  return writeAttioNote(token, a.email, wgRequestNote(a, route, submittedAt, pageUrl), "White Glove");
}
