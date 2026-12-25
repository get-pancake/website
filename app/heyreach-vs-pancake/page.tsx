import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { CONNECTS, PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// HeyReach facts read on 2026-11-10 from heyreach.io and heyreach.io/pricing (monthly billing:
// Growth $79 per sender, Agency $999 for 25 senders, Unlimited $2,999, capped at 300 senders
// under its fair-use policy).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
// HeyReach names the network it automates on every line; this page never does.
const title = "HeyReach and Pancake | Where each fits in your stack";
const description = "HeyReach coordinates outreach across multiple senders. Pancake matches contacts to accounts and shows the history a team needs to choose the right owner.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/heyreach-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/heyreach-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "heyreach-vs-pancake",
  competitor: "HeyReach",
  factsReviewed: "November 10, 2026",
  title: "Check ownership before assigning a sender",
  lede: description,
  fits: fitsOf(
    "HeyReach",
    "Manage sending accounts, campaign rotation and replies in one inbox.",
    "Look for past conversations and the owner of any open deal at the company.",
    "Your agent spots the people on the list who already talked to a rep.",
  ),
  rows: [
    { feature: "Core job", tool: "Outreach automation across many senders", pancake: PANCAKE.job },
    { feature: "Data", tool: "Lists you import from Clay, HubSpot, RB2B and other tools", pancake: PANCAKE.data },
    { feature: "Qualification", tool: "You import leads already qualified", pancake: PANCAKE.rules },
    { feature: "CRM", tool: "HubSpot sync", pancake: PANCAKE.crm },
    { feature: "AI agents", tool: "MCP server, CLI and API", pancake: PANCAKE.agents },
    { feature: "Pricing", tool: "$79 a month per sender; $999 for 25 senders; $2,999 unlimited", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Agencies and sales teams with many senders and their own lists", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("HeyReach", description),
    asked.together("HeyReach", "the sending"),
    { q: "Where does the data come from?", a: "In HeyReach, from lists you import from tools such as Clay, HubSpot or RB2B. In Pancake, from your own CRM, product and billing tools, and from 50+ data providers." },
    asked.warehouse,
    asked.pricing("As of November 2026, HeyReach's Growth plan is $79 a month per sender, Agency is $999 a month for 25 senders and Unlimited is $2,999 a month."),
    { q: "Do both work from Claude?", a: `Yes. HeyReach has an MCP server, a CLI and an API. ${CONNECTS}` },
  ],
  related: [
    { href: "/lemlist-vs-pancake", label: "Lemlist and Pancake" },
  ],
  sources: [
    { href: "https://www.heyreach.io/", label: "HeyReach product page (November 2026)" },
    { href: "https://www.heyreach.io/pricing", label: "HeyReach pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function HeyReachVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
