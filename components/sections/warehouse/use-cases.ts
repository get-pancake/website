import type { SourceId } from "./Source";

/**
 * The use cases. The homepage shows five of them, a card each (UseCases.tsx), and every one is a page of
 * the site (`page`, use-cases/data.ts) under the same title: a visitor who follows it knows where they are.
 *
 * A title is what the team gets, in one line and in plain words (2026-12-18: the former ones named a
 * feature). The order is the one of the line under the H1: what brings new deals (2026-12-28: who to reach
 * out to first, then never miss a lead), then upsell, churn and ambassadors. It is the same on the homepage,
 * in the menu of the bar, on the page that lists them and in the footer.
 *
 * `short` is the same name where there is only room for a few words, on one line: the panel of the bar, the
 * footer and the tabs over the cards. `word` is the same tab on a phone. `line` is at most 82 characters: two lines on a phone. `reads` is what the agent goes and
 * crosses for the job, three of them: tools and news by their own names, the ones of the table on its page.
 * `label` says for a screen reader what the picture shows.
 */
export type Job = { id: string; page: string; title: string; short: string; line: string; reads: readonly SourceId[]; label: string };

/** the homepage's, in its order */
export const USE_CASES: readonly (Job & { word: string })[] = [
  {
    id: "who",
    page: "who-to-reach-out-to",
    title: "Identify who to reach out to",
    short: "Who to reach out to",
    word: "Contacts",
    line: "Out of 20,000 people, your agent finds the five to contact now, and says why.",
    reads: ["hubspot", "changes", "rb2b"],
    label: "Everyone you know or could sell to stands in one crowd, asleep. One of them wakes up: your agent sees why, and that person comes to the front, among the five to contact now.",
  },
  {
    id: "leads",
    page: "warm-contacts",
    title: "Never miss a lead",
    short: "Catch every lead",
    word: "Leads",
    line: "Your agent catches everyone who likes a post, visits your site or starts a trial.",
    reads: ["rb2b", "posts", "hiring"],
    label: "People come in through three doors: your posts, your site and your trial. Your agent sees each of them, and each one becomes a new lead.",
  },
  {
    id: "upsell",
    page: "bigger-plans",
    title: "Find who is ready for a bigger plan",
    short: "Ready for a bigger plan",
    word: "Upsell",
    line: "Usage doubles or the company grows: your agent sees it and makes the offer.",
    reads: ["posthog", "stripe", "hiring"],
    label: "Your customers as buildings: one is ready for more, and your agent adds a floor.",
  },
  {
    id: "churn",
    page: "churn-alerts",
    title: "See churn before it happens",
    short: "Churn before it happens",
    word: "Churn",
    line: "Logins drop or your champion leaves: your agent steps in while there is time.",
    reads: ["posthog", "changes", "stripe"],
    label: "A customer goes quiet and drifts to the edge of the pool; your agent throws the ring and pulls it back.",
  },
  {
    id: "ambassadors",
    page: "ambassadors",
    title: "Identify your ambassadors",
    short: "Your ambassadors",
    word: "Ambassadors",
    line: "Your agent spots your most active users and asks them to spread the word.",
    reads: ["posthog", "stripe", "posts"],
    label: "Your agent finds a very active user in the crowd, who goes up on a podium with a megaphone and talks about you.",
  },
];

/** the ones that have a page and no card on the homepage */
const OTHERS: readonly Job[] = [
  {
    id: "signals",
    page: "hot-accounts",
    title: "Track market signals",
    short: "Market signals",
    line: "A new leader, fresh funding, a job post: your agent sees it and says who to call.",
    reads: ["changes", "posthog", "rb2b"],
    label: "Every account on one board; the one where something new happens comes up.",
  },
  {
    id: "tam",
    page: "fresh-tam",
    title: "Keep your TAM fresh",
    short: "A fresh TAM",
    line: "New companies that fit come in, the others go out, and your CRM stays up to date.",
    reads: ["changes", "hiring", "posthog"],
    label: "A target with the companies you can sell to. One starts to fit and comes in, another one does not fit any more and leaves.",
  },
  {
    id: "market",
    page: "market-upsell",
    title: "Upsell when the market says it is time",
    short: "Upsell at the right time",
    line: "A customer raises, hires or gets a new leader: your agent says it is time to call.",
    reads: ["changes", "hiring", "stripe"],
    label: "Your customers as mailboxes: there is news at one of them, your agent writes to it, and its flag goes up.",
  },
  {
    id: "contacts",
    page: "missing-roles",
    title: "Find who is missing from the deal",
    short: "Missing from the deal",
    line: "Your agent sees who you know at an account and finds the person you are missing.",
    reads: ["hubspot", "gong", "changes"],
    label: "The people you know at an account stand round a table with an empty place. Your agent finds who is missing, and that person takes the place.",
  },
  {
    id: "account",
    page: "account-story",
    title: "The full account story, and the next step",
    short: "The full account story",
    line: "Your agent puts every call, email and visit together, and says what to do next.",
    reads: ["hubspot", "gong", "rb2b"],
    label: "Someone asks to catch up on an account. Your agent puts its story together block by block, then says what to do next.",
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
