"use client";

import { useEffect, useRef, useState } from "react";

import { CaseScene } from "./Case";
import { TurnNames, useTurns } from "./Turns";
import { placeOf, USE_CASES } from "./use-cases";

/** ms: the fade and the list are still by then. A set-up weighs a little on a slow device */
const SETTLED = 1000;

/**
 * Right below the warehouse: the use cases. All the names are in view, and one stage shows the scene of
 * the one in front (Turns.tsx). The scenes share one frame, so the pad stays where it is and only what
 * happens on it changes. A link to one opens it. `all` is the page that lists them, if there is one.
 */
export function UseCases({ all }: { all?: string }) {
  const turns = useTurns(USE_CASES);
  const { at, order, pick, step } = turns;
  const [inView, setInView] = useState(false);
  /** the scenes that run; the others show their still */
  const [live, setLive] = useState<readonly string[]>([]);
  /** the scenes to set up: each one that comes in front, and the next one a moment after that one runs */
  const [up, setUp] = useState<readonly number[]>([0]);
  const stage = useRef<HTMLDivElement>(null);
  const none = !live.length;
  const runs = live.includes(USE_CASES[at].id);
  const after = step(1);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const look = () => setLive(Array.from(el.querySelectorAll<HTMLElement>("[data-live]"), (scene) => scene.dataset.scene ?? ""));
    const changes = new MutationObserver(look);
    changes.observe(el, { attributeFilter: ["data-live"], subtree: true });
    const view = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    view.observe(el);
    look();
    return () => {
      changes.disconnect();
      view.disconnect();
    };
  }, []);
  useEffect(() => {
    if (none) setUp([]); // they were all let go, as the visitor went far: the one in front starts over, alone
  }, [none]);
  useEffect(() => {
    const want = (i: number) => setUp((had) => (had.includes(i) ? had : [...had, i]));
    want(at);
    if (!runs) return;
    const wait = setTimeout(want, SETTLED, after);
    return () => clearTimeout(wait);
  }, [at, after, runs, none]);

  useEffect(() => {
    const follow = () => {
      const i = USE_CASES.findIndex(({ id }) => `#${placeOf(id)}` === window.location.hash);
      if (i >= 0) pick(i);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `pick` only sets state: any of them will do
  }, []);

  return (
    <section className="hs-uc" id="use-cases" aria-labelledby="hs-uc-title">
      <div className="hs-uc__in">
        <div className="hs-uc__text">
          <h2 id="hs-uc-title" className="lp-title-section">
            The last GTM subscription
            <br />
            you’ll ever need
          </h2>
          <TurnNames turns={turns} run={inView && runs} labelledBy="hs-uc-title" panel={placeOf} />
          {all ? (
            <a className="hs-uc__all" href={all}>
              See all nine use cases
              <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                <path d="M2 7h10M8 3l4 4-4 4" />
              </svg>
            </a>
          ) : null}
        </div>
        <div className="hs-uc__stage" data-place ref={stage} {...turns.swipe}>
          {USE_CASES.map(({ id, label }, i) => (
            <div key={id} className="hs-uc__scene" role="tabpanel" id={placeOf(id)} aria-labelledby={`${placeOf(id)}-tab`} aria-hidden={i === at ? undefined : true} data-on={i === at ? "" : undefined} style={{ zIndex: order.indexOf(i) }}>
              <CaseScene id={id} label={label} wanted={up.includes(i)} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
