import type { ReactNode } from "react";

import { PERSON } from "@/components/sections/warehouse/person";
import { SourceMark } from "@/components/sections/warehouse/Source";
import { OFFER, WAREHOUSE_FEATURES } from "@/lib/offer";

/**
 * Under the three plans: what they all come with, said once, as five small drawings on the page itself,
 * instead of five lines in every card.
 */

/** somebody, on one of the pastels */
const Face = ({ x, tone }: { x: number; tone: string }) => (
  <g transform={`translate(${x} 36)`}>
    <circle r="25" fill={`var(--lp-${tone}-20)`} stroke="var(--lp-page-bg)" strokeWidth="4" />
    <path d={PERSON} transform="translate(-13 -13.5) scale(0.54)" fill="var(--lp-text)" />
  </g>
);

/** one for each of WAREHOUSE_FEATURES, in the same order */
const PICTURES: readonly ReactNode[] = [
  // as many people as you want
  <svg key="seats" viewBox="0 0 176 72">
    {["pink", "yellow", "purple", "blue"].map((tone, i) => (
      <Face key={tone} x={27 + i * 31} tone={tone} />
    ))}
    <circle cx="149" cy="36" r="23.5" fill="var(--lp-ink-0)" stroke="var(--lp-text)" strokeWidth="3" strokeDasharray="6.5 5.8" />
    <path d="M149 27v18M140 36h18" stroke="var(--lp-text)" strokeWidth="3.6" strokeLinecap="round" />
  </svg>,
  // a job, a funding round, somebody new
  <svg key="market" viewBox="0 0 176 72">
    <rect x="2" y="13" width="62" height="46" rx="8" fill="var(--lp-ink-0)" stroke="var(--lp-text)" strokeWidth="3" />
    <text x="33" y="33.5" textAnchor="middle">
      Hiring
    </text>
    {[12, 26, 40].map((x) => (
      <path key={x} d={PERSON} transform={`translate(${x} 39) scale(0.29)`} fill="var(--lp-green-30)" />
    ))}
    <g stroke="var(--lp-green-40)" strokeWidth="3">
      <rect x="85" y="15" width="44" height="29" rx="5" fill="var(--lp-green-20)" />
      <rect x="76" y="26" width="44" height="29" rx="5" fill="var(--lp-green-10)" />
    </g>
    <circle cx="98" cy="40.5" r="8.5" fill="var(--lp-green-40)" />
    <text x="98" y="46" textAnchor="middle" data-on="">
      $
    </text>
    <circle cx="153" cy="34" r="19" fill="var(--lp-purple-30)" />
    <path d={PERSON} transform="translate(141.5 21) scale(0.48)" fill="var(--lp-ink-0)" />
    <circle cx="166" cy="50" r="9.5" fill="var(--lp-green-30)" stroke="var(--lp-page-bg)" strokeWidth="3" />
    <path d="M166 45.7v8.6M161.7 50h8.6" stroke="var(--lp-ink-0)" strokeWidth="2.6" strokeLinecap="round" />
  </svg>,
  // the same person in three tools is one person
  <span key="who" className="pr-one">
    <SourceMark from="hubspot" named />
    <SourceMark from="posthog" named />
    <SourceMark from="stripe" named />
    <svg viewBox="0 0 18 16" data-to="">
      <path d="M1.5 8h14M10 2.5L15.5 8 10 13.5" fill="none" stroke="var(--lp-text)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <svg viewBox="0 0 56 56">
      <circle cx="26" cy="28" r="25" fill="var(--lp-yellow-20)" />
      <path d={PERSON} transform="translate(13 14.5) scale(0.54)" fill="var(--lp-text)" />
      <circle cx="45" cy="45" r="9.5" fill="var(--lp-green-30)" stroke="var(--lp-page-bg)" strokeWidth="3" />
      <path d="M41 45.3l2.8 2.8 5-5.6" fill="none" stroke="var(--lp-ink-0)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>,
  // when, find, do, and again
  <svg key="plays" viewBox="8 0 176 72">
    {(
      [
        ["When", "yellow", 0, 58],
        ["Find", "blue", 65, 48],
        ["Do", "green", 120, 40],
      ] as const
    ).map(([word, tone, x, wide], i) => (
      <g key={word} transform={`translate(${x + 8} 6)`}>
        {i ? <path d="M-7 16h7" stroke="var(--lp-text)" strokeWidth="3" /> : null}
        <rect width={wide} height="32" rx="9" fill={`var(--lp-${tone}-20)`} />
        <text x={wide / 2} y="22" textAnchor="middle">
          {word}
        </text>
      </g>
    ))}
    <path d="M148 46v3a13 13 0 0 1-13 13H50a13 13 0 0 1-13-13v-1" fill="none" stroke="var(--lp-text)" strokeWidth="3" strokeLinecap="round" />
    <path d="M30 53.5l7-7.5 7 7.5" fill="none" stroke="var(--lp-text)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>,
  // the agents that read it
  <span key="agents" className="pr-agents">
    {["claude", "codex", "grok", "muse"].map((agent) => (
      // eslint-disable-next-line @next/next/no-img-element -- the agent's own mark (LpAgentMarks.tsx), as a file: the page is lighter
      <img key={agent} src={`/lp-scheme/agent/${agent}.svg`} alt="" width={28} height={28} loading="lazy" decoding="async" />
    ))}
  </span>,
];

export function Included() {
  return (
    <section className="pr-all" aria-labelledby="pr-all-title">
      <h2 id="pr-all-title">{OFFER.access}</h2>
      <ul role="list">
        {WAREHOUSE_FEATURES.map(({ name, line }, i) => (
          <li key={name}>
            <div className="pr-pic" aria-hidden="true">
              {PICTURES[i]}
            </div>
            <h3>{name}</h3>
            <p>{line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
