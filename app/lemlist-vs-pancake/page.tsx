import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

const title = "Lemlist and Pancake | Where each fits in your stack";
const description = "Lemlist helps teams build multichannel campaigns. Pancake keeps account history and qualification rules together so you can choose the audience first.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/lemlist-vs-pancake` },
  // Share card via lib/social-meta.ts (2026-10-07, audit 8.1/8.4): the shared
  // homepage card, so the alt is its printed text, not this page's name.
  ...social({ path: "/lemlist-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "lemlist-vs-pancake",
  competitor: "Lemlist",
  modified: "2026-12-14",
  heroLede: "Choose an audience before you build a sequence.",
  heroSummary: description,
  pitch: { title: "Who belongs in this sequence?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Lemlist does", body: "Build the steps and timing of a campaign in Lemlist." },
    { n: "02", title: "What your team needs", body: "Separate new buyers from existing customers and open opportunities." },
    { n: "03", title: "What to ask Pancake", body: "“Which new trials qualify for a first conversation with sales?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "Equip teams to build and manage outbound", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "Operating model", competitor: { text: "Sales reps or operators run campaigns" }, pancake: { text: "Pancake maintains the data and your team defines the rules", mark: "yes" } },
    { feature: "Prospect data", competitor: { text: "Large B2B database and enrichment", mark: "yes" }, pancake: { text: "Eight ways a Play finds leads, each with why they fit", mark: "yes" } },
    { feature: "Outbound channels", competitor: { text: "Email, social steps, calls, WhatsApp, and SMS", mark: "yes" }, pancake: { text: "Direct messages under your name, from the accounts you send from" } },
    { feature: "Deliverability tooling", competitor: { text: "Dedicated hub and lemwarm", mark: "yes" }, pancake: { text: "—" } },
    { feature: "Shared GTM Brain", competitor: { text: "Campaign and lead context" }, pancake: { text: "Your ideal customer, competitors, and voice, researched from your website", mark: "yes" } },
    { feature: "Pricing model", competitor: { text: "Tiered plans; cost depends on plan and team needs" }, pancake: { text: "From $99/month per workspace, one plan, no seats", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Sales teams and agencies wanting control" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Lemlist and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "Which product supports more outbound channels?", a: "Lemlist publicly supports a broader set of outbound channels, including email, social, calls, WhatsApp, and SMS. Pancake sends direct messages under your name, each one written from why the lead fits. A reply stops the sequence." },
    { q: "Does Pancake replace a sales team?", a: "Pancake lets a GTM engineer run outbound without hiring an SDR or sales-operations team. It finds the buyers and opens the conversations. You set the direction and handle the conversations that need you." },
    { q: "How does pricing compare?", a: "Lemlist uses tiered plans whose current price and included channels depend on the package and team needs. Pancake has one plan with every feature: from $99 a month per workspace, by monthly credits, after a 7-day free trial (card required). Check Lemlist's pricing page for current limits before deciding." },
    { q: "Can Lemlist and Pancake work together?", a: "They can run side by side. A sales team can keep Lemlist for email sequencing and deliverability while Pancake runs Plays and opens conversations from your own account." },
  ],
  related: [
    { href: "/origami-vs-pancake", label: "Origami and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://www.lemlist.com/", label: "Lemlist product page" },
    { href: "https://www.lemlist.com/pricing", label: "Lemlist pricing" },
    { href: `${SITE_ORIGIN}/`, label: "Pancake product page" },
  ],
};

export default function LemlistVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
