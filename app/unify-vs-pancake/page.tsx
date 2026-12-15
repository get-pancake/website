import type { Metadata, Viewport } from "next";

import { GtmComparisonPage, type GtmComparisonConfig } from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Unify facts read on 2026-10-07 from unifygtm.com and unifygtm.com/pricing (audit plan 3.10).
// Re-check both pages before moving FACTS_REVIEWED, and again within 90 days.
const title = "Unify and Pancake | Where each fits in your stack";
const description = "Unify helps reps act on buying signals. Pancake matches those signals to the history of each account and applies your rules for who should follow up.";

// Status-bar zone matches the lp cream, as every comparison page. Same value as the
// comparisonViewport export the landing-audit-fixes template adds; switch to it once that lands.
export const viewport: Viewport = { themeColor: "#fbf6f1" };

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/unify-vs-pancake` },
  // Share card via lib/social-meta.ts, like the older comparison pages: the shared
  // homepage card, so the alt is its printed text, not this page's name, and the
  // X account rides along.
  ...social({ path: "/unify-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "unify-vs-pancake",
  competitor: "Unify",
  modified: "2026-12-14",
  heroLede: "Weigh a new signal against the whole relationship.",
  heroSummary: description,
  pitch: { title: "Does a signal call for outreach?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Unify does", body: "Find accounts showing signs of interest and plan a sequence in Unify." },
    { n: "02", title: "What your team needs", body: "Check which accounts already have opportunities and which are active customers." },
    { n: "03", title: "What to ask Pancake", body: "“Which new signups belong to existing opportunities?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "Outbound platform for sales reps", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "Pricing", competitor: { text: "Free, then $20 or $60 per seat a month, plus credits" }, pancake: { text: "From $99 a month per workspace, credits shared by the team", mark: "yes" } },
    { feature: "Seats", competitor: { text: "Paid per seat; Free plan up to 3 seats" }, pancake: { text: "Whole team included", mark: "yes" } },
    { feature: "Contact data", competitor: { text: "1.1B+ people, 65M+ companies, 40+ sources", mark: "yes" }, pancake: { text: "A search that keeps finding people who fit your ICP", mark: "yes" } },
    { feature: "Lead context", competitor: { text: "Signals, account research and AI copy", mark: "yes" }, pancake: { text: "One line on why each lead fits", mark: "yes" } },
    { feature: "Outreach", competitor: { text: "Email, call and social steps in one sequence", mark: "yes" }, pancake: { text: "Direct messages under your name, from the accounts you send from", mark: "yes" } },
    { feature: "Email and calling", competitor: { text: "Managed mailboxes and a dialer", mark: "yes" }, pancake: { text: "No email, no calls", mark: "no" } },
    { feature: "CRM sync", competitor: { text: "HubSpot and Salesforce: read-only on Pro, read-write on Business", mark: "yes" }, pancake: { text: "No sync: a one-way export to HubSpot, Attio, Pipedrive and others", mark: "no" } },
    { feature: "AI agents", competitor: { text: "Bulk APIs to analyze data in Claude or Codex", mark: "yes" }, pancake: { text: "Run Plays from Claude, Claude Code or Codex", mark: "yes" } },
    { feature: "Free trial", competitor: { text: "Free plan; 14-day Pro trial, no card", mark: "yes" }, pancake: { text: "7-day free trial, card required", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Sales teams with reps, mailboxes and a CRM" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Unify and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How does pricing compare?", a: "As of October 2026, Unify has a Free plan, Base at $20 and Pro at $60 per seat a month, and custom Business plans. Each comes with credits. Pancake starts at $99 a month per workspace, with 60,000 credits your whole team shares." },
    { q: "Does Pancake charge per seat?", a: "No. Pancake starts at $99 a month per workspace, and your whole team is included. A second company is a second workspace with its own plan." },
    { q: "Can I run Pancake from Claude or Codex?", a: "Yes. Claude, Claude Code, ChatGPT and Codex connect with a browser sign-in, no API key. You create Plays, review leads and edit messages from the agent. Unify offers bulk export APIs for analysis in Claude or Codex." },
  ],
  related: [
    { href: "/octave-vs-pancake", label: "Octave and Pancake" },
    { href: "/alta-vs-pancake", label: "Alta and Pancake" },
    { href: "/", label: "how Pancake works" },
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
