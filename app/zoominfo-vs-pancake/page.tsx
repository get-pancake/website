import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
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
  modified: "2026-12-14",
  factsReviewed: "December 14, 2026",
  heroLede: "Compare GTM One’s workspace with a managed revenue warehouse.",
  heroSummary: description,
  pitch: { title: "Where should your team work with its data?", lede: description },
  differencesLede: "Both products bring business context and market signals to AI agents. The choice depends on where your team wants to work and who will maintain the data.",
  differences: [
    { n: "01", title: "Work in GTM One", body: "ZoomInfo’s GTM Context Graph combines its data with CRM records, conversations and market signals. Teams and agents use that shared context in GTM One." },
    { n: "02", title: "Build with GTM.ai", body: "Developers can access ZoomInfo data from their own tools and agents through MCP, a command line or an API." },
    { n: "03", title: "Use Pancake’s warehouse", body: "Pancake matches CRM, product and market data into shared tables. Your team sets the rules the Brain applies when an account changes." },
  ],
  rows: [
    { feature: "Workspace", competitor: { text: "GTM One, shared by teams and agents" }, pancake: { text: "Pancake or an AI assistant your team already uses" } },
    { feature: "Account context", competitor: { text: "The GTM Context Graph combines ZoomInfo data, CRM records, conversations and market signals" }, pancake: { text: "A revenue data warehouse keeps company and contact records, product activity and market signals together" } },
    { feature: "Agents", competitor: { text: "Agents use the GTM Context Graph in GTM One" }, pancake: { text: "Your assistant uses account history and the qualification rules stored in the Brain" } },
    { feature: "Access", competitor: { text: "GTM.ai offers MCP, CLI and API access to ZoomInfo data" }, pancake: { text: "Connect Claude, ChatGPT or Codex over MCP. Custom connectors and direct warehouse access are scoped separately." } },
  ],
  closingTitle: "Bring a question about your accounts",
  closingLede: "We’ll show you how to answer it with the tools you use and where the data comes from.",
  faqs: [
    { q: "How are GTM One and GTM.ai related?", a: "GTM One is ZoomInfo’s shared workspace. GTM.ai gives developers access to the same data in their own applications and agents through MCP, CLI or API." },
    { q: "What should we test in a demo?", a: "Pick a stalled opportunity where the buyer has since tried your product. Ask which records belong to the same account, what changed and which rule would bring the deal back to its owner." },
    { q: "Who maintains the warehouse with Pancake?", a: "Pancake builds and maintains the company and contact tables. Your team sets the qualification rules and decides what to do when an account meets them." },
  ],
  related: [
    { href: "/blog/buying-signals-b2b", label: "buying signals" },
    { href: "/apollo-vs-pancake", label: "Apollo and Pancake" },
    { href: "/clay-vs-pancake", label: "Clay and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://www.zoominfo.com/gtm-one", label: "ZoomInfo GTM One" },
    { href: "https://www.zoominfo.com/gtm-context-graph", label: "GTM Context Graph" },
    { href: "https://www.gtm.ai/", label: "GTM.ai" },
    { href: SITE_ORIGIN, label: "Pancake" },
  ],
};

export default function ZoomInfoVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
