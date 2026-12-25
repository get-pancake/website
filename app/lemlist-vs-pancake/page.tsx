import type { Metadata } from "next";
import { LuMail, LuMessageCircle, LuPhone } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, REOPENED, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Lemlist facts read on its own pages on 2026-12-24 and 25:
// - lemlist.com: outbound by email, phone, SMS, WhatsApp and social, a database of 650M+ leads, MCP and CLI;
// - lemlist.com/pricing: Email $69 a month with unlimited users, Multichannel $109 per user, less on annual
//   billing, Enterprise custom. Add-ons: enrichment from $20 a month, 100 buying signals for $29.
const description = "Lemlist writes to people by email, phone and social. Pancake connects your tools, so each sequence starts from something that just happened on the account.";

const config: VersusConfig = {
  slug: "lemlist-vs-pancake",
  competitor: "Lemlist",
  title: "Lemlist vs. Pancake | The sequence, or the reason to write",
  description,
  h1: ["Lemlist runs the sequence.", "Pancake finds the reason."],
  lede: description,
  question: {
    h2: "A sequence needs a reason",
    line: "Lemlist takes care of the steps. Pancake tells you who to start with, and why.",
    asks: "Your team asks",
    question: "Who do we write to this week?",
    parts: REOPENED,
    theirs: {
      line: "Takes care of the steps",
      parts: [
        { fact: "An email first", by: "Email", icon: LuMail },
        { fact: "Then a call", by: "Calls", icon: LuPhone },
        { fact: "Then a message", by: "WhatsApp", icon: LuMessageCircle },
      ],
      result: "Your list, in sequence",
    },
    ours: { line: "Tells you who, and why", result: "1 deal to reopen" },
  },
  reasons: [
    {
      title: "Give them a reason to reply",
      line: "A lost deal, a new hire who used you, a visit to your pricing page. Your agent links the three and writes from there.",
      picture: "dots",
    },
    {
      title: "Pick up where you left off",
      line: "They saw your ad, came to your event and liked your post. Your agent has it all, even after they change company.",
      picture: "story",
    },
    {
      title: "Keep Lemlist for the sequences",
      line: "Your agent finds the people and the reason in Pancake, then schedules the sequence in Lemlist.",
      picture: "agents",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Running sequences on every channel", pancake: PANCAKE.write },
    { feature: "Where it starts", theirs: "Its 650M leads", pancake: PANCAKE.start },
    { feature: "Buying signals", theirs: "An add-on, 100 for $29 a month", pancake: { text: "On every plan, next to your own data" } },
    { feature: "Contact data", theirs: "An add-on, from $20 a month", pancake: PANCAKE.data },
    { feature: "Price", theirs: "From $69 a month", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Lemlist",
      "Lemlist is an outbound platform: a database of 650M+ leads, and sequences by email, phone, SMS, WhatsApp and social.",
    ),
    {
      q: "Can we use Lemlist and Pancake together?",
      a: "Yes. Your agent finds the people and the reason in Pancake, then starts the sequence in Lemlist. Both have an MCP server.",
    },
    {
      q: "Does Lemlist have buying signals too?",
      a: "Yes, as an add-on: 100 signals for $29 a month. Pancake has job posts, funding and company news on every plan, and puts them next to what only you know: who uses your product, who came to your event and who said no last spring.",
    },
    prices("Lemlist’s Email plan is $69 a month with unlimited users, and Multichannel is $109 per user, both less on annual billing. Enterprise is custom. Enrichment and buying signals are add-ons, from $20 and $29 a month."),
  ],
  sources: [
    { href: "https://www.lemlist.com/", label: "Lemlist product page" },
    { href: "https://www.lemlist.com/pricing", label: "Lemlist pricing" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function LemlistVsPancakePage() {
  return <VersusPage config={config} />;
}
