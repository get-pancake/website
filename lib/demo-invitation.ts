import "server-only";

import { DEMO_CALL } from "@/lib/booking";

/**
 * The email that invites someone the team approved to book the demo call
 * (DEMO_CALL in lib/booking.ts). Sent when a teammate clicks "Send calendar
 * link" on the request's card in Slack (app/api/demo-invitation). The link is
 * the calendar itself, with the email filled in: the call is public, so no
 * token guards it (the /demo/book/<token> links of older invitations still
 * open it).
 *
 *   sent     SendGrid accepted it (202): accepted, not yet delivered
 *   failed   SendGrid refused it (4xx), or no key: nothing went out
 *   unknown  no answer, or a 5xx: it may have gone out. Never retried here
 *
 * Plain text and HTML; open and click tracking off, so the link stays the
 * calendar's own address. No PII in logs.
 */

const TIMEOUT_MS = 15_000;

export type InvitationState = "sent" | "failed" | "unknown";
export type InvitationResult = { state: InvitationState; messageId: string | null; error: string | null };

function html(s: string) {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

/**
 * The demo call with the email filled in, and a line for the team in the
 * event's one question ("what would help prepare"): where the request came from.
 * Pure.
 */
export function invitationLink(email: string, page?: string | null): string {
  const url = new URL(DEMO_CALL.url);
  url.searchParams.set("email", email);
  const from = page ? page.replace(/^https:\/\//, "").replace(/\/$/, "") : "pancake.ai";
  url.searchParams.set(DEMO_CALL.answerParam, `Invited after a request on ${from}.`);
  return url.toString();
}

/** One invitation, through SendGrid. Never throws. */
export async function sendDemoInvitation(email: string, page?: string | null): Promise<InvitationResult> {
  const key = process.env.SENDGRID_API_KEY;
  if (!key) return { state: "failed", messageId: null, error: "SENDGRID_API_KEY is not set on the website" };
  const link = invitationLink(email, page);
  const intro = "Thanks for telling us about your team. We’d like to walk through your GTM goals and how Pancake can help.";
  const text = `Hi there,\n\n${intro}\n\nChoose a time here: ${link}\n\nThanks,\nThe Pancake team`;
  try {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
      body: JSON.stringify({
        personalizations: [{ to: [{ email }] }],
        from: { email: process.env.DEMO_INVITATION_FROM || "hi@pancake.ai", name: "Pancake" },
        reply_to: { email: "francois@pancake.ai", name: "François" },
        subject: "Your Pancake demo invitation",
        content: [
          { type: "text/plain", value: text },
          {
            type: "text/html",
            value: `<p>Hi there,</p><p>${html(intro)}</p><p><a href="${html(link)}">Choose a time for your demo</a></p><p>Thanks,<br>The Pancake team</p>`,
          },
        ],
        tracking_settings: {
          click_tracking: { enable: false, enable_text: false },
          open_tracking: { enable: false },
        },
      }),
    });
    const messageId = response.headers.get("x-message-id");
    if (response.status === 202) return { state: "sent", messageId, error: null };
    if (response.status >= 500) {
      console.error("Demo invitation: SendGrid failed", { status: response.status });
      return { state: "unknown", messageId, error: `SendGrid answered HTTP ${response.status}` };
    }
    console.error("Demo invitation: SendGrid refused", { status: response.status });
    return { state: "failed", messageId: null, error: `SendGrid refused the email (HTTP ${response.status})` };
  } catch {
    console.error("Demo invitation: SendGrid did not answer");
    return { state: "unknown", messageId: null, error: "SendGrid did not answer" };
  }
}
