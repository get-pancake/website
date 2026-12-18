import type { MetadataRoute } from "next";
import { COMPARE_PATH } from "@/components/sections/compare/compare-data";
import { CONNECT_PATHS } from "@/components/sections/guide-claude/connect-copy";
import { PLAYS_PATH } from "@/components/sections/plays/plays-copy";
import { SIGNAL_PATHS } from "@/components/sections/plays/plays-signals";
import { hrefOf, USE_CASE_PAGES, USE_CASES_PATH } from "@/components/sections/warehouse/use-cases/data";
import { getAllPosts } from "@/lib/posts";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { approvedVerticals, verticalUrl } from "@/lib/verticals";

/** Hourly, so a scheduled post (lib/posts.ts publishedAt) is listed once it is live, not before. */
export const revalidate = 3600;

/**
 * Parse a frontmatter date, falling back to "now" when missing/unparseable.
 * Guards the build: an invalid date reaches `Date.toISOString()` during
 * prerender and throws `RangeError: Invalid time value`, failing the whole deploy.
 */
function safeDate(value: string | undefined): Date {
  const parsed = new Date(value ?? "");
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

/** 2026-12-17: the GTM warehouse plans (lib/offer.ts). Every page that shows the
 *  pricing section, the closing words or a price answer changed with it: the 40 industries, their
 *  hub, /plays and its three examples. */
const OFFER_CHANGED = "2026-12-17";

/** The use cases (warehouse/use-cases/data.ts): move it when their words change. */
const USE_CASES_CHANGED = "2026-12-16";

/** The hub changes when any listed page does: its lastmod = the newest approved config date. */
function maxUpdated(): string {
  return approvedVerticals()
    .map((v) => v.updated)
    .sort()
    .at(-1)!;
}

/** The newest of several ISO dates (missing ones skipped). */
function newest(...dates: (string | undefined)[]): string {
  return dates
    .filter((d): d is string => Boolean(d))
    .sort()
    .at(-1)!;
}

/** The blog index changes with both the introduction and the latest published post. */
function newestPostDate(): Date {
  const dates = getAllPosts().map((p) => safeDate(p.last_updated || p.date).getTime());
  return new Date(Math.max(Date.parse("2026-12-14"), ...dates));
}

/**
 * Static pages carry the date their visible content last changed — bump the
 * entry when you ship a copy/content change to that page. `new Date()` here
 * stamped every build as a change, which teaches Google to ignore <lastmod>
 * for the whole sitemap (blog posts and /for included). A bulk phrase swap
 * across many pages is not a content change: don't bump for it.
 *
 * 2026-10-07 (audit 6.4): the homepage, /pricing (title, 6e6df1e), the guide
 * and the 7 comparison pages changed copy today; the comparison dates match
 * GtmComparisonPage's PAGE_MODIFIED (JSON-LD dateModified). /open-roadmap left
 * the sitemap the same day: it is noindex until its future is decided (D14).
 *
 * /plays reads part of its content from data, so its entry takes the newer of the page's own
 * date and that data's (2026-10-07): it shows every approved /for prompt verbatim (maxUpdated).
 *
 * 2026-10-13 (the launch, #333): the homepage and /pricing were rebuilt, /support gained the
 * credit plan's billing answers, the comparisons hub dropped its "AI agents" group and the ten
 * comparison pages took the credit plan's prices and the 7-day trial (PAGE_MODIFIED moved too).
 *
 * 2026-10-17 (the footer's Features column): /chatgpt and /codex (the guide narrowed to one AI
 * client) and three signal pages under /plays are new; /claude's control card names the app's
 * "Claude & Codex" settings page.
 *
 * 2026-11-16 (SEO audit): four entries had fallen behind their page. The homepage was rebuilt
 * after 2026-10-13 (#355, #388, #403) and took ERA Group's quote today (#410); /pricing took
 * the three plans (#346, #350) and the copy pass of 2026-11-13 (#403); /white-glove became a
 * booking page (#382, #385, #386, last on 2026-11-08); /claude took the trial's credits
 * (#365, 2026-11-03). /plays and the Octave page say there is no cap on leads per
 * search any more, and /compare took a new title, order and alternatives list, all today.
 *
 * 2026-11-17: the thirteen GTM tool comparison pages name the search people make for another
 * tool ("Clay alternative" over the H1, "Is Pancake a Clay alternative?" in the FAQ, "More
 * competitors compared"). The four AI agent pages and /compare did not change.
 *
 * 2026-12-15: the offer (OFFER_CHANGED): the homepage, /pricing, /white-glove, /support, /claude,
 * the Plays pages and the comparisons that quoted Pancake's old price. ZoomInfo's did not.
 *
 * 2026-12-16: the homepage was rebuilt around the GTM warehouse, and /use-cases with its nine pages
 * are new (USE_CASES_CHANGED). /white-glove left the site (a 301 to /demo, next.config.mjs), and so
 * did the pages and posts of the older stories (lib/retired-pages.mjs).
 *
 * 2026-12-18: the homepage's use cases, reasons and testimonials changed, and so did the nine use case
 * pages (USE_CASES_CHANGED).
 */
const STATIC_PAGES: { path: string; updated: string; priority: number }[] = [
  { path: "", updated: USE_CASES_CHANGED, priority: 1.0 },
  { path: USE_CASES_PATH, updated: USE_CASES_CHANGED, priority: 0.8 },
  ...USE_CASE_PAGES.map((page) => ({ path: hrefOf(page), updated: USE_CASES_CHANGED, priority: 0.8 })),
  { path: "/pricing", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/careers", updated: "2026-10-13", priority: 0.5 },
  { path: "/research", updated: "2026-11-05", priority: 0.7 },
  { path: "/research/marketing-memory", updated: "2026-11-05", priority: 0.7 },
  { path: "/privacy", updated: "2026-10-13", priority: 0.3 },
  { path: "/terms", updated: "2026-09-18", priority: 0.3 },
  { path: "/support", updated: OFFER_CHANGED, priority: 0.3 },
  { path: "/support/attio", updated: "2026-11-18", priority: 0.3 },
  { path: "/support/hubspot", updated: "2026-11-18", priority: 0.3 },
  // the guide the site links; its twin with the campaign offer (/guides/claude) is noindex
  // 2026-11-20: the setup steps list the fifth skill (pancake-onboarding), as the plugins ship it
  { path: "/claude", updated: OFFER_CHANGED, priority: 0.7 },
  // one page per AI client besides Claude (connect-copy.ts), new on 2026-10-17
  { path: CONNECT_PATHS.chatgpt, updated: "2026-10-17", priority: 0.7 },
  { path: CONNECT_PATHS.codex, updated: "2026-10-17", priority: 0.7 },
  // example Plays (audit plan 3.7), new on 2026-10-07
  { path: PLAYS_PATH, updated: newest(OFFER_CHANGED, maxUpdated()), priority: 0.7 },
  // one page per way a Play finds companies (plays-signals.ts), new on 2026-10-17; the hiring and
  // tech-stack pages show /for prompts, so they move with that data too
  { path: SIGNAL_PATHS.funding, updated: OFFER_CHANGED, priority: 0.7 },
  { path: SIGNAL_PATHS.hiring, updated: newest(OFFER_CHANGED, maxUpdated()), priority: 0.7 },
  { path: SIGNAL_PATHS.stack, updated: newest(OFFER_CHANGED, maxUpdated()), priority: 0.7 },
  // the hub and the indexed tool guides
  { path: COMPARE_PATH, updated: "2026-12-14", priority: 0.7 },
  { path: "/lemlist-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/origami-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  // the GTM competitors buyers compare (audit plan 3.10), new on 2026-10-07
  { path: "/unify-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/octave-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/alta-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  // data, cold email and outreach tools, new on 2026-11-10 (each page's own `modified`)
  { path: "/clay-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/apollo-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/zoominfo-vs-pancake", updated: "2026-12-14", priority: 0.8 },
  { path: "/instantly-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/heyreach-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/11x-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
  { path: "/smartlead-vs-pancake", updated: OFFER_CHANGED, priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...STATIC_PAGES.map((p) => ({
      url: `${SITE_ORIGIN}${p.path}`,
      lastModified: new Date(p.updated),
      priority: p.priority,
    })),
    { url: `${SITE_ORIGIN}/blog`, lastModified: newestPostDate(), priority: 0.8 },
    // /for — the Industries hub + every APPROVED vertical (drafts are noindex and
    // stay out). lastModified = the config's fixed `updated` date (no daily churn), or the last
    // change of the blocks they all share.
    ...(approvedVerticals().length
      ? [{ url: `${SITE_ORIGIN}/for`, lastModified: new Date(newest(OFFER_CHANGED, maxUpdated())), priority: 0.7 }]
      : []),
    ...approvedVerticals().map((v) => ({
      url: verticalUrl(v),
      lastModified: new Date(newest(v.updated, OFFER_CHANGED)),
      priority: 0.7 as number,
    })),
    ...getAllPosts().map((post) => ({
      url: `${SITE_ORIGIN}/blog/${post.slug}`,
      lastModified: safeDate(post.last_updated || post.date),
      priority: 0.7 as number,
    })),
  ];
}
