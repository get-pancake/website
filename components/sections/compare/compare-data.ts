// components/sections/compare/compare-data.ts — every comparison page, in one list.
//
// 2026-10-07 (founder: "inspire-toi de la compet pour rendre accessible les pages que t'as
// créées"): the comparison pages were linked from nowhere but the sitemap and llms.txt. Unify,
// Origami, Octave and Alta all link theirs from a hub and from each other, so Pancake does too.
// This reverses the 2026-09-03 call to keep the comparison pages out of sight.
//
// 2026-12-28: 11x and Alta left. They sell agents that do the prospecting, which is not what Pancake is compared
// with any more. Their addresses go to /compare (lib/retired-pages.mjs).
//
// Read by /compare (the links to the tools + ItemList JSON-LD) and by VersusPage ("More
// comparisons"), which fails the build when a page is missing here.

export const COMPARE_PATH = "/compare";

/** Job order on /compare. */
export const COMPARE_GROUPS = ["Data and platforms", "Research and signals", "Outreach"] as const;
export type CompareGroup = (typeof COMPARE_GROUPS)[number];

export type CompareEntry = {
  slug: string;
  competitor: string;
  group: CompareGroup;
};

export const COMPARISONS: readonly CompareEntry[] = [
  { slug: "clay-vs-pancake", competitor: "Clay", group: "Data and platforms" },
  { slug: "cargo-vs-pancake", competitor: "Cargo", group: "Data and platforms" },
  { slug: "apollo-vs-pancake", competitor: "Apollo", group: "Data and platforms" },
  { slug: "zoominfo-vs-pancake", competitor: "ZoomInfo", group: "Data and platforms" },
  { slug: "origami-vs-pancake", competitor: "Origami", group: "Research and signals" },
  { slug: "unify-vs-pancake", competitor: "Unify", group: "Research and signals" },
  { slug: "octave-vs-pancake", competitor: "Octave", group: "Research and signals" },
  { slug: "instantly-vs-pancake", competitor: "Instantly", group: "Outreach" },
  { slug: "lemlist-vs-pancake", competitor: "Lemlist", group: "Outreach" },
  { slug: "heyreach-vs-pancake", competitor: "HeyReach", group: "Outreach" },
  { slug: "smartlead-vs-pancake", competitor: "Smartlead", group: "Outreach" },
];

export const comparePath = (c: CompareEntry) => `/${c.slug}`;
export const compareName = (c: CompareEntry) => c.competitor + " and Pancake";
export const compareEntry = (slug: string) => COMPARISONS.find((c) => c.slug === slug);

/** The hub's groups, in COMPARE_GROUPS order; an empty group is dropped. */
export function compareGroups(): { group: CompareGroup; items: CompareEntry[] }[] {
  return COMPARE_GROUPS.map((group) => ({ group, items: COMPARISONS.filter((c) => c.group === group) })).filter(
    (g) => g.items.length > 0,
  );
}

/** The other pages of a page's group, in hub order. */
export function compareSiblings(slug: string): CompareEntry[] {
  const self = compareEntry(slug);
  if (!self) return [];
  return COMPARISONS.filter((c) => c.group === self.group && c.slug !== slug);
}
