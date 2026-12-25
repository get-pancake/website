import type { Metadata } from "next";
import { LuInbox, LuRepeat, LuShieldCheck } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, WARM, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// HeyReach facts read on its own pages on 2026-12-24 and 25 (the network it automates is never named here):
// - heyreach.io: unlimited senders with rotation and built-in limits, one inbox for the replies, a database of
//   750M+ contacts, 1000+ leads reached a week, MCP;
// - heyreach.io/pricing: $79 a month per sender, $999 for 25 senders, $2,999 unlimited.
const description = "HeyReach runs outreach from many profiles at once. Pancake connects your tools, so your agent knows who already knows you, and what to open with.";

const config: VersusConfig = {
  slug: "heyreach-vs-pancake",
  competitor: "HeyReach",
  title: "HeyReach vs. Pancake | More senders, or a better reason",
  description,
  h1: ["HeyReach adds senders.", "Pancake adds the reason."],
  lede: description,
  question: {
    h2: "More senders still need a reason",
    line: "HeyReach takes care of the volume. Pancake tells you who is worth a message.",
    asks: "Your team asks",
    question: "Who do we write to this week?",
    parts: WARM,
    theirs: {
      line: "Takes care of the volume",
      parts: [
        { fact: "Senders take turns", by: "Sender rotation", icon: LuRepeat },
        { fact: "Accounts stay safe", by: "Built-in limits", icon: LuShieldCheck },
        { fact: "Replies in one place", by: "Shared inbox", icon: LuInbox },
      ],
      result: "Your list, contacted",
    },
    ours: { line: "Tells you who, and why", result: "12 people to write to" },
  },
  reasons: [
    {
      title: "Start with the right 12",
      line: "HeyReach reaches more than 1,000 leads a week. Pancake tells you which ones have a reason to answer.",
      picture: "dots",
    },
    {
      title: "Pick the right sender",
      line: "A rep already talks to them, or your support team does. Your agent sees it on the account, so the message comes from someone they know.",
      picture: "truth",
    },
    {
      title: "Write to people who know you",
      line: "They came to your event, then changed company. Your agent finds them again, and opens with that.",
      picture: "story",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Outreach from many profiles", pancake: PANCAKE.write },
    { feature: "Where it starts", theirs: "Its 750M contacts", pancake: PANCAKE.start },
    { feature: "What it remembers", theirs: "Messages and replies", pancake: PANCAKE.remembers },
    { feature: "What you pay for", theirs: "Each sender", pancake: { text: "Credits, with unlimited seats" } },
    { feature: "Price", theirs: "From $79 a month per sender", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "HeyReach",
      "HeyReach runs outreach from many sender profiles, with its own database of 750M+ contacts.",
    ),
    {
      q: "Can we use HeyReach and Pancake together?",
      a: "Yes. Keep HeyReach for the sending. Pancake tells your agent who to write to, why now, and which colleague already knows them.",
    },
    {
      q: "Do both work from Claude?",
      a: "Yes. Both have an MCP server. HeyReach answers on your senders and your messages, and Pancake on your accounts: deals, logins, invoices, calls and events.",
    },
    prices("HeyReach costs $79 a month per sender, $999 for 25 senders and $2,999 for unlimited senders."),
  ],
  sources: [
    { href: "https://www.heyreach.io/", label: "HeyReach product page" },
    { href: "https://www.heyreach.io/pricing", label: "HeyReach pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function HeyReachVsPancakePage() {
  return <VersusPage config={config} />;
}
