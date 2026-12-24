"use client";

import { useEffect, useRef } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpSkyParallax } from "@/components/sections/landing-v3/LpSkyParallax";
import { DEMO_PAGE_PATH } from "@/lib/booking";

import { Picture } from "./why/Pictures";
import { play, type Reel } from "./why/play";

/**
 * In the clouds: why agents need a warehouse, in five reasons. The use cases above say what the agents do
 * with it; these say why it takes one, so no example is in both (2026-12-18). Each is said as what the
 * reader gets. The picture names the details, and the sentence says what they are good for, on something
 * you can see: a lost deal, a phone number, a new company.
 *
 * All five are there at once, with nothing to pick: two large ones, then three. Then comes the homepage's
 * second Book a demo, halfway between the hero's and the one of the prices.
 */
const TITLE = "Why your agents need a warehouse";
/** what happens without one */
const LEDE = "Without one, every new chat fetches everything again, and guesses who is who.";
const REASONS = [
  {
    id: "truth",
    title: "One place for all your GTM data",
    line: "Every source feeds the same live view of each account.",
  },
  {
    id: "dots",
    title: "Get answers no single tool can give",
    line: "Which lost deals hired your old champion, then came back to your pricing page? Your agent can tell you.",
  },
  {
    id: "story",
    title: "See the full journey of every lead",
    line: "The ad, the event and your email follow them, even to a new company.",
  },
  {
    id: "builds",
    title: "Pay for each piece of data once",
    line: "One agent finds a phone number, and every agent has it.",
  },
  {
    id: "agents",
    title: "Run every agent on the same data",
    line: "Claude, Codex and your other agents read the same live context, so they make fewer mistakes.",
  },
] as const;

export function Why({ sky = false }: { /** the section above ends in the sky: no cream at the top */ sky?: boolean } = {}) {
  const boxes = useRef<(HTMLDivElement | null)[]>([]);
  // A picture waits on its first moment, plays once all of it is in view, and stays on its last one until
  // it has left the screen. They play one at a time, in their order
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
    <section className={sky ? "hs-why hs-why--sky" : "hs-why"} id="why" aria-labelledby="hs-why-title">
      <span aria-hidden="true" className="lp-sky-cloud lp-sky-cloud--a" />
      <span aria-hidden="true" className="lp-sky-cloud lp-sky-cloud--b" />
      <h2 id="hs-why-title" className="lp-title-section">
        {/* #brain: where links to the old homepage's third step arrive */}
        <span id="brain">{TITLE}</span>
      </h2>
      <p className="hs-why__lede">{LEDE}</p>
      <ul className="hs-why__list">
        {REASONS.map(({ id, title, line }, i) => (
          <li key={id}>
            <Picture
              ref={(box) => {
                boxes.current[i] = box;
              }}
              id={id}
            />
            <h3>{title}</h3>
            <p>{line}</p>
          </li>
        ))}
      </ul>
      <div className="hs-why__call">
        <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_why">
          Book a demo
        </LpFxLink>
      </div>
      <LpSkyParallax />
    </section>
  );
}
