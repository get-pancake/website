import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Instantly facts read on 2026-11-10 from instantly.ai and instantly.ai/pricing (the Outreach
// and Instantly Credits tabs, monthly billing: outreach $47 / $107 / $358, lead database
// credits from $47, two separate plans).
// Re-check both pages before moving `factsReviewed`, and again within 90 days.
const title = "Instantly and Pancake | Where each fits in your stack";
const description = "Instantly manages email campaigns and mailboxes. Pancake uses account history to help your team exclude customers and active deals before sending.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/instantly-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/instantly-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "instantly-vs-pancake",
  competitor: "Instantly",
  modified: "2026-12-14",
  factsReviewed: "November 10, 2026",
  heroLede: "Decide who belongs in an email campaign.",
  heroSummary: description,
  pitch: { title: "Who should stay out of the campaign?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Instantly does", body: "Set up mailboxes, warmup and email sequences for the campaign." },
    { n: "02", title: "What your team needs", body: "Match contacts to active deals and customers before preparing the audience." },
    { n: "03", title: "What to ask Pancake", body: "“Which target accounts have no open deal and no recent reply?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "Cold email at volume", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "How you start", competitor: { text: "Connect email accounts, add leads, launch" }, pancake: { text: "Book a demo to map the workflow and data sources", mark: "yes" } },
    { feature: "Channel", competitor: { text: "Email", mark: "yes" }, pancake: { text: "Direct messages under your name, from the accounts you send from", mark: "yes" } },
    { feature: "Email infrastructure", competitor: { text: "Unlimited email accounts and warmup", mark: "yes" }, pancake: { text: "No email", mark: "no" } },
    { feature: "Lead data", competitor: { text: "450M+ lead database, sold as separate credits", mark: "yes" }, pancake: { text: "50+ data providers included", mark: "yes" } },
    { feature: "Qualification", competitor: { text: "13 filters, including keywords and lookalikes" }, pancake: { text: "Every lead checked against your ICP", mark: "yes" } },
    { feature: "Replies", competitor: { text: "Unibox and an AI Reply Agent", mark: "yes" }, pancake: { text: "A reply stops the sequence", mark: "yes" } },
    { feature: "AI agents", competitor: { text: "Connects to ChatGPT; Claude listed as coming soon" }, pancake: { text: "Claude, Claude Code, ChatGPT and Codex, with a browser sign-in", mark: "yes" } },
    { feature: "Pricing", competitor: { text: "Outreach from $47 a month; lead credits from $47 a month" }, pancake: { text: "From $99 a month per workspace, whole team included", mark: "yes" } },
    { feature: "Free trial", competitor: { text: "Free to start, no card", mark: "yes" }, pancake: { text: "7-day free trial with 30,000 credits, card required", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Teams and agencies running cold email at volume" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Instantly and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How does pricing compare?", a: "As of November 2026, Instantly's outreach plans are $47, $107 and $358 a month, and its lead database credits start at $47 a month, sold separately. Pancake starts at $99 a month per workspace with 60,000 credits. Its 7-day free trial comes with 30,000 credits, and a card is required to start it." },
    { q: "Does Pancake send cold email?", a: "No. Pancake doesn't send outreach by email. It can find a lead's work email, and you can export the leads you pick to your CRM or download them as CSV." },
    { q: "Can I use Instantly and Pancake together?", a: "Yes. They cover different channels. Keep Instantly for cold email, and use Pancake for Plays and personal messages from your own account." },
    { q: "Do both work from ChatGPT or Claude?", a: "Instantly connects to ChatGPT, and its site lists Claude as coming soon. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in and no API key." },
  ],
  related: [
    { href: "/smartlead-vs-pancake", label: "Smartlead and Pancake" },
    { href: "/lemlist-vs-pancake", label: "Lemlist and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://instantly.ai/", label: "Instantly product page (November 2026)" },
    { href: "https://instantly.ai/pricing", label: "Instantly pricing (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function InstantlyVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
