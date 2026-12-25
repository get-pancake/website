import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { CONNECTS, PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Clay facts read on 2026-11-10 from clay.com and clay.com/pricing. Prices are the monthly
// ones ("Launch starting at $185/mo" in the pricing FAQ; the cards default to annual, $167).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
const title = "Clay and Pancake | Where each fits in your stack";
const description = "Clay lets your team design enrichment workflows. Pancake keeps the results tied to the companies, people and deals your team already knows.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/clay-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/clay-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "clay-vs-pancake",
  competitor: "Clay",
  factsReviewed: "November 10, 2026",
  title: "Enrich a list without rebuilding the account history",
  lede: description,
  fits: fitsOf(
    "Clay",
    "Build a table in Clay to research hiring, company size and technology choices.",
    "Match new research to accounts your team has already worked on.",
    "Your agent finds the stalled deals that just started hiring.",
  ),
  rows: [
    { feature: "Core job", tool: "Data, tables and workflows to build GTM plays", pancake: PANCAKE.job },
    { feature: "Who runs it", tool: "You build it, with clicks, code or chat", pancake: PANCAKE.upkeep },
    { feature: "Data", tool: "200+ data and AI vendors, waterfall enrichment", pancake: PANCAKE.data },
    { feature: "Qualification", tool: "Lead scoring and Claygent research in your workflows", pancake: PANCAKE.rules },
    { feature: "CRM", tool: "Auto-sync and enrichment on Growth", pancake: PANCAKE.crm },
    { feature: "AI agents", tool: "A plugin for coding agents, a CLI and an API", pancake: PANCAKE.agents },
    { feature: "Pricing", tool: "Free plan, then from $185 a month; data credits plus actions", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Teams that build every data workflow themselves", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Clay", description),
    asked.warehouse,
    asked.pricing("As of November 2026, Clay has a Free plan, Launch from $185 a month and Growth from $495, billed in data credits and actions."),
    { q: "Do both work with AI agents?", a: `Yes. Clay offers a plugin for coding agents, a CLI and an API to build in Clay. ${CONNECTS}` },
  ],
  related: [
    { href: "/blog/ai-account-research", label: "Account research" },
    { href: "/apollo-vs-pancake", label: "Apollo and Pancake" },
  ],
  sources: [
    { href: "https://www.clay.com/", label: "Clay product page (November 2026)" },
    { href: "https://www.clay.com/pricing", label: "Clay pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function ClayVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
