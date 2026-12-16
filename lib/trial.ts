/**
 * The free trial of the self-serve credit plan (lib/pricing.ts), never of the public offer, which
 * is a monthly quote after a demo (lib/offer.ts, 2026-12-15). Only /guides/claude names it: that
 * campaign page's code is for the self-serve plan.
 *
 * The trial, as the app sells it with the credit plan (pancake-cmo ADR
 * 0078, `package-catalog.ts`: TRIAL_DURATION_DAYS = 7, TRIAL_CREDITS = 30,000,
 * the same for every level). 30,000 credits since 2026-10-21 (pancake-cmo
 * PAN-2391, #1867); 15,000 from 2026-10-13 (PR #1220); 3 days before that.
 * Unchanged since 2026-09-18: signup can begin without a card; starting the
 * trial requires one.
 */
export const TRIAL_DAYS = 7;
export const TRIAL_CREDITS = 30_000;
export const TRIAL_LABEL = `${TRIAL_DAYS}-day free trial`;
/** "30,000 credits": the trial's allowance, formatted once. */
export const TRIAL_CREDITS_LABEL = `${TRIAL_CREDITS.toLocaleString("en-US")} credits`;
