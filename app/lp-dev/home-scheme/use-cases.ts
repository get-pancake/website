/**
 * The use cases of the homepage: the block under the warehouse (UseCases.tsx). The pages of the menu
 * have their own (use-cases/data.ts).
 *
 * `tab` is the name on a phone's row of tabs. `stay` is how long a scene is in front, in seconds:
 * whole rounds of its own loop, so it leaves on the same picture it came in with. `label` says for a
 * screen reader what the picture shows. The order is the life of a customer: found, chosen, written
 * to, called, grown, kept. All the wording is a draft.
 */
export type UseCase = { id: string; tab: string; title: string; line: string; stay: number; label: string };

export const USE_CASES: readonly UseCase[] = [
  {
    id: "tam",
    tab: "Signals",
    title: "Signals on your whole TAM",
    line: "Your agent watches every company you can sell to and spots the ones ready to talk.",
    stay: 8.4,
    label: "Every company you can sell to on one board; the one where something new happens comes up.",
  },
  {
    id: "icp",
    tab: "ICP",
    title: "Continuous ICP fine-tuning",
    line: "Your agent learns from every deal you win or lose and narrows down who to target.",
    stay: 10.6,
    label: "A target with companies on it. A deal is lost, a deal is won, and the target gets smaller around the ones you win. The others are left outside.",
  },
  {
    id: "sequences",
    tab: "Sequences",
    title: "High reply rate sequences",
    line: "Your agent writes when something happens at a company, and opens with that.",
    stay: 10.2,
    label: "Something happens at a company, your agent writes to that one, and the flag of its mailbox goes up when they reply.",
  },
  {
    id: "apps",
    tab: "Apps",
    title: "Custom apps for your sales team",
    line: "Your reps ask for a call list, and your agent builds it on your live data.",
    stay: 13,
    label: "Somebody asks for a call list, your agent builds it, and the team ticks it off.",
  },
  {
    id: "upsell",
    tab: "Upsell",
    title: "Upsell machine",
    line: "Your agent sees when a customer outgrows its plan and offers a bigger one.",
    stay: 10.8,
    label: "Your customers as buildings: one outgrows its plan, and your agent adds a floor.",
  },
  {
    id: "churn",
    tab: "Churn",
    title: "Anti-churn machine",
    line: "Your agent notices when a customer goes quiet and steps in before they leave.",
    stay: 12.8,
    label: "A customer goes quiet and drifts to the edge of the pool; your agent throws the ring and pulls it back.",
  },
];

/** where one is on the page: a link to it opens it */
export const placeOf = (id: string) => `use-case-${id}`;
