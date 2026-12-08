import "server-only";

/**
 * Hands a demo request that waits for a review to the team's queue since
 * 2026-12-07: the Inbox, Pancake's internal app (DEMO_QUEUE_URL, authorized
 * with DEMO_QUEUE_SECRET). It keeps the request and posts it in the team's
 * Slack, where a "Send calendar link" button has this site email the person
 * (app/api/demo-invitation). Called by /demo (app/api/demo-request) and by the
 * White Glove pages (app/api/white-glove/demo).
 *
 *   created  kept now; `card` says whether the team's Slack shows it yet
 *   again    the same submission was kept before (a retry after a timeout):
 *            the CRM and the team already know about it
 *   failed   not kept: not configured, unreachable, refused or too slow
 *
 * Never throws. No PII in logs: the HTTP status only.
 */

const TIMEOUT_MS = 10_000;

export type DemoReviewRequest = {
  /** the visitor's submission id: the same id twice is a retry */
  id: string;
  email: string;
  /** the page the request came from */
  page: string;
  /** why it waits, in a few words */
  reason: string;
  /** the answers, one per line: "Goal: …" */
  facts: readonly string[];
};

export type QueueResult = { state: "created" | "again"; card: boolean } | { state: "failed"; card: false };

const FAILED: QueueResult = { state: "failed", card: false };

export async function queueDemoReview(request: DemoReviewRequest): Promise<QueueResult> {
  const base = process.env.DEMO_QUEUE_URL?.trim().replace(/\/+$/, "");
  const secret = process.env.DEMO_QUEUE_SECRET?.trim();
  if (!base || !secret) {
    console.error("Demo queue is not configured");
    return FAILED;
  }
  try {
    const response = await fetch(`${base}/api/demo-requests`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Demo queue refused the request", { status: response.status });
      return FAILED;
    }
    const body = (await response.json().catch(() => null)) as { ok?: unknown; created?: unknown; card?: unknown } | null;
    if (body?.ok !== true) return FAILED;
    return { state: body.created === false ? "again" : "created", card: body.card === true };
  } catch {
    console.error("Demo queue unreachable");
    return FAILED;
  }
}
