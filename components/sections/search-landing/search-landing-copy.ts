import { BENTO_TITLE, type BentoSlotId } from "@/components/sections/landing-v3/lp-bento-data";

/**
 * The words the comparison pages (GtmComparisonPage.tsx) share with the customer cards (SlProof.tsx):
 * the buttons, the film's anchor and the cards. They were the paid search pages' (2026-11-13) until
 * those left the site on 2026-12-21 (lib/retired-pages.mjs). Linted with the homepage copy
 * (scripts/homepage-lint.mjs).
 */

/** 2026-12-01 (founders): new customers start with a demo, so the primary is Book a demo (it was
 *  Start free) and "Watch demo" still plays the film on the page. */
export const SL_CTA = {
  primary: "Book a demo",
  demo: "Watch demo",
  /** the line under the buttons, here and on the comparison pages (it was the entry price) */
  note: "We’ll map your first workflow together.",
} as const;

/** The film's section name, for the "Watch the demo" anchor. */
export const SL_DEMO_ID = "demo";

/** Three of the homepage's customer cards, three companies (lp-bento-data.ts: Kinro's quote,
 *  Praxis's and Vector Legal's figures). */
export const SL_PROOF: { h2: string; slots: readonly BentoSlotId[] } = {
  h2: BENTO_TITLE,
  slots: ["quoteA", "kpiB", "kpiA"],
};
