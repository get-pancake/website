import { DEMO_CALL, DEMO_PAGE_PATH } from "@/lib/booking";

/** Public GTM warehouse plans. Keep public/pricing.md, public/llms.txt and
 * article references in sync. Existing research plans live in lib/pricing.ts. */
export const PRICING_PATH = "/pricing";

const usage = "$0.001";
const growth = "$995";
const included = "1,250,000 credits";
const extra = "$0.0008";

const paygSources = "Up to 3 data sources";
const growthSources = "Up to 10 data sources";

/** What the three plans share: said once, under them. */
export const WAREHOUSE_FEATURES = [
  { name: "Unlimited seats", line: "Your whole team, at no extra cost." },
  { name: "Access to market data", line: "Job posts, funding, job changes and company news." },
  { name: "Unlimited identity resolution", line: "One record per company, one per person." },
  { name: "No limit on automated Plays", line: "Jobs your agents repeat on your schedule." },
  { name: "API and MCP access", line: "Claude, ChatGPT, Codex and any agent with MCP." },
] as const;

export const WAREHOUSE_PLANS = [
  {
    name: "Pay as you go",
    description: "Perfect to get started",
    price: usage,
    unit: "per credit",
    note: "No monthly subscription",
    action: "Book a demo",
    details: [paygSources, "Standard connectors", "$1 per 1,000 credits", "Credits valid for 12 months"],
    style: "standard",
  },
  {
    name: "Growth",
    description: "Scale your GTM infrastructure",
    price: growth,
    unit: "per month",
    // $995 buys 995,000 credits at the pay as you go rate
    note: "Cheaper from 1 million credits a month",
    action: "Book a demo",
    details: [growthSources, "Custom connectors", `${included} per month`, `${extra} per extra credit`],
    style: "growth",
  },
  {
    name: "Enterprise",
    description: "Create a self-driving GTM factory",
    price: "Custom",
    unit: "",
    note: "Priced on your volume",
    action: "Talk to sales",
    details: ["Custom source limit", "Connectors by agreement", "Volume-based credit rates", "Custom support terms"],
    style: "enterprise",
  },
] as const;

/** A separately quoted service, independent of the software plan. */
export const ENGINEERING_SERVICE = {
  label: "Optional service",
  name: "Forward deployed GTM engineer",
  description: "We set up custom agents on top of your GTM warehouse that drive revenue",
  action: "Request a custom quote",
} as const;

export const OFFER = {
  /** The pricing block's title (LpPricing), over the sentence below. The three plans are on /pricing. */
  homeTitle: "Pricing for your GTM warehouse",
  lede: "Pay as you go, or save on credits with Growth.",
  title: "GTM warehouse pricing",
  cta: { label: "Book a demo", href: DEMO_PAGE_PATH },
  details: { label: "Compare plans", href: PRICING_PATH },
  /** Over what the three plans share (Included.tsx). */
  access: "Every plan includes the GTM warehouse and Brain",
  /** The three cards on the search landing page. */
  rows: [
    {
      label: "Pay as you go",
      body: `${paygSources} with standard connectors. Pay ${usage} per credit with no monthly subscription.`,
    },
    {
      label: "Growth",
      body: `${growthSources} with custom connectors. Get ${included} for ${growth} a month, then pay ${extra} per extra credit.`,
    },
    {
      label: "Enterprise",
      body: "Agree on source limits, connectors, credit rates and support with our sales team.",
    },
  ],
  questions: [
    {
      label: "What uses credits?",
      body: "Agents use credits to research accounts, enrich contacts and check for signals. You can run as many automated Plays as you need. We can estimate monthly usage in a demo using one of your Plays.",
    },
    {
      label: "Do credits roll over?",
      body: "Pay as you go credits last 12 months from purchase. On Growth, the balance resets each month and unused credits expire at renewal.",
    },
    {
      label: "Can Pancake set up agents for us?",
      body: "You can set up agents yourself on any plan. If you want a Pancake engineer to set them up for you, we’ll quote that work separately based on the agents and data sources you need.",
    },
  ],
} as const;

export const OFFER_META = {
  title: "GTM warehouse pricing | Pancake",
  description:
    `Pay ${usage} per credit, choose Growth at ${growth} a month or request Enterprise pricing. Optional setup for custom agents is quoted separately.`,
} as const;

export const OFFER_LINES = {
  tableCell: `${usage} per credit, Growth at ${growth}/month or custom Enterprise pricing.`,
  sentence: `Pancake offers Pay as you go at ${usage} per credit, Growth at ${growth} a month and custom Enterprise pricing.`,
  start: "Book a demo to find the right plan.",
  customer: "Already using Pancake? Check Settings → Billing for your plan.",
} as const;

/** The closing card of every page that has no closing words of its own. */
export const CLOSING = {
  title: "See Pancake in action",
  /** The homepage's closing card (2026-12-21): what the price covers, over how you pay (OFFER.lede)
      and the two buttons. */
  homeTitle: "The whole stack on one bill",
  body: "Bring one account you want to understand. We’ll show you what your agent can do with its history.",
  /** One line under Book a demo, the demo page's own words. It holds for everyone who books,
      whoever opens the calendar at once and whoever waits for it (docs/demo-policy.md). */
  note: `${DEMO_CALL.minutes} minutes with François, our co-founder.`,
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
