import { useEffect, useState, type CSSProperties } from "react";

import { CompanyMark, SourceMark, SOURCES, type SourceId } from "../Source";
import {
  figure,
  inWords,
  overOf,
  readsOf,
  type Answer as Words,
  type Bars as Ranked,
  type Cell as Told,
  type Cross as Crossed,
  type Found,
  type Mark as Marked,
  type Rows as Table,
  type Said,
  type Split as Lines,
  type Versus as Sides,
} from "./asks";
import { Arrow, marked, Stack, Whom } from "./Drawings";

/** the tool that knows it, or the news it was in */
const By = ({ from }: { from: SourceId }) => (
  <small>
    <SourceMark from={from} named />
    {SOURCES[from].name}
  </small>
);

/** Where it looked, over the answer as in any chat, as one sentence: who looked, among how many when they are counted,
 *  then in which tools, each by its name. For as long as it reads (`busy`), they come one after the other */
function How({ of, busy }: { of: Words; busy?: boolean }) {
  const reads = readsOf(of);
  if (!reads.length) return null;
  const over = overOf(of);
  return (
    <div className="uc-how" data-busy={busy ? "" : undefined}>
      <p>
        <Stack />
        Pancake {busy ? "is looking" : "looked"}
        {over ? ` through ${over}` : ""} in{of.facts ? " your tools" : ""}
      </p>
      {of.facts ? null : (
        <ul>
          {reads.map((from) => (
            <li key={from}>
              <SourceMark from={from} named />
              {SOURCES[from].name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** the mark of what a row is about: a company, or the tool that knows it */
const Mark = ({ of }: { of: Marked }) => ("from" in of ? <SourceMark from={of.from} named /> : <CompanyMark name={of.who} />);

/** The rows of a table on a phone, which has no room for columns: who it is about, then the rest as somebody says it */
const InWords = ({ of: rows }: { of: readonly Said[] }) => (
  <ul className="uc-told">
    {rows.map(({ of, lead, end, words, lit }) => (
      <li key={lead} data-lit={lit ? "" : undefined}>
        <Mark of={of} />
        <b>{lead}</b>
        {end ? <span>{end}</span> : null}
        <p>
          {words.map((one) =>
            typeof one === "string" ? (
              one
            ) : (
              <span key={one.who} className="uc-name">
                <CompanyMark name={one.who} />
                {one.who}
              </span>
            ),
          )}
        </p>
      </li>
    ))}
  </ul>
);

/**
 * Who to talk to, as a table: a column for each check, each in another tool, with how many are left after it. Everyone
 * they were found among is counted over the answer (How). Under each check, what it knows about the first ones who are
 * left, in one short value.
 */
const Cross = ({ of: { checks }, found }: { of: Crossed; found: readonly Found[] }) => (
  <table className="uc-cross">
    <colgroup>
      <col />
      <col span={3} />
    </colgroup>
    <thead>
      <tr>
        <td />
        {checks.map(({ from, many: still, text }) => (
          <th key={text} scope="col">
            <b>
              {figure(still)} <SourceMark from={from} />
            </b>
            {text}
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
      {rows.map(({ text, has }) => (
        <tr key={text}>
          <th scope="row">{text}</th>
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

/** What is in a cell: words, a company or somebody there, a tool, two plans, a team that is hiring, a role nobody has met,
 *  yes */
function Cell({ of }: { of: Told }) {
  if (typeof of === "string") return of;
  if (of === true)
    return (
      <i className="uc-yes">
        <span className="lp-sr-only">Yes</span>
      </i>
    );
  if ("miss" in of) return <i className="uc-tag">{of.miss}</i>;
  if ("jobs" in of)
    return (
      <i className="uc-tag" data-hires="">
        {of.jobs} open jobs
      </i>
    );
  if ("plan" in of)
    return (
      <span className="uc-plan">
        <span>{of.plan[0]}</span>
        <Arrow />
        <span className="lp-sr-only">to</span>
        {of.plan[1]}
      </span>
    );
  if ("who" in of && of.name) return <Whom name={of.name} who={of.who} />;
  return (
    <span className="uc-co">
      <Mark of={of} />
      {"from" in of ? SOURCES[of.from].name : of.who}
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
                {kind === "moves" || kind === "leaves" || ((kind === "links" || kind === "vouches") && i === 1) ? (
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

/** A message for each of them: one is open, the others a click away. On a phone they are side by side (`strip`), and a
 *  finger goes from one to the next, or the arrows of a keyboard */
function Letters({ of: { found, at } }: { of: NonNullable<Words["letters"]> }) {
  const [open, setOpen] = useState(at);
  const [strip, setStrip] = useState(false);
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 767px)");
    const set = () => setStrip(phone.matches);
    set();
    phone.addEventListener("change", set);
    return () => phone.removeEventListener("change", set);
  }, []);
  return (
    <div className="uc-letters">
      <p>
        {found.map(({ name, who }, i) => (
          <button key={`${name} ${who}`} type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>
            <Whom name={name} who={who} />
          </button>
        ))}
      </p>
      <ul tabIndex={strip ? 0 : undefined}>
        {found.map(({ name, who, draft }, i) => (
          <li key={`${name} ${who}`} data-open={i === open ? "" : undefined}>
            <Whom name={name} who={who} />
            <blockquote>{marked(draft)}</blockquote>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What your agent answers in the chat: where it looked, a sentence, one picture under it, then what was done, and in
 *  which tool. For as long as it reads (`busy`), only where it looks */
export function Answer({ of, busy }: { of: Words; busy?: boolean }) {
  const { say, cross, found, signs, bars, versus, split, rows, letters, about, facts, last, steps, link } = of;
  if (busy)
    return (
      <div className="uc-answer">
        <How of={of} busy />
      </div>
    );
  return (
    <div className="uc-answer">
      <How of={of} />
      <p>{say}</p>
      {cross && found ? (
        <>
          <Cross of={cross} found={found} />
          <InWords of={found.map(({ name, who, has, why }) => ({ of: { who }, lead: `${name}, ${who}`, words: [why ?? `${has.join(", ")}.`] }))} />
        </>
      ) : null}
      {signs ? <Signs of={signs} /> : null}
      {bars ? <Bars of={bars} /> : null}
      {versus ? <Versus of={versus} /> : null}
      {split ? <Split of={split} /> : null}
      {rows ? (
        <>
          <Rows of={rows} />
          <InWords of={inWords(rows)} />
        </>
      ) : null}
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
      {last ? (
        <p className="uc-last">
          <SourceMark from={last.in} />
          {last.next ? (
            <span>
              <b>{last.text}.</b> {last.next}.
            </span>
          ) : (
            <b>{last.text}</b>
          )}
        </p>
      ) : null}
      {link ? <a href={link.href}>{link.label}</a> : null}
    </div>
  );
}
