import type { Metadata } from "next";
import { LuMessagesSquare, LuRadar, LuUserPlus } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, WARM, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Alta facts read on its own pages on 2026-12-24 and 25:
// - altahq.com: Katie (outbound), Alex (inbound) and Luna (growth), three agents on one Company Brain made of the
//   CRM, call recordings, product usage and signals;
// - altahq.com/integrations: CRM, product, billing and warehouse tools, so never say that it does not read them;
// - altahq.com/plans: the form shows plans from $1,400 a month.
const description = "Alta runs three AI agents for outbound, inbound and growth. Pancake gives the agent you already use one history per account, so it knows who to talk to.";

const config: VersusConfig = {
  slug: "alta-vs-pancake",
  competitor: "Alta",
  title: "Alta vs. Pancake | Its agents, or the ones you have",
  description,
  h1: ["Alta gives you its agents.", "Pancake powers yours."],
  lede: description,
  question: {
    h2: "Its agents, or yours",
    line: "Both start from your data. Alta feeds its own agents. Pancake feeds Claude, ChatGPT, Codex or the one you build.",
    asks: "Your team asks",
    question: "Who should we talk to this week?",
    parts: WARM,
    theirs: {
      line: "Runs its own agents",
      parts: [
        { fact: "Finds prospects", by: "Katie, outbound", icon: LuUserPlus },
        { fact: "Answers leads", by: "Alex, inbound", icon: LuMessagesSquare },
        { fact: "Spots accounts", by: "Luna, growth", icon: LuRadar },
      ],
      result: "3 new agents to manage",
    },
    ours: { line: "Works in the agent you have", result: "12 people to talk to" },
  },
  reasons: [
    {
      title: "Keep the agent you know",
      line: "Your team already works in Claude or ChatGPT. Pancake gives it your accounts, through one connector.",
      picture: "agents",
    },
    {
      title: "Change agents, keep the history",
      line: "What one agent finds, the next one reads. The data stays in your warehouse, whichever agent you pick next year.",
      picture: "builds",
    },
    {
      title: "Leave the upkeep to us",
      line: "Syncs fail and fields get renamed. Pancake runs the warehouse, and fixes a sync when it breaks.",
      picture: "kitchen",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Three agents that run your outreach", pancake: { text: "One history for the agents you have" } },
    { feature: "Which agents", theirs: "Katie, Alex and Luna", pancake: PANCAKE.agents },
    { feature: "Where your data lives", theirs: "In Alta’s Company Brain", pancake: PANCAKE.home },
    { feature: "Price", theirs: "From $1,400 a month", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Alta",
      "Alta runs three AI agents, for outbound, inbound and growth, on a Company Brain that reads your CRM, calls, product usage and signals.",
    ),
    {
      q: "Is Alta’s Company Brain a data warehouse?",
      a: "It is the context that Alta’s own agents share. Pancake is a warehouse any agent can read: Claude, ChatGPT, Codex or one you build. We host it, or it runs in your own BigQuery, Snowflake or Supabase.",
    },
    {
      q: "Can Pancake replace Alta?",
      a: "Yes, for deciding who to talk to, when and why. Keep Alta if you want its agents to write and call for you.",
    },
    prices("Alta’s plans start at $1,400 a month."),
  ],
  sources: [
    { href: "https://www.altahq.com/", label: "Alta product page" },
    { href: "https://www.altahq.com/integrations", label: "Alta integrations" },
    { href: "https://www.altahq.com/plans", label: "Alta plans" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function AltaVsPancakePage() {
  return <VersusPage config={config} />;
}
