import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

const title = "Lemlist and Pancake | Where each fits in your stack";
const description = "Lemlist helps teams build multichannel campaigns. Pancake keeps account history and qualification rules together so you can choose the audience first.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/lemlist-vs-pancake` },
  // Share card via lib/social-meta.ts (2026-10-07, audit 8.1/8.4): the shared
  // homepage card, so the alt is its printed text, not this page's name.
  ...social({ path: "/lemlist-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "lemlist-vs-pancake",
  competitor: "Lemlist",
  title: "Choose an audience before you build a sequence",
  lede: description,
  fits: fitsOf(
    "Lemlist",
    "Build the steps and timing of a campaign in Lemlist.",
    "Separate new buyers from existing customers and open opportunities.",
    "Your agent picks the new trials ready for a first conversation with sales.",
  ),
  rows: [
    { feature: "Core job", tool: "Equip teams to build and manage outbound", pancake: PANCAKE.job },
    { feature: "Who runs it", tool: "Sales reps or operators run campaigns", pancake: PANCAKE.upkeep },
    { feature: "Data", tool: "Large B2B database and enrichment", pancake: PANCAKE.data },
    { feature: "Context", tool: "Campaign and lead context", pancake: PANCAKE.history },
    { feature: "Pricing", tool: "Tiered plans; cost depends on plan and team needs", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Sales teams and agencies wanting control", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Lemlist", description),
    asked.together("Lemlist", "your sequences"),
    asked.warehouse,
    asked.pricing("Lemlist uses tiered plans whose current price and included channels depend on the package and team needs."),
    asked.claude,
  ],
  related: [
    { href: "/origami-vs-pancake", label: "Origami and Pancake" },
  ],
  sources: [
    { href: "https://www.lemlist.com/", label: "Lemlist product page" },
    { href: "https://www.lemlist.com/pricing", label: "Lemlist pricing" },
    { href: `${SITE_ORIGIN}/product`, label: "Pancake product page" },
  ],
};

export default function LemlistVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
