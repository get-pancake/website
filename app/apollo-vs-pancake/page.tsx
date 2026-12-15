import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Apollo facts read on 2026-11-10 from apollo.io and apollo.io/pricing (the plan cards with
// both billing toggles: $49 / $79 / $119 per seat billed annually, $65 / $99 billed monthly,
// Organization annual only with a 3-seat minimum).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
const title = "Apollo and Pancake | Where each fits in your stack";
const description = "Apollo helps reps find contacts and run sequences. Pancake puts contact data alongside signups, deal history and the rules your team uses to qualify an account.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/apollo-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/apollo-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "apollo-vs-pancake",
  competitor: "Apollo",
  modified: "2026-12-14",
  factsReviewed: "November 10, 2026",
  heroLede: "See which contacts already have a relationship with you.",
  heroSummary: description,
  pitch: { title: "Which contacts does your team already know?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Apollo does", body: "Find sales leaders at target companies in Apollo’s contact database." },
    { n: "02", title: "What your team needs", body: "Check whether another rep owns the deal or someone at the company has tried the product." },
    { n: "03", title: "What to ask Pancake", body: "“Which accounts have an active trial and no open deal?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "A contact database and sales engagement for reps", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "How you start", competitor: { text: "Reps filter the database and build sequences" }, pancake: { text: "Book a demo to map the workflow and data sources", mark: "yes" } },
    { feature: "Pricing", competitor: { text: "Free plan, then $49 to $119 per seat a month, billed annually" }, pancake: { text: "From $99 a month per workspace", mark: "yes" } },
    { feature: "Seats", competitor: { text: "Paid per seat" }, pancake: { text: "Whole team included", mark: "yes" } },
    { feature: "Credits", competitor: { text: "Granted per seat; unused credits expire each cycle" }, pancake: { text: "Shared by the team; unused credits roll over", mark: "yes" } },
    { feature: "Contact data", competitor: { text: "240M+ contacts, 30M+ accounts", mark: "yes" }, pancake: { text: "50+ data providers; every lead checked against your ICP", mark: "yes" } },
    { feature: "Outreach", competitor: { text: "Email sequences and a dialer", mark: "yes" }, pancake: { text: "A personal message for each lead, from your own account", mark: "yes" } },
    { feature: "Email and calling", competitor: { text: "Deliverability suite, email warmup and a dialer", mark: "yes" }, pancake: { text: "No email, no calls", mark: "no" } },
    { feature: "CRM", competitor: { text: "CRM integrations, including Salesforce and HubSpot", mark: "yes" }, pancake: { text: "No sync: a one-way export to HubSpot, Attio, Pipedrive and others", mark: "no" } },
    { feature: "AI agents", competitor: { text: "Apollo MCP; works from Claude and ChatGPT", mark: "yes" }, pancake: { text: "Claude, Claude Code, ChatGPT and Codex, with a browser sign-in", mark: "yes" } },
    { feature: "Free trial", competitor: { text: "Free plan; 14-day trial on Basic and Professional", mark: "yes" }, pancake: { text: "7-day free trial with 30,000 credits, card required", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Sales teams with reps, mailboxes and a CRM" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Apollo and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How does pricing compare?", a: "As of November 2026, Apollo has a Free plan, then Basic at $49, Professional at $79 and Organization at $119 per seat a month, billed annually. Basic and Professional cost $65 and $99 billed monthly. Pancake starts at $99 a month per workspace, with 60,000 credits your whole team shares." },
    { q: "Do both work from Claude?", a: "Yes. Apollo says it works where you work, in Claude and ChatGPT, and it has an MCP. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in and no API key. Ask for a Play in the chat, and Pancake builds it." },
  ],
  related: [
    { href: "/blog/mcp-for-sales", label: "MCP for sales" },
    { href: "/clay-vs-pancake", label: "Clay and Pancake" },
    { href: "/zoominfo-vs-pancake", label: "ZoomInfo and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://www.apollo.io/", label: "Apollo product page (November 2026)" },
    { href: "https://www.apollo.io/pricing", label: "Apollo pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function ApolloVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
