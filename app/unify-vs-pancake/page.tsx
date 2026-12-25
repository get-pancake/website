import type { Metadata } from "next";
import { LuMousePointerClick } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Unify facts read on its own pages on 2026-12-24 and 25:
// - unifygtm.com: outbound agents for reps, 40+ data sources, signals such as web visits, funding and hiring;
// - unifygtm.com/pricing: Free, Base $20 and Pro $60 per seat a month, Business custom and billed annually. The CRM
//   sync (HubSpot and Salesforce) is read-only on Pro. Website intent and product signals come with Business.
const description = "Unify helps reps find prospects and write sequences. Pancake connects all your tools, so your agent also sees the deal to reopen and the customer to call.";

const config: VersusConfig = {
  slug: "unify-vs-pancake",
  competitor: "Unify",
  title: "Unify vs. Pancake | Outbound agents or a GTM warehouse",
  description,
  h1: ["Unify runs your outbound.", "Pancake covers every account."],
  lede: description,
  question: {
    h2: "Your next call may be a customer",
    line: "Unify looks for new people to reach. Pancake looks at every account you have.",
    asks: "Your team asks",
    question: "Which account needs us this week?",
    parts: [
      { fact: "Pays you every month", from: "stripe" },
      { fact: "Uses you half as much", from: "posthog" },
      { fact: "Opened three tickets", from: "intercom" },
    ],
    theirs: {
      line: "Looks for new prospects",
      parts: [
        { fact: "Visited your website", by: "Website intent", icon: LuMousePointerClick },
        { fact: "Just raised money", from: "funding" },
        { fact: "Is hiring", from: "hiring" },
      ],
      result: "New people to email",
    },
    ours: { line: "Looks at your customers too", result: "1 customer to call today" },
  },
  reasons: [
    {
      title: "Catch customers before they leave",
      line: "Usage drops, a ticket stays open, your contact moves on. Your agent sees it on one account and tells you who to call.",
      picture: "truth",
    },
    {
      title: "Reopen the deals you lost",
      line: "They hired someone who used you, and they came back to your pricing page. Your agent links both to the deal from last spring.",
      picture: "dots",
    },
    {
      title: "Give it to the whole team",
      line: "Unify is priced per seat. With Pancake, sales, success and marketing all ask from Claude, ChatGPT or Codex.",
      picture: "agents",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Outbound for your reps", pancake: { text: "Prospects, open deals and customers" } },
    { feature: "Where it starts", theirs: "1.1 billion people, 40+ sources", pancake: PANCAKE.start },
    { feature: "Product usage", theirs: "On the Business plan", pancake: { text: "On every plan" } },
    { feature: "CRM", theirs: "HubSpot and Salesforce, read-⁠only up to Pro", pancake: { text: "HubSpot, Salesforce, Attio, Pipedrive and others" } },
    { feature: "Seats", theirs: "Paid per user", pancake: PANCAKE.seats },
    { feature: "Price", theirs: "Free, then $20 or $60 per user a month", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Unify",
      "Unify is an outbound platform for sales reps: it finds prospects in 40+ data sources, researches them and writes the sequences.",
    ),
    {
      q: "Does Unify use product data?",
      a: "Yes, on its Business plan, with website intent. Pancake connects PostHog, Amplitude and Stripe on every plan, and matches them with your CRM, calls and events.",
    },
    {
      q: "Can Pancake replace Unify?",
      a: "Yes, for deciding who to talk to, when and why. Keep Unify if your reps write and send their sequences in it. Pancake then tells them which accounts to start with, and which ones already have an open deal.",
    },
    prices("Unify has a free plan, Base at $20 and Pro at $60 per seat a month, with credits, and a custom Business plan billed annually."),
  ],
  sources: [
    { href: "https://www.unifygtm.com/", label: "Unify product page" },
    { href: "https://www.unifygtm.com/integrations", label: "Unify integrations" },
    { href: "https://www.unifygtm.com/pricing", label: "Unify pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function UnifyVsPancakePage() {
  return <VersusPage config={config} />;
}
