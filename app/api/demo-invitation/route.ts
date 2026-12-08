import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

import { writeAttioNote } from "@/lib/attio-demo-request";
import { sendDemoInvitation, type InvitationResult } from "@/lib/demo-invitation";
import { isEmailAddress } from "@/lib/personal-email";
import { rateLimit } from "@/lib/rate-limit";
import { isTeamEmail } from "@/lib/white-glove-demo";

/**
 * POST /api/demo-invitation: the "Send calendar link" button on a demo
 * request's card in the team's Slack (lib/demo-queue.ts). The queue calls it
 * with DEMO_QUEUE_SECRET once a teammate clicks, after claiming the request,
 * so a second click sends nothing. This route sends one email per call.
 *
 * Body: { email, page?, reviewer? }. The answer is the email's state
 * (lib/demo-invitation.ts), with a 200: sent, failed (nothing went out) or
 * unknown (it may have; never retried here). What is refused before any email
 * (secret, body, rate) is a 4xx, so the caller knows nothing went out. A sent
 * invitation adds a note on the person in Attio; team addresses (tests) none.
 */

export const runtime = "nodejs";
export const maxDuration = 30;

const BODY_MAX = 4_000;

type Answer = { ok: boolean; state?: InvitationResult["state"]; messageId?: string | null; error?: string | null };

function secretMatches(request: Request, secret: string): boolean {
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7).trim());
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

const text = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function POST(request: Request) {
  const reply = (body: Answer, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  const secret = process.env.DEMO_QUEUE_SECRET?.trim();
  if (!secret) return reply({ ok: false, error: "DEMO_QUEUE_SECRET is not set on the website" }, 403);
  if (!secretMatches(request, secret)) return reply({ ok: false, error: "Not allowed." }, 401);
  const raw = await request.text();
  if (raw.length > BODY_MAX) return reply({ ok: false, error: "Request too large." }, 413);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: "Invalid request." }, 400);
  }
  const email = text(body.email, 200).toLowerCase();
  if (!isEmailAddress(email)) return reply({ ok: false, error: "Invalid email." }, 400);
  const page = text(body.page, 200);
  const from = /^https:\/\/[a-z0-9.-]+(\/[^\s<>]*)?$/i.test(page) ? page : null;
  const reviewer = text(body.reviewer, 80) || "the team";
  // A stuck button or a loop cannot turn into a mailing.
  if (!rateLimit("demo-invitation", 60, 600_000).ok) return reply({ ok: false, error: "Too many invitations. Try again in a few minutes." }, 429);

  const sent = await sendDemoInvitation(email, from);
  const token = process.env.ATTIO_API_KEY;
  if (sent.state === "sent" && token && !isTeamEmail(email)) {
    const lines = [
      `The team sent the link to book a demo call with François, by email from ${process.env.DEMO_INVITATION_FROM || "hi@pancake.ai"} (a reply goes to François).`,
      `Approved in Slack by: ${reviewer}`,
      ...(from ? [`Request from: ${from}`] : []),
      `Sent: ${new Date().toISOString()}`,
    ];
    await writeAttioNote(token, email, { title: "Demo invitation sent", content: lines.join("\n") }, "Demo invitation");
  }
  return reply({ ok: sent.state === "sent", state: sent.state, messageId: sent.messageId, error: sent.error });
}
