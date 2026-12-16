/**
 * The credit plan of the self-serve workspaces already on it, in numbers (2026-12-15). It is NOT
 * the public offer: that one is a monthly quote (lib/offer.ts). /pricing shows these figures in its
 * closed billing block only (SelfServeBilling), where the Terms (§4) send customers.
 *
 * One plan, five levels of monthly credits
 * (pancake-cmo ADR 0078 as amended 2026-10-12, PR #1220). Every figure mirrors
 * `packages/backend/billing/src/domain/package-catalog.ts`, which is what
 * Stripe charges: change both together, never one.
 *
 * - Every level is the same product: whole team, every Play, one sending
 *   account. Only the monthly credits change.
 * - `key` is the app's tier id.
 *
 * Credits are never shown as dollars (the app's rule, `credits/copy.ts`), and
 * never as a count of leads: a search costs what its research took.
 */
export const CREDIT_LEVELS = [
  { key: "tier_1", credits: 60_000, dollars: 99 },
  { key: "tier_2", credits: 120_000, dollars: 189 },
  { key: "tier_3", credits: 240_000, dollars: 359 },
  { key: "tier_4", credits: 480_000, dollars: 679 },
  { key: "tier_5", credits: 960_000, dollars: 1_299 },
] as const;

export type CreditLevel = (typeof CREDIT_LEVELS)[number];

/** The first level. Only the campaign page with the self-serve code names its price. */
export const BASE_LEVEL = CREDIT_LEVELS[0];

/** One work email found (`work_email` in the app's task catalogue). Nothing
 *  is charged when none is found. */
export const WORK_EMAIL_CREDITS = 50;
/** One phone number found (`phone` in the app's task catalogue, pancake-cmo PAN-2280, since
 *  2026-10-28): ten times a work email. Nothing is charged when none is found. */
export const PHONE_CREDITS = 500;
/** One sending account is in every level; each extra one is a monthly licence. */
export const EXTRA_SENDER_DOLLARS = 39;

/** "60,000": always en-US, so the server and the browser print the same. */
export const formatCredits = (credits: number) => credits.toLocaleString("en-US");
/** "$1,299" */
export const formatDollars = (dollars: number) => `$${dollars.toLocaleString("en-US")}`;
