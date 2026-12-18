"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

import { createCase } from "./cases";
import { CO, type Company } from "./data";
import { MadeUpMark, markPicture, SOURCES, type Mark } from "./Source";
import stills from "./stills.json";
import { useScene } from "./useScene";

/**
 * A use case as a small scene of the base's world (cases/), over its still. The tags are text of the
 * page: the scene holds them over the thing they talk about.
 */

/** the stills (scripts/home-scheme-stills.mjs): the moment each one is the picture of, which is where
    its scene starts, and its tags: how far across and down they are, and how much of them shows */
const STILLS: Record<string, { at: number; tags?: Record<string, number[]> }> = stills;
const SHOWN: Record<string, number[]> = Object.assign({}, ...Object.values(STILLS).map(({ tags }) => tags));

/** marks of companies that do not exist: for the news that would be a fact about a real one, and for
    the customers who go quiet or say no */
const MADE_UP: readonly Mark[] = [
  [["M24 5a19 19 0 1 0 19 19H24z", "--lp-green-30"]],
  [
    ["M4 24a13 13 0 1 0 26 0 13 13 0 1 0-26 0z", "--lp-pink-40"],
    ["M21 24a11 11 0 1 0 22 0 11 11 0 1 0-22 0z", "--lp-brand-plum"],
  ],
  [["M10 8h28a4 4 0 0 1 0 8H10a4 4 0 0 1 0-8zM10 20h18a4 4 0 0 1 0 8H10a4 4 0 0 1 0-8zM10 32h8a4 4 0 0 1 0 8h-8a4 4 0 0 1 0-8z", "--lp-blue-40"]],
  [["M24 4l10 10-10 10L14 14zM34 24l10 10-10 10-10-10zM14 24l10 10-10 10L4 34z", "--lp-purple-40"]],
  [["M6 42V24a18 18 0 0 1 36 0v18H31V24a7 7 0 0 0-14 0v18z", "--lp-yellow-40"]],
  [["M24 4l5.5 14.5L44 24l-14.5 5.5L24 44l-5.5-14.5L4 24l14.5-5.5z", "--lp-orange-30"]],
  [["M5 24a19 19 0 0 1 38 0zM5 28h38a19 19 0 0 1-38 0z", "--lp-blue-30"]],
];

export function Tag({ id, co, icon, small, children }: { id: string; co?: Company; icon?: string | Mark; small?: "yes" | "no" | "say"; children: ReactNode }) {
  const [x, y, on] = SHOWN[id] ?? [];
  return (
    <div className="hs-note" data-tag={id} data-small={small} style={on ? ({ visibility: "visible", "--x": `${x}cqw`, "--y": `${y}cqh`, "--on": on } as CSSProperties) : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the company's own mark */}
      {co ? <img src={CO[co]} alt={co} /> : typeof icon === "string" ? <img src={icon} alt="" /> : icon ? <MadeUpMark of={icon} /> : null}
      <span>{children}</span>
    </div>
  );
}

/** the news at a customer, then what they answer. In the order of the mailboxes (cases/market.js) */
const MARKET: readonly (readonly [news: string, yes: string])[] = [
  ["Raised a Series B", "Good timing, yes"],
  ["New VP of Sales", "Happy to talk"],
  ["Hiring 12 reps", "Yes, for all 12"],
  ["Opened a London office", "Yes, London too"],
  ["Bought a competitor", "Let’s bring them in"],
  ["Raised a Series C", "Good timing. Tuesday?"],
  ["New CRO", "Let’s talk"],
];
/** what comes next at each account (cases/account.js) */
const NEXT = ["Send the security pack", "Offer the Berlin rollout"];
/** the tools a story comes from, in the scene */
const TOOLS = Object.fromEntries(Object.values(SOURCES).map(({ name, src }) => [name, src]));

/** how somebody comes to you, in the order they come (cases/leads.js) */
const LEADS: readonly [Company, string][] = [
  ["Webflow", "Liked your post"],
  ["Miro", "On your pricing page"],
  ["Framer", "Started a trial"],
  ["Supabase", "Read your docs twice"],
  ["Notion", "Commented on your post"],
  ["Figma", "Invited 2 teammates"],
];

/** who is ready for more: three customers, then the next three; why, and what it becomes */
const GROW: readonly (readonly Company[])[] = [["Notion", "Linear", "Figma"], ["Loom", "Miro", "Framer"]];
const WHY = [
  ["New team joined", "Bigger contract"],
  ["Tried a paid feature", "Upgraded"],
  ["Usage doubled", "Bigger plan"],
];
/** nine floors, three each: a customer never grows twice for the same reason */
const FLOORS = Array.from({ length: 9 }, (_, n) => ({ who: n % 3, why: WHY[((n % 3) + Math.floor(n / 3)) % 3] }));
/** who goes quiet, then comes back */
const QUIET: readonly [icon: Mark, line: string][] = [
  [MADE_UP[0], "Logins down by half"],
  [MADE_UP[2], "Your champion left"],
  [MADE_UP[4], "Stopped using the API"],
];
/** who goes up, and what it does for you then (cases/ambassadors.js) */
const FANS = [
  ["Your most active user", "Posted about you"],
  ["Invited 3 teammates", "Brought 2 signups"],
  ["Tried every feature", "Wrote a review"],
];
/** what is new, and where */
const NEWS: readonly { co?: Company; icon?: string | Mark; line: string }[] = [
  { icon: MADE_UP[1], line: "Raised a Series B" },
  { icon: "/integrations/canva.svg", line: "On your pricing page" },
  { co: "Webflow", line: "Back on your docs" },
  { icon: MADE_UP[3], line: "Hiring 4 reps" },
  { co: "Miro", line: "Opened your proposal" },
  { icon: MADE_UP[5], line: "New office in Paris" },
];
/** who is missing at each account, then found (cases/contacts.js) */
const PLACES = [
  [MADE_UP[3], ["No one in Finance yet", "CFO found"], ["No one in IT yet", "Head of IT found"]],
  [MADE_UP[5], ["No one in Operations yet", "COO found"], ["No one in Security yet", "CISO found"]],
] as const;
/** who comes in, who goes, and why (cases/tam.js) */
const MOVES: readonly [icon: Mark, line: string, joins: boolean][] = [
  [MADE_UP[1], "Raised a Series A", true],
  [MADE_UP[0], "Got acquired", false],
  [MADE_UP[3], "Now 50 people", true],
  [MADE_UP[4], "Left your market", false],
];

const TAGS: Record<string, ReactNode> = {
  leads: (
    <>
      <Tag id="leads-none" small="say">
        0 leads missed
      </Tag>
      {LEADS.map(([co, line], i) => (
        <Tag key={line} id={`lead-${i}`} co={co}>
          {line}
        </Tag>
      ))}
      {LEADS.map(([co], i) => (
        <Tag key={co} id={`lead-new-${i}`} small="yes">
          New lead
        </Tag>
      ))}
    </>
  ),
  upsell: (
    <>
      {GROW.flatMap((three, round) =>
        FLOORS.map(({ who, why }, n) => (
          <Tag key={`${round}-${n}`} id={`up-full-${round}-${n}`} co={three[who]}>
            {why[0]}
          </Tag>
        )),
      )}
      {FLOORS.map(({ why }, n) => (
        <Tag key={n} id={`up-more-${n}`} small="yes">
          {why[1]}
        </Tag>
      ))}
    </>
  ),
  churn: (
    <>
      {QUIET.map(([icon, line], i) => (
        <Tag key={line} id={`churn-${i}`} icon={icon}>
          {line}
        </Tag>
      ))}
      <Tag id="churn-back" small="yes">
        Back on track
      </Tag>
    </>
  ),
  ambassadors: FANS.flatMap(([why, does], i) => [
    <Tag key={why} id={`fan-${i}`}>
      {why}
    </Tag>,
    <Tag key={does} id={`fan-does-${i}`} small="yes">
      {does}
    </Tag>,
  ]),
  signals: NEWS.map(({ line, ...who }, i) => (
    <Tag key={line} id={`signal-${i}`} {...who}>
      {line}
    </Tag>
  )),
  contacts: PLACES.flatMap(([icon, ...two], round) =>
    two.flatMap(([none, found], k) => [
      <Tag key={none} id={`contact-${round}-${k}`} icon={icon}>
        {none}
      </Tag>,
      <Tag key={found} id={`contact-found-${round}-${k}`} small="yes">
        {found}
      </Tag>,
    ]),
  ),
  tam: (
    <>
      <Tag id="tam">
        <b>Your TAM</b> <span data-words>4,212</span> companies
      </Tag>
      {MOVES.map(([icon, line, joins], i) => [
        <Tag key={line} id={`tam-${i}`} icon={icon}>
          {line}
        </Tag>,
        <Tag key={i} id={`tam-done-${i}`} small={joins ? "yes" : "no"}>
          {joins ? "Added to your TAM" : "Out of your TAM"}
        </Tag>,
      ])}
    </>
  ),
  market: MARKET.flatMap(([news, yes], i) => [
    <Tag key={news} id={`market-${i}`} icon={MADE_UP[i]}>
      {news}
    </Tag>,
    <Tag key={yes} id={`market-yes-${i}`} small="yes">
      {yes}
    </Tag>,
  ]),
  account: (
    <>
      <Tag id="account-ask" small="say">
        Catch me up
      </Tag>
      {NEXT.map((line, i) => (
        <Tag key={line} id={`account-next-${i}`} small="yes">
          {line}
        </Tag>
      ))}
    </>
  ),
};

/** `first`: the picture of the top of a page, so it loads at once */
export function CaseScene({ id, time, label, wanted, first }: { id: string; time?: number; label: string; wanted?: boolean; first?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  useScene(stage, id, (el, options) => createCase(id, el, { logos: { ...CO, ...TOOLS }, marks: MADE_UP.map((of) => markPicture(of, el)), ...options, time: time ?? STILLS[id].at }), time, wanted);
  return (
    <div className="hs-scene" data-scene={id} ref={stage} role="img" aria-label={label}>
      <span className="hs-face" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn at its own size from the scene */}
      <img className="hs-still" src={`/lp-scheme/still/${id}.webp`} srcSet={`/lp-scheme/still/${id}-1280.webp 1280w, /lp-scheme/still/${id}.webp 1920w`} sizes="(max-width: 900px) 108vw, 700px" alt="" decoding="async" {...(first ? { fetchPriority: "high" } : { loading: "lazy" })} />
      {TAGS[id]}
    </div>
  );
}
