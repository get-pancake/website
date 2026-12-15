import type { Metadata, Viewport } from "next";

import { GtmComparisonPage, type GtmComparisonConfig } from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// Alta facts read on 2026-10-07 from altahq.com and altahq.com/plans (audit plan 3.10).
// Re-check both pages before moving FACTS_REVIEWED, and again within 90 days.
// Alta lists the professional network among its channels; this page never names it.
const title = "Alta and Pancake | Where each fits in your stack";
const description = "Alta offers agents for inbound and outbound sales. Pancake brings CRM records, product activity and signals together to explain which accounts deserve attention.";

// Status-bar zone matches the lp cream, as every comparison page. Same value as the
// comparisonViewport export the landing-audit-fixes template adds; switch to it once that lands.
export const viewport: Viewport = { themeColor: "#fbf6f1" };

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/alta-vs-pancake` },
  // Share card via lib/social-meta.ts, like the older comparison pages: the shared
  // homepage card, so the alt is its printed text, not this page's name, and the
  // X account rides along.
  ...social({ path: "/alta-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "alta-vs-pancake",
  competitor: "Alta",
  modified: "2026-12-14",
  heroLede: "Put an inbound request in context before responding.",
  heroSummary: description,
  pitch: { title: "What happened before the demo request?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Alta does", body: "Use an agent to qualify an inbound request or manage a conversation." },
    { n: "02", title: "What your team needs", body: "Look up previous trials, lost deals and recent activity at the same company." },
    { n: "03", title: "What to ask Pancake", body: "“Which demo requests came from accounts we previously lost?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "AI agents for outbound, inbound and growth", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "How you buy", competitor: { text: "Custom quote after a form" }, pancake: { text: "Book a demo. Custom connectors are scoped separately.", mark: "yes" } },
    { feature: "Onboarding", competitor: { text: "White-glove onboarding included", mark: "yes" }, pancake: { text: "Scope your data sources and first workflow with our team", mark: "yes" } },
    { feature: "Data", competitor: { text: "50+ sources: CRM, intent, job posts, news, product usage", mark: "yes" }, pancake: { text: "Searches by hiring, funding, tech used, lookalikes and more", mark: "yes" } },
    { feature: "Outreach", competitor: { text: "Email, calls, SMS, WhatsApp and more", mark: "yes" }, pancake: { text: "Direct messages under your name, from the accounts you send from", mark: "yes" } },
    { feature: "Inbound qualification", competitor: { text: "AI calls and chat, routed to your calendar", mark: "yes" }, pancake: { text: "Not covered", mark: "no" } },
    { feature: "AI calling", competitor: { text: "An AI calling agent", mark: "yes" }, pancake: { text: "No calls", mark: "no" } },
    { feature: "CRM", competitor: { text: "Free CRM integrations", mark: "yes" }, pancake: { text: "A one-way lead export to HubSpot, Attio, Pipedrive and others" } },
    { feature: "Best for", competitor: { text: "Revenue teams with reps, inbound volume and a CRM" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Alta and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "How much does Alta cost?", a: "As of October 2026, Alta publishes no prices. Its plans page asks for your team size and goals, then sends a custom quote. It says you pay for what you use." },
    { q: "Is there a free trial?", a: "Alta's site offers a demo and a custom quote. Pancake has a 7-day free trial with 30,000 credits, and a card is required to start it." },
    { q: "Can I run Pancake from Claude?", a: "Yes. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in. You create Plays, review leads and edit messages from the agent, on the same Brain as the app." },
  ],
  related: [
    { href: "/blog/ai-account-research", label: "account research" },
    { href: "/unify-vs-pancake", label: "Unify and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://www.altahq.com/", label: "Alta product page (October 2026)" },
    { href: "https://www.altahq.com/plans", label: "Alta pricing (October 2026)" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export default function AltaVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
