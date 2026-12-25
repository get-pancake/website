import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { CONNECTS, PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Octave facts read on 2026-10-07 from octavehq.com and octavehq.com/pricing (audit plan 3.10).
// Re-check both pages before moving FACTS_REVIEWED, and again within 90 days.
const title = "Octave and Pancake | Where each fits in your stack";
const description = "Octave models your segments, personas and messaging. Pancake brings company records, buyer activity and your qualification rules into one revenue data warehouse.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/octave-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/octave-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "octave-vs-pancake",
  competitor: "Octave",
  title: "Apply your buyer definitions to changing account data",
  lede: description,
  fits: fitsOf(
    "Octave",
    "Define the product, the buyer and the problem a segment needs to solve.",
    "Apply those criteria to the companies in your CRM as new activity comes in.",
    "Your agent lists the accounts that just met your criteria, and says why.",
  ),
  rows: [
    { feature: "Core job", tool: "Context layer for your tools and agents", pancake: PANCAKE.job },
    { feature: "Market model", tool: "Context graph of segments, personas and buyer problems", pancake: PANCAKE.history },
    { feature: "Buyer conversations", tool: "Learns from calls, with a Gong integration", pancake: { text: "Calls from Gong, Fireflies and Granola, on the right account" } },
    { feature: "Qualification", tool: "Scores accounts on pains from calls and research", pancake: PANCAKE.rules },
    { feature: "Integrations", tool: "Salesforce, HubSpot, Gong, Clay and more", pancake: { text: "HubSpot, Salesforce, Attio, Gong, Stripe, PostHog and more" } },
    { feature: "AI agents", tool: "MCP, API, CLI and a Claude Code plugin", pancake: PANCAKE.agents },
    { feature: "Pricing", tool: "From $1,500/month billed annually, plus credits", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Teams across sales, marketing and RevOps", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Octave", description),
    asked.warehouse,
    asked.pricing("As of October 2026, Octave charges a platform fee plus usage credits. Octave Ultra starts at $1,500 a month, billed annually."),
    { q: "Do both work in Claude?", a: `Yes. Octave offers MCP, an API, a CLI and a Claude Code plugin. ${CONNECTS}` },
  ],
  related: [
    { href: "/unify-vs-pancake", label: "Unify and Pancake" },
    { href: "/origami-vs-pancake", label: "Origami and Pancake" },
  ],
  sources: [
    { href: "https://www.octavehq.com/", label: "Octave product page (October 2026)" },
    { href: "https://www.octavehq.com/pricing", label: "Octave pricing (October 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function OctaveVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
