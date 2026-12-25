import type { Metadata } from "next";
import { LuPackage, LuTrophy, LuUsers } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, REOPENED, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Octave facts read on its own pages on 2026-12-24 and 25:
// - octavehq.com: a model of your products, buyers and competitors, that learns from calls, emails and deals;
// - docs.octavehq.com: other events come through its API, or from a warehouse (Snowflake, BigQuery, Redshift,
//   Databricks) or cloud storage;
// - octavehq.com/pricing: a flat annual subscription plus usage credits, unlimited users, no amount shown.
const description = "Octave models what you sell, who buys it and why you win. Pancake connects your tools, so your agent knows which account to pitch today.";

const config: VersusConfig = {
  slug: "octave-vs-pancake",
  competitor: "Octave",
  title: "Octave vs. Pancake | What to say, and who to say it to",
  description,
  h1: ["Octave knows your pitch.", "Pancake knows your accounts."],
  lede: description,
  question: {
    h2: "What to say, and who to say it to",
    line: "Octave works on the message. Pancake finds the account that should hear it today.",
    asks: "Your team asks",
    question: "Who do we pitch this week?",
    parts: REOPENED,
    theirs: {
      line: "Knows what to say",
      parts: [
        { fact: "What you sell", by: "Products", icon: LuPackage },
        { fact: "Who buys it", by: "Buyers", icon: LuUsers },
        { fact: "Why you win", by: "Deal outcomes", icon: LuTrophy },
      ],
      result: "The right words",
    },
    ours: { line: "Knows who to say it to", result: "1 deal to reopen" },
  },
  reasons: [
    {
      title: "Pitch on the right day",
      line: "They came back to your pricing page the week they hired someone who used you. Your agent sees both, and says to call today.",
      picture: "dots",
    },
    {
      title: "Read the whole story first",
      line: "The ad, the event, the email, the new job. Your agent reads it all before it writes a word.",
      picture: "story",
    },
    {
      title: "Keep your pitch and your data together",
      line: "Every plan comes with a Brain, where you write who fits, who to skip and how you sell. Your agents read it next to each account.",
      picture: "agents",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Getting the message right", pancake: PANCAKE.talk },
    { feature: "Where it starts", theirs: "Your positioning, calls and deals", pancake: PANCAKE.start },
    { feature: "How you sell", theirs: "A model of your market", pancake: { text: "Your own rules, in the Brain" } },
    { feature: "Product and billing data", theirs: "Through its API or a warehouse", pancake: { text: "Connect directly" } },
    { feature: "Where your data lives", theirs: "In Octave", pancake: PANCAKE.home },
    { feature: "Price", theirs: "Annual subscription, plus credits", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Octave",
      "Octave models your products, your buyers and your competitors, and learns which messages win from your calls, emails and deals.",
    ),
    {
      q: "Does Pancake also know how we sell?",
      a: "Yes. Every plan includes the GTM Brain, where you define who fits, who to skip and how you sell. Your agent reads it next to the history of each account.",
    },
    {
      q: "Do we need a data warehouse to use Octave?",
      a: "Not for your CRM, calls or emails. Product and billing events go through Octave’s API, or load from a warehouse such as Snowflake, BigQuery, Redshift or Databricks. Pancake connects PostHog, Amplitude and Stripe directly, so you don’t need a warehouse first.",
    },
    {
      q: "Can we use Octave and Pancake together?",
      a: "Yes. Both connect to your agent over MCP. Octave brings the message, and Pancake the account, its history and the reason to call.",
    },
    prices("Octave charges a flat annual subscription plus usage credits, with unlimited users. Its pricing page shows no amount."),
  ],
  sources: [
    { href: "https://www.octavehq.com/", label: "Octave product page" },
    { href: "https://docs.octavehq.com/introduction", label: "Octave documentation" },
    { href: "https://www.octavehq.com/pricing", label: "Octave pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function OctaveVsPancakePage() {
  return <VersusPage config={config} />;
}
