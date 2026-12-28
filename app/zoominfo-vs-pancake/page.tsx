import type { Metadata } from "next";
import { LuTrendingUp } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, REOPENED, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// ZoomInfo facts read on its own pages on 2026-12-24 and 25:
// - zoominfo.com/gtm-one: a workspace for every team; gtm.ai: the same data over MCP, a command line and an API,
//   joined with the calls, emails, meetings and CRM;
// - zoominfo.com/gtm-context-graph: its data, the CRM, conversations, intent and behavioral signals on one account;
// - zoominfo.com/pricing (checked 2026-12-28): Starter starting at $3K a year, Enterprise talk to sales, unlimited users, two kinds of credits.
const description = "ZoomInfo sells data on companies and people, and a workspace to use it. Pancake connects your own tools, so your agent knows which company to call, and why.";

const config: VersusConfig = {
  slug: "zoominfo-vs-pancake",
  competitor: "ZoomInfo",
  title: "ZoomInfo vs. Pancake | Market data or your own history",
  description,
  h1: ["ZoomInfo knows the market.", "Pancake knows your customers."],
  lede: description,
  question: {
    h2: "Same question, two starting points",
    line: "ZoomInfo starts from the market. Pancake starts from what happened between you and each company.",
    asks: "Your team asks",
    question: "Which company should we call today?",
    parts: REOPENED,
    theirs: {
      line: "Starts with data anyone can buy",
      parts: [
        { fact: "Has the right size", from: "size" },
        { fact: "Shows buying intent", by: "Intent data", icon: LuTrendingUp },
        { fact: "Changed its leaders", from: "changes" },
      ],
      result: "A list of good fits",
    },
    ours: { line: "Adds what only you know", result: "1 deal to reopen" },
  },
  reasons: [
    {
      title: "Call with a reason",
      line: "A lost deal, a visit to your pricing page, a new hire who used you before. Your agent sees all three on one account.",
      picture: "dots",
    },
    {
      title: "See more than your CRM",
      line: "ZoomInfo joins its data with your CRM, calls and emails. Pancake connects product, billing, support and events too, and matches the records for you.",
      picture: "truth",
    },
    {
      title: "Stay in the tools you have",
      line: "GTM One is a workspace to move your team into. With Pancake, they ask from Claude, ChatGPT or Codex.",
      picture: "agents",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Knowing the market", pancake: PANCAKE.talk },
    { feature: "Where it starts", theirs: "Its data on 100M companies", pancake: PANCAKE.start },
    { feature: "Your own data", theirs: "Your CRM, calls and emails", pancake: { text: "Every tool you connect" } },
    { feature: "Market data", theirs: "Its own", pancake: PANCAKE.data },
    { feature: "Where your data lives", theirs: "In ZoomInfo", pancake: PANCAKE.home },
    { feature: "Price", theirs: "From $3,000 a year", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "ZoomInfo",
      "ZoomInfo sells market data, with 100 million companies, 500 million professionals and buying intent, and GTM One, a workspace to act on it.",
    ),
    {
      q: "Does ZoomInfo match its data with our CRM?",
      a: "Yes. Its GTM Context Graph links ZoomInfo’s data with your CRM, your calls, your emails and buying signals. Pancake starts from your side: product usage, billing, support and events sit next to the CRM, on one account, with their full history.",
    },
    {
      q: "Do we need GTM One to use ZoomInfo in Claude?",
      a: "No. ZoomInfo also offers GTM.ai, which opens its data to Claude, ChatGPT and your own agents. Pancake is built for that from the start: one connector, no workspace to roll out, and your own history in every answer.",
    },
    {
      q: "Can Pancake replace ZoomInfo?",
      a: "Yes, if you use ZoomInfo to choose accounts and find contact details: Pancake brings 50+ data providers, work emails and phone numbers. Keep ZoomInfo if your team works in GTM One. Pancake then adds what happened between you and each account.",
    },
    prices("ZoomInfo’s Starter package starts at $3,000 a year, and Enterprise is talk to sales. Data and workflows use credits."),
  ],
  sources: [
    { href: "https://www.zoominfo.com/gtm-one", label: "ZoomInfo GTM One" },
    { href: "https://www.zoominfo.com/gtm-context-graph", label: "GTM Context Graph" },
    { href: "https://www.gtm.ai/", label: "GTM.ai" },
    { href: "https://www.zoominfo.com/pricing", label: "ZoomInfo pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function ZoomInfoVsPancakePage() {
  return <VersusPage config={config} />;
}
