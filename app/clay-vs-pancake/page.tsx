import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Clay facts read on 2026-11-10 from clay.com and clay.com/pricing. Prices are the monthly
// ones ("Launch starting at $185/mo" in the pricing FAQ; the cards default to annual, $167).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
// Clay names the network its ad audiences sync to; this page says "ad platforms".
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
  modified: "2026-12-14",
  factsReviewed: "November 10, 2026",
  heroLede: "Enrich a list without rebuilding the account history.",
  heroSummary: description,
  pitch: { title: "What happens after enrichment?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Clay does", body: "Build a table in Clay to research hiring, company size and technology choices." },
    { n: "02", title: "What your team needs", body: "Match new research to accounts your team has already worked on." },
    { n: "03", title: "What to ask Pancake", body: "“Which of our stalled deals just started hiring?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "Data, tables and workflows to build GTM plays", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "How a play starts", competitor: { text: "You build it, with clicks, code or chat" }, pancake: { text: "One sentence in Claude, ChatGPT, Codex or the app", mark: "yes" } },
    { feature: "Data", competitor: { text: "200+ data and AI vendors, waterfall enrichment", mark: "yes" }, pancake: { text: "50+ data providers included, no API key", mark: "yes" } },
    { feature: "Qualification", competitor: { text: "Lead scoring and Claygent research in your workflows", mark: "yes" }, pancake: { text: "Every lead checked against your ICP", mark: "yes" } },
    { feature: "Outreach", competitor: { text: "Email, through Clay's sequencer or an integration", mark: "yes" }, pancake: { text: "A personal message for each lead, from your own account", mark: "yes" } },
    { feature: "CRM", competitor: { text: "Auto-sync and enrichment on Growth", mark: "yes" }, pancake: { text: "No sync: a one-way export to HubSpot, Attio, Pipedrive and others", mark: "no" } },
    { feature: "Ad audiences", competitor: { text: "Pushed to ad platforms on Growth", mark: "yes" }, pancake: { text: "Not covered", mark: "no" } },
    { feature: "AI agents", competitor: { text: "A plugin for coding agents, a CLI and an API", mark: "yes" }, pancake: { text: "Claude, Claude Code, ChatGPT and Codex, with a browser sign-in", mark: "yes" } },
    { feature: "Pricing", competitor: { text: "Free plan, then from $185 a month; data credits plus actions" }, pancake: { text: "From $99 a month per workspace, one kind of credit", mark: "yes" } },
    { feature: "Seats", competitor: { text: "Unlimited seats", mark: "yes" }, pancake: { text: "Whole team included", mark: "yes" } },
    { feature: "Free trial", competitor: { text: "Free plan; 14-day trial of paid plans", mark: "yes" }, pancake: { text: "7-day free trial with 30,000 credits, card required", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Teams that build every data workflow themselves" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Clay and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How does pricing compare?", a: "As of November 2026, Clay has a Free plan, Launch from $185 a month and Growth from $495, billed in data credits and actions. Pancake starts at $99 a month per workspace with 60,000 credits. Its 7-day free trial comes with 30,000 credits, and a card is required to start it." },
    { q: "What does Clay do that Pancake doesn't?", a:"A marketplace of 200+ data and AI vendors, multi-provider waterfalls, CRM auto-sync, ad audiences, email sequencing and, on Enterprise, data warehouse connections. Pancake covers none of these, apart from finding a lead's work email or phone number and a one-way export of the leads you pick to your CRM." },
    { q: "Do both work with AI agents?", a: "Yes. Clay offers a plugin for coding agents, a CLI and an API to build in Clay. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in and no API key. Ask for a Play in the chat, and Pancake builds it." },
  ],
  related: [
    { href: "/blog/ai-account-research", label: "account research" },
    { href: "/apollo-vs-pancake", label: "Apollo and Pancake" },
    { href: "/", label: "how Pancake works" },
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
