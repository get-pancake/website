import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Alta facts read on 2026-10-07 from altahq.com and altahq.com/plans (audit plan 3.10).
// Re-check both pages before moving FACTS_REVIEWED, and again within 90 days.
const title = "Alta and Pancake | Where each fits in your stack";
const description = "Alta offers agents for inbound and outbound sales. Pancake brings CRM records, product activity and signals together to explain which accounts deserve attention.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/alta-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/alta-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "alta-vs-pancake",
  competitor: "Alta",
  title: "Put an inbound request in context before responding",
  lede: description,
  fits: fitsOf(
    "Alta",
    "Use an agent to qualify an inbound request or manage a conversation.",
    "Look up previous trials, lost deals and recent activity at the same company.",
    "Your agent spots the demo requests from accounts you lost before.",
  ),
  rows: [
    { feature: "Core job", tool: "AI agents for outbound, inbound and growth", pancake: PANCAKE.job },
    { feature: "Data", tool: "50+ sources: CRM, intent, job posts, news, product usage", pancake: PANCAKE.data },
    { feature: "CRM", tool: "Free CRM integrations", pancake: PANCAKE.crm },
    { feature: "Pricing", tool: "Custom quote after a form", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Revenue teams with reps, inbound volume and a CRM", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Alta", description),
    asked.warehouse,
    asked.pricing("As of October 2026, Alta publishes no prices. Its plans page asks for your team size and goals, then sends a custom quote. It says you pay for what you use."),
    asked.claude,
  ],
  related: [
    { href: "/blog/ai-account-research", label: "Account research" },
    { href: "/unify-vs-pancake", label: "Unify and Pancake" },
  ],
  sources: [
    { href: "https://www.altahq.com/", label: "Alta product page (October 2026)" },
    { href: "https://www.altahq.com/plans", label: "Alta pricing (October 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function AltaVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
