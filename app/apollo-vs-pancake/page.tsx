import type { Metadata } from "next";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, WARM, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Apollo facts read on its own pages on 2026-12-24 and 25:
// - apollo.io/product/b2b-data: 240M+ contacts, 30M+ companies, 65+ filters with new hires and funding rounds;
// - apollo.io/product/apollo-profile: CRM, data warehouse, product usage and Gong calls joined with Apollo's data;
// - apollo.io/pricing: Free, Basic $49 and Professional $79 per seat a month billed annually, Organization custom.
const description = "Apollo finds new people to contact and runs the sequences. Pancake connects your own tools, so your agent starts with the people who already know you.";

const config: VersusConfig = {
  slug: "apollo-vs-pancake",
  competitor: "Apollo",
  title: "Apollo vs. Pancake | Contact database or GTM warehouse",
  description,
  h1: ["Apollo has 240\u00a0million contacts.", "Pancake knows yours."],
  lede: description,
  question: {
    h2: "Same question, two lists",
    line: "Apollo searches its database. Pancake searches what happened between you and your accounts.",
    asks: "Your team asks",
    question: "Who should we talk to this week?",
    parts: WARM,
    theirs: {
      line: "Starts with data anyone can buy",
      parts: [
        { fact: "Has the right size", from: "size" },
        { fact: "Just raised money", from: "funding" },
        { fact: "Started a new job", from: "changes" },
      ],
      result: "A list of strangers",
    },
    ours: { line: "Starts with what only you know", result: "12 people who know you" },
  },
  reasons: [
    {
      title: "Never lose a warm contact",
      line: "They came to your event, then changed company. Your agent still knows them, and opens with what they liked.",
      picture: "story",
    },
    {
      title: "Find a phone number once",
      line: "One agent looks it up, and your whole team has it. Pancake checks 50+ data providers for you.",
      picture: "builds",
    },
    {
      title: "Give it to the whole team",
      line: "Apollo is priced per user. With Pancake, sales, success and marketing all ask from Claude, ChatGPT or Codex.",
      picture: "agents",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Finding new people to contact", pancake: PANCAKE.talk },
    { feature: "Where it starts", theirs: "Its own database", pancake: PANCAKE.start },
    { feature: "Market data", theirs: "240M contacts, 30M companies", pancake: PANCAKE.data },
    { feature: "Where your data lives", theirs: "In Apollo", pancake: PANCAKE.home },
    { feature: "Seats", theirs: "Paid per user", pancake: PANCAKE.seats },
    { feature: "Price", theirs: "Free, then from $49 per user a month", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Apollo",
      "Apollo is a contact database with the tools to reach people: search, sequences and a dialer.",
    ),
    {
      q: "Does Apollo use our own data too?",
      a: "Yes. Apollo Profile adds your CRM, data warehouse, product and call data to Apollo’s own, and your reps work from those profiles in Apollo. Pancake starts from your data and keeps its full history in one warehouse, which Claude, ChatGPT, Codex or your own agent can read.",
    },
    {
      q: "Can Pancake replace Apollo?",
      a: "Yes, if you use Apollo to choose accounts and find contact details: Pancake brings 50+ data providers, work emails and phone numbers. Keep Apollo if your reps run their sequences and calls in it. Pancake then tells them who to start with, and who to leave out.",
    },
    prices("Apollo has a free plan, then Basic at $49 and Professional at $79 per user a month, billed annually, and a custom Organization plan."),
  ],
  sources: [
    { href: "https://www.apollo.io/product/b2b-data", label: "Apollo data" },
    { href: "https://www.apollo.io/product/apollo-profile", label: "Apollo Profile" },
    { href: "https://www.apollo.io/pricing", label: "Apollo pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function ApolloVsPancakePage() {
  return <VersusPage config={config} />;
}
