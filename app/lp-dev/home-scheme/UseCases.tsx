import { CaseScene } from "./Case";

/**
 * Right below the warehouse: the use cases, each one an outpost of it. A title and its picture;
 * `label` says for a screen reader what the picture shows. All the wording is a draft.
 */
const CASES: readonly { id: string; title: string; label: string }[] = [
  {
    id: "icp",
    title: "Continuous ICP fine-tuning",
    label: "A target that gets tighter with each deal: the companies that sign go to the middle, the ones that never reply go out.",
  },
  {
    id: "sequences",
    title: "High reply rate sequences",
    label: "Something happens at a company, your agent writes to that one, and the flag of its mailbox goes up when they reply.",
  },
  {
    id: "upsell",
    title: "Upsell machine",
    label: "Your customers as buildings: one is out of seats, and your agent adds a floor.",
  },
  {
    id: "churn",
    title: "Anti-churn machine",
    label: "A customer goes quiet and drifts to the edge of the pool; your agent throws the ring and pulls it back.",
  },
  {
    id: "tam",
    title: "Signals on your whole TAM",
    label: "Every company you can sell to on one board; the one where something new happens comes up.",
  },
  {
    id: "apps",
    title: "Custom apps for your sales team",
    label: "Somebody asks for a call list, your agent builds it, and the team ticks it off.",
  },
];

export function UseCases() {
  return (
    <section className="hs-uc" aria-labelledby="hs-uc-title">
      <h2 id="hs-uc-title" className="lp-title-section">
        How your agent grows revenue
      </h2>
      <ul className="hs-uc__grid">
        {CASES.map(({ id, title, label }) => (
          <li key={id}>
            <h3>{title}</h3>
            <CaseScene id={id} label={label} />
          </li>
        ))}
      </ul>
    </section>
  );
}
