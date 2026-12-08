import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The proof that /demo's optional questions after a booking (DemoDetailsForm)
 * come from the person who asked for the call. /api/demo-request gives it with
 * the calendar, signed over the submission id and the work email;
 * /api/demo-request/details writes to Attio only for a matching one. Without
 * it, anyone could add notes on any address (the review queue that tied the
 * two together until 2026-12-07 is gone).
 *
 * DEMO_DETAILS_SECRET is the key (32 characters at least). Unset: no token is
 * given, so the page doesn't ask the questions, and the details route writes
 * nothing.
 */

function key(): string | null {
  const secret = process.env.DEMO_DETAILS_SECRET?.trim();
  return secret && secret.length >= 32 ? secret : null;
}

/** 64 hex characters, or null when DEMO_DETAILS_SECRET is unset. */
export function demoDetailsToken(id: string, email: string): string | null {
  const secret = key();
  if (!secret) return null;
  return createHmac("sha256", secret)
    .update(`pancake:demo-details-v1:${id.trim().toLowerCase()}:${email.trim().toLowerCase()}`)
    .digest("hex");
}

/** True only for the token demoDetailsToken gave for this id and email. */
export function isDemoDetailsToken(token: unknown, id: string, email: string): boolean {
  const expected = demoDetailsToken(id, email);
  if (!expected || typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return false;
  return timingSafeEqual(Buffer.from(token, "hex"), Buffer.from(expected, "hex"));
}
