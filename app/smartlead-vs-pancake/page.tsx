import type { Metadata } from "next";
import { LuBadgeCheck, LuFlame, LuRepeat } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, WARM, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Smartlead facts read on its own pages on 2026-12-24 and 25:
// - smartlead.ai: cold email infrastructure, warm-up, sender rotation, verified leads, agents that research leads
//   and follow up, an MCP server;
// - smartlead.ai/pricing: $39, $94, $174 and $379 a month billed monthly, sized by emails sent, less on annual
//   billing. Verified prospect emails are an add-on at $59, $39 or $29 a month.
const description = "Smartlead sends cold email that lands in the inbox. Pancake connects your tools, so your agent writes to people who have a reason to read it.";

const config: VersusConfig = {
  slug: "smartlead-vs-pancake",
  competitor: "Smartlead",
  title: "Smartlead vs. Pancake | Deliverability, or who to email",
  description,
  h1: ["Smartlead delivers the email.", "Pancake finds the reader."],
  lede: description,
  question: {
    h2: "Landing in the inbox is half the job",
    line: "Smartlead gets the email there. Pancake finds who wants to open it.",
    asks: "Your team asks",
    question: "Who do we write to this week?",
    parts: WARM,
    theirs: {
      line: "Takes care of the delivery",
      parts: [
        { fact: "Mailboxes warmed up", by: "Warm-up", icon: LuFlame },
        { fact: "Senders take turns", by: "Sender rotation", icon: LuRepeat },
        { fact: "Address checked", by: "Verified leads", icon: LuBadgeCheck },
      ],
      result: "Your list, delivered",
    },
    ours: { line: "Tells you who, and why", result: "12 people to write to" },
  },
  reasons: [
    {
      title: "Write when something just happened",
      line: "They came back to your pricing page the week they hired someone who used you. Your agent opens with that.",
      picture: "dots",
    },
    {
      title: "Leave your customers out of it",
      line: "Your agent takes out customers, open deals and people who just said no. Smartlead gets a clean list.",
      picture: "truth",
    },
    {
      title: "Write to people who know you",
      line: "They came to your event and liked your post. Your agent still knows them when they change company.",
      picture: "story",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Getting cold email delivered", pancake: PANCAKE.write },
    { feature: "Where it starts", theirs: "A list of leads", pancake: PANCAKE.start },
    { feature: "Reason to write", theirs: "Its agents research each lead", pancake: { text: "What just happened on the account" } },
    { feature: "Contact data", theirs: "An add-on, from $29 to $59 a month", pancake: PANCAKE.data },
    { feature: "Price", theirs: "From $39 a month, by emails sent", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Smartlead",
      "Smartlead is cold email infrastructure: mailboxes, warm-up, sender rotation and agents that follow up.",
    ),
    {
      q: "Can we use Smartlead and Pancake together?",
      a: "Yes. Keep Smartlead for the delivery. Pancake tells your agent who to write to, why now, and who to leave out.",
    },
    {
      q: "Do both work from Claude?",
      a: "Yes. Both have an MCP server. Smartlead answers on your mailboxes and your emails, and Pancake on your accounts: deals, logins, invoices, calls and events.",
    },
    prices("Smartlead’s plans are $39, $94, $174 and $379 a month, sized by the emails you send, and less on annual billing. Verified prospect emails are an add-on, from $29 to $59 a month."),
  ],
  sources: [
    { href: "https://www.smartlead.ai/", label: "Smartlead product page" },
    { href: "https://www.smartlead.ai/pricing", label: "Smartlead pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function SmartleadVsPancakePage() {
  return <VersusPage config={config} />;
}
