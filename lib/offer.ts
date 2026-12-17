import { DEMO_PAGE_PATH } from "@/lib/booking";

/**
 * The public offer, in words (2026-12-15): a GTM warehouse that Pancake maintains, with a GTM
 * Brain on top, on a monthly quote. Every surface that sells Pancake reads them from here: the
 * pricing section (LpPricing), /pricing, the closing card (LpCta), the comparison tables, the
 * FAQs and the metadata. public/pricing.md, public/llms.txt and the articles are written by
 * hand: change them in the same commit.
 *
 * - No public price. Never print a number, a range or "from" for this offer, in the copy or in
 *   structured data: a quote has no Offer price, and zero is not a stand-in.
 * - "How many accounts" and "which market signals" open the conversation. Neither is a billing
 *   unit.
 * - The credit plan (lib/pricing.ts, lib/trial.ts) is the billing of the workspaces already on
 *   it. It shows in one place, the closed details at the end of /pricing (SELF_SERVE below).
 * - One offer on the site: White Glove, the managed outbound service, left it on 2026-12-16.
 */
export const PRICING_PATH = "/pricing";

export const OFFER = {
  /** the heading, in two lines */
  titleLines: ["Pricing for your", "GTM warehouse"],
  title: "Pricing for your GTM warehouse",
  lede: "Tell us how many accounts you track and which market signals you need. We’ll give you a monthly quote.",
  /** it answers the sentence over it. Without "now": the price comes after the call */
  cta: { label: "Get a quote", href: DEMO_PAGE_PATH },
  details: { label: "See pricing details", href: PRICING_PATH },
  /** what the quote covers, in /pricing's order */
  rows: [
    {
      label: "GTM warehouse",
      body: "Pancake combines your CRM, product and billing data with market signals. We keep one up-to-date history for each account.",
    },
    {
      label: "GTM Brain",
      body: "You define who fits and who to skip. When a prospect raises funding, your agent can tell you whether to reopen the deal and why.",
    },
    {
      label: "Setup and support",
      body: "Your quote spells out how much market data is included, what extra usage costs and where our team will help.",
    },
  ],
} as const;

/** The search result, the shared card and the answer an assistant can quote. */
export const OFFER_META = {
  title: "GTM warehouse pricing | Pancake",
  description:
    "Pancake maintains your GTM warehouse and Brain. Get a monthly quote based on your data volume, market data needs and setup requirements.",
} as const;

/** The offer in one line, by where the line sits. */
export const OFFER_LINES = {
  /** the price row of a comparison table */
  tableCell: "Monthly quote based on data volume and market data needs.",
  /** one sentence in an article or a page */
  sentence: "Pancake quotes a monthly price based on the data you need to maintain and the market data you use.",
  /** "How do I start?", "What does it cost?" */
  start: "Book a demo to discuss your data sources and get a quote.",
  /** the line after it, for a reader who may already be a customer */
  customer: "Already using Pancake? Check Settings → Billing for your plan.",
} as const;

/** The closing card of every page that has no closing words of its own. */
export const CLOSING = {
  title: "See Pancake in action",
  body: "Bring one account you want to understand. We’ll show you what your agent can do with its history.",
} as const;

/**
 * The credit plan's billing details, for the workspaces on it: a closed block at the end of
 * /pricing, which the Terms (§4) point to. The figures come from lib/pricing.ts, never from here.
 * Sources (pancake-cmo PR #1220): credits left at a renewal carry over, up to one month's worth;
 * nothing is charged past the balance, so searches pause; a cancelled plan keeps its access and
 * its credits to the end of the period already paid.
 */
export const SELF_SERVE = {
  /** /pricing#self-serve opens the block */
  anchor: "self-serve",
  summary: "Already on a self-serve plan? View billing details",
  intro:
    "These prices apply to self-serve workspaces that use credits for prospect research and contact lookups. The GTM warehouse is quoted separately.",
  columns: { credits: "Monthly credits", price: "Per workspace / month" },
} as const;
