import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// 11x facts read on 2026-11-10 from 11x.ai. The site has no pricing page (11x.ai/pricing
// answers 404) and every call to action is a demo, so this page says "publishes no prices"
// and gives no figure.
// Re-check the page before moving `factsReviewed`, and again within 90 days.
const title = "11x and Pancake | Where each fits in your stack";
const description = "11x offers agents for inbound, outbound and expansion. Pancake keeps signups, market signals and deal history together so teams can decide which action fits.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/11x-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/11x-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "11x-vs-pancake",
  competitor: "11x",
  factsReviewed: "November 10, 2026",
  title: "Give your team one account history across channels",
  lede: description,
  fits: fitsOf(
    "11x",
    "Use a sales agent to handle qualification or follow-up across channels.",
    "Identify whether a signup is a new buyer, an existing customer or an open opportunity.",
    "Your agent sends every signup from a known account back to its owner.",
  ),
  rows: [
    { feature: "Core job", tool: "AI agents for inbound, outbound and expansion", pancake: PANCAKE.job },
    { feature: "Data", tool: "A company and lead database, with funding, hiring and tech stack signals", pancake: PANCAKE.data },
    { feature: "CRM", tool: "Salesforce, HubSpot and Pipedrive integrations", pancake: PANCAKE.crm },
    { feature: "Pricing", tool: "No public prices: a demo with the 11x team", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Revenue teams with inbound volume, reps and a CRM", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("11x", description),
    asked.warehouse,
    asked.pricing("As of November 2026, 11x publishes no prices. Its site asks you to book a demo."),
    asked.claude,
  ],
  related: [
    { href: "/alta-vs-pancake", label: "Alta and Pancake" },
    { href: "/unify-vs-pancake", label: "Unify and Pancake" },
  ],
  sources: [
    { href: "https://www.11x.ai/", label: "11x product page (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function ElevenXVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
