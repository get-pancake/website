/**
 * The public offer, in the main website's words (lib/offer.ts on main,
 * 2026-12-15), cut to what this page shows: a GTM warehouse that Pancake
 * maintains, on a monthly quote. Change both together.
 *
 * - Never print a price, a range or "from" here, and never a trial: new
 *   customers start with a demo (founders, 2026-12-01).
 * - White Glove is a separate paid service with its own price and term
 *   (lib/white-glove/copy.ts).
 */

import { SITE_ORIGIN } from "./origins.mjs";

/** The main website's demo form: the one way forward on this page. */
export const DEMO_URL = `${SITE_ORIGIN}/demo`;
export const DEMO_LABEL = "Book a demo";

export const OFFER = {
  titleLines: ["Pricing for your", "GTM warehouse"],
  lede: "Tell us how many accounts you track and which market signals you need. We’ll give you a monthly quote.",
  details: { label: "See pricing details", href: `${SITE_ORIGIN}/pricing` },
} as const;

/** The hero's card: the main website's closing words. */
export const CLOSING = {
  title: "See Pancake in action",
  body: "Bring one account you want to understand. We’ll show you what your agent can do with its history.",
} as const;
