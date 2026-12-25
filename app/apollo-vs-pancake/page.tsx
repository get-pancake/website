import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { CONNECTS, PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Apollo facts read on 2026-11-10 from apollo.io and apollo.io/pricing (the plan cards with
// both billing toggles: $49 / $79 / $119 per seat billed annually, $65 / $99 billed monthly,
// Organization annual only with a 3-seat minimum).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
const title = "Apollo and Pancake | Where each fits in your stack";
const description = "Apollo helps reps find contacts and run sequences. Pancake puts contact data alongside signups, deal history and the rules your team uses to qualify an account.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/apollo-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/apollo-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "apollo-vs-pancake",
  competitor: "Apollo",
  factsReviewed: "November 10, 2026",
  title: "See which contacts already have a relationship with you",
  lede: description,
  fits: fitsOf(
    "Apollo",
    "Find sales leaders at target companies in Apollo’s contact database.",
    "Check whether another rep owns the deal or someone at the company has tried the product.",
    "Your agent finds the accounts with an active trial and no open deal.",
  ),
  rows: [
    { feature: "Core job", tool: "A contact database and sales engagement for reps", pancake: PANCAKE.job },
    { feature: "How you start", tool: "Reps filter the database and build sequences", pancake: PANCAKE.start },
    { feature: "Data", tool: "240M+ contacts, 30M+ accounts", pancake: PANCAKE.data },
    { feature: "CRM", tool: "CRM integrations, including Salesforce and HubSpot", pancake: PANCAKE.crm },
    { feature: "AI agents", tool: "Apollo MCP; works from Claude and ChatGPT", pancake: PANCAKE.agents },
    { feature: "Seats", tool: "Billed per seat", pancake: PANCAKE.seats },
    { feature: "Pricing", tool: "Free plan, then $49 to $119 per seat a month, billed annually", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Sales teams with reps, mailboxes and a CRM", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Apollo", description),
    asked.warehouse,
    asked.pricing("As of November 2026, Apollo has a Free plan, then Basic at $49, Professional at $79 and Organization at $119 per seat a month, billed annually. Basic and Professional cost $65 and $99 billed monthly."),
    { q: "Do both work from Claude?", a: `Yes. Apollo says it works where you work, in Claude and ChatGPT, and it has an MCP. ${CONNECTS}` },
  ],
  related: [
    { href: "/blog/mcp-for-sales", label: "MCP for sales" },
    { href: "/clay-vs-pancake", label: "Clay and Pancake" },
    { href: "/zoominfo-vs-pancake", label: "ZoomInfo and Pancake" },
  ],
  sources: [
    { href: "https://www.apollo.io/", label: "Apollo product page (November 2026)" },
    { href: "https://www.apollo.io/pricing", label: "Apollo pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function ApolloVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
