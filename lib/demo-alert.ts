import "server-only";

import { DEMO_CALL } from "@/lib/booking";
import { demoReviewerEmails } from "@/lib/demo-reviewers";
import { rateLimit } from "@/lib/rate-limit";

/**
 * Tells the team about a demo request that waits for a review when the queue
 * cannot show it in Slack (lib/demo-queue.ts): the queue is down, or it kept
 * the request but Slack refused the card (a later pass posts it). Called by
 * /demo (app/api/demo-request) and by the White Glove pages
 * (app/api/white-glove/demo).
 *
 *   SLACK_DEMO_WEBHOOK_URL set      → a message in that webhook's channel
 *   unset, or Slack refuses it      → an email to the reviewers through SendGrid
 *   neither                         → nothing
 *
 * The message ends with the calendar link to send. A reply to the email goes
 * to the person who asked. It never throws and never changes what the visitor
 * sees by itself: the routes refuse a request that neither the queue nor this
 * alert took. No PII in logs. Plain text only, so no answer can format a message.
 */

const TIMEOUT_MS = 5000;
/** A flood of fake requests fills the queue, not the team's inbox. */
const MAX_ALERTS = 30;
const WINDOW_MS = 600_000;

export type DemoAlert = {
  email: string;
  /** why the request waits, in a few words */
  reason: string;
  /** the answers, one per line: "Goal: …" */
  facts: readonly string[];
};

export type DemoAlertResult = "slack" | "email" | "none";

/** Slack reads &, < and > as markup (links, @channel): escaped, as its docs ask. */
function slackText(lines: readonly string[]): string {
  return lines.join("\n").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function toSlack(webhook: string, lines: readonly string[]): Promise<boolean> {
  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: slackText(lines) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) console.error("Demo review alert: Slack refused", { status: response.status });
    return response.ok;
  } catch {
    console.error("Demo review alert: Slack unreachable");
    return false;
  }
}

async function toReviewers(key: string, email: string, lines: readonly string[]): Promise<boolean> {
  try {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        personalizations: [{ to: demoReviewerEmails().map((address) => ({ email: address })) }],
        from: { email: process.env.DEMO_INVITATION_FROM || "hi@pancake.ai", name: "Pancake demo requests" },
        // a reply goes straight to the person who asked
        reply_to: { email },
        subject: `Demo request to review: ${email.slice(email.lastIndexOf("@") + 1)}`,
        content: [{ type: "text/plain", value: lines.join("\n") }],
        tracking_settings: {
          click_tracking: { enable: false, enable_text: false },
          open_tracking: { enable: false },
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) console.error("Demo review alert: email refused", { status: response.status });
    return response.ok;
  } catch {
    console.error("Demo review alert: email unreachable");
    return false;
  }
}

/** Announce one request that waits for a review. Never throws. */
export async function alertDemoReview({ email, reason, facts }: DemoAlert): Promise<DemoAlertResult> {
  const webhook = process.env.SLACK_DEMO_WEBHOOK_URL?.trim();
  const key = process.env.SENDGRID_API_KEY;
  if (!webhook && !key) return "none";
  if (!rateLimit("demo-review:alert", MAX_ALERTS, WINDOW_MS).ok) return "none";
  const lines = [`New demo request: ${email}`, `Why it waits: ${reason}`, ...facts, ""];
  if (webhook && (await toSlack(webhook, [...lines, `To invite them, send them the calendar: ${DEMO_CALL.url}`]))) return "slack";
  if (key && (await toReviewers(key, email, [...lines, `To invite them, reply to this email with the calendar: ${DEMO_CALL.url}`]))) {
    return "email";
  }
  return "none";
}
