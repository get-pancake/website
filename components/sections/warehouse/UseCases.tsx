"use client";

import { Fragment, useEffect, useRef, useState } from "react";

import { CaseScene } from "./Case";
import { LAYERS } from "./data";
import { TurnNames, useTurns, useWatched } from "./Turns";
import { placeOf, USE_CASES } from "./use-cases";

/** ms: the fade and the list are still by then. A set-up weighs a little on a slow device */
const SETTLED = 1000;

const arrow = (
  <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
    <path d="M2 7h10M8 3l4 4-4 4" />
  </svg>
);

/** under the sentence of a use case: what it takes of the warehouse above, in the colours of its layers,
    and the way to its page */
function Proof({ id, all }: { id: string; all: string }) {
  const { page, title, layers } = USE_CASES.find((u) => u.id === id)!;
  return (
    <>
      <p className="hs-uc__from">
        {layers.map((layer, i) => (
          <Fragment key={layer}>
            {i ? <span aria-hidden="true">+</span> : null}
            <b style={{ background: LAYERS[layer].tone }}>{LAYERS[layer].name}</b>
          </Fragment>
        ))}
        <span>in one warehouse</span>
      </p>
      <a className="hs-uc__go" href={`${all}/${page}`} aria-label={`See how it works: ${title}`}>
        See how it works
        {arrow}
      </a>
    </>
  );
}

/**
 * Right below the warehouse: the use cases. All the names are in view, and one stage shows the scene of
 * the one in front (Turns.tsx). The scenes share one frame, so the pad stays where it is and only what
 * happens on it changes. Each one leads to its page, `all` is the one that lists them, and a link to a
 * use case of this block opens it.
 */
export function UseCases({ all }: { all: string }) {
  const turns = useTurns(USE_CASES);
  const { at, order, pick, step } = turns;
  /** the scenes that are set up; the others show their still */
  const [live, setLive] = useState<readonly string[]>([]);
  /** the scenes to set up: each one that comes in front, and the next one a moment after that one runs */
  const [up, setUp] = useState<readonly number[]>([0]);
  const stage = useRef<HTMLDivElement>(null);
  const watched = useWatched(stage);
  const none = !live.length;
  const runs = live.includes(USE_CASES[at].id);
  const after = step(1);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const look = () => setLive(Array.from(el.querySelectorAll<HTMLElement>("[data-live]"), (scene) => scene.dataset.scene ?? ""));
    const changes = new MutationObserver(look);
    changes.observe(el, { attributeFilter: ["data-live"], subtree: true });
    look();
    return () => changes.disconnect();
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
      {/* #examples: where links to the old homepage's window arrive */}
      <div className="hs-uc__in" id="examples">
        <h2 id="hs-uc-title" className="lp-title-section">
          The last GTM subscription <span>you’ll ever need</span>
        </h2>
        <div className="hs-uc__text">
          <TurnNames turns={turns} run={watched && runs} labelledBy="hs-uc-title" panel={placeOf} more={(id) => <Proof id={id} all={all} />} />
          <a className="hs-uc__all" href={all}>
            All use cases
            {arrow}
          </a>
        </div>
        <div className="hs-uc__stage" data-place data-play={watched ? "" : undefined} ref={stage} {...turns.swipe}>
          {USE_CASES.map(({ id, label }, i) => (
            <div key={id} className="hs-uc__scene" id={placeOf(id)} aria-hidden={i === at ? undefined : true} data-on={i === at ? "" : undefined} style={{ zIndex: order.indexOf(i) }}>
              <CaseScene id={id} label={label} wanted={up.includes(i)} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
