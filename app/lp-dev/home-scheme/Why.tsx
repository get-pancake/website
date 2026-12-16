"use client";

import { useEffect, useRef, useState } from "react";

import { LpSkyParallax } from "@/components/sections/landing-v3/LpSkyParallax";

import { TurnNames, useTurns, type Turn } from "./Turns";
import { Picture } from "./why/Pictures";
import { play } from "./why/play";

/**
 * In the clouds: why a data warehouse matters for GTM, in four reasons. The title and the texts are
 * settled; the few words inside the pictures are a draft.
 *
 * On a wide screen the names are on the left and one stage shows the picture of the one in front
 * (Turns.tsx). On a tablet or a phone there is nothing to pick: each reason is its title, its sentence
 * and its picture right under, so that the three are on the screen together.
 */
const TITLE = "Why a data warehouse matters for GTM";
const STAY = 8.5;
const REASONS: readonly (Turn & { label: string })[] = [
  {
    id: "truth",
    tab: "One source",
    title: "One source of truth",
    line: "Bring CRM data, product usage, conversations, enrichment and buying signals into one unified view of every account.",
    stay: STAY,
    label: "Five kinds of data come in from five sources and make one complete ring around an account.",
  },
  {
    id: "builds",
    tab: "Context",
    title: "Context that compounds",
    line: "Every research task, enrichment and interaction builds on previous work. Stop paying for the same data twice.",
    stay: STAY,
    label: "A research task, an enrichment and an interaction are steps, one on the other. Each one lifts the account, and is paid once.",
  },
  {
    id: "dots",
    tab: "Dots",
    title: "Connect the dots across sources",
    line: "Answer questions no single tool can handle. Which lost opportunities just hired a new VP of Sales and visited our pricing page?",
    stay: STAY,
    label: "Three lists of accounts, one over the other: lost opportunities, new VPs of Sales, visits to the pricing page. A line goes through the one account that is in the three.",
  },
  {
    id: "agents",
    tab: "Agents",
    title: "Make AI agents more reliable",
    line: "Give every agent the same complete, up-to-date context to make better decisions, reduce mistakes and automate workflows at scale.",
    stay: STAY,
    label: "The complete ring of an account goes out to three agents, and each of them has the same ring.",
  },
];
const placeOf = (id: string) => `why-${id}`;

export function Why() {
  const turns = useTurns(REASONS);
  const { at, order } = turns;
  const stage = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const view = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    view.observe(stage.current!);
    return () => view.disconnect();
  }, []);
  return (
    <section className="hs-why" aria-labelledby="hs-why-title">
      <span aria-hidden="true" className="lp-sky-cloud lp-sky-cloud--a" />
      <span aria-hidden="true" className="lp-sky-cloud lp-sky-cloud--b" />
      <h2 id="hs-why-title" className="lp-title-section">
        {TITLE}
      </h2>
      <div className="hs-why__in">
        <TurnNames turns={turns} run={inView} labelledBy="hs-why-title" panel={placeOf} />
        <div className="hs-why__stage" ref={stage} {...turns.swipe}>
          {REASONS.map(({ id, label }, i) => (
            <div key={id} className="hs-why__panel" role="tabpanel" id={placeOf(id)} aria-labelledby={`${placeOf(id)}-tab`} aria-hidden={i === at ? undefined : true} data-on={i === at ? "" : undefined} style={{ zIndex: order.indexOf(i) }}>
              <Panel id={id} label={label} on={i === at && inView} />
            </div>
          ))}
        </div>
      </div>
      <ul className="hs-why__list">
        {REASONS.map(({ id, title, line, label }) => (
          <li key={id}>
            <h3>{title}</h3>
            <p>{line}</p>
            <Seen id={id} label={label} />
          </li>
        ))}
      </ul>
      <LpSkyParallax />
    </section>
  );
}

/** A picture of the stage. It plays from its first moment each time it comes in front */
function Panel({ id, label, on }: { id: string; label: string; on: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const reel = useRef<ReturnType<typeof play> | null>(null);
  const front = useRef(false);
  useEffect(() => {
    if (!on) {
      reel.current?.pause(); // it fades out as it is, when another one comes in front
      return;
    }
    if (front.current) reel.current?.run();
    else {
      reel.current?.drop();
      reel.current = play(box.current!, id);
      reel.current.run();
    }
    front.current = true;
  }, [on, id]);
  // in front or not: out of view, the one in front waits; behind another one, it starts over next time
  useEffect(() => {
    const panel = box.current!.parentElement!;
    const watch = new MutationObserver(() => {
      if (!panel.hasAttribute("data-on")) front.current = false;
    });
    watch.observe(panel, { attributeFilter: ["data-on"] });
    return () => {
      watch.disconnect();
      reel.current?.drop();
    };
  }, []);
  return <Picture ref={box} id={id} label={label} />;
}

/** A picture of the list. It waits on its first moment, plays once most of it is in view, and stays on
    its last one until it has left the screen */
function Seen({ id, label }: { id: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let reel: ReturnType<typeof play> | null = null;
    const view = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) {
          reel?.drop();
          reel = e.boundingClientRect.width ? play(box.current!, id) : null;
        } else if (e.intersectionRatio >= 0.6) reel?.run();
      },
      { threshold: [0, 0.6] },
    );
    view.observe(box.current!);
    return () => {
      view.disconnect();
      reel?.drop();
    };
  }, [id]);
  return <Picture ref={box} id={id} label={label} />;
}
