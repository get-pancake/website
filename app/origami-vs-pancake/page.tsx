import type { Metadata } from "next";
import { LuTicket } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, WARM, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Origami facts read on its own pages on 2026-12-24 and 25:
// - origami.chat: outbound for small teams, one prompt for the research, the list and the emails, 50+ live
//   sources, conference lists and funding signals, from Claude or ChatGPT too;
// - origami.chat/pricing: Starter $99, Pro $299 and Max $499 a month, unlimited members, 7-day trial.
const description = "Origami searches the web for leads and writes to them. Pancake keeps what happened with every account, so your agent starts with people who know you.";

const config: VersusConfig = {
  slug: "origami-vs-pancake",
  competitor: "Origami",
  title: "Origami vs. Pancake | New leads or your own history",
  description,
  h1: ["Origami finds new people.", "Pancake remembers every account."],
  lede: description,
  question: {
    h2: "Same question, two lists",
    line: "Origami searches the web. Pancake searches the tools you already use.",
    asks: "Your team asks",
    question: "Who should we talk to this week?",
    parts: WARM,
    theirs: {
      line: "Starts from the web",
      parts: [
        { fact: "Goes to a conference", by: "Conference lists", icon: LuTicket },
        { fact: "Just raised money", from: "funding" },
        { fact: "Started a new role", from: "changes" },
      ],
      result: "A new list",
    },
    ours: { line: "Starts from your own history", result: "12 people who know you" },
  },
  reasons: [
    {
      title: "Never start from zero",
      line: "They came to your event, then changed company. Your agent still knows them when the next list arrives.",
      picture: "story",
    },
    {
      title: "See who you already talk to",
      line: "Customers, open deals and lost deals are on the same account as the new lead. Your agent checks before anyone writes.",
      picture: "truth",
    },
    {
      title: "Leave the upkeep to us",
      line: "Syncs fail, fields get renamed, records double. Pancake runs the warehouse, and fixes a sync when it breaks.",
      picture: "kitchen",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Finding new leads and emailing them", pancake: PANCAKE.talk },
    { feature: "Where it starts", theirs: "The web, in 50+ live sources", pancake: PANCAKE.start },
    { feature: "What you get", theirs: "A list, and the emails", pancake: { text: "An account, its history and a reason to call" } },
    { feature: "Made for", theirs: "Small teams starting outbound", pancake: { text: "Teams with customers, deals and a product" } },
    { feature: "Price", theirs: "From $99 a month", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Origami",
      "Origami is an outbound tool for small teams: from one prompt, it searches 50+ live sources, builds a list and sends the emails.",
    ),
    {
      q: "Can Pancake find new leads too?",
      a: "Yes. It comes with 50+ data providers: job posts, funding, company news, work emails and phone numbers. Your agent checks each new company against your customers, your lost deals and your product before it recommends a call.",
    },
    {
      q: "Can we use Origami and Pancake together?",
      a: "Yes, from Claude or ChatGPT, which connect to both. Origami builds the list, and Pancake says who on it is already a customer, already in a deal or already using you.",
    },
    prices("Origami costs $99, $299 or $499 a month, with unlimited members and a 7-⁠day trial."),
  ],
  sources: [
    { href: "https://origami.chat/", label: "Origami product page" },
    { href: "https://origami.chat/pricing", label: "Origami pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function OrigamiVsPancakePage() {
  return <VersusPage config={config} />;
}
