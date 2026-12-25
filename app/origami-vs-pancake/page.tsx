import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Origami facts read on 2026-10-07 from origami.chat. Whether a play you approve repeats on its own is
// not on its site, so this page never claims it does not.
const title = "Origami and Pancake | Where each fits in your stack";
const description = "Origami researches companies across the web. Pancake gives each account a history so your team can see what changed since the previous search.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/origami-vs-pancake` },
  // Share card via lib/social-meta.ts (2026-10-07, audit 8.1/8.4): the shared
  // homepage card, so the alt is its printed text, not this page's name.
  ...social({ path: "/origami-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "origami-vs-pancake",
  competitor: "Origami",
  title: "Keep the research when the next list arrives",
  lede: description,
  fits: fitsOf(
    "Origami",
    "Build a list of software companies expanding their sales team.",
    "Match the new list against earlier research and check which companies are already customers.",
    "Your agent finds the new companies that fit and have no owner yet.",
  ),
  rows: [
    { feature: "Core job", tool: "Live-web research, lists and plays", pancake: PANCAKE.job },
    { feature: "Data", tool: "Searches 50+ sources", pancake: PANCAKE.data },
    { feature: "Context", tool: "Research and workflow context", pancake: PANCAKE.history },
    { feature: "Pricing", tool: "$49/month, 4,000 credits", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Teams that want live-web lists, contact data, and content", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Origami", description),
    asked.warehouse,
    asked.pricing("As of October 2026, Origami starts free, then $49, $129 or $399 a month by credits and senders."),
    asked.claude,
  ],
  related: [
    { href: "/lemlist-vs-pancake", label: "Lemlist and Pancake" },
  ],
  sources: [
    { href: "https://origami.chat/", label: "Origami product page" },
    { href: "https://origami.chat/pricing", label: "Origami pricing" },
    { href: `${SITE_ORIGIN}/product`, label: "Pancake product page" },
  ],
};

export default function OrigamiVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
