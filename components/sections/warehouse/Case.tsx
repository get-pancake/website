"use client";

import { createContext, useContext, useRef, type CSSProperties, type ReactNode } from "react";

import { createCase } from "./cases";
import { COMPANIES, type Company } from "./data";
import { CompanyMark, sourcePicture, SOURCES } from "./Source";
import stills from "./stills.json";
import { useScene } from "./useScene";

/**
 * A use case as a small scene of the base's world (cases/), over its still. The tags are text of the
 * page: the scene holds them over the thing they talk about. Every scene tells its story in the same three
 * beats, so a picture alone says what the use case is: what happened (white, with the company's mark),
 * what your agent does about it (blue, from the robot), and what you get (green). The places of a scene
 * have their name on them.
 */

/** the stills (scripts/home-scheme-stills.mjs): the moment each one is the picture of, which is where
    its scene starts, and its tags: how far across and down they are, how much of them shows, and the
    words of the ones that count */
type Tags = Record<string, (number | string)[]>;
const STILLS: Record<string, { at: number; tags?: Tags }> = stills;
/** the tags of the scene that is drawn: two scenes may have one of the same name, each in its own place */
const Shown = createContext<Tags>({});
/** words that go with the scene: its still has the ones of its moment */
const Words = ({ of, children }: { of: string; children: string }) => <span data-words>{useContext(Shown)[of]?.[3] ?? children}</span>;

function Tag({ id, co, icon, small, beside, children }: { id: string; co?: Company; icon?: string; small?: "yes" | "no" | "ask" | "agent" | "name"; beside?: boolean; children: ReactNode }) {
  const [x, y, on] = useContext(Shown)[id] ?? [];
  return (
    <div className="hs-note" data-tag={id} data-small={small} data-beside={beside ? "" : undefined} style={on ? ({ visibility: "visible", "--x": `${x}cqw`, "--y": `${y}cqh`, "--on": on } as CSSProperties) : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the tool's own mark */}
      {co ? <CompanyMark name={co} /> : icon ? <img src={icon} alt="" /> : null}
      <span>{children}</span>
    </div>
  );
}

/** the news at a customer, with what you know about it, then what they take. In the order of the mailboxes
    (cases/market.js) */
const MARKET: readonly (readonly [who: Company, news: string, yes: string, more?: string])[] = [
  ["Replit", "Raised a Series D", "Now on the Business plan"],
  ["Dropbox", "New VP of Sales", "Added the sales team"],
  ["Perplexity", "Opened a Berlin office", "Added Berlin"],
  ["Discord", "Opened a London office", "Added London"],
  ["Twitch", "New Head of Support", "Added the support team"],
  ["Instacart", "New CRO", "Added the whole sales team", ", who used your product at Twitch"],
  ["Shopify", "Hiring 12 reps", "Added the new reps"],
];
/** the account somebody asks about, and what comes next there (cases/account.js) */
const NEXT = [
  ["Catch me up on Spotify", "send the security pack"],
  ["Catch me up on Coinbase", "call the new CIO"],
];
/** every logo a scene can ask for, by its name: the companies, and the tools a story comes from */
const logosOf = (el: Element): Record<string, string> =>
  Object.fromEntries([...Object.values(SOURCES).map((source) => [source.name, sourcePicture(source, el)]), ...Object.entries(COMPANIES)]);

/** the three ways in, and what somebody does there, in the order they come (cases/leads.js) */
const WAYS = ["Your posts", "Your site", "Your trial"];
const LEADS = ["A VP Sales liked your post", "A Head of Ops read your pricing", "A CTO started a trial", "A CMO read your docs twice", "A COO commented on your post", "A RevOps lead invited 2 people"];

/** who is ready for more: three customers, then the next three; and why (cases/upsell.js) */
const GROW: readonly (readonly Company[])[] = [
  ["Discord", "Dropbox", "Instacart"],
  ["Shopify", "Replit", "Twitch"],
];
const WHY = ["A new team joined", "Tried a paid feature", "Usage doubled"];
/** what a building with one floor, two, three, four is on */
const PLANS = ["Starter", "Team", "Business", "Enterprise"];
/** nine floors, three each: a customer never grows twice for the same reason */
const FLOORS = Array.from({ length: 9 }, (_, n) => ({ who: n % 3, why: WHY[((n % 3) + Math.floor(n / 3)) % 3], to: PLANS[Math.floor(n / 3) + 1] }));
/** who goes quiet, then comes back */
const QUIET: readonly (readonly [who: Company, line: string])[] = [
  ["Netflix", "Logins down by half"],
  ["Twitch", "Your champion left"],
  ["Perplexity", "Stopped using the API"],
];
/** who goes up, and what it does for you then (cases/ambassadors.js) */
const FANS = [
  ["Active 27 days this month", "Posted about you"],
  ["Invited 6 teammates", "Brought 2 new customers"],
  ["Uses every feature", "Wrote you a review"],
];
/** what is new, and where */
const NEWS: readonly (readonly [who: Company, line: string])[] = [
  ["Lovable", "Raised a Series C"],
  ["Spotify", "Read your pricing"],
  ["Reddit", "Back on your docs"],
  ["Airbnb", "Hiring 4 reps"],
  ["Figma", "Opened your proposal"],
  ["Coinbase", "New CIO since Monday"],
];
/** who wakes up in the crowd, and why now, in the order they come (cases/who.js). On a phone the reason alone */
const WAKES: readonly (readonly [at: Company, who: string, why: string, after?: string])[] = [
  ["Coinbase", "New CRO, ", "started on Monday"],
  ["Vercel", "Head of Sales, ", "hiring 12 reps"],
  ["Reddit", "COO, ", "asked you to call back"],
  ["Figma", "New RevOps lead, ", "used your product at Twitch"],
  ["Airbnb", "VP Sales, ", "back on your pricing", " after 6 months"],
];
/** who you do not know yet at each account (cases/contacts.js) */
const PLACES = [
  ["Airbnb", "CFO", "Head of IT"],
  ["Reddit", "COO", "CISO"],
] as const;
/** who comes in, who goes, and why (cases/tam.js) */
const MOVES: readonly (readonly [who: Company, line: string, joins: boolean])[] = [
  ["Lovable", "Raised a Series C", true],
  ["Dropbox", "Became a customer", false],
  ["Vercel", "Opened a sales team", true],
  ["Netflix", "Grew past 10,000 people", false],
];
/** where the work lands */
const [HUBSPOT, SLACK] = [SOURCES.hubspot.src!, SOURCES.slack.src!];

/** the name of a place of the scene. The robot has its own in every one of them (CaseScene) */
const Name = ({ id, children }: { id: string; children: ReactNode }) => (
  <Tag id={id} small="name">
    {children}
  </Tag>
);
/** what your agent says it does, over the robot, or on its right */
const Says = ({ id, beside, children }: { id: string; beside?: boolean; children: ReactNode }) => (
  <Tag id={id} small="agent" beside={beside}>
    {children}
  </Tag>
);

/** words that only a large picture has room for: on a phone the rest says it, and on a tablet too for the
    `first` ones to go (scheme.css) */
const More = ({ first, children }: { first?: boolean; children: ReactNode }) => <span data-more={first ? "first" : ""}>{children}</span>;

const TAGS: Record<string, ReactNode> = {
  who: (
    <>
      <Name id="who-crowd">
        20,000 people<More> you know or could sell to</More>
      </Name>
      <Name id="who-now">To contact now</Name>
      {WAKES.map(([at, who, why, after], i) => (
        <Tag key={at} id={`who-${i}`} co={at}>
          <More>{who}</More>
          {why}
          {after && <More first>{after}</More>}
        </Tag>
      ))}
      <Says id="who-agent">
        <More>Good time to write. </More>Adding them to HubSpot
      </Says>
      {WAKES.map(([at], i) => (
        <Tag key={at} id={`who-added-${i}`} small="yes" icon={HUBSPOT} beside>
          Added<More> to HubSpot</More>
        </Tag>
      ))}
    </>
  ),
  leads: (
    <>
      {WAYS.map((way, i) => (
        <Name key={way} id={`lead-way-${i}`}>
          {way}
        </Name>
      ))}
      {LEADS.map((line, i) => (
        <Tag key={line} id={`lead-${i}`}>
          {line}
        </Tag>
      ))}
      <Name id="lead-place">Your leads</Name>
      <Says id="lead-agent">
        <More first>New lead. </More>Adding them to HubSpot
      </Says>
      {LEADS.map((line, i) => (
        <Tag key={line} id={`lead-new-${i}`} small="yes" icon={HUBSPOT}>
          Added to HubSpot
        </Tag>
      ))}
    </>
  ),
  upsell: (
    <>
      {[0, 1, 2].map((i) => (
        <Name key={i} id={`up-plan-${i}`}>
          <Words of={`up-plan-${i}`}>{PLANS[0]}</Words>
          <More first> plan</More>
        </Name>
      ))}
      {GROW.flatMap((three, round) =>
        FLOORS.map(({ who, why }, n) => (
          <Tag key={`${round}-${n}`} id={`up-full-${round}-${n}`} co={three[who]}>
            {why}
          </Tag>
        )),
      )}
      <Says id="up-agent">
        <More first>Ready for more. </More>
        <More>Adding a </More>task for sales
      </Says>
      {FLOORS.map(({ to }, n) => (
        <Tag key={n} id={`up-more-${n}`} small="yes">
          Now on the {to} plan
        </Tag>
      ))}
    </>
  ),
  churn: (
    <>
      <Name id="churn-pool">Your customers</Name>
      <Name id="churn-edge">Churn</Name>
      {QUIET.map(([who, line], i) => (
        <Tag key={line} id={`churn-${i}`} co={who}>
          {line}
        </Tag>
      ))}
      <Says id="churn-agent" beside>
        <More>Churn risk. </More>Asking sales to call
      </Says>
      <Tag id="churn-back" small="yes">
        Stays a customer
      </Tag>
    </>
  ),
  ambassadors: (
    <>
      <Name id="fan-users">Your users</Name>
      <Name id="fan-stage">Your ambassador program</Name>
      <Says id="fan-agent">
        <More>A real fan. </More>Asking them to recommend you
      </Says>
      {FANS.flatMap(([why, does], i) => [
        <Tag key={why} id={`fan-${i}`}>
          {why}
        </Tag>,
        <Tag key={does} id={`fan-does-${i}`} small="yes">
          {does}
        </Tag>,
      ])}
    </>
  ),
  signals: (
    <>
      <Name id="signal-board">Your target accounts</Name>
      <Says id="signal-agent" beside>
        Time to call
      </Says>
      {NEWS.flatMap(([who, line], i) => [
        <Tag key={line} id={`signal-${i}`} co={who}>
          {line}
        </Tag>,
        <Tag key={i} id={`signal-done-${i}`} small="yes" icon={SLACK}>
          Posted in #sales
        </Tag>,
      ])}
    </>
  ),
  contacts: (
    <>
      <Name id="contact-known">Your contacts</Name>
      {PLACES.map(([account], round) => (
        <Name key={account} id={`contact-board-${round}`}>
          Everyone at {account}
        </Name>
      ))}
      {PLACES.flatMap(([account, ...two], round) =>
        two.flatMap((who, k) => [
          <Tag key={who} id={`contact-${round}-${k}`} co={account}>
            You’re missing their {who}
          </Tag>,
          <Says key={`${who} says`} id={`contact-agent-${round}-${k}`}>
            Found their {who}
          </Says>,
          <Tag key={`${who} found`} id={`contact-found-${round}-${k}`} small="yes" icon={HUBSPOT}>
            {who} added
          </Tag>,
        ]),
      )}
    </>
  ),
  tam: (
    <>
      <Tag id="tam">
        <b>
          <Words of="tam">4,212</Words>
        </b>{" "}
        companies you can sell to
      </Tag>
      <Says id="tam-agent-in">
        <More first>Now a target. </More>Adding<More> them</More>
      </Says>
      <Says id="tam-agent-out">
        <More first>No longer a target. </More>Removing<More> them</More>
      </Says>
      {MOVES.map(([who, line, joins], i) => [
        <Tag key={line} id={`tam-${i}`} co={who}>
          {line}
        </Tag>,
        <Tag key={i} id={`tam-done-${i}`} small={joins ? "yes" : "no"}>
          {joins ? "On your list" : "Off your list"}
        </Tag>,
      ])}
    </>
  ),
  market: (
    <>
      <Name id="market-boxes">Your customers</Name>
      <Says id="market-agent">
        <More>Good time to offer more. </More>Draft ready
      </Says>
      {MARKET.flatMap(([who, news, yes, more], i) => [
        <Tag key={news} id={`market-${i}`} co={who}>
          {news}
          {more ? <More>{more}</More> : null}
        </Tag>,
        <Tag key={yes} id={`market-yes-${i}`} small="yes">
          {yes}
        </Tag>,
      ])}
    </>
  ),
  account: (
    <>
      <Name id="account-team">Your team</Name>
      <Says id="account-agent">
        Reading<More> calls, usage and news</More>
      </Says>
      {NEXT.flatMap(([ask, next], i) => [
        <Tag key={ask} id={`account-ask-${i}`} small="ask">
          {ask}
        </Tag>,
        <Says key={next} id={`account-next-${i}`}>
          <More>Next step: </More>
          {next}
        </Says>,
      ])}
    </>
  ),
};

/** `first`: the picture of the top of a page, so it loads at once */
export function CaseScene({ id, time, label, wanted, first }: { id: string; time?: number; label: string; wanted?: boolean; first?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  useScene(stage, id, (el, options) => createCase(id, el, { logos: logosOf(el), ...options, time: time ?? STILLS[id].at }), time, wanted);
  return (
    <div className="hs-scene" data-scene={id} ref={stage} role="img" aria-label={label}>
      <span className="hs-face" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn at its own size from the scene */}
      <img className="hs-still" src={`/lp-scheme/still/${id}.webp`} srcSet={`/lp-scheme/still/${id}-1280.webp 1280w, /lp-scheme/still/${id}.webp 1920w`} sizes={`(max-width: 900px) 108vw, ${first ? 420 : 700}px`} alt="" decoding="async" {...(first ? { fetchPriority: "high" } : { loading: "lazy" })} />
      <Shown.Provider value={STILLS[id].tags ?? {}}>
        <Name id="agent">Your agent</Name>
        {TAGS[id]}
      </Shown.Provider>
    </div>
  );
}
