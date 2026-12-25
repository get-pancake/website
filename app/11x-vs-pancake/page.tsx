import type { Metadata } from "next";
import { LuCalendarCheck, LuMessagesSquare, LuPhoneCall } from "react-icons/lu";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, REOPENED, difference, prices } from "@/components/sections/compare/versus-copy";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// 11x facts read on its own page on 2026-12-24 and 25:
// - 11x.ai: voice agents for inbound, outbound and expansion, that call back after a form fill, handle pushback and
//   book, then follow up by email, SMS, WhatsApp or social. They research the company and read the CRM and past
//   calls. No public prices.
const description = "11x gives you voice agents that call leads and customers. Pancake connects your tools, so you know which call matters today, and what to say.";

const config: VersusConfig = {
  slug: "11x-vs-pancake",
  competitor: "11x",
  title: "11x vs. Pancake | AI calls, or knowing who to call",
  description,
  h1: ["11x makes the calls.", "Pancake knows who to call."],
  lede: description,
  question: {
    h2: "A good call starts before you dial",
    line: "11x takes care of the conversation. Pancake tells you which company to call, and what changed.",
    asks: "Your team asks",
    question: "Who should we call today?",
    parts: REOPENED,
    theirs: {
      line: "Takes care of the call",
      parts: [
        { fact: "Calls back fast", by: "Voice agent", icon: LuPhoneCall },
        { fact: "Handles pushback", by: "Live conversation", icon: LuMessagesSquare },
        { fact: "Books the meeting", by: "Scheduling", icon: LuCalendarCheck },
      ],
      result: "Every lead called",
    },
    ours: { line: "Tells you who, and why", result: "1 deal to reopen" },
  },
  reasons: [
    {
      title: "Make the call that matters",
      line: "They said no in the spring, hired someone who used you and came back to your pricing page. Your agent tells you to call today.",
      picture: "dots",
    },
    {
      title: "Pick up where you left off",
      line: "The event, the email, the last call, the new job. Whoever calls starts from there.",
      picture: "story",
    },
    {
      title: "Let your own team call",
      line: "A rep, Claude or a voice agent: they all read the same account in Pancake. You choose who picks up the phone.",
      picture: "agents",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Calling leads and customers for you", pancake: { text: "Knowing who to call, and why" } },
    { feature: "Where it starts", theirs: "A form fill, your CRM and past calls", pancake: PANCAKE.start },
    { feature: "Who makes the call", theirs: "Its voice agents", pancake: { text: "Your team, or any agent you choose" } },
    { feature: "What it remembers", theirs: "Calls and CRM records", pancake: PANCAKE.remembers },
    { feature: "Price", theirs: "On quote, after a demo", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "11x",
      "11x sells AI agents that call leads and customers, qualify them and follow up by email, SMS or WhatsApp.",
    ),
    {
      q: "Can we use 11x and Pancake together?",
      a: "Yes. 11x makes the calls, and Pancake says which accounts to call, why now, and which ones a colleague already handles.",
    },
    {
      q: "Do we have to hand our calls to an AI?",
      a: "Not with Pancake. It tells your team who to call and what changed on the account. A person on your team makes the call, or an agent you choose.",
    },
    prices("11x publishes no prices and asks you to book a demo."),
  ],
  sources: [
    { href: "https://www.11x.ai/", label: "11x product page" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function ElevenXVsPancakePage() {
  return <VersusPage config={config} />;
}
