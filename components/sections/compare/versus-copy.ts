import type { CompareQuestion, PancakeCell } from "@/components/sections/compare/CompareBlocks";
import type { Part } from "@/components/sections/compare/VersusPage";
import { OFFER_LINES, PRICING_PATH } from "@/lib/offer";

/**
 * What the page of each tool says of Pancake, in the same words on every page. The other tool's side stays on
 * its own page, with its sources. The two examples are those of the launch film.
 */

/** the people who know you and don't pay yet: 12 of them in the film */
export const WARM: readonly Part[] = [
  { fact: "Came to your meetup", from: "luma" },
  { fact: "Uses you every week", from: "posthog" },
  { fact: "Doesn’t pay yet", from: "stripe" },
];
/** the deal that comes back with a new hire */
export const REOPENED: readonly Part[] = [
  { fact: "Said no in the spring", from: "hubspot" },
  { fact: "Just hired someone new", from: "changes" },
  { fact: "Used you at their last job", from: "posthog" },
];

/** Pancake's column of the table */
export const PANCAKE = {
  talk: { text: "Knowing who to talk to now" },
  write: { text: "Knowing who to write to, and why" },
  start: { text: "Your CRM, product, billing and events" },
  data: { text: "50+ data providers, on the same bill" },
  remembers: { text: "Deals, logins, invoices, calls and events" },
  agents: { text: "Claude, ChatGPT, Codex or your own" },
  home: { text: "With us, or in your own BigQuery" },
  seats: { text: "Unlimited, on every plan" },
  price: { text: OFFER_LINES.tableCell, link: { href: PRICING_PATH, label: "See pricing" } },
} satisfies Record<string, PancakeCell>;

/** An assistant quotes an answer alone: each one says what both are. */
export const difference = (tool: string, theirs: string): CompareQuestion => ({
  q: `What is the difference between ${tool} and Pancake?`,
  a: `${theirs} Pancake is a GTM data warehouse. It connects your CRM, product, billing, calls and events, matches the records and adds market data from 50+ data providers, so your AI agent can tell you who to talk to and why.`,
});
export const prices = (theirs: string): CompareQuestion => ({ q: "How do the prices compare?", a: `As of December 2026, ${theirs} ${OFFER_LINES.sentence}` });
