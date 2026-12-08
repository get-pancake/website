import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The proof that /demo's optional questions after a booking (DemoDetailsForm)
 * come from the person who asked for the call. /api/demo-request gives it with
 * the calendar, signed over the time it was given, the submission id and the
 * work email; /api/demo-request/details writes to Attio only for a matching
 * one, given less than a day before. Without it, anyone could add notes on any
 * address (the review queue that tied the two together until 2026-12-07 is
 * gone).
 *
 * DEMO_DETAILS_SECRET is the key (32 characters at least). Unset: no token is
 * given, so the page doesn't ask the questions, and the details route writes
 * nothing.
 */

/** The questions show right after the booking: a day is plenty. */
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
/** A token is never given ahead of the server's clock; a minute of slack. */
const CLOCK_SLACK_MS = 60 * 1000;

function key(): string | null {
  const secret = process.env.DEMO_DETAILS_SECRET?.trim();
  return secret && secret.length >= 32 ? secret : null;
}

function sign(secret: string, issuedAt: number, id: string, email: string): string {
  return createHmac("sha256", secret)
    .update(`pancake:demo-details-v1:${issuedAt}:${id.trim().toLowerCase()}:${email.trim().toLowerCase()}`)
    .digest("hex");
}

/** "<ms timestamp>.<64 hex characters>", or null when DEMO_DETAILS_SECRET is unset. */
export function demoDetailsToken(id: string, email: string, now: number = Date.now()): string | null {
  const secret = key();
  if (!secret) return null;
  return `${now}.${sign(secret, now, id, email)}`;
}

/** True only for a token demoDetailsToken gave for this id and email, less than a day ago. */
export function isDemoDetailsToken(token: unknown, id: string, email: string, now: number = Date.now()): boolean {
  const secret = key();
  if (!secret || typeof token !== "string") return false;
  const match = /^(\d{13})\.([a-f0-9]{64})$/.exec(token);
  if (!match) return false;
  const issuedAt = Number(match[1]);
  if (now - issuedAt > TOKEN_TTL_MS || issuedAt - now > CLOCK_SLACK_MS) return false;
  return timingSafeEqual(Buffer.from(match[2], "hex"), Buffer.from(sign(secret, issuedAt, id, email), "hex"));
}
