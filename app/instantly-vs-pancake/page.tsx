import type { Metadata } from "next";
import { LuInbox, LuMailCheck, LuReply } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, WARM, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Instantly facts read on its own pages on 2026-12-24 and 25:
// - instantly.ai: cold email at scale, email verification, inbox placement, a reply agent, a database of 450M+
//   leads, a block list;
// - instantly.ai/pricing: outreach $47, $107 and $358 a month, Enterprise custom, lead credits from $47 a month
//   on a separate plan.
const description = "Instantly sends cold email at scale. Pancake connects your tools, so your agent tells you who is worth an email, why, and who to leave out.";

const config: VersusConfig = {
  slug: "instantly-vs-pancake",
  competitor: "Instantly",
  title: "Instantly vs. Pancake | Cold email, or who to write to",
  description,
  h1: ["Instantly sends the emails.", "Pancake picks the people."],
  lede: description,
  question: {
    h2: "Sending is the easy half",
    line: "Instantly takes care of the sending. Pancake tells you who is worth an email.",
    asks: "Your team asks",
    question: "Who do we write to this week?",
    parts: WARM,
    theirs: {
      line: "Takes care of the sending",
      parts: [
        { fact: "Address checked", by: "Email verification", icon: LuMailCheck },
        { fact: "Lands in the inbox", by: "Inbox placement", icon: LuInbox },
        { fact: "Reply handled", by: "Reply agent", icon: LuReply },
      ],
      result: "Your list, emailed",
    },
    ours: { line: "Tells you who, and why", result: "12 people to write to" },
  },
  reasons: [
    {
      title: "No more cold emails to customers",
      line: "Customers, open deals and people who just said no are on one account. Your agent takes them off the list before you send.",
      picture: "truth",
    },
    {
      title: "Give them a reason to reply",
      line: "They said no in the spring, then hired someone who used you. That is your first line.",
      picture: "dots",
    },
    {
      title: "Keep Instantly for the sending",
      line: "Nothing to replace. Your agent gets the names and the reasons from Pancake, and Instantly sends.",
      picture: "agents",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Sending cold email at scale", pancake: PANCAKE.write },
    { feature: "Where it starts", theirs: "A list, or its 450M leads", pancake: PANCAKE.start },
    { feature: "Who to leave out", theirs: "A block list you keep", pancake: { text: "Customers and open deals, found for you" } },
    { feature: "Contact data", theirs: "A separate plan, from $47 a month", pancake: PANCAKE.data },
    { feature: "What it remembers", theirs: "Emails and replies", pancake: PANCAKE.remembers },
    { feature: "Price", theirs: "From $47 a month", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Instantly",
      "Instantly sends cold email at scale, with mailboxes, verification, sequences and a lead database.",
    ),
    {
      q: "Can we use Instantly and Pancake together?",
      a: "Yes. Keep Instantly for the sending. Pancake tells your agent who to write to, why now, and which customers and open deals to leave out.",
    },
    {
      q: "Can Pancake replace Instantly’s lead database?",
      a: "Yes. It comes with 50+ data providers, with work emails and phone numbers, and your agent checks each person against your own history first.",
    },
    {
      q: "Can Instantly leave our customers out?",
      a: "Yes, with a block list that you fill in. Pancake finds them for you: customers from your billing, open deals and people who just said no from your CRM. Your agent takes them off the list before you send.",
    },
    prices("Instantly’s outreach plans are $47, $107 and $358 a month, with a custom Enterprise plan. Credits for its lead database are a separate plan, from $47 a month."),
  ],
  sources: [
    { href: "https://instantly.ai/", label: "Instantly product page" },
    { href: "https://instantly.ai/pricing", label: "Instantly pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function InstantlyVsPancakePage() {
  return <VersusPage config={config} />;
}
