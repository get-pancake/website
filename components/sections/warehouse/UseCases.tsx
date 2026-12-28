"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { DEMO_PAGE_PATH } from "@/lib/booking";

import { CaseScene } from "./Case";
import { Reads } from "./Source";
import { placeOf, USE_CASES } from "./use-cases";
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

type UseCase = (typeof USE_CASES)[number];

/** a tab is as wide as what it says needs, with some air (`more` characters) */
const cols = (said: readonly string[], more: number) => said.map((one) => `minmax(0, ${one.length + more}fr)`).join(" ");
const TITLES = cols(USE_CASES.map(({ title }) => title), 4);
const WORDS = cols(USE_CASES.map(({ word }) => word), 2);

/** what a tab says: the name of its use case, or one word where there is no room for it (use-cases.css) */
const Name = ({ of }: { of: UseCase }) => (
  <>
    <span data-title="">{of.title}</span>
    <span data-word="">{of.word}</span>
  </>
);

/**
 * Right below the warehouse: the use cases, a folder each. All their names stand over the first card, from
 * the start: who only sees that one knows what the others are about, and a click opens any of them. The
 * visitor only scrolls: a card comes up with its own tab, stays whole on the screen, and the next one goes
 * over it (use-cases.css). The pipe that goes into the floor under the warehouse comes down from the top of
 * every card, on the same line of the page. Each card has the demo and the way to its page; `all` is the
 * page that lists them.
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
      <div className="hs-jobs" id="examples" ref={box} style={{ "--titles": TITLES, "--words": WORDS } as CSSProperties}>
        <nav className="hs-tabs" aria-label="Use cases">
          <ul>
            {USE_CASES.map((job, i) => (
              <li key={job.id}>
                {/* in one go: with a smooth scroll the cards in between would all go by */}
                <a href={`#${placeOf(job.id)}`} aria-current={i === at ? "true" : undefined} data-lp-jump="">
                  <Name of={job} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {USE_CASES.map((job, i) => (
          <Fragment key={job.id}>
            <div className="hs-job__at" id={placeOf(job.id)} />
            <Card job={job} i={i} at={at} up={up.includes(i)} href={`${all}/${job.page}`} />
          </Fragment>
        ))}
      </div>
      <div className="hs-uc__all">
        <LpFxLink href={all} className="lp-btn--tinted lp-btn--fit">
          All use cases
        </LpFxLink>
      </div>
    </section>
  );
}

function Card({ job, i, at, up, href }: { job: UseCase; i: number; at: number; up: boolean; href: string }) {
  const { id, title, line, reads, label } = job;
  const front = i === at;
  const pic = useRef<HTMLDivElement>(null);
  const watched = useWatched(pic);
  const name = `${placeOf(id)}-title`;
  return (
    <div
      className="hs-job"
      data-job={id}
      data-past={i < at ? "" : undefined}
      style={{ "--i": i } as CSSProperties}
      // the keyboard can go to a card that lies under another one: the page goes back up to it
      onFocus={(e) => {
        if (!front && e.target.matches(":focus-visible")) document.getElementById(placeOf(id))!.scrollIntoView();
      }}
    >
      {/* its tab, right over its name in the row */}
      <div className="hs-job__tab" aria-hidden="true">
        <span>
          <Name of={job} />
        </span>
      </div>
      <article className="hs-job__card" aria-labelledby={name}>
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
      </article>
    </div>
  );
}
