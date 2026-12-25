import type { CompareRow } from "@/components/sections/compare/CompareBlocks";
import type { Row } from "@/components/sections/warehouse/Rows";
import { OFFER_LINES, PRICING_PATH } from "@/lib/offer";

/**
 * /compare, "Build vs. buy" (2026-12-21: the page answers the two questions every buyer asks before
 * the list of tools): can Claude do it with one connector per tool, and can we build our own database.
 * One idea a block, each with its picture (warehouse/Rows.tsx); the longer answers are in the FAQ, which an
 * assistant quotes word for word: each one has to stand on its own, with the names in it.
 */
export const COMPARE_HUB = {
  name: "Build vs. buy",
  h1: "The warehouse your agents need, already built",
  lede: "Pancake connects your tools, matches the records and keeps them fresh. Your agents only have to ask.",
  demo: "Book a demo",
  table: "Side by side",
};

/** against one connector per tool: the picture is compare/one-warehouse.ts */
export const COMPARE_CONNECTORS = {
  h2: "Ask twice, get two answers",
  line: "With one connector per tool, Claude takes a different route each time.",
};

export const COMPARE_ROWS: readonly Row[] = [
  {
    id: "cmp-match",
    title: "Match a company once",
    line: "Deals, logins, calls and news land on one account. Your agent stops guessing who is who.",
    picture: "truth",
    ground: "yellow",
  },
  {
    id: "cmp-history",
    title: "Keep what happened last year",
    line: "They came to your event, then changed company. Your agent still knows them.",
    picture: "story",
    ground: "pink",
  },
  // against a database of their own
  {
    id: "cmp-build",
    title: "Building it is the easy part",
    line: "Then a sync fails, a field is renamed and your numbers are two weeks late. Pancake keeps it running for you.",
    picture: "kitchen",
    ground: "blue",
  },
];

export const COMPARE_TABLE: { h2: string; others: readonly string[]; rows: readonly CompareRow[] } = {
  h2: "Three ways to feed your agent",
  others: ["Claude + connectors", "Your own database"],
  rows: [
    { feature: "One company, one record", others: ["Guessed in each chat", "You write the rules"], pancake: { text: "Matched for you" } },
    { feature: "Last year’s history", others: ["What each tool kept", "From the day you built it"], pancake: { text: "Every touchpoint" } },
    { feature: "Job posts, funding, news", others: ["One connector each", "One contract each"], pancake: { text: "50+ data providers" } },
    { feature: "When a tool changes", others: ["You wait for a fix", "Your engineers fix it"], pancake: { text: "Pancake fixes it" } },
    { feature: "What you pay for", others: ["Your AI plan", "Engineers and vendors"], pancake: { text: "Credits.", link: { href: PRICING_PATH, label: "See pricing" } } },
  ],
};

/** also on /claude (guide-copy.ts) */
const TOOLS = {
  q: "Which tools does Pancake connect to?",
  a: "HubSpot, Salesforce, Attio, Pipedrive and other CRMs. Gong, Fireflies and Granola for calls, Stripe for billing, PostHog, Amplitude and Google Analytics for product. Intercom, Slack, Notion, Luma and more, plus your own source.",
};

export const COMPARE_FAQ = {
  tools: TOOLS,
  h2: "Questions we get on every call",
  items: [
    {
      q: "Can I do this with Claude and several MCP servers?",
      a: "For a question on one tool, yes. Across tools, Claude has to match the records itself and read every tool again for each question, so two people can get two answers. Pancake matches the records once and keeps the history. Claude reads it through one MCP server.",
    },
    {
      q: "Can I build my own GTM data warehouse with Supabase or BigQuery?",
      a: "Yes, if you have engineers to keep it running. You write the sync for each tool, the rules that match companies and people, and you sign with each market data vendor. Pancake does that work, so your team spends its time on accounts.",
    },
    {
      q: "Can Pancake work with the warehouse we already have?",
      a: "Yes. Pancake reads BigQuery, Snowflake, Postgres and Supabase like any other source. It can also run inside your own BigQuery, Snowflake or Supabase.",
    },
    {
      q: "Do we have to change our CRM or our agent?",
      a: "No. Your CRM, your outreach tools and your agent stay. You add one connector to Claude, ChatGPT or Codex, sign in with your browser and ask. There is no API key.",
    },
    TOOLS,
    { q: "How much does Pancake cost?", a: `${OFFER_LINES.sentence} ${OFFER_LINES.start}` },
  ],
};

export const COMPARE_TOOLS = {
  h2: "Pancake next to the tools you know",
};

export const COMPARE_CLOSING = {
  title: "Bring a question Claude can’t answer",
  body: "We’ll show you the data it was missing.",
};

/** the page of each tool (comparison/GtmComparisonPage.tsx): what is the same on all of them */
export const COMPARE_TOOL = {
  fits: "Where each tool fits",
  table: (tool: string) => `${tool} and Pancake, side by side`,
  /** the two rows of this page that hold next to any tool */
  rows: COMPARE_ROWS.slice(0, 2),
  faq: "Questions GTM teams ask",
  closing: { title: "See it with your stack", body: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it." },
};

export const COMPARE_META = {
  title: "Build vs. buy a GTM data warehouse | Pancake",
  ogTitle: "Build vs. buy your GTM data warehouse",
  description: "Claude with one MCP server per tool, a database of your own, or Pancake: who matches the records, keeps the history and gives your team one answer.",
  crumbs: { home: "Pancake", page: "Build vs. buy" },
};
