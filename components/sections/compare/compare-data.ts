// components/sections/compare/compare-data.ts — every comparison page, in one list.
//
// 2026-10-07 (founder: "inspire-toi de la compet pour rendre accessible les pages que t'as
// créées"): the comparison pages were linked from nowhere but the sitemap and llms.txt. Unify,
// Origami, Octave and Alta all link theirs from a hub and from each other, so Pancake does too.
// This reverses the 2026-09-03 call to keep the comparison pages out of sight.
//
// Read by the /compare hub (cards + ItemList JSON-LD) and by GtmComparisonPage ("More
// comparisons" siblings and the "See all comparisons" link back to the hub).
//
// `line` is the page's own heroLede, verbatim: the hub never writes copy for a page, as the /for
// hub reads each vertical's own hubLine. GtmComparisonPage checks the pair at build time, so a
// new comparison page missing here, or a lede edited on its page and not here, fails the build
// with the fix in the message.

export const COMPARE_PATH = "/compare";

/** Job order on /compare. Earlier general-purpose assistant guides remain accessible by URL. */
export const COMPARE_GROUPS = ["Data and platforms", "Research and signals", "Outreach and agents", "AI agents"] as const;
export type CompareGroup = (typeof COMPARE_GROUPS)[number];
export const COMPARE_HUB_GROUPS = COMPARE_GROUPS.filter((group) => group !== "AI agents");

export type CompareEntry = {
  slug: string;
  competitor: string;
  group: CompareGroup;
  /** Must match the corresponding guide's heroLede. */
  line: string;
};

export const COMPARISONS: readonly CompareEntry[] = [
  { slug: "clay-vs-pancake", competitor: "Clay", group: "Data and platforms", line: "Enrich a list without rebuilding the account history." },
  { slug: "apollo-vs-pancake", competitor: "Apollo", group: "Data and platforms", line: "See which contacts already have a relationship with you." },
  { slug: "zoominfo-vs-pancake", competitor: "ZoomInfo", group: "Data and platforms", line: "Compare GTM One’s workspace with a managed revenue warehouse." },
  { slug: "origami-vs-pancake", competitor: "Origami", group: "Research and signals", line: "Keep the research when the next list arrives." },
  { slug: "unify-vs-pancake", competitor: "Unify", group: "Research and signals", line: "Weigh a new signal against the whole relationship." },
  { slug: "octave-vs-pancake", competitor: "Octave", group: "Research and signals", line: "Apply your buyer definitions to changing account data." },
  { slug: "instantly-vs-pancake", competitor: "Instantly", group: "Outreach and agents", line: "Decide who belongs in an email campaign." },
  { slug: "lemlist-vs-pancake", competitor: "Lemlist", group: "Outreach and agents", line: "Choose an audience before you build a sequence." },
  { slug: "heyreach-vs-pancake", competitor: "HeyReach", group: "Outreach and agents", line: "Check ownership before assigning a sender." },
  { slug: "smartlead-vs-pancake", competitor: "Smartlead", group: "Outreach and agents", line: "Check your audience before scaling email volume." },
  { slug: "11x-vs-pancake", competitor: "11x", group: "Outreach and agents", line: "Give your team one account history across channels." },
  { slug: "alta-vs-pancake", competitor: "Alta", group: "Outreach and agents", line: "Put an inbound request in context before responding." },
  // general agents and agent runtimes: live pages, off the hub (COMPARE_HUB_GROUPS)
  { slug: "claude-tag-vs-pancake", competitor: "Claude Tag", group: "AI agents", line: "A shared AI teammate versus a GTM platform that finds your buyers." },
  { slug: "viktor-vs-pancake", competitor: "Viktor", group: "AI agents", line: "A general AI employee versus a GTM platform built to bring you customers." },
  { slug: "openclaw-vs-pancake", competitor: "OpenClaw", group: "AI agents", line: "An agent runtime you assemble versus Plays that run for you." },
  { slug: "pancake-vs-paperclips", competitor: "Paperclip", group: "AI agents", line: "An AI company control plane versus a managed GTM platform." },
];

/** Practical guides to using account data. */
export const GTM_ALTERNATIVES_POSTS = [
  "buying-signals-b2b",
  "ai-account-research",
  "mcp-for-sales",
] as const;

export const comparePath = (c: CompareEntry) => `/${c.slug}`;
export const compareName = (c: CompareEntry) => c.group === "AI agents" ? c.competitor + " vs Pancake" : c.competitor + " and Pancake";
export const compareEntry = (slug: string) => COMPARISONS.find((c) => c.slug === slug);

/** The hub's groups, in COMPARE_HUB_GROUPS order; an empty group is dropped. */
export function compareGroups(): { group: CompareGroup; items: CompareEntry[] }[] {
  return COMPARE_HUB_GROUPS.map((group) => ({ group, items: COMPARISONS.filter((c) => c.group === group) })).filter(
    (g) => g.items.length > 0,
  );
}

/** The other pages of a page's group, in hub order. */
export function compareSiblings(slug: string): CompareEntry[] {
  const self = compareEntry(slug);
  if (!self) return [];
  return COMPARISONS.filter((c) => c.group === self.group && c.slug !== slug);
}
