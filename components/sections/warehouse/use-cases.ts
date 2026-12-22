import type { Layer } from "./data";

/**
 * The use cases of the homepage: the block under the warehouse (UseCases.tsx). Each one is a page of the
 * site too (`page`, use-cases/data.ts), under the same title: a visitor who follows it knows where they
 * are. The pages, the list of them, the menu and the footer take their title from here, and a use case
 * has no other name (2026-12-21: the menu had shorter ones).
 *
 * A title is what the team gets, in one line and in plain words (2026-12-18: the former ones named a
 * feature). The order is the one of the line under the H1: what brings new deals (2026-12-21: never miss a
 * lead, then who to reach out to), then upsell, churn and ambassadors.
 *
 * `tab` is the name on a phone's row of tabs, where the seven fit side by side down to 360px. `line` is
 * at most 82 characters: two lines on the same phone. `layers` are the three parts of the warehouse the
 * job takes, in the colours of its picture: it works because they are together, and its page shows what
 * each of them knows. `stay` is how long a scene is
 * in front, in seconds: it comes in on its still (stills.json), tells two short stories to the end, and
 * leaves while the last result is there to read. So it is the time from that moment of the scene to this
 * one, and half a second, as it sets off softly. `label` says for a screen reader what the picture shows.
 */
export type Job = { id: string; page: string; title: string; line: string; layers: readonly Layer[]; label: string };
export type UseCase = Job & { tab: string; stay: number };

export const USE_CASES: readonly UseCase[] = [
  {
    id: "leads",
    page: "warm-contacts",
    tab: "Leads",
    title: "Never miss a lead",
    line: "Your agent catches everyone who likes a post, visits your site or starts a trial.",
    layers: ["market", "product", "crm"],
    stay: 10.4,
    label: "People come in through three doors: your posts, your site and your trial. Your agent sees each of them, and each one becomes a new lead.",
  },
  {
    id: "contacts",
    page: "missing-roles",
    tab: "Contacts",
    title: "Identify who to reach out to",
    line: "Your agent sees who you know at an account and finds the person you are missing.",
    layers: ["crm", "market", "product"],
    stay: 11.5,
    label: "The people you know at an account stand round a table with an empty place. Your agent finds who is missing, and that person takes the place.",
  },
  {
    id: "signals",
    page: "hot-accounts",
    tab: "Signals",
    title: "Track market signals",
    line: "A new leader, fresh funding, a job post: your agent sees it and says who to call.",
    layers: ["market", "crm", "product"],
    stay: 11.2,
    label: "Every account on one board; the one where something new happens comes up.",
  },
  {
    id: "tam",
    page: "fresh-tam",
    tab: "TAM",
    title: "Keep your TAM fresh",
    line: "New companies that fit come in, the others go out, and your CRM stays up to date.",
    layers: ["market", "product", "crm"],
    stay: 11.6,
    label: "A target with the companies you can sell to. One starts to fit and comes in, another one does not fit any more and leaves.",
  },
  {
    id: "upsell",
    page: "bigger-plans",
    tab: "Upsell",
    title: "Find who is ready for a bigger plan",
    line: "Usage doubles or the company grows: your agent sees it and makes the offer.",
    layers: ["product", "billing", "market"],
    stay: 10.8,
    label: "Your customers as buildings: one is ready for more, and your agent adds a floor.",
  },
  {
    id: "churn",
    page: "churn-alerts",
    tab: "Churn",
    title: "See churn before it happens",
    line: "Logins drop or your champion leaves: your agent steps in while there is time.",
    layers: ["product", "crm", "market"],
    stay: 11.8,
    label: "A customer goes quiet and drifts to the edge of the pool; your agent throws the ring and pulls it back.",
  },
  {
    id: "ambassadors",
    page: "ambassadors",
    tab: "Fans",
    title: "Identify your ambassadors",
    line: "Your agent spots your most active users and asks them to spread the word.",
    layers: ["product", "billing", "market"],
    stay: 11.8,
    label: "Your agent finds a very active user in the crowd, who goes up on a podium with a megaphone and talks about you.",
  },
];

/** the two that have a page and are not in the homepage's block */
const OTHERS: readonly Job[] = [
  {
    id: "market",
    page: "market-upsell",
    title: "Upsell when the market says it is time",
    line: "A customer raises, hires or gets a new leader: your agent says it is time to call.",
    layers: ["market", "billing", "crm"],
    label: "Your customers as mailboxes: there is news at one of them, your agent writes to it, and its flag goes up.",
  },
  {
    id: "account",
    page: "account-story",
    title: "The full account story, and the next step",
    line: "Your agent puts every call, email and visit together, and says what to do next.",
    layers: ["crm", "product", "market"],
    label: "Someone asks to catch up on an account. Your agent puts its story together block by block, then says what to do next.",
  },
];

/** where one is on the page: a link to it opens it */
export const placeOf = (id: string) => `use-case-${id}`;
/** the nine, the homepage's first and in its order */
export const ALL_USE_CASES: readonly Job[] = [...USE_CASES, ...OTHERS];
/** the use case a page tells in full */
export const jobOf = (page: string): Job => {
  const job = ALL_USE_CASES.find((u) => u.page === page);
  if (!job) throw new Error(`no use case has the page "${page}"`);
  return job;
};
