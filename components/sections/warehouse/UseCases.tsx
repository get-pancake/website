"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { DEMO_PAGE_PATH } from "@/lib/booking";

import { CaseScene } from "./Case";
import { Reads } from "./Source";
import { placeOf, USE_CASES, type Job } from "./use-cases";
import { useWatched } from "./watched";

/** ms: a set-up weighs a little on a slow device, so the next scene waits until this one runs well */
const SETTLED = 1000;

/** The card in front: the last one that came up to the middle of the screen. The marks stay in the page
    where the cards were, so they still tell once the cards lie one over the other */
function useFront(box: RefObject<HTMLElement>) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const marks = Array.from(box.current!.querySelectorAll(":scope > .hs-job__at"));
    const passed = new Set<number>();
    const view = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) passed.add(marks.indexOf(target));
          else passed.delete(marks.indexOf(target));
        }
        setAt(Math.max(0, ...Array.from(passed)));
      },
      { rootMargin: "999999px 0px -50% 0px" },
    );
    marks.forEach((mark) => view.observe(mark));
    return () => view.disconnect();
  }, [box]);
  return at;
}

/** Which scenes are set up: the one in front, the next one a moment after that one runs, and the one
    before for who goes back up. The others show their still */
function useSetUp(box: RefObject<HTMLElement>, at: number) {
  const [up, setUp] = useState<readonly number[]>([0]);
  useEffect(() => {
    setUp((had) => [...had.filter((i) => i !== at && Math.abs(i - at) < 2), at]);
    const scene = box.current!.querySelector(`#${placeOf(USE_CASES[at].id)} + .hs-job .hs-scene`)!;
    let wait: ReturnType<typeof setTimeout> | undefined;
    const look = () => {
      if (wait || !scene.hasAttribute("data-live")) return;
      wait = setTimeout(() => setUp((had) => (had.includes(at + 1) ? had : [...had, at + 1])), SETTLED);
    };
    const changes = new MutationObserver(look);
    changes.observe(scene, { attributeFilter: ["data-live"] });
    look();
    return () => {
      changes.disconnect();
      clearTimeout(wait);
    };
  }, [box, at]);
  return up;
}

/**
 * Right below the warehouse: the use cases, a card each. The visitor only scrolls: a card comes up, stays
 * whole on the screen, and the next one goes over it (use-cases.css). The pipe that goes into the floor
 * under the warehouse comes down from the top of every card, on the same line of the page. Each card has
 * the demo and the way to its page; `all` is the page that lists them.
 */
export function UseCases({ all }: { all: string }) {
  const box = useRef<HTMLDivElement>(null);
  const at = useFront(box);
  const up = useSetUp(box, at);
  return (
    <section className="hs-uc" id="use-cases" aria-labelledby="hs-uc-title">
      <h2 id="hs-uc-title" className="lp-title-section">
        What your agents do with your warehouse
      </h2>
      {/* #examples: where links to the old homepage's window arrive */}
      <div className="hs-jobs" id="examples" ref={box} style={{ "--n": USE_CASES.length } as CSSProperties}>
        {USE_CASES.map((job, i) => (
          <Fragment key={job.id}>
            <div className="hs-job__at" id={placeOf(job.id)} />
            <Card job={job} i={i} front={i === at} up={up.includes(i)} href={`${all}/${job.page}`} />
          </Fragment>
        ))}
      </div>
      <div className="hs-uc__all">
        <LpFxLink href={all} className="lp-btn--tinted lp-btn--fit">
          All use cases
        </LpFxLink>
        <p>Real companies, example data.</p>
      </div>
    </section>
  );
}

function Card({ job: { id, title, line, reads, label }, i, front, up, href }: { job: Job; i: number; front: boolean; up: boolean; href: string }) {
  const pic = useRef<HTMLDivElement>(null);
  const watched = useWatched(pic);
  const name = `${placeOf(id)}-title`;
  return (
    <article
      className="hs-job"
      style={{ "--i": i } as CSSProperties}
      aria-labelledby={name}
      // the keyboard can go to a card that lies under another one: the page goes back up to it
      onFocus={(e) => {
        if (!front && e.target.matches(":focus-visible")) document.getElementById(placeOf(id))!.scrollIntoView();
      }}
    >
      <div className="hs-job__card" data-job={id}>
        <div className="hs-job__text">
          <h3 id={name}>{title}</h3>
          <p>{line}</p>
          <Reads of={reads} className="hs-from">
            Your agent reads
          </Reads>
          <div className="hs-job__go">
            <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_use_case_card">
              Book a demo
            </LpFxLink>
            <LpFxLink href={href} className="lp-btn--tinted lp-btn--fit" aria-label={`See how it works: ${title}`}>
              See how it works
            </LpFxLink>
          </div>
        </div>
        <div className="hs-job__pic" data-place data-play={watched ? "" : undefined} ref={pic}>
          <div data-on={front ? "" : undefined}>
            <CaseScene id={id} label={label} wanted={up} />
          </div>
        </div>
      </div>
    </article>
  );
}
