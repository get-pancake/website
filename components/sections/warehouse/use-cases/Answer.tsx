import { useState, type CSSProperties } from "react";

import { CompanyMark, SourceMark, SOURCES, type SourceId } from "../Source";
import { figure, type Answer as Words, type Bars as Ranked, type Cell as Told, type Cross as Crossed, type Found, type Rows as Table, type Split as Lines, type Versus as Sides } from "./asks";
import { Arrow, marked, Whom } from "./Drawings";

/** the tool that knows it, or the news it was in */
const By = ({ from }: { from: SourceId }) => (
  <small>
    <SourceMark from={from} named />
    {SOURCES[from].name}
  </small>
);

/** how many there are after these, and where it was read when no row says it */
const Foot = ({ more, reads }: { more?: number; reads?: readonly SourceId[] }) => (
  <p className="uc-from">
    {more ? <span>and {more} more</span> : null}
    {reads ? "From" : null}
    {reads?.map((from) => (
      <By key={from} from={from} />
    ))}
  </p>
);

/**
 * Who to talk to, as a table: everyone you have, then one check after the other, each in another tool, with how
 * many are left after it. Under each check, what it knows about the first ones who are left, in one short value.
 */
const Cross = ({ of: { many, what, checks }, found }: { of: Crossed; found: readonly Found[] }) => (
  <table className="uc-cross">
    <colgroup>
      <col />
      <col span={3} />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">
          <b>{figure(many)}</b> {what}
        </th>
        {checks.map(({ from, many: still, text }) => (
          <th key={text} scope="col">
            <b>{figure(still)}</b> {text}
            <By from={from} />
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {found.map(({ name, who, has }) => (
        <tr key={`${name} ${who}`}>
          <th scope="row">
            <Whom name={name} who={who} />
          </th>
          {has.map((one, i) => (
            <td key={checks[i].text}>{one}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

/** What they have in common: how many of them, as the part of the row that is coloured, and how many of the others */
const Signs = ({ of: { others, rows } }: { of: NonNullable<Words["signs"]> }) => (
  <ul className="uc-signs">
    {rows.map(({ share, rest, text }) => (
      <li key={text} style={{ "--share": `${share}%` } as CSSProperties}>
        <b>{share}%</b>
        <span>{text}</span>
        <small>
          {rest}% {others}
        </small>
      </li>
    ))}
  </ul>
);

/** A ranking: as many bars, the longest first, each as long as its number */
function Bars({ of: { what, rows } }: { of: Ranked }) {
  const size = (many: string) => Number(many.replace(/[^\d.]/g, ""));
  return (
    <ol className="uc-bars">
      {rows.map(([text, many]) => (
        <li key={many} style={{ "--share": size(many) / size(rows[0][1]) } as CSSProperties}>
          <span>
            <Cell of={text} />
          </span>
          <b>
            {many} {what}
          </b>
        </li>
      ))}
    </ol>
  );
}

/** Two groups side by side, and what is not the same about them */
const Versus = ({ of: { heads, rows } }: { of: Sides }) => (
  <table className="uc-versus">
    <thead>
      <tr>
        <td />
        {heads.map((one) => (
          <th key={one} scope="col">
            {one}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map(({ text, has, from }) => (
        <tr key={text}>
          <th scope="row">
            {text}
            <By from={from} />
          </th>
          {has.map((one, i) => (
            <td key={heads[i]}>{one}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

/** Two lines that are one, until the second one falls */
const Split = ({ of: { what, stay, fall, moments } }: { of: Lines }) => (
  <figure className="uc-split">
    <span>{what}</span>
    <svg viewBox="0 0 880 170" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M440 0V170" />
      <path d="M0 66C70 48 130 78 210 62S350 50 440 58 620 40 700 48 810 34 880 38" />
      <path d="M0 74C70 56 130 86 210 70S350 58 440 66C540 74 590 140 690 150S810 158 880 160" />
    </svg>
    <b>{stay}</b>
    <b>{fall}</b>
    <figcaption>
      {moments.map((one) => (
        <span key={one}>{one}</span>
      ))}
    </figcaption>
  </figure>
);

/** What is in a cell: words, a company or somebody there, companies, parts, a team that is hiring, yes or not yet */
function Cell({ of }: { of: Told }) {
  if (typeof of === "string") return of;
  if (of === false) return <i className="uc-tag">Not met</i>;
  if (of === true)
    return (
      <i className="uc-yes">
        <span className="lp-sr-only">Yes</span>
      </i>
    );
  if ("jobs" in of)
    return (
      <i className="uc-tag" data-hires="">
        {of.jobs} open jobs
      </i>
    );
  if ("all" in of)
    return (
      <span className="uc-all-of">
        <span>
          {of.all.map((one) => (
            <CompanyMark key={one} name={one} />
          ))}
        </span>
        {of.all.length} companies
      </span>
    );
  if ("parts" in of)
    return (
      <span className="uc-parts">
        <span aria-hidden="true">
          {Array.from({ length: of.parts }, (_, i) => (
            <i key={i} />
          ))}
        </span>
        {of.text}
      </span>
    );
  return of.name ? (
    <Whom name={of.name} who={of.who} />
  ) : (
    <span className="uc-co">
      <CompanyMark name={of.who} />
      {of.who}
    </span>
  );
}

/** A few rows, a finding each. From one company to the other, an arrow */
const Rows = ({ of: { kind, heads, rows, lit } }: { of: Table }) => (
  <table className="uc-rows" data-kind={kind}>
    <thead>
      <tr>
        {heads.map((text) => (
          <th key={text} scope="col">
            {text}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row, r) => (
        <tr key={r} data-lit={r === lit ? "" : undefined}>
          {row.map((one, i) =>
            i ? (
              <td key={i}>
                {kind === "moves" || (kind === "links" && i === 1) ? (
                  <span className="uc-to">
                    <Arrow />
                    <Cell of={one} />
                  </span>
                ) : kind === "teams" && one === true ? (
                  <i className="uc-tag" data-uses="">
                    Uses you
                  </i>
                ) : (
                  <Cell of={one} />
                )}
              </td>
            ) : (
              <th key={i} scope="row">
                <Cell of={one} />
              </th>
            ),
          )}
        </tr>
      ))}
    </tbody>
  </table>
);

/** A message for each of them: one is open, the others a click away */
function Letters({ of: { found, at } }: { of: NonNullable<Words["letters"]> }) {
  const [open, setOpen] = useState(at);
  return (
    <div className="uc-letters">
      <p>
        {found.map(({ name, who }, i) => (
          <button key={`${name} ${who}`} type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>
            <Whom name={name} who={who} />
          </button>
        ))}
      </p>
      <blockquote>{marked(found[open].draft)}</blockquote>
    </div>
  );
}

/** What your agent answers in the chat: a sentence, one picture under it, and at most one line that sums it up */
export function Answer({ of: { say, reads, cross, found, signs, bars, versus, split, rows, letters, about, facts, last, steps, link } }: { of: Words }) {
  const more = rows?.more ?? bars?.more ?? (cross && found && found.length > 1 ? cross.checks[2].many - found.length : 0);
  const read = signs || bars || split || rows || letters ? reads : undefined;
  return (
    <div className="uc-answer">
      <p>{say}</p>
      {cross && found ? <Cross of={cross} found={found} /> : null}
      {signs ? <Signs of={signs} /> : null}
      {bars ? <Bars of={bars} /> : null}
      {versus ? <Versus of={versus} /> : null}
      {split ? <Split of={split} /> : null}
      {rows ? <Rows of={rows} /> : null}
      {letters ? <Letters of={letters} /> : null}
      {facts && about ? (
        <div className="uc-story">
          <Cell of={about} />
          <ol>
            {facts.map(({ when, text, from }) => (
              <li key={text}>
                <span>{when}</span>
                <b>{text}</b>
                <By from={from} />
              </li>
            ))}
          </ol>
        </div>
      ) : steps ? (
        <ol className="uc-todo">
          {steps.map((one) => (
            <li key={one}>{one}</li>
          ))}
        </ol>
      ) : null}
      {more || read ? <Foot more={more} reads={read} /> : null}
      {last ? (
        <p className="uc-last">
          <span>{last.when}</span>
          <b>{last.text}</b>
        </p>
      ) : null}
      {link ? <a href={link.href}>{link.label}</a> : null}
    </div>
  );
}
