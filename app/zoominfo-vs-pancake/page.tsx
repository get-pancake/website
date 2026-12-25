import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { PANCAKE, asked } from "@/components/sections/comparison/pancake-side";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

const title = "ZoomInfo GTM One and Pancake | Where each fits";
const description = "ZoomInfo GTM One brings teams and agents into a shared workspace. Pancake builds a revenue data warehouse your team can use from its existing tools.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/zoominfo-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/zoominfo-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "zoominfo-vs-pancake",
  competitor: "ZoomInfo",
  factsReviewed: "December 14, 2026",
  title: "A revenue warehouse without a new workspace",
  lede: description,
  fits: [
    { title: "Work in GTM One", body: "ZoomInfo’s GTM Context Graph combines its data with CRM records, conversations and market signals. Teams and agents use that shared context in GTM One." },
    { title: "Build with GTM.ai", body: "Developers can access ZoomInfo data from their own tools and agents through MCP, a command line or an API." },
    { title: "Use Pancake’s warehouse", body: "Pancake matches CRM, product and market data into shared tables. Your team sets the rules the Brain applies when an account changes." },
  ],
  rows: [
    { feature: "Workspace", tool: "GTM One, shared by teams and agents", pancake: { text: "Pancake, or the AI assistant your team already uses" } },
    { feature: "Account context", tool: "The GTM Context Graph combines ZoomInfo data, CRM records, conversations and market signals", pancake: PANCAKE.history },
    { feature: "Agents", tool: "Agents use the GTM Context Graph in GTM One", pancake: PANCAKE.rules },
    { feature: "Access", tool: "GTM.ai offers MCP, CLI and API access to ZoomInfo data", pancake: PANCAKE.agents },
  ],
  faqs: [
    { q: "How are GTM One and GTM.ai related?", a: "GTM One is ZoomInfo’s shared workspace. GTM.ai gives developers access to the same data in their own applications and agents through MCP, CLI or API." },
    { q: "What should we test in a demo?", a: "Pick a stalled opportunity where the buyer has since tried your product. Ask which records belong to the same account, what changed and which rule would bring the deal back to its owner." },
    asked.warehouse,
    asked.claude,
  ],
  related: [
    { href: "/blog/buying-signals-b2b", label: "Buying signals" },
    { href: "/apollo-vs-pancake", label: "Apollo and Pancake" },
    { href: "/clay-vs-pancake", label: "Clay and Pancake" },
  ],
  sources: [
    { href: "https://www.zoominfo.com/gtm-one", label: "ZoomInfo GTM One" },
    { href: "https://www.zoominfo.com/gtm-context-graph", label: "GTM Context Graph" },
    { href: "https://www.gtm.ai/", label: "GTM.ai" },
    { href: `${SITE_ORIGIN}/product`, label: "Pancake product page" },
  ],
};

export default function ZoomInfoVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
