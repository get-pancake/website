import type { CSSProperties } from "react";

import { ClaudeMark, CodexMark, GrokBotMark } from "@/components/sections/landing-v3/LpAgentMarks";

import { CompanyMark, SourceMark, SOURCES } from "../Source";
import { Reveal } from "./Reveal";
import type { Cell, Fact, UseCasePage } from "./data";

/** its turn when the block comes in */
const turn = (n: number) => ({ "--turn": n }) as CSSProperties;

/**
 * How it goes: you ask once, then a candy pipe runs through the three moments. When something happens,
 * your agent finds the accounts it is about, and does what you asked for.
 */
export function Board({ page }: { page: UseCasePage }) {
  const { prompt, when, rule, change, find, act } = page;
  return (
    <section className="uc-board" aria-labelledby="uc-board-title">
      <h2 id="uc-board-title" className="lp-title-section">
        {page.today}
      </h2>
      <Reveal className="uc-panel">
        <div className="uc-ask" style={turn(0)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small still */}
          <img src="/lp-scheme/piece/robot.webp" alt="" width={88} height={88} loading="lazy" decoding="async" />
          <div>
            <p className="uc-ask__where">
              You ask your agent once
              <span aria-hidden="true">
                <ClaudeMark />
                <CodexMark />
                <GrokBotMark />
              </span>
            </p>
            <blockquote>{prompt}</blockquote>
          </div>
        </div>
        <span className="uc-pipe" aria-hidden="true" />
        <ol className="uc-steps">
          <li style={turn(1)}>
            <h3>When</h3>
            <p className="uc-steps__line">{when}</p>
            <div className="uc-card uc-rule">
              <p className="uc-card__head">Your rule</p>
              <p className="uc-rule__text">{rule}</p>
              <p className="uc-rule__how">Change it by asking</p>
              <p className="uc-rule__ask">{change}</p>
            </div>
          </li>
          <li style={turn(2)}>
            <h3>Find</h3>
            <p className="uc-steps__line">{find.what}</p>
            <div className="uc-card uc-find">
              <table style={{ "--cells": find.columns.length - 1 } as CSSProperties}>
                <thead>
                  <tr>
                    {find.columns.map((name) => (
                      <th key={name} scope="col">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {find.rows.map(({ name, who, cells }, row) => (
                    <tr key={name}>
                      <th scope="row">
                        <span className="uc-who">
                          {page.people ? <Person tone={row % 3} /> : <CompanyMark name={name} />}
                          <span>
                            {name}
                            {who ? <small>{who}</small> : null}
                          </span>
                        </span>
                      </th>
                      {cells.map((cell, i) => (
                        <td key={find.columns[i + 1]} data-label={find.columns[i + 1]}>
                          <Value cell={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="uc-find__rest">{find.rest}</p>
            </div>
          </li>
          <li style={turn(3)}>
            <h3>Do</h3>
            <p className="uc-steps__line">{act.what}</p>
            <div className="uc-card uc-do">
              <p className="uc-card__head">
                <SourceMark from={act.where} />
                {act.place}
              </p>
              <ul data-done={act.done ? "" : undefined}>
                {act.items.map(({ title, note }) => (
                  <li key={title}>
                    <b>{title}</b>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        </ol>
      </Reveal>
    </section>
  );
}

/** what just changed is marked */
const Value = ({ cell }: { cell: Cell }) => (typeof cell === "string" ? <span>{cell}</span> : <mark>{cell[0]}</mark>);

/** somebody, on one of the pastels: a person goes by their role, so no initials */
const Person = ({ tone }: { tone: number }) => (
  <span className="uc-person" data-tone={tone} aria-hidden="true">
    <svg viewBox="0 0 16 16" width="16" height="16" focusable="false">
      <circle cx="8" cy="5" r="3" />
      <path d="M2.4 14a5.6 5 0 0 1 11.2 0z" />
    </svg>
  </span>
);

/** One of them, up close: what your agent knew, what is new, and so what to do */
export function Story({ page }: { page: UseCasePage }) {
  const { name, known, changed, next } = page.story;
  const [who] = name.split(",");
  return (
    <section className="uc-story" aria-labelledby="uc-story-title">
      <Reveal className="uc-sky">
        <h2 id="uc-story-title" className="lp-title-section">
          What your agent knows about {who}
        </h2>
        <div className="uc-story__cols">
          <div className="uc-card" style={turn(0)}>
            <h3>Your history</h3>
            <Facts facts={known} />
          </div>
          <div className="uc-card" style={turn(1)}>
            <h3>What just changed</h3>
            <Facts facts={changed} isNew />
          </div>
          <div className="uc-card uc-card--plum" style={turn(2)}>
            <h3>What to do next</h3>
            <ol>
              {next.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </Reveal>
      <p className="uc-note">The companies and numbers on this page are examples.</p>
    </section>
  );
}

const Facts = ({ facts, isNew }: { facts: readonly Fact[]; isNew?: boolean }) => (
  <ul className="uc-facts" data-new={isNew ? "" : undefined}>
    {facts.map(({ from, text, at }) => (
      <li key={text}>
        <SourceMark from={from} />
        <span>
          {text}
          <small>{at ?? SOURCES[from].name}</small>
        </span>
      </li>
    ))}
  </ul>
);
