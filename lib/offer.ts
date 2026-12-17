import { DEMO_PAGE_PATH } from "@/lib/booking";

/** Public GTM warehouse plans. Keep public/pricing.md, public/llms.txt and
 * article references in sync. Existing research plans live in lib/pricing.ts. */
export const PRICING_PATH = "/pricing";

const usage = "$0.001";
const growth = "$995";
const whiteglove = "$3,000";
const included = "1,250,000 credits";
const extra = "$0.0008";
const allowance = `${included} each month`;
const overage = `${extra} per additional credit`;

export const WAREHOUSE_PLANS = [
  {
    name: "Pay as you go",
    audience: "For teams testing their first Play",
    price: usage,
    unit: "per credit",
    description: "Buy credits whenever you need them. No monthly subscription.",
    details: ["$1 per 1,000 credits", "Credits last 12 months"],
    action: "Book a demo",
  },
  {
    name: "Growth",
    audience: "For teams running daily Plays",
    price: growth,
    unit: "per month",
    description: "Save on credits when you use more than 995,000 a month.",
    details: [allowance, overage],
    action: "Book a demo",
  },
  {
    name: "Whiteglove",
    audience: "For teams without a GTM engineer",
    featured: true,
    price: whiteglove,
    unit: "per month",
    description: "We build all your GTM agents and apps for you on top of your warehouse.",
    details: ["Growth included", allowance, overage],
    action: "Talk to sales",
  },
  {
    name: "Enterprise",
    audience: "For companies with multiple teams",
    price: "Custom",
    unit: "",
    description: "We tailor the plan to your data sources and usage across teams.",
    details: ["Custom credit volume and rates", "Setup and support scoped with you"],
    action: "Talk to sales",
  },
] as const;

export const OFFER = {
  titleLines: ["Pricing for your", "GTM warehouse"],
  title: "Pricing for your GTM warehouse",
  lede: "Pay as you go, save on credits with Growth, or let us build your GTM agents and apps with Whiteglove.",
  cta: { label: "Book a demo", href: DEMO_PAGE_PATH },
  details: { label: "Compare all four plans", href: PRICING_PATH },
  access: "Every plan includes the warehouse, GTM Brain, connectors, API and MCP access. No seat fees.",
  parity: "No limits on identity resolution or automated Plays. Usage consumes credits.",
  /** The three cards on the search landing page. */
  rows: [
    {
      label: "Pay as you go",
      body: `Pay ${usage} per credit. Get the full GTM warehouse and Brain without a monthly subscription.`,
    },
    {
      label: "Growth",
      body: `Get ${included} for ${growth} a month. Each additional credit costs ${extra}.`,
    },
    {
      label: "Whiteglove and Enterprise",
      body: `For ${whiteglove} a month, we include Growth and build your GTM agents and apps. Enterprise pricing is custom.`,
    },
  ],
  questions: [
    {
      label: "What uses credits?",
      body: "Agents use credits to research accounts, enrich contacts and check for signals. Bring a typical Play to your demo. We’ll estimate credits per run and multiply by how often you run it.",
    },
    {
      label: "When does Growth save me money?",
      body: `Above 995,000 credits a month. For example, if you run a Play 20 times a month, Growth costs less when you average more than 49,750 credits per run. At ${included}, you’d pay $1,250 on Pay as you go or ${growth} on Growth. You save $255 that month.`,
    },
    {
      label: "Do credits roll over?",
      body: "Pay as you go credits last 12 months from purchase. Growth and Whiteglove start each month with a fresh allowance. Unused monthly credits expire at renewal.",
    },
    {
      label: "What will you build with Whiteglove?",
      body: `For example, we can build an agent that flags a new funding round at a stalled account and an app that shows your reps the account history and who to contact. The ${whiteglove} monthly price includes Growth. Extra usage costs ${extra} per credit.`,
    },
  ],
} as const;

export const OFFER_META = {
  title: "GTM warehouse pricing | Pancake",
  description:
    `Pay ${usage} per credit or choose Growth at ${growth} a month. With Whiteglove at ${whiteglove} a month, we build your GTM agents and apps. Enterprise pricing is custom.`,
} as const;

export const OFFER_LINES = {
  tableCell: `${usage} per credit, Growth at ${growth}/month, Whiteglove at ${whiteglove}/month or custom Enterprise pricing.`,
  sentence: `Pancake offers Pay as you go at ${usage} per credit, Growth at ${growth} a month, Whiteglove at ${whiteglove} a month and custom Enterprise pricing.`,
  start: "Book a demo to find the right plan.",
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
  summary: "Already on a legacy research plan? View billing details",
  intro:
    "These rates apply only to existing workspaces on legacy prospect research and contact lookup plans. The GTM warehouse plans above have separate rates.",
  columns: { credits: "Monthly credits", price: "Per workspace / month" },
} as const;
