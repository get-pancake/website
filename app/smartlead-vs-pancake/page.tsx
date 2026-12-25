import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Smartlead facts read on 2026-11-10 from smartlead.ai and smartlead.ai/pricing. Prices are
// the monthly ones its pricing FAQ states (Base $39, Pro $94, Unlimited Smart $174, Unlimited
// Prime $379; the cards default to yearly billing, 17% lower).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
const title = "Smartlead and Pancake | Where each fits in your stack";
const description = "Smartlead manages sending infrastructure. Pancake matches records, checks the account history and shows why a buyer qualifies before the first email.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/smartlead-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/smartlead-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "smartlead-vs-pancake",
  competitor: "Smartlead",
  factsReviewed: "November 10, 2026",
  title: "Check your audience before scaling email volume",
  lede: description,
  fits: fitsOf(
    "Smartlead",
    "Configure sending accounts and rotation for cold email campaigns.",
    "Look for duplicate contacts, customers and deals the team is still working on.",
    "Your agent keeps the accounts that are new to you and match your target profile.",
  ),
  rows: [
    { feature: "Core job", tool: "Cold email at volume, with deliverability built in", pancake: PANCAKE.job },
    { feature: "How you start", tool: "Connect mailboxes, add leads, launch sequences", pancake: PANCAKE.start },
    { feature: "Data", tool: "Verified prospect emails, a $59 add-on on Base and Pro", pancake: PANCAKE.data },
    { feature: "Qualification", tool: "Filters and intent signals", pancake: PANCAKE.rules },
    { feature: "Pricing", tool: "$39, $94, $174 or $379 a month, sized by emails sent", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Teams and agencies sending cold email at volume", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Smartlead", description),
    asked.together("Smartlead", "cold email"),
    asked.warehouse,
    asked.pricing("As of November 2026, Smartlead's plans are $39, $94, $174 and $379 a month, sized by emails sent, and annual billing is 17% lower."),
    asked.claude,
  ],
  related: [
    { href: "/instantly-vs-pancake", label: "Instantly and Pancake" },
    { href: "/lemlist-vs-pancake", label: "Lemlist and Pancake" },
  ],
  sources: [
    { href: "https://www.smartlead.ai/", label: "Smartlead product page (November 2026)" },
    { href: "https://www.smartlead.ai/pricing", label: "Smartlead pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function SmartleadVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
