"use client";

import { useEffect, useRef } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpSkyParallax } from "@/components/sections/landing-v3/LpSkyParallax";
import { DEMO_PAGE_PATH } from "@/lib/booking";

import { TurnNames, useTurns, useWatched, type Turn } from "./Turns";
import { Picture } from "./why/Pictures";
import { play, type Reel } from "./why/play";

/**
 * In the clouds: what a team gets from one warehouse, in five reasons. The use cases above say what it
 * does with Pancake; these say why that takes one warehouse, so no example is in both (2026-12-18). Each
 * is said as what the reader receives, and every sentence says what its picture shows: change one with
 * the other.
 *
 * The homepage's second Book a demo is here, halfway between the hero's and the one of the prices.
 *
 * On a wide screen the names are on the left and one stage shows the picture of the one in front
 * (Turns.tsx); each stays for the time its sentence takes to read, and the picture holds its last moment
 * for half of that. On a tablet or a phone there is nothing to pick: each reason is its title, its sentence
 * and its picture right under, so that the three are on the screen together.
 */
const TITLE = "What you get from one GTM warehouse";
const REASONS: readonly (Turn & { label: string })[] = [
  {
    id: "truth",
    tab: "One place",
    title: "One place for all your GTM data",
    line: "CRM data, product usage, conversations, enrichment and buying signals land in one live view. You stop digging through five tools.",
    stay: 9.5,
    label: "Five kinds of data come in from five sources and make one complete ring around an account.",
  },
  {
    id: "story",
    tab: "Journey",
    title: "See the full journey of every lead",
    line: "The ad they saw, the event they came to, the post they liked, your email. It all follows them, even when they change company.",
    stay: 11,
    label: "One person walks along a road, from an ad to an event, a post and an email, and ends at a new company. Every stop stays on the road behind them.",
  },
  {
    id: "builds",
    tab: "Costs",
    title: "Pay for each piece of data once",
    line: "The research, the contact details, the last conversation: once it is in your warehouse, every agent uses it. Nobody buys it again.",
    stay: 9,
    label: "A research task, an enrichment and an interaction are steps, one on the other. Each one lifts the account, and is paid once.",
  },
  {
    id: "dots",
    tab: "Answers",
    title: "Get answers no single tool can give",
    line: "Which lost deals hired a new VP of Sales and visited your pricing page? Claude can’t tell from three separate tools. From one warehouse, it can.",
    stay: 10.5,
    label: "Three lists of accounts, one over the other: lost opportunities, new VPs of Sales, visits to the pricing page. A line goes through the one account that is in the three.",
  },
  {
    id: "agents",
    tab: "Agents",
    title: "Run every agent on the same data",
    line: "Claude, Codex and your other agents read the same live context. They make fewer mistakes, so you can hand them more work.",
    stay: 9,
    label: "The complete ring of an account goes out to three agents, and each of them has the same ring.",
  },
];
const placeOf = (id: string) => `why-${id}`;

export function Why({ sky = false }: { /** the section above ends in the sky: no cream at the top */ sky?: boolean } = {}) {
  const turns = useTurns(REASONS);
  const { at, order } = turns;
  const stage = useRef<HTMLDivElement>(null);
  const watched = useWatched(stage);
  return (
    <section className={sky ? "hs-why hs-why--sky" : "hs-why"} id="why" aria-labelledby="hs-why-title">
      <span aria-hidden="true" className="lp-sky-cloud lp-sky-cloud--a" />
      <span aria-hidden="true" className="lp-sky-cloud lp-sky-cloud--b" />
      <h2 id="hs-why-title" className="lp-title-section">
        {/* #brain: where links to the old homepage's third step arrive */}
        <span id="brain">{TITLE}</span>
      </h2>
      <div className="hs-why__call">
        <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_why">
          Book a demo
        </LpFxLink>
      </div>
      <div className="hs-why__in">
        <TurnNames turns={turns} run={watched} labelledBy="hs-why-title" panel={placeOf} />
        <div className="hs-why__stage" ref={stage} {...turns.swipe}>
          {REASONS.map(({ id, label }, i) => (
            <div key={id} className="hs-why__panel" id={placeOf(id)} aria-hidden={i === at ? undefined : true} data-on={i === at ? "" : undefined} style={{ zIndex: order.indexOf(i) }}>
              <Panel id={id} label={label} front={i === at} watched={watched} />
            </div>
          ))}
        </div>
      </div>
      <List />
      <LpSkyParallax />
    </section>
  );
}

/** A picture of the stage. It starts over each time it comes in front: it waits on its first moment
    until somebody is there to see it, and it waits where it is when they are gone */
function Panel({ id, label, front, watched }: { id: string; label: string; front: boolean; watched: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const reel = useRef<Reel | null>(null);
  useEffect(() => {
    if (!front) return;
    reel.current?.drop();
    reel.current = play(box.current!, id);
    return () => reel.current?.pause(); // it fades out as it is, when another one comes in front
  }, [front, id]);
  useEffect(() => {
    if (front && watched) reel.current?.run();
    else reel.current?.pause();
  }, [front, watched]);
  useEffect(() => () => reel.current?.drop(), []);
  return <Picture ref={box} id={id} label={label} />;
}

/** The reasons one under the other. A picture waits on its first moment, plays once all of it is in
    view, and stays on its last one until it has left the screen. They play one at a time, from the top */
function List() {
  const boxes = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const all = REASONS.map(({ id }, i) => ({ id, box: boxes.current[i]!, reel: null as Reel | null, seen: 0, state: "waits" }));
    const next = () => {
      if (all.some(({ state, seen }) => state === "plays" && seen > 0.5)) return;
      const one = all.find(({ state, seen }) => state === "waits" && seen > 0.95);
      if (!one) return;
      one.state = "plays";
      one.reel?.run();
    };
    const view = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, intersectionRatio, intersectionRect, boundingClientRect, rootBounds } of entries) {
          const one = all.find(({ box }) => box === target)!;
          // one that is as high as the screen is seen when it fills most of it
          one.seen = Math.max(intersectionRatio, rootBounds ? intersectionRect.height / rootBounds.height / 0.6 : 0);
          if (isIntersecting && one.reel) continue;
          one.reel?.drop();
          one.state = "waits";
          one.reel = boundingClientRect.width
            ? play(one.box, one.id, () => {
                one.state = "over";
                next();
              })
            : null;
        }
        next();
      },
      { threshold: [0, 0.5, 0.95] },
    );
    all.forEach(({ box }) => view.observe(box));
    return () => {
      view.disconnect();
      all.forEach(({ reel }) => reel?.drop());
    };
  }, []);
  return (
    <ul className="hs-why__list">
      {REASONS.map(({ id, title, line, label }, i) => (
        <li key={id}>
          <h3>{title}</h3>
          <p>{line}</p>
          <Picture
            ref={(box) => {
              boxes.current[i] = box;
            }}
            id={id}
            label={label}
          />
        </li>
      ))}
    </ul>
  );
}
