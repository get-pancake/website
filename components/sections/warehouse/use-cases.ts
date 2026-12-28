import type { SourceId } from "./Source";

/**
 * The use cases. The homepage shows five of them, a card each (UseCases.tsx), and every one is a page of
 * the site (`page`, use-cases/data.ts). A use case has one name, its `title`: on its card and the tab over it, in the
 * menu of the bar, on the page that lists them, on its own page and in the footer (2026-12-28).
 *
 * A title is what the team gets, in plain words, and a `line` says how: who it is about, what your agent does, what
 * comes of it. Somebody who reads both once can tell the use case to a colleague: a job that every team has, never a
 * special case. The order is what brings new deals first (who to reach out to, then never miss a lead), then upsell,
 * churn and ambassadors. It is the same everywhere.
 *
 * `word` is the tab on a phone, where a title has no room. `line` is at most 82 characters: two lines on a phone.
 * `reads` is what the agent goes and crosses for the job, three of them: tools and news by their own names, the ones of
 * the table on its page. `label` says for a screen reader what the picture shows.
 */
export type Job = { id: string; page: string; title: string; line: string; reads: readonly SourceId[]; label: string };

/** the homepage's, in its order */
export const USE_CASES: readonly (Job & { word: string })[] = [
  {
    id: "who",
    page: "who-to-reach-out-to",
    title: "Identify who to reach out to",
    word: "Outreach",
    line: "20,000 people could buy from you. Your agent finds the five to contact now, and says why.",
    reads: ["hubspot", "changes", "visits"],
    label: "Everyone you know or could sell to stands in one crowd, asleep. One of them wakes up: your agent sees why, and that person comes to the front, among the five to contact now.",
  },
  {
    id: "leads",
    page: "warm-contacts",
    title: "Never miss a lead",
    word: "Leads",
    line: "Your agent catches everyone who likes your posts, visits your site or starts a trial.",
    reads: ["posts", "visits", "posthog"],
    label: "People come in through three doors: your posts, your site and your trial. Your agent sees each of them, and each one becomes a new lead.",
  },
  {
    id: "upsell",
    page: "bigger-plans",
    title: "Find who is ready for a bigger plan",
    word: "Upsell",
    line: "When a customer’s usage doubles or a new team joins, your agent tells sales.",
    reads: ["posthog", "stripe", "size"],
    label: "Your customers as buildings: one is ready for more, and your agent adds a floor.",
  },
  {
    id: "churn",
    page: "churn-alerts",
    title: "See churn before it happens",
    word: "Churn",
    line: "Usage drops or a champion leaves: your agent asks sales to call before the customer cancels.",
    reads: ["posthog", "changes", "stripe"],
    label: "A customer goes quiet and drifts to the edge of the pool; your agent throws the ring and pulls it back.",
  },
  {
    id: "ambassadors",
    page: "ambassadors",
    title: "Identify your ambassadors",
    word: "Ambassadors",
    line: "Your agent finds your most active users, and asks them to recommend you.",
    reads: ["posthog", "stripe", "posts"],
    label: "Your agent finds a very active user in the crowd, who goes up on a podium with a megaphone and talks about you.",
  },
];

/** the ones that have a page and no card on the homepage */
const OTHERS: readonly Job[] = [
  {
    id: "signals",
    page: "hot-accounts",
    title: "See which accounts are heating up",
    line: "A target account gets a new leader or raises money: your agent says who to call.",
    reads: ["changes", "posthog", "visits"],
    label: "Every account on one board; the one where something new happens comes up.",
  },
  {
    id: "tam",
    page: "fresh-tam",
    title: "Keep your TAM fresh",
    line: "Your agent adds companies that fit, removes the others, and tells each rep.",
    reads: ["changes", "hiring", "posthog"],
    label: "A target with the companies you can sell to. One starts to fit and comes in, another one is no longer a target and leaves.",
  },
  {
    id: "market",
    page: "market-upsell",
    title: "Upsell when the market says it is time",
    line: "A customer raises money, hires or gets a new leader: your agent says what to offer them.",
    reads: ["changes", "hiring", "stripe"],
    label: "Your customers as mailboxes: there is news at one of them, your agent writes to it, and its flag goes up.",
  },
  {
    id: "account",
    page: "account-story",
    title: "The full account story, and the next step",
    line: "Your agent puts every call, email and visit together, and says what to do next.",
    reads: ["hubspot", "gong", "visits"],
    label: "Someone asks to catch up on an account. Your agent puts its story together block by block, then says what to do next.",
  },
  {
    id: "contacts",
    page: "missing-roles",
    title: "Find who is missing from the deal",
    line: "On each deal, your agent finds the decision makers you have not met yet.",
    reads: ["hubspot", "gong", "changes"],
    label: "The people you know at an account stand round a table with an empty place. Your agent finds who is missing, and that person takes the place.",
  },
];

/** the page that lists them (app/use-cases); each one is under it */
export const USE_CASES_PATH = "/use-cases";
/** where one is on the homepage: a link to it lands on its card */
export const placeOf = (id: string) => `use-case-${id}`;
/** the ten, the homepage's first and in its order */
export const ALL_USE_CASES: readonly Job[] = [...USE_CASES, ...OTHERS];
/** the use case a page tells in full */
export const jobOf = (page: string): Job => {
  const job = ALL_USE_CASES.find((u) => u.page === page);
  if (!job) throw new Error(`no use case has the page "${page}"`);
  return job;
};
