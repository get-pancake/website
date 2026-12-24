import type { Metadata } from "next";

import { VersusPage, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { comparisonViewport, PANCAKE_PRICE } from "@/components/sections/comparison/GtmComparisonPage";
import { OFFER_LINES } from "@/lib/offer";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// 2026-12-24 (founder: compare with Clay Audiences, Clay's own data layer, and not with its tables).
// Clay facts read that day on its own pages:
// - sources (docs/audiences, "You can import data from"): Salesforce, HubSpot, Microsoft Dynamics 365,
//   Snowflake, BigQuery, Databricks, Gong, CSV, Clay tables, Clay's people and companies database. Another
//   tool goes through a Clay table (docs/audiences-faqs-and-best-practices, "What if my integration isn't
//   supported yet?") or a warehouse;
// - matching: automatic on a profile URL and email, then one alias field you pick a source, matched exactly;
// - plans (clay.com/pricing): Audiences on every paid plan, CRM and warehouse syncs from Growth, $495 a
//   month (the card shows $446, billed annually), once a day and up to 250,000 records;
// - reps asking about their accounts from Claude or ChatGPT: "an Enterprise feature"
//   (docs/mcp-for-reps-vs-agent-plugin). The plugin for coding agents reads Audiences on the other plans.
// Read them again before moving `factsReviewed`, and within 90 days. The question and the examples are
// those of the launch film.
const title = "Clay Audiences vs. Pancake | Which GTM data warehouse?";
const description =
  "Clay Audiences builds segments from your CRM or a warehouse you already have. Pancake is the warehouse: it connects product, billing, calls and events for your agents.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/clay-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/clay-vs-pancake", title, description }),
};

const config: VersusConfig = {
  slug: "clay-vs-pancake",
  competitor: "Clay",
  product: "Clay Audiences",
  h1: "Clay Audiences reads your warehouse. Pancake is one.",
  lede: "Clay gives your team a place to build lists and workflows. Pancake connects your tools, keeps the history and lets your agent ask who to talk to this week.",
  description,
  modified: "2026-12-24",
  question: {
    h2: "One question, three tools",
    line: "Audiences imports from a CRM, Gong, a data warehouse, a CSV or a Clay table. Your other tools have to go through one of those first.",
    asks: "You ask your agent",
    question: "Who came to our meetup, uses us every week and still doesn’t pay?",
    parts: [
      { fact: "Came to the meetup", from: "luma" },
      { fact: "Uses it every week", from: "posthog" },
      { fact: "Doesn’t pay yet", from: "stripe" },
    ],
    theirs: { status: "Load it first", result: "Three imports to build" },
    ours: { status: "Connected", result: "12 people to write to" },
  },
  reasons: [
    {
      id: "cmp-match",
      title: "Know who’s who",
      line: "In Audiences, you pick the field that links each source, and it has to match exactly. Pancake matches companies and people for you.",
      picture: "truth",
      ground: "yellow",
    },
    {
      id: "cmp-history",
      title: "Know when to call",
      line: "They said no in the spring. They just hired someone who used you at their last job. Your agent sees both on one account.",
      picture: "story",
      ground: "pink",
    },
    {
      id: "cmp-run",
      title: "Skip the data team",
      line: "Clay is a toolkit for a GTM engineer: map the fields, build the workflows. Pancake runs the warehouse, and fixes a sync when it breaks.",
      picture: "kitchen",
      ground: "blue",
    },
  ],
  table: {
    h2: "Side by side",
    rows: [
      { feature: "What it’s for", competitor: { text: "Building lists to contact" }, pancake: { text: "Knowing who to talk to now" } },
      { feature: "Product, billing and events", competitor: { text: "You load them first" }, pancake: { text: "Connect directly" } },
      { feature: "Matching records", competitor: { text: "Exact matches only" }, pancake: { text: "Done for you" } },
      { feature: "Who does the work", competitor: { text: "Your GTM engineer" }, pancake: { text: "Pancake" } },
      { feature: "Reps ask from Claude", competitor: { text: "On Enterprise" }, pancake: { text: "On every plan" } },
      { feature: "Price", competitor: { text: "Syncs from $495 a month" }, pancake: PANCAKE_PRICE },
    ],
  },
  faq: {
    h2: "Questions Clay users ask",
    items: [
      {
        q: "What is the difference between Clay Audiences and Pancake?",
        a: "Clay Audiences is the data layer inside Clay. It combines your CRM, a data warehouse you already have and enrichment, so your team can build segments and run workflows on them. Pancake is the GTM data warehouse itself. It connects your CRM, product, billing, calls and events, matches the records and gives your AI agents one history per account.",
      },
      {
        q: "Do I need a data warehouse to use Clay Audiences?",
        a: "Not for CRM data: Salesforce, HubSpot, Microsoft Dynamics 365 and Gong connect directly. For product usage or billing, Clay reads Snowflake, BigQuery or Databricks, a CSV or a Clay table. Pancake connects to PostHog, Amplitude and Stripe directly, so you don’t need a warehouse first.",
      },
      {
        q: "Can Pancake replace Clay?",
        a: "Yes, if you use Clay to know which accounts to go after: Pancake brings your own data, 50+ data providers and work emails and phone numbers. Keep Clay if your team designs its own enrichment tables or sends audiences to ad platforms.",
      },
      {
        q: "Can I ask questions from Claude or ChatGPT with both?",
        a: "Yes, with a difference. In Clay, asking about your own accounts and deals through its MCP for Reps is an Enterprise feature, and its plugin for coding agents reads Audiences from the terminal. Pancake’s MCP server works in Claude, ChatGPT and Codex on every plan.",
      },
      {
        q: "How do the prices compare?",
        a: `As of December 2026, Audiences comes with every paid Clay plan, and CRM and warehouse syncs start on Growth, from $495 a month: once a day, up to 250,000 records. Clay bills data credits and actions. ${OFFER_LINES.sentence}`,
      },
    ],
  },
  sources: [
    { href: "https://university.clay.com/docs/audiences", label: "Clay Audiences documentation" },
    { href: "https://university.clay.com/docs/audiences-faqs-and-best-practices", label: "Clay Audiences FAQ" },
    { href: "https://university.clay.com/docs/mcp-for-reps-vs-agent-plugin", label: "Clay MCP for Reps" },
    { href: "https://www.clay.com/pricing", label: "Clay pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
  factsReviewed: "December 24, 2026",
  closing: { title: "Bring a question Clay can’t answer yet", body: "We’ll show you which of your tools has the answer." },
};

export default function ClayVsPancakePage() {
  return <VersusPage config={config} />;
}
