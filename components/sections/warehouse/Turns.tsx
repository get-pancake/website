"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

/**
 * A list of names, and a stage that shows one of them at a time: the use cases (UseCases.tsx) and the
 * reasons for a warehouse (Why.tsx). On a wide screen the one in front opens on its sentence, in the
 * list. On a tablet or a phone the stage comes first, the names are a row of tabs right under it, then
 * the title and the sentence of the one in front: a picture and its text are always side by side.
 *
 * It goes from one to the next by itself, until the visitor picks one: a name, an arrow key or a swipe
 * on the stage.
 */
export type Turn = {
  id: string;
  /** its name on a phone's row of tabs */
  tab: string;
  title: string;
  line: string;
  /** how long it is in front, in seconds */
  stay: number;
};

/** a swipe, in px: shorter is a tap */
const SWIPE = 40;

export function useTurns(items: readonly Turn[]) {
  /** in the order they came in front. The last one is there now, and it lies over the others */
  const [order, setOrder] = useState(() => items.map((_, i) => i).reverse());
  const at = order[order.length - 1];
  const setAt = (i: number) => setOrder((had) => [...had.filter((other) => other !== i), i]);
  const [byHand, setByHand] = useState(false);
  const from = useRef<{ x: number; y: number } | null>(null);
  const step = (by: number) => (at + by + items.length) % items.length;
  const pick = (i: number) => {
    setByHand(true);
    setAt(i);
  };
  return {
    items,
    at,
    order,
    byHand,
    step,
    pick,
    next: () => setAt(step(1)),
    /** for the stage */
    swipe: {
      onPointerDown: (e: PointerEvent) => {
        // a second finger is a pinch, not a swipe
        from.current = e.pointerType === "mouse" || !e.isPrimary ? null : { x: e.clientX, y: e.clientY };
      },
      onPointerUp: (e: PointerEvent) => {
        const a = from.current;
        from.current = null;
        if (!a) return;
        const x = e.clientX - a.x;
        if (Math.abs(x) > SWIPE && Math.abs(x) > Math.abs(e.clientY - a.y)) pick(step(x < 0 ? 1 : -1));
      },
      onPointerCancel: () => {
        from.current = null;
      },
    },
  };
}

/** Whether somebody watches the stage: from the moment half of it is there, or it fills half of the
    screen, until hardly any of it is. A story starts when there is somebody to see it */
export function useWatched(stage: RefObject<HTMLElement>) {
  const [watched, setWatched] = useState(false);
  useEffect(() => {
    const view = new IntersectionObserver(
      (changes) => {
        const { intersectionRatio, intersectionRect, rootBounds } = changes[changes.length - 1]; // how it is now (useScene.ts)
        const seen = Math.max(intersectionRatio, rootBounds ? intersectionRect.height / rootBounds.height : 0);
        if (seen >= 0.5) setWatched(true);
        else if (seen < 0.15) setWatched(false);
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8] },
    );
    view.observe(stage.current!);
    return () => view.disconnect();
  }, [stage]);
  return watched;
}

/** The names. `run` is whether the one in front plays: the strip that shows how far it is waits until
    then, and while the keyboard is on the names. `panel` gives the id of its panel on the stage. Chromium
    says that the strip is over, after no time at all, when it sets off: that one does not count */
export function TurnNames({ turns, run, labelledBy, panel }: { turns: ReturnType<typeof useTurns>; run: boolean; labelledBy: string; panel: (id: string) => string }) {
  const { items, at, byHand, step, pick, next } = turns;
  const names = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowDown: step(1), ArrowRight: step(1), ArrowUp: step(-1), ArrowLeft: step(-1), Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
    (names.current?.children[to] as HTMLElement | undefined)?.focus();
  };
  return (
    <div className="hs-names" ref={names} role="tablist" aria-orientation="vertical" aria-labelledby={labelledBy} onKeyDown={onKeyDown}>
      {items.map(({ id, tab, title, line, stay }, i) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`${panel(id)}-tab`}
          aria-controls={panel(id)}
          aria-describedby={`${panel(id)}-line`}
          aria-labelledby={`${panel(id)}-name`}
          aria-selected={i === at}
          tabIndex={i === at ? 0 : -1}
          onClick={() => pick(i)}
        >
          <span className="hs-names__tab" aria-hidden="true">
            <span className="hs-names__short">{tab}</span>
            {i === at && <span className="hs-names__bar" data-run={byHand ? undefined : run ? "on" : "held"} style={{ "--stay": `${stay}s` } as CSSProperties} onAnimationEnd={(e) => e.elapsedTime > 0 && next()} />}
          </span>
          <span className="hs-names__name" id={`${panel(id)}-name`}>
            {title}
          </span>
          <span className="hs-names__fold">
            <span className="hs-names__line" id={`${panel(id)}-line`}>
              {line}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
