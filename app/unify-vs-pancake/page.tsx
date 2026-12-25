import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { CONNECTS, PANCAKE, asked, fitsOf } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Unify facts read on 2026-10-07 from unifygtm.com and unifygtm.com/pricing (audit plan 3.10).
// Re-check both pages before moving FACTS_REVIEWED, and again within 90 days.
const title = "Unify and Pancake | Where each fits in your stack";
const description = "Unify helps reps act on buying signals. Pancake matches those signals to the history of each account and applies your rules for who should follow up.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/unify-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/unify-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "unify-vs-pancake",
  competitor: "Unify",
  title: "Weigh a new signal against the whole relationship",
  lede: description,
  fits: fitsOf(
    "Unify",
    "Find accounts showing signs of interest and plan a sequence in Unify.",
    "Check which accounts already have opportunities and which are active customers.",
    "Your agent ties each new signup to the opportunity it belongs to.",
  ),
  rows: [
    { feature: "Core job", tool: "Outbound platform for sales reps", pancake: PANCAKE.job },
    { feature: "Data", tool: "1.1B+ people, 65M+ companies, 40+ sources", pancake: PANCAKE.data },
    { feature: "Context", tool: "Signals, account research and AI copy", pancake: PANCAKE.history },
    { feature: "CRM", tool: "HubSpot and Salesforce: read-\u2060only on Pro, read-\u2060write on Business", pancake: PANCAKE.crm },
    { feature: "AI agents", tool: "Bulk APIs to analyze data in Claude or Codex", pancake: PANCAKE.agents },
    { feature: "Seats", tool: "Billed per seat", pancake: PANCAKE.seats },
    { feature: "Pricing", tool: "Free, then $20 or $60 per seat a month, plus credits", pancake: PANCAKE.price },
    { feature: "Best for", tool: "Sales teams with reps, mailboxes and a CRM", pancake: PANCAKE.bestFor },
  ],
  faqs: [
    asked.difference("Unify", description),
    asked.warehouse,
    asked.pricing("As of October 2026, Unify has a Free plan, Base at $20 and Pro at $60 per seat a month, and custom Business plans. Each comes with credits."),
    { q: "Can I use Pancake from Claude or Codex?", a: `Yes. ${CONNECTS} Unify offers bulk export APIs for analysis in Claude or Codex.` },
  ],
  related: [
    { href: "/octave-vs-pancake", label: "Octave and Pancake" },
    { href: "/alta-vs-pancake", label: "Alta and Pancake" },
  ],
  sources: [
    { href: "https://www.unifygtm.com/", label: "Unify product page (October 2026)" },
    { href: "https://www.unifygtm.com/pricing", label: "Unify pricing (October 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function UnifyVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
