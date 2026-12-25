import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { CONNECTS, PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Instantly facts read on 2026-11-10 from instantly.ai and instantly.ai/pricing (the Outreach
// and Instantly Credits tabs, monthly billing: outreach $47 / $107 / $358, lead database
// credits from $47, two separate plans).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
const title = "Instantly and Pancake | Where each fits in your stack";
const description = "Instantly manages email campaigns and mailboxes. Pancake uses account history to help your team exclude customers and active deals before sending.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/instantly-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/instantly-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "instantly-vs-pancake",
  competitor: "Instantly",
  factsReviewed: "November 10, 2026",
  title: "Decide who belongs in an email campaign",
  lede: description,
  fits: fitsOf(
    "Instantly",
    "Set up mailboxes, warmup and email sequences for the campaign.",
    "Match contacts to active deals and customers before preparing the audience.",
    "Your agent picks the target accounts with no open deal and no recent reply.",
  ),
  rows: [
    { feature: "Core job", tool: "Cold email at volume", pancake: PANCAKE.job },
    { feature: "How you start", tool: "Connect email accounts, add leads, launch", pancake: PANCAKE.start },
    { feature: "Data", tool: "450M+ lead database, sold as separate credits", pancake: PANCAKE.data },
    { feature: "Qualification", tool: "13 filters, including keywords and lookalikes", pancake: PANCAKE.rules },
    { feature: "AI agents", tool: "Connects to ChatGPT; Claude listed as coming soon", pancake: PANCAKE.agents },
    { feature: "Pricing", tool: "Outreach from $47 a month; lead credits from $47 a month", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Teams and agencies running cold email at volume", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Instantly", description),
    asked.together("Instantly", "cold email"),
    asked.warehouse,
    asked.pricing("As of November 2026, Instantly's outreach plans are $47, $107 and $358 a month, and its lead database credits start at $47 a month, sold separately."),
    { q: "Do both work from ChatGPT or Claude?", a: `Instantly connects to ChatGPT, and its site lists Claude as coming soon. ${CONNECTS}` },
  ],
  related: [
    { href: "/smartlead-vs-pancake", label: "Smartlead and Pancake" },
    { href: "/lemlist-vs-pancake", label: "Lemlist and Pancake" },
  ],
  sources: [
    { href: "https://instantly.ai/", label: "Instantly product page (November 2026)" },
    { href: "https://instantly.ai/pricing", label: "Instantly pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function InstantlyVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
