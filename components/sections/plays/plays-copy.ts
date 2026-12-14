// components/sections/plays/plays-copy.ts — every fixed string of /plays (the example-Plays gallery).
// The example requests themselves are not here: they are the 120 approved /for prompts
// (lib/verticals/data/*.ts demo.prompts), read through plays-data.ts and shown verbatim.
//
// Copy rules this file follows (audit plan 3.7, 2026-10-07): the outreach platform is never
// named and its steps are never listed (validate.ts PLATFORM / SEQUENCE); "Play" and
// "sequence", never "campaign"; no "You approve every lead" (founder 2026-10-30: "kill this"); the price is "from $99 a month per
// workspace" (the credit plan, lib/pricing.ts); nothing promises results; no email outreach, CRM sync, website visitors or
// calls (a lead's phone number and a one-way CRM export are real since October 2026); landing-voice budgets (headline ≤ 8 words, body ≤ 35 words).
// "More ways" (2026-10-07, founder: anything that exists in the app's code can be pitched, even
// if it is not switched on — D27): funding rounds, lookalikes, role match, web evidence and one
// post's reactions are in pancake-cmo's lead finders (Dealroom/Coresignal, Ocean.io, Coresignal
// personas, Linkup, post reactors) but no /for prompt uses them yet, so they get their own set.

import { OG_IMAGE_ALT } from "@/lib/social-meta";
import type { SignalKind } from "@/lib/verticals/types";

export const PLAYS_PATH = "/plays";

/* ─── head ──────────────────────────────────────────────────────────────────── */

const PLAYS_EXAMPLES = (n: number) => (n === 1 ? "example" : "examples");

export const PLAYS_HEAD = {
  eyebrow: "Example Plays",
  h1: "What changed across your accounts?",
  lede: "Save a question as a View. A Play checks it on your schedule and reports what changed.",
  /** The caps label over the jump links (one per group, then "More ways"). */
  jumpLabel: "Explore market signals for prospecting",
  /** A group's count ("38 examples"); the jump links show the number and read the word. */
  count: (n: number) => `${n} ${PLAYS_EXAMPLES(n)}`,
  examples: (n: number) => PLAYS_EXAMPLES(n),
};

/* ─── groups: one per signal kind, in app order (vx-copy SIGNAL_GROUPS) ─────── */

export const PLAYS_GROUPS: Record<SignalKind, { title: string; line: string }> = {
  keyword: {
    title: "People posting about a topic.",
    line: "Name the topics your buyers post about. Pancake finds the people writing about them.",
  },
  competitor: {
    title: "People engaging with your rivals.",
    line: "Name your competitors. Pancake finds the people engaging with their posts.",
  },
  influencer: {
    title: "People engaging with experts.",
    line: "Name the voices your market listens to. Pancake finds the people engaging with their posts.",
  },
  own_brand: {
    title: "People engaging with your posts.",
    line: "Add your own profile or company page. Pancake turns the people engaging with your posts into leads.",
  },
  hiring: {
    title: "Companies hiring a role.",
    line: "Name a role. Pancake finds companies with open job posts for it, then the people you sell to there.",
  },
  stack: {
    title: "Companies using a tool.",
    line: "Name a tool. Pancake finds companies whose job posts ask for it, then the people you sell to there.",
  },
};

/** Examples shown per group before the "Show more" disclosure (3 rows of 2 on desktop). */
export const PLAYS_VISIBLE = 6;

export const PLAYS_MORE = {
  show: (n: number) => `Show ${n} more`,
  hide: "Show fewer",
};

/* ─── More ways (what the app's lead finders do that no /for prompt shows yet) ── */

export type PlaysWay = {
  /** Kit badge text (neutral tone: these are not the six signal kinds). ≤ 3 words. */
  label: string;
  /** Card title, ≤ 32 chars (the signal-card budget). */
  title: string;
  /** One sentence, ≤ 110 chars. */
  body: string;
  /** An example request in the /for prompt style: first person, US, ≤ 96 chars. Invented names. */
  example: string;
  /** Anchor id (ItemList JSON-LD points here). */
  id: string;
};

export const ACCOUNT_EXAMPLES: PlaysWay[] = [
  {
    id: "seat-usage",
    label: "Expansion",
    title: "Who needs more seats?",
    body: "Match product activity to plan limits. Show the account owner how many seats each customer has left.",
    example: "Which customers are using at least 95% of their seats? Show me who crossed that line this week.",
  },
  {
    id: "renewal-risk",
    label: "Retention",
    title: "Whose usage is falling?",
    body: "Bring renewal dates and product usage together. Check the change against each customer’s usual activity.",
    example: "Which accounts renew next month and had fewer active users this month than last month?",
  },
  {
    id: "past-buyers",
    label: "Sales",
    title: "Where did our buyers go?",
    body: "Match new hires to the people behind past deals. Keep each person’s history when they change jobs.",
    example: "Which companies in our market hired a past buyer? Show me the last deal and the new role.",
  },
];

export const PLAYS_WAYS = {
  id: "more-ways",
  eyebrow: "Also in Plays",
  /** The jump link's badge in the head. */
  jump: "More ways",
  h2: "More signals for your market map.",
  lede: "Add funding, roles or web research to the accounts you track.",
  exampleLabel: "Example",
  cards: [
    {
      id: "way-funding",
      label: "Funding",
      title: "Companies with fresh funding.",
      body: "Pancake finds companies with a recent funding round, then the people you sell to there.",
      example: "We set up finance teams. Find the CEOs of US software startups that recently raised a round.",
    },
    {
      id: "way-lookalikes",
      label: "Lookalikes",
      title: "Companies like one you name.",
      body: "Name your best customer. Pancake finds companies that look like it, then the people you sell to.",
      example: "Our best customer is Tarnwick Freight. Find US companies like it and their heads of operations.",
    },
    {
      id: "way-role",
      label: "Role match",
      title: "People by role and company.",
      body: "Pick a role, an industry, a company size and a location. Pancake finds the people who match.",
      example: "Find heads of operations at US logistics companies with 50 to 500 people.",
    },
    {
      id: "way-web",
      label: "Web evidence",
      title: "Facts from the web, with links.",
      body: "Ask about anything a company says online. Pancake checks the web and links the source for each one.",
      example: "Find US hotel groups that publish a sustainability report. Link each report.",
    },
    {
      id: "way-post",
      label: "One post",
      title: "People who reacted to one post.",
      body: "Paste a post’s link. Pancake turns the people who reacted into leads that fit your ICP.",
      example: "This post on SOC 2 audits took off. Find the US CTOs who reacted to it.",
    },
  ] satisfies PlaysWay[],
  foot: "Whatever the source, Pancake checks every lead against your ICP and tells you why it fits.",
};

/* ─── FAQ (visible <details> + the FAQPage JSON-LD, verbatim) ──────────────── */

export const PLAYS_FAQ = {
  eyebrow: "FAQ",
  h2: "Questions about Plays.",
  items: [
    {
      q: "What is a Play?",
      a: "A View saves a question about your data. A Play refreshes the result on your schedule and reports changes since the previous run.",
    },
    {
      q: "Which data do I need?",
      a: "Start with one question. For seat usage, connect product activity and plan limits. For a job change, use deal history and current roles.",
    },
    {
      q: "Can I use a Play for prospecting?",
      a: "Yes. Define your market, choose the signals you want to track and review the people who match. Searches use credits from your workspace.",
    },
    {
      q: "Does a Play contact customers?",
      a: "A saved View and a scheduled refresh work on their own. Your team can review changes, export selected contacts or set up a separate follow-up workflow.",
    },
    {
      q: "Can I use my AI agent?",
      a: "Yes. Connect Claude, Claude Code, ChatGPT or Codex to your Pancake workspace. Your agent can query the same account history your team sees in the app.",
    },
  ],
};

export const PLAYS_CTA = {
  title: "Bring one question.",
  body: ["We’ll show you the data behind the answer.", "From $99 a month per workspace."] as [string, string],
};

export const PLAYS_META = {
  title: "Example Plays · Pancake",
  ogTitle: "Example Plays · Pancake",
  /** n = example prompts, m = /for audiences they come from (both counted from the registry).
   *  "kinds of B2B business", not "industries": several audiences are roles (2026-10-07). */
  description: (n: number, m: number) =>
    `Track seat usage, renewal risk and buyer moves with Pancake. Explore ${n} prospecting examples across ${m} types of B2B business.`,
  /** Every page on the shared card describes the text in that image (audit plan 8.4). */
  ogImageAlt: OG_IMAGE_ALT,
  /** The X account the footer and the Organization sameAs link to. */
  xHandle: "@pancakegtm",
  crumbs: { home: "Home", page: "Example Plays" },
};
