import type { CSSProperties } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";

import { PRODUCT_PATH } from "../product/words";
import { PERSON } from "../person";
import { CompanyMark, SourceMark } from "../Source";
import type { UseCasePage } from "./data";
import { Crowd, Drawing, Sign } from "./Drawings";
import { House } from "./House";
import { Reveal } from "./Reveal";

/** when it lands, in seconds from the moment the block is on the screen */
const at = (seconds: number) => ({ "--at": `${seconds}s` }) as CSSProperties;

/**
 * How it goes: you say it once, then when something happens, your agent finds who it is about, over everyone you
 * have, and does what you asked for each of them. Three moments, each a sentence and one picture: what
 * happened, a field of dots with as many lit as were found, and the first thing done, in the tool your team works
 * in, over all the others. A candy pipe goes from one moment to the next.
 */
export function Board({ page: { today, prompt, people, when, find, act } }: { page: UseCasePage }) {
  return (
    <section className="uc-board" aria-labelledby="uc-board-title">
      <h2 id="uc-board-title" className="lp-title-section">
        {today}
      </h2>
      <Reveal className="uc-flow">
        <div className="uc-ask">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small still */}
          <img src="/lp-scheme/piece/robot.webp" alt="" width={104} height={104} loading="lazy" decoding="async" />
          <div>
            <p>You tell your agent once</p>
            <blockquote className="uc-said">{prompt}</blockquote>
          </div>
        </div>
        <ol className="uc-steps">
          <li data-step="when">
            <h3>When</h3>
            <p>{when.line}</p>
            <div data-in="" style={at(0.2)}>
              <Drawing of={when.pic} />
            </div>
          </li>
          <li data-step="find" style={at(0.7)}>
            <h3>Find</h3>
            <p>{find.line}</p>
            <div className="uc-find" data-in="" style={at(0.9)}>
              <p>
                <b>{find.many}</b> {find.of}
              </p>
              <Crowd of={Number(find.of.replace(/\D/g, ""))} lit={find.many} people={people} />
            </div>
          </li>
          <li data-step="do" style={at(1.4)}>
            <h3>Do</h3>
            <p>{act.line}</p>
            <div data-in="" style={at(1.6)}>
              <div className="uc-task">
                <p>
                  <SourceMark from={act.where} named />
                  {act.place}
                </p>
                {act.on ? <CompanyMark name={act.on} /> : <Sign shape={PERSON} />}
                <b>{act.title}</b>
                <span className="uc-done">{act.done}</span>
              </div>
            </div>
          </li>
        </ol>
      </Reveal>
    </section>
  );
}

/** the pipes from the warehouse to the three lines beside it, in a frame of 150 by 368: up, straight on and down.
 *  Four stripes each, round the same corners */
const PIPES = [-6, -2, 2, 6].map((d, i) => ({
  ink: `var(--lp-${["yellow", "pink", "purple", "blue"][i]}-30)`,
  path: `M0 ${150 + d}H30A${36 + d} ${36 + d} 0 0 0 ${66 + d} 114V92A${36 - d} ${36 - d} 0 0 1 102 ${56 + d}H150M0 ${184 + d}H150M0 ${218 + d}H30A${36 - d} ${36 - d} 0 0 1 ${66 - d} 254V276A${36 + d} ${36 + d} 0 0 0 102 ${312 + d}H150`,
}));

/** The rest of the team, on the same warehouse: what each one says, and what comes back, in one number */
export function Team({ roles }: { roles: UseCasePage["roles"] }) {
  return (
    <section className="uc-team" aria-labelledby="uc-team-title">
      <h2 id="uc-team-title" className="lp-title-section">
        Your whole team works from one warehouse
      </h2>
      <div className="uc-share">
        <House />
        <svg className="uc-share__pipes" viewBox="0 0 150 368" aria-hidden="true" focusable="false">
          {PIPES.map(({ ink, path }) => (
            <path key={ink} d={path} stroke={ink} />
          ))}
          <path d="M145 43v26M145 171v26M145 299v26" />
        </svg>
        <ul>
          {roles.map(({ who, q, tally }) => (
            <li key={who}>
              <h3>{who}</h3>
              <p>{q}</p>
              <p>
                <b>{tally[0]}</b> {tally[1]}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <LpFxLink href={PRODUCT_PATH} className="lp-btn--tinted lp-btn--fit uc-team__go">
        See how the warehouse works
      </LpFxLink>
    </section>
  );
}
