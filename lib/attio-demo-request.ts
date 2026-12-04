import { DEMO_PAGE_URL, DEMO_REVIEW_URL, demoReviewReason, type DemoQualification, type DemoRoute } from "@/lib/demo-qualification";
import { PANCAKE_DOMAINS } from "@/lib/site-config.mjs";

/**
 * Demo requests into Attio, the CRM (François, 2026-09-16: "the answer to the
 * form merges with the answer to the Calendly form, so that we don't have data
 * living in silos"). Server only (the token is a secret): used by
 * app/api/demo-request (and its details route) and, for the White Glove pages,
 * by lib/attio-white-glove.ts.
 *
 * Every request lands on the Person in Attio, matched by email, the same key
 * the Calendly app (Neon Deer) uses for bookings. So a visitor who never books
 * is still in the CRM, and a booking later lands on the same Person.
 *
 * Per request, following Attio's documented safe pattern (research
 * 2026-09-16, docs.attio.com):
 *   1. Company: assert by the email's domain, sending the domain only.
 *      Assert adds to the matched attribute and never deletes other domains;
 *      the name comes from Attio's own enrichment. Skipped for hosts that are
 *      not a company.
 *   2. Person: query by email. A new person is asserted by email with the
 *      company (no name: the forms do not ask it, the booking brings it). An
 *      existing person only gets an empty company filled (PATCH), so a rep's
 *      edits and existing links are never overwritten.
 *   3. Note: one plain-text note on the person with the answers.
 * It never reads or writes Deals: the CRM's own workflows own them
 * (decisions/2026-09-07-calendly-routing-form-for-demo-booking.md).
 *
 * Token: ATTIO_API_KEY, a workspace access token with the scopes
 * record_permission:read-write, object_configuration:read and
 * note:read-write. Without it the delivery is skipped. No PII in logs:
 * the step and HTTP status only. Nothing here throws.
 *
 * A retry of the same submission (after a timeout) can add a second note:
 * notes have no upsert. Rare, and harmless next to losing the answers.
 */

const ATTIO_API = "https://api.attio.com/v2";
/** For the whole sequence (at most five calls), made before the visitor sees the next screen. */
const TOTAL_TIMEOUT_MS = 5000;

export type AttioResult = "sent" | "failed";
export type AttioNote = { title: string; content: string };

/** Hosts behind an email address or a website that are not the person's company. */
const NOT_A_COMPANY = new Set([
  "linkedin.com",
  "facebook.com",
  "instagram.com",
  "x.com",
  "twitter.com",
  "github.com",
  "medium.com",
  "substack.com",
  "youtube.com",
  "google.com",
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "yahoo.com",
  "icloud.com",
  "notion.site",
  "calendly.com",
  ...PANCAKE_DOMAINS,
]);

/** The website's company domain ("acme.com"), or null when it is not one. Pure. */
export function companyDomain(website: string): string | null {
  let host: string;
  try {
    host = new URL(website).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (host.startsWith("www.")) host = host.slice(4);
  if (!host.includes(".") || NOT_A_COMPANY.has(host)) return null;
  // A subdomain of a platform (acme.notion.site, acme.substack.com) is not a company domain either.
  if (Array.from(NOT_A_COMPANY).some((platform) => host.endsWith(`.${platform}`))) return null;
  return host;
}

const ROUTE_TEXT: Readonly<Record<DemoRoute, string>> = {
  book: "The calendar opened on the page",
  review: `Waiting for review at ${DEMO_REVIEW_URL} (no calendar shown)`,
};

/** The note for one /demo request: the answers, in plain text so no answer can format it. Pure. */
export function demoRequestNote(a: DemoQualification, route: DemoRoute, submittedAt: string): AttioNote {
  const lines = [
    `Status: ${ROUTE_TEXT[route]}`,
    ...(route === "review" ? [`Why: ${demoReviewReason(a)}`] : []),
    `Goal: ${a.goal}`,
    `Role: ${a.role}`,
    `Company type: ${a.business}`,
    `Company size: ${a.size}`,
    `Work email: ${a.email}`,
    `Page: ${DEMO_PAGE_URL}`,
    `Submitted: ${submittedAt}`,
  ];
  return { title: "Demo request from pancake.ai", content: lines.join("\n") };
}

/** One Attio call's outcome. */
type AttioCall = { ok: true; body: unknown } | { ok: false; status: number | "timeout" | "network" };

/** One Attio API call; never throws. */
async function attio(token: string, signal: AbortSignal, method: string, path: string, body?: unknown): Promise<AttioCall> {
  try {
    const response = await fetch(`${ATTIO_API}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      cache: "no-store",
    });
    if (!response.ok) return { ok: false, status: response.status };
    return { ok: true, body: await response.json().catch(() => null) };
  } catch {
    return { ok: false, status: signal.aborted ? "timeout" : "network" };
  }
}

function recordIdOf(body: unknown): string | null {
  const id = (body as { data?: { id?: { record_id?: unknown } } } | null)?.data?.id?.record_id;
  return typeof id === "string" && id ? id : null;
}

type PersonRecord = {
  id?: { record_id?: unknown };
  values?: Record<string, unknown[] | undefined>;
};

/**
 * Company by the email's domain, then Person by email (created, or its empty
 * company filled). The person's record id, or null.
 */
async function companyAndPerson(token: string, signal: AbortSignal, email: string, source: string): Promise<string | null> {
  let companyId: string | null = null;
  const domain = companyDomain(`https://${email.slice(email.lastIndexOf("@") + 1)}/`);
  if (domain) {
    const company = await attio(token, signal, "PUT", "/objects/companies/records?matching_attribute=domains", {
      data: { values: { domains: [{ domain }] } },
    });
    if (company.ok) companyId = recordIdOf(company.body);
    else console.error(`${source} Attio company failed`, { status: company.status });
  }
  const companyRef = companyId ? [{ target_object: "companies", target_record_id: companyId }] : undefined;

  const found = await attio(token, signal, "POST", "/objects/people/records/query", {
    filter: { email_addresses: { email_address: { $eq: email } } },
    limit: 1,
  });
  if (!found.ok) {
    console.error(`${source} Attio person lookup failed`, { status: found.status });
    return null;
  }
  const existing = ((found.body as { data?: PersonRecord[] } | null)?.data ?? [])[0];
  if (existing && typeof existing.id?.record_id === "string" && existing.id.record_id) {
    const personId = existing.id.record_id;
    const company = existing.values?.company;
    if (companyRef && (!Array.isArray(company) || company.length === 0)) {
      const patched = await attio(token, signal, "PATCH", `/objects/people/records/${encodeURIComponent(personId)}`, {
        data: { values: { company: companyRef } },
      });
      if (!patched.ok) console.error(`${source} Attio person update failed`, { status: patched.status });
    }
    return personId;
  }
  const created = await attio(token, signal, "PUT", "/objects/people/records?matching_attribute=email_addresses", {
    data: {
      values: {
        email_addresses: [{ email_address: email }],
        ...(companyRef ? { company: companyRef } : {}),
      },
    },
  });
  if (!created.ok) {
    console.error(`${source} Attio person create failed`, { status: created.status });
    return null;
  }
  const personId = recordIdOf(created.body);
  if (!personId) console.error(`${source} Attio person has no record id`);
  return personId;
}

/**
 * The note on the Person behind `email`, created (with the Company) when
 * missing. Never throws; logs the failing step without PII, under `source`.
 */
export async function writeAttioNote(token: string, email: string, note: AttioNote, source: string): Promise<AttioResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TOTAL_TIMEOUT_MS);
  try {
    const personId = await companyAndPerson(token, controller.signal, email, source);
    if (!personId) return "failed";
    const noted = await attio(token, controller.signal, "POST", "/notes", {
      data: {
        parent_object: "people",
        parent_record_id: personId,
        title: note.title,
        format: "plaintext",
        content: note.content,
      },
    });
    if (!noted.ok) console.error(`${source} Attio note failed`, { status: noted.status });
    return noted.ok ? "sent" : "failed";
  } finally {
    clearTimeout(timer);
  }
}
