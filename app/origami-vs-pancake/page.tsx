import type { Metadata } from "next";

import {
  comparisonViewport,
  GtmComparisonPage,
  type GtmComparisonConfig,
} from "@/components/sections/comparison/GtmComparisonPage";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";

// 2026-10-07: origami.chat now recommends plays and runs the ones you approve ("Origami gets
// customers for you"), so the "suggestions vs Plays that run" framing is gone.
// 2026-10-13: "credits versus one price" is gone too, because Pancake bills in credits since
// the credit plan (pancake-cmo PR #1220, lib/pricing.ts). The angle is what a search leaves you
// with: Origami researches the live web and builds lists on demand; a Pancake Play searches
// again on the schedule the customer picks and opens the conversation. The two credits are
// different units, so the page never sets the numbers side by side as if they were one.
// Whether an approved Origami play repeats on its own is not on its site, so this
// page never claims it doesn't. Title and verdict await the founder's sign-off.
const title = "Origami and Pancake | Where each fits in your stack";
const description = "Origami researches companies across the web. Pancake gives each account a history so your team can see what changed since the previous search.";

export const viewport = comparisonViewport;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/origami-vs-pancake` },
  // Share card via lib/social-meta.ts (2026-10-07, audit 8.1/8.4): the shared
  // homepage card, so the alt is its printed text, not this page's name.
  ...social({ path: "/origami-vs-pancake", title, description }),
};

const config: GtmComparisonConfig = {
  slug: "origami-vs-pancake",
  competitor: "Origami",
  modified: "2026-12-14",
  heroLede: "Keep the research when the next list arrives.",
  heroSummary: description,
  pitch: { title: "What changed since your last search?", lede: description },
  differencesLede: "Start with the decision your team wants to make. Then decide who will maintain the data behind it.",
  differences: [
    { n: "01", title: "What Origami does", body: "Build a list of software companies expanding their sales team." },
    { n: "02", title: "What your team needs", body: "Match the new list against earlier research and check which companies are already customers." },
    { n: "03", title: "What to ask Pancake", body: "“Which new companies fit our target market and have no owner?”" },
  ],
  rows: [
    { feature: "Core job", competitor: { text: "Live-web research, lists, and the plays you approve", mark: "yes" }, pancake: { text: "A revenue data warehouse that matches records and applies your sales rules", mark: "yes" } },
    { feature: "Live-web sources", competitor: { text: "Searches 50+ sources", mark: "yes" }, pancake: { text: "Eight ways a Play finds leads", mark: "yes" } },
    { feature: "Contact enrichment", competitor: { text: "Contact-data waterfalls", mark: "yes" }, pancake: { text: "Each search discovers, enriches, and qualifies leads", mark: "yes" } },
    { feature: "Content", competitor: { text: "Drafts posts and visuals on Pro and up", mark: "yes" }, pancake: { text: "Focused on outbound" } },
    { feature: "Outbound", competitor: { text: "Included multichannel sequencer", mark: "yes" }, pancake: { text: "A personal message for every lead, from your own account", mark: "yes" } },
    { feature: "Shared GTM Brain", competitor: { text: "Research and workflow context" }, pancake: { text: "Built from your website; every Play starts from it", mark: "yes" } },
    { feature: "Public starting price", competitor: { text: "$49/month, 4,000 credits", mark: "yes" }, pancake: { text: "$99/month, 60,000 credits", mark: "yes" } },
    { feature: "Best for", competitor: { text: "Teams that want live-web lists, contact data, and content" }, pancake: { text: "Revenue teams that want a shared account history without maintaining the warehouse" } },
  ],
  closingTitle: "See it with your stack",
  closingLede: "Bring a question about your accounts. We’ll show you which data and rules you need to answer it.",
  faqs: [
    { q: "What roles do Origami and Pancake play?", a: description },
    { q: "Do we have to build our own warehouse?", a: "Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up. We scope custom connectors and direct warehouse access separately." },
    { q: "Does Origami create content?", a: "Yes, on Pro and up. Its Content mode drafts a post and a branded visual for your review. Pancake doesn't create content: it finds your buyers and starts the conversation." },
    { q: "Does Origami run outbound?", a: "Origami includes a multichannel sequencer, so it can support outbound execution after a list is created. Pancake ties outreach to the lead: each one arrives with one line on why they fit, and its personal message is written from that reason. A reply stops the sequence." },
    { q: "Which is better for prospect research?", a: "Origami may be the better fit for teams that primarily want natural-language searches across many live sources, data waterfalls, and flexible list building. Pancake is the better fit when you want a Play that keeps searching and starts each conversation for you." },
    { q: "How does pricing compare?", a: "As of October 2026, Origami starts free, then $49, $129 or $399 a month by credits and senders. Pancake starts at $99 a month per workspace with 60,000 credits, and unused credits roll over. A credit is a different unit in each product, so compare what each plan covers before purchasing." },
  ],
  related: [
    { href: "/lemlist-vs-pancake", label: "Lemlist and Pancake" },
    { href: "/", label: "how Pancake works" },
  ],
  sources: [
    { href: "https://origami.chat/", label: "Origami product page" },
    { href: "https://origami.chat/pricing", label: "Origami pricing" },
    { href: `${SITE_ORIGIN}/`, label: "Pancake product page" },
  ],
};

export default function OrigamiVsPancakePage() {
  return <GtmComparisonPage config={config} />;
}
