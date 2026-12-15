import type { Metadata, Viewport } from "next";

import { GtmComparisonPage, type GtmComparisonConfig } from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Octave facts read on 2026-10-07 from octavehq.com and octavehq.com/pricing (audit plan 3.10).
// Re-check both pages before moving FACTS_REVIEWED, and again within 90 days.
const title = "Octave and Pancake | Where each fits in your stack";
const description = "Octave models your segments, personas and messaging. Pancake brings company records, buyer activity and your qualification rules into one revenue data warehouse.";

// Status-bar zone matches the lp cream, as every comparison page. Same value as the
// comparisonViewport export the landing-audit-fixes template adds; switch to it once that lands.
export const viewport: Viewport = { themeColor: "#fbf6f1" };

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/octave-vs-pancake` },
  // Share card via lib/social-meta.ts, like the older comparison pages: the shared
  // homepage card, so the alt is its printed text, not this page's name, and the
  // X account rides along.
  ...social({ path: "/octave-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "octave-vs-pancake",
  competitor: "Octave",
  modified: "2026-12-14",
  heroLede: "Apply your buyer definitions to changing account data.",
  heroSummary: description,
  pitch: { title: "Which companies fit your market today?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Octave does", body: "Define the product, the buyer and the problem a segment needs to solve." },
    { n: "02", title: "What your team needs", body: "Apply those criteria to the companies in your CRM as new activity comes in." },
    { n: "03", title: "What to ask Pancake", body: "“Which accounts just met our criteria, and why?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "Context layer for your tools and agents", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "Market model", competitor: { text: "Context graph of segments, personas and buyer problems", mark: "yes" }, pancake: { text: "A Brain built from your website", mark: "yes" } },
    { feature: "Buyer conversations", competitor: { text: "Learns from calls, with a Gong integration", mark: "yes" }, pancake: { text: "No call recordings", mark: "no" } },
    { feature: "Qualification", competitor: { text: "Scores accounts on pains from calls and research", mark: "yes" }, pancake: { text: "Checks every lead against your ICP, with why it fits", mark: "yes" } },
    { feature: "Outreach", competitor: { text: "Through the execution tools you choose" }, pancake: { text: "A personal message for each lead, from the accounts you send from", mark: "yes" } },
    { feature: "AI agents", competitor: { text: "MCP, API, CLI and a Claude Code plugin", mark: "yes" }, pancake: { text: "MCP for Claude, Claude Code, ChatGPT and Codex", mark: "yes" } },
    { feature: "Integrations", competitor: { text: "Salesforce, HubSpot, Gong, Clay and more", mark: "yes" }, pancake: { text: "A one-way lead export to HubSpot, Attio, Pipedrive and others" } },
    { feature: "Team", competitor: { text: "Unlimited users", mark: "yes" }, pancake: { text: "Whole team included", mark: "yes" } },
    { feature: "Admin and support", competitor: { text: "SSO, role-based access, dedicated CSM", mark: "yes" }, pancake: { text: "No SSO or dedicated CSM", mark: "no" } },
    { feature: "Pricing", competitor: { text: "From $1,500/month billed annually, plus credits" }, pancake: { text: "From $99 a month per workspace, credits included", mark: "yes" } },
    { feature: "Getting started", competitor: { text: "A two-week trial, built with Octave's team" }, pancake: { text: "Book a demo to map your first workflow", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Teams across sales, marketing and RevOps" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Octave and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How does pricing compare?", a: "As of October 2026, Octave charges a platform fee plus usage credits. Octave Ultra starts at $1,500 a month, billed annually. Pancake starts at $99 a month per workspace, with 60,000 credits included." },
    { q: "Do both work in Claude?", a: "Yes. Octave offers MCP, an API, a CLI and a Claude Code plugin. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in. You create Plays and review leads from the agent." },
    { q: "What is a Play?", a: "A Play is how Pancake finds one audience. Tell it who to reach in one sentence. It asks what it needs, then searches again on your schedule, with no cap on leads per search." },
  ],
  related: [
    { href: "/unify-vs-pancake", label: "Unify and Pancake" },
    { href: "/origami-vs-pancake", label: "Origami and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://www.octavehq.com/", label: "Octave product page (October 2026)" },
    { href: "https://www.octavehq.com/pricing", label: "Octave pricing (October 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function OctaveVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
