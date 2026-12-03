import { isEmailAddress, isPersonalEmail } from "@/lib/personal-email";

/**
 * /demo's request, shared by the browser (DemoRequestFlow, DemoDetailsForm)
 * and the API (app/api/demo-request). Browser-safe on purpose: no
 * `server-only`, no node imports. Policy and reasons: docs/demo-policy.md.
 *
 * Since 2026-12-02 (Tristan): a few answers and a work email, then the
 * calendar. Until then the form asked for eleven answers, budget and tools
 * included, and every request waited for a review before anyone could pick a
 * time. What is nice to know before the call is now asked after the booking,
 * and it is optional (DEMO_DETAILS).
 *
 * Since 2026-12-03 (Tristan): three goals that say what Pancake is (the data,
 * the signals, the next best Play) in place of six outbound ones, and the old
 * "Which one is you?" split in two lists that do not overlap: the role, and
 * the company type (agency and B2C were roles). Same routing:
 *
 *   personal email                   → refused in the form (lib/personal-email.ts)
 *   agency, or sells to consumers    → review: the team's queue (/demo/review)
 *   11 people or more, or a GTM engineer / RevOps at any size
 *                                    → book: the call's calendar, at once
 *   any other team of 1–10           → review
 */

/**
 * The four questions: the goal is one click on the first screen, the other
 * three are lists on the second, with the email. The labels are what the
 * queue, the alert and the CRM note show, so a label change is a new value:
 * requests already stored keep the old one.
 */
export const DEMO_CHOICES = {
  goal: ["Unify our GTM data", "Track market signals", "Run the next best Play"],
  role: ["Founder or CEO", "Sales", "Marketing or growth", "GTM engineer or RevOps", "Other"],
  business: ["B2B (sells to businesses)", "Agency (works for clients)", "B2C (sells to consumers)"],
  size: ["1–10", "11–50", "51–200", "201+"],
} as const;
export type DemoChoiceKey = keyof typeof DEMO_CHOICES;

export type DemoQualification = {
  goal: (typeof DEMO_CHOICES)["goal"][number];
  role: (typeof DEMO_CHOICES)["role"][number];
  business: (typeof DEMO_CHOICES)["business"][number];
  size: (typeof DEMO_CHOICES)["size"][number];
  email: string;
};

/* The answers the routing reads (typed: a renamed option fails the build). */
const B2B: DemoQualification["business"] = "B2B (sells to businesses)";
const AGENCY: DemoQualification["business"] = "Agency (works for clients)";
const GTM_ENGINEER: DemoQualification["role"] = "GTM engineer or RevOps";
const SMALL: DemoQualification["size"] = "1–10";

/** Asked once the call is booked, all optional, so the host comes prepared. */
export const DEMO_DETAILS = {
  crm: ["HubSpot", "Salesforce", "Attio", "Pipedrive", "Another CRM", "None yet"],
  sequencer: [
    "Apollo",
    "Instantly",
    "Smartlead",
    "Outreach",
    "Salesloft",
    "HubSpot sequences",
    "Lemlist",
    "HeyReach",
    "Nooks",
    "Another tool",
    "None yet",
  ],
  volume: ["Not sending yet", "Under 250", "250–1,000", "1,000–5,000", "5,000+", "Not sure"],
  timing: ["This month", "This quarter", "Later", "Just exploring"],
} as const;
export type DemoDetailKey = keyof typeof DEMO_DETAILS;
export type DemoDetails = Partial<Record<DemoDetailKey, string>>;

/** What each optional detail is called in the queue and in the CRM note. */
export const DEMO_DETAIL_LABELS: Readonly<Record<DemoDetailKey, string>> = {
  crm: "CRM",
  sequencer: "Current outbound tool",
  volume: "Monthly prospect volume",
  timing: "Timing",
};

/**
 * A stored request (demo_requests.answers), as the queue, the research job and
 * the invitation read it. Rows from before 2026-12-02 and rows from the White
 * Glove pages hold other answers too, so everything past the first six is
 * optional.
 */
export type DemoAnswers = {
  /** "" since 2026-12-02: Calendly asks the name */
  name: string;
  email: string;
  website: string;
  role: string;
  size: string;
  goal: string;
  /** the company type, since 2026-12-03 */
  business?: string;
  service?: string;
  budget?: string;
  salesTeam?: string;
  sequencer?: string;
  volume?: string;
  crm?: string;
  timing?: string;
  country?: string;
  /** the page the request came from */
  source?: string;
  reviewReason?: string;
  /** what the visitor saw next, for requests that went straight to the calendar */
  route?: string;
};

/** book: the calendar opens in the card. review: the team's queue first. */
export type DemoRoute = "book" | "review";

export type DemoField = keyof DemoQualification | "submissionId";

export type DemoParse =
  | { ok: true; value: DemoQualification; id: string }
  | { ok: false; field: DemoField; reason?: "personal_email" };

/** The browser's answer to POST /api/demo-request. */
export type DemoResponse =
  | { ok: true; route: DemoRoute }
  | { ok: false; error: string; field?: DemoField };

/** The page every answer and CRM note points back to. */
export const DEMO_PAGE_URL = "https://pancake.ai/demo";
export const DEMO_REVIEW_URL = "https://pancake.ai/demo/review";
/** Never a real field: bots fill it, humans never see it. */
export const DEMO_HONEYPOT = "nickname";
export const DEMO_EMAIL_MAX = 200;
/** bytes; a real body is ~250 */
export const DEMO_BODY_MAX = 4096;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isOneOf<const T extends readonly string[]>(list: T, value: unknown): value is T[number] {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

/**
 * "https://acme.com" from "jane@acme.com": the company website is no longer
 * asked. Null when what follows the @ is not a host name. Pure.
 */
export function emailWebsite(email: string): string | null {
  try {
    const url = new URL(`https://${email.slice(email.lastIndexOf("@") + 1)}`);
    const hostOnly = url.pathname === "/" && !url.search && !url.hash && !url.port && !url.username;
    return hostOnly && url.hostname.includes(".") ? url.origin : null;
  } catch {
    return null;
  }
}

/** A work email, trimmed and lowercased; or why it is refused. Pure. */
function parseEmail(value: unknown): { email: string } | { reason?: "personal_email" } {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (email.length > DEMO_EMAIL_MAX || !isEmailAddress(email) || !emailWebsite(email)) return {};
  return isPersonalEmail(email) ? { reason: "personal_email" } : { email };
}

/** Validate an untrusted request. The first failing field is returned, in form order. Pure. */
export function parseQualification(input: unknown): DemoParse {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, field: "goal" };
  const body = input as Record<string, unknown>;
  if (!isOneOf(DEMO_CHOICES.goal, body.goal)) return { ok: false, field: "goal" };
  if (!isOneOf(DEMO_CHOICES.role, body.role)) return { ok: false, field: "role" };
  if (!isOneOf(DEMO_CHOICES.business, body.business)) return { ok: false, field: "business" };
  if (!isOneOf(DEMO_CHOICES.size, body.size)) return { ok: false, field: "size" };
  const parsed = parseEmail(body.email);
  if (!("email" in parsed)) return { ok: false, field: "email", ...(parsed.reason ? { reason: parsed.reason } : {}) };
  if (typeof body.submissionId !== "string" || !UUID_RE.test(body.submissionId)) {
    return { ok: false, field: "submissionId" };
  }
  return {
    ok: true,
    value: { goal: body.goal, role: body.role, business: body.business, size: body.size, email: parsed.email },
    id: body.submissionId.toLowerCase(),
  };
}

type DemoRouting = Pick<DemoQualification, "role" | "business" | "size">;

/**
 * Where a request goes (the table at the top of this file). The API decides;
 * the form only words its last button with it. Pure.
 */
export function demoRoute({ role, business, size }: DemoRouting): DemoRoute {
  if (business !== B2B) return "review";
  return size !== SMALL || role === GTM_ENGINEER ? "book" : "review";
}

/** Why a request waits for the team, for the queue, the alert and the CRM note. Pure. */
export function demoReviewReason({ business, size }: DemoRouting): string {
  if (business === AGENCY) return "Agency";
  if (business !== B2B) return "Sells to consumers";
  return `${size} people, no GTM engineer`;
}

/** The answers on one plain line, for the calendar's prep question: the host reads it before the call. Pure. */
export function demoContextLine(a: DemoQualification): string {
  return `Booked from pancake.ai/demo. Goal: ${a.goal}. Role: ${a.role}. Company type: ${a.business}. Company size: ${a.size}.`;
}

export type DemoDetailsParse =
  | { ok: true; id: string; email: string; details: DemoDetails }
  | { ok: false };

/**
 * Validate the optional details sent after a booking: the request they belong
 * to (its id and its email), and at least one known answer. Pure.
 */
export function parseDemoDetails(input: unknown): DemoDetailsParse {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false };
  const body = input as Record<string, unknown>;
  const parsed = parseEmail(body.email);
  if (!("email" in parsed)) return { ok: false };
  if (typeof body.submissionId !== "string" || !UUID_RE.test(body.submissionId)) return { ok: false };
  const details: DemoDetails = {};
  for (const key of Object.keys(DEMO_DETAILS) as DemoDetailKey[]) {
    const value = body[key];
    if (value === undefined || value === "") continue;
    if (!isOneOf(DEMO_DETAILS[key], value)) return { ok: false };
    details[key] = value;
  }
  if (Object.keys(details).length === 0) return { ok: false };
  return { ok: true, id: body.submissionId.toLowerCase(), email: parsed.email, details };
}
