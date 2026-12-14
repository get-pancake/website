import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// HeyReach facts read on 2026-11-10 from heyreach.io and heyreach.io/pricing (monthly billing:
// Growth $79 per sender, Agency $999 for 25 senders, Unlimited $2,999, capped at 300 senders
// under its fair-use policy).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
// HeyReach names the network it automates on every line; this page never does, and stays at
// the level of what the tool does: senders, lists, an inbox, steps with conditions.
const title = "HeyReach and Pancake | Where each fits in your stack";
const description = "HeyReach coordinates outreach across multiple senders. Pancake matches contacts to accounts and shows the history a team needs to choose the right owner.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/heyreach-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/heyreach-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "heyreach-vs-pancake",
  competitor: "HeyReach",
  modified: "2026-12-14",
  factsReviewed: "November 10, 2026",
  heroLede: "Check ownership before assigning a sender.",
  heroSummary: description,
  pitch: { title: "Who already knows this buyer?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What HeyReach does", body: "Manage sending accounts, campaign rotation and replies in one inbox." },
    { n: "02", title: "What your team needs", body: "Look for past conversations and the owner of any open deal at the company." },
    { n: "03", title: "What to ask Pancake", body: "“Which people on this list have already talked to a rep?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "Outreach automation across many senders", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "Where leads come from", competitor: { text: "Lists you import from Clay, HubSpot, RB2B and other tools" }, pancake: { text: "A search across 50+ data providers", mark: "yes" } },
    { feature: "Qualification", competitor: { text: "You import leads already qualified" }, pancake: { text: "Every lead checked against your ICP", mark: "yes" } },
    { feature: "Messages", competitor: { text: "Sequences of steps, with conditions", mark: "yes" }, pancake: { text: "A personal message for each lead, in your voice", mark: "yes" } },
    { feature: "Senders", competitor: { text: "Auto-rotation; unlimited senders on the top plan", mark: "yes" }, pancake: { text: "One sending account included; a Play rotates across up to ten", mark: "yes" } },
    { feature: "Replies", competitor: { text: "One unified inbox for every sender", mark: "yes" }, pancake: { text: "A reply stops the sequence", mark: "yes" } },
    { feature: "Email", competitor: { text: "Through Instantly and Smartlead integrations; finds verified emails", mark: "yes" }, pancake: { text: "No email outreach; finds a lead's work email on demand" } },
    { feature: "CRM", competitor: { text: "HubSpot sync", mark: "yes" }, pancake: { text: "No sync: a one-way export to HubSpot, Attio, Pipedrive and others", mark: "no" } },
    { feature: "AI agents", competitor: { text: "MCP server, CLI and API", mark: "yes" }, pancake: { text: "Claude, Claude Code, ChatGPT and Codex, with a browser sign-in", mark: "yes" } },
    { feature: "Pricing", competitor: { text: "$79 a month per sender; $999 for 25 senders; $2,999 unlimited" }, pancake: { text: "From $99 a month per workspace; extra sending accounts $39 a month" } },
    { feature: "Free trial", competitor: { text: "Free to try, no card", mark: "yes" }, pancake: { text: "7-day free trial with 30,000 credits, card required", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Agencies and sales teams with many senders and their own lists" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do HeyReach and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How does pricing compare?", a: "As of November 2026, HeyReach's Growth plan is $79 a month per sender, Agency is $999 a month for 25 senders and Unlimited is $2,999 a month. Pancake starts at $99 a month per workspace with one sending account. Each extra account is $39 a month." },
    { q: "Where do the leads come from?", a: "In HeyReach, from lists you import from tools such as Clay, HubSpot or RB2B. In Pancake, from the Play: it searches 50+ data providers for the people you described and checks each one against your ICP." },
    { q: "Do both work from Claude?", a: "Yes. HeyReach has an MCP server, a CLI and an API. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in and no API key." },
    { q: "Can I send from several accounts with Pancake?", a: "Yes. One sending account is included, and each extra one is $39 a month. A Play sends from one account or rotates across up to ten." },
  ],
  related: [
    { href: "/lemlist-vs-pancake", label: "Lemlist and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://www.heyreach.io/", label: "HeyReach product page (November 2026)" },
    { href: "https://www.heyreach.io/pricing", label: "HeyReach pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function HeyReachVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
