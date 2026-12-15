import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Smartlead facts read on 2026-11-10 from smartlead.ai and smartlead.ai/pricing. Prices are
// the monthly ones its pricing FAQ states (Base $39, Pro $94, Unlimited Smart $174, Unlimited
// Prime $379; the cards default to yearly billing, 17% lower).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
const title = "Smartlead and Pancake | Where each fits in your stack";
const description = "Smartlead manages sending infrastructure. Pancake matches records, checks the account history and shows why a buyer qualifies before the first email.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/smartlead-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/smartlead-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "smartlead-vs-pancake",
  competitor: "Smartlead",
  modified: "2026-12-14",
  factsReviewed: "November 10, 2026",
  heroLede: "Check your audience before scaling email volume.",
  heroSummary: description,
  pitch: { title: "Is this list ready to send?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Smartlead does", body: "Configure sending accounts and rotation for cold email campaigns." },
    { n: "02", title: "What your team needs", body: "Look for duplicate contacts, customers and deals the team is still working on." },
    { n: "03", title: "What to ask Pancake", body: "“Which accounts are new to us and match our target profile?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "Cold email at volume, with deliverability built in", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "How you start", competitor: { text: "Connect mailboxes, add leads, launch sequences" }, pancake: { text: "Book a demo to map the workflow and data sources", mark: "yes" } },
    { feature: "Channel", competitor: { text: "Email, plus a dialer", mark: "yes" }, pancake: { text: "Direct messages under your name, from the accounts you send from", mark: "yes" } },
    { feature: "Email infrastructure", competitor: { text: "Unlimited mailboxes, warmup and sender rotation", mark: "yes" }, pancake: { text: "No email", mark: "no" } },
    { feature: "Lead data", competitor: { text: "Verified prospect emails, a $59 add-on on Base and Pro" }, pancake: { text: "50+ data providers included", mark: "yes" } },
    { feature: "Qualification", competitor: { text: "Filters and intent signals" }, pancake: { text: "Every lead checked against your ICP", mark: "yes" } },
    { feature: "Replies", competitor: { text: "A master inbox with an AI reply manager", mark: "yes" }, pancake: { text: "A reply stops the sequence", mark: "yes" } },
    { feature: "Calling", competitor: { text: "A dialer with parallel dialing", mark: "yes" }, pancake: { text: "No calls", mark: "no" } },
    { feature: "Agencies", competitor: { text: "Client workspaces, with a whitelabel add-on", mark: "yes" }, pancake: { text: "One workspace per company" } },
    { feature: "Pricing", competitor: { text: "$39, $94, $174 or $379 a month, sized by emails sent" }, pancake: { text: "From $99 a month per workspace, whole team included", mark: "yes" } },
    { feature: "Free trial", competitor: { text: "Free trial, no card", mark: "yes" }, pancake: { text: "7-day free trial with 30,000 credits, card required", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Teams and agencies sending cold email at volume" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Smartlead and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How does pricing compare?", a: "As of November 2026, Smartlead's plans are $39, $94, $174 and $379 a month, sized by emails sent, and annual billing is 17% lower. Pancake starts at $99 a month per workspace with 60,000 credits. Its 7-day free trial comes with 30,000 credits, and a card is required to start it." },
    { q: "Does Pancake send cold email?", a: "No. Pancake doesn't send outreach by email. It can find a lead's work email, and you can export the leads you pick to your CRM or download them as CSV." },
    { q: "Can I use Smartlead and Pancake together?", a: "Yes. They cover different channels. Keep Smartlead for cold email, and use Pancake for Plays and personal messages from your own account." },
    { q: "Can I run Pancake from Claude?", a: "Yes. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in and no API key. You create Plays, review leads and edit messages from the chat." },
  ],
  related: [
    { href: "/instantly-vs-pancake", label: "Instantly and Pancake" },
    { href: "/lemlist-vs-pancake", label: "Lemlist and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://www.smartlead.ai/", label: "Smartlead product page (November 2026)" },
    { href: "https://www.smartlead.ai/pricing", label: "Smartlead pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function SmartleadVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
