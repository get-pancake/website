import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// 11x facts read on 2026-11-10 from 11x.ai. The site has no pricing page (11x.ai/pricing
// answers 404) and every call to action is a demo, so this page says "publishes no prices"
// and gives no figure.
// Re-check the page before moving `factsReviewed`, and again within 90 days.
const title = "11x and Pancake | Where each fits in your stack";
const description = "11x offers agents for inbound, outbound and expansion. Pancake keeps signups, market signals and deal history together so teams can decide which action fits.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/11x-vs-pancake` },
  // Share card via lib/social-meta.ts, like every comparison page: the shared homepage card,
  // so the alt is its printed text, not this page's name.
  ...social({ path: "/11x-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "11x-vs-pancake",
  competitor: "11x",
  modified: "2026-12-14",
  factsReviewed: "November 10, 2026",
  heroLede: "Give your team one account history across channels.",
  heroSummary: description,
  pitch: { title: "What should an agent know first?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What 11x does", body: "Use a sales agent to handle qualification or follow-up across channels." },
    { n: "02", title: "What your team needs", body: "Identify whether a signup is a new buyer, an existing customer or an open opportunity." },
    { n: "03", title: "What to ask Pancake", body: "“Which signups should go back to an account owner?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "AI agents for inbound, outbound and expansion", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "How you buy", competitor: { text: "A demo with the 11x team" }, pancake: { text: "Book a demo. Custom connectors are scoped separately.", mark: "yes" } },
    { feature: "Channels", competitor: { text: "Voice, chat, email, social, SMS and WhatsApp", mark: "yes" }, pancake: { text: "Direct messages under your name, from the accounts you send from", mark: "yes" } },
    { feature: "Inbound qualification", competitor: { text: "Voice and chat agents, with routing to reps", mark: "yes" }, pancake: { text: "Not covered", mark: "no" } },
    { feature: "AI calling", competitor: { text: "Voice agents, plus a human dialer", mark: "yes" }, pancake: { text: "No calls", mark: "no" } },
    { feature: "Data", competitor: { text: "A company and lead database, with funding, hiring and tech stack signals", mark: "yes" }, pancake: { text: "50+ data providers; every lead checked against your ICP", mark: "yes" } },
    { feature: "CRM", competitor: { text: "Salesforce, HubSpot and Pipedrive integrations", mark: "yes" }, pancake: { text: "A one-way lead export to HubSpot, Attio, Pipedrive and others" } },
    { feature: "Getting started", competitor: { text: "Book a demo" }, pancake: { text: "Book a demo to map your first workflow", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Revenue teams with inbound volume, reps and a CRM" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do 11x and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How much does 11x cost?", a: "As of November 2026, 11x publishes no prices. Its site asks you to book a demo." },
    { q: "Is there a free trial?", a: "11x's site offers a demo. Pancake has a 7-day free trial with 30,000 credits, and a card is required to start it." },
    { q: "Can I run Pancake from Claude?", a: "Yes. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in and no API key. You create Plays, review leads and edit messages from the chat." },
  ],
  related: [
    { href: "/alta-vs-pancake", label: "Alta and Pancake" },
    { href: "/unify-vs-pancake", label: "Unify and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://www.11x.ai/", label: "11x product page (November 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function ElevenXVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
