"use client";

/* eslint-disable @next/next/no-img-element -- the vendors' own marks, unmodified */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { ClaudeMark, CodexMark, GrokBotMark, MuseMark } from "@/components/sections/landing-v3/LpAgentMarks";

import type { BaseScene, Spot } from "./base/base";
import { MARKS, type MarkId } from "./data";

/**
 * Block 1, in the window's slot: the warehouse as a little base that runs by itself, in the
 * kitchen's toy finish (base/base.js). The tags are text of the page, laid over the canvas.
 */

const logos = (ids: readonly MarkId[]) => ids.map((id) => <img key={id} src={MARKS[id].src} alt={MARKS[id].name} />);

const TAGS: readonly { id: string; label?: string; things: ReactNode }[] = [
  { id: "crm", things: logos(["hubspot", "salesforce", "attio"]) },
  { id: "product", things: logos(["posthog", "analytics"]) },
  { id: "billing", things: logos(["stripe"]) },
  {
    id: "market",
    things: (
      <>
        {logos(["crunchbase", "indeed"])}
        <b>50+</b>
      </>
    ),
  },
  {
    id: "ai",
    label: "AI agents",
    things: (
      <>
        <ClaudeMark />
        <CodexMark />
        <GrokBotMark />
        <MuseMark />
      </>
    ),
  },
  { id: "crm-out", label: "CRM", things: logos(["hubspot", "salesforce", "attio"]) },
  { id: "apps", label: "Custom apps", things: null },
];

export function Base({ time = 21.2, pixel = 0 }: { time?: number; pixel?: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<Record<string, Spot> | null>(null);
  // the tags get smaller with the picture, down to the size they can still be read at
  const [size, setSize] = useState(1);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let scene: BaseScene | null = null;
    let gone = false;
    const onResize = () => {
      setSize(Math.max(0.47, Math.min(1, el.clientWidth / 1280)));
      if (scene?.resize()) setSpots(scene.spots());
    };
    onResize();
    (async () => {
      const font = getComputedStyle(el).getPropertyValue("--hs-face") ? getComputedStyle(el.querySelector(".hs-base__face")!).fontFamily : "sans-serif";
      await document.fonts.load(`600 64px ${font}`, "CRM");
      const { createBase } = await import("./base/base");
      if (gone) return;
      scene = createBase(el, { font, still: matchMedia("(prefers-reduced-motion: reduce)").matches, time, pixel });
      setSpots(scene.spots());
      (window as unknown as { __base?: BaseScene }).__base = scene; // for the captures
      window.addEventListener("resize", onResize);
    })();
    return () => {
      gone = true;
      window.removeEventListener("resize", onResize);
      scene?.dispose();
    };
  }, [time, pixel]);
  // on a narrow window the tags at the edges come back into the picture, and on each side none
  // covers the one under it
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const box = el.parentElement!.getBoundingClientRect();
    const tags = Array.from(el.querySelectorAll<HTMLElement>(".hs-base__tag"));
    const ins = tags.filter((t) => t.dataset.out === undefined);
    const outs = tags.filter((t) => t.dataset.out !== undefined).reverse(); // from the top down
    for (const side of [ins, outs]) {
      let last: DOMRect | null = null;
      for (const tag of side) {
        tag.style.margin = "0px";
        const t = tag.getBoundingClientRect();
        const over = Math.max(0, t.right + 8 - box.right) - Math.max(0, box.left + 8 - t.left);
        tag.style.marginLeft = `${-over}px`;
        const meets = last && t.left - over < last.right && t.right - over > last.left && t.top < last.bottom + 3;
        if (last && meets) tag.style.marginTop = `${last.bottom + 3 - t.top}px`;
        last = tag.getBoundingClientRect();
      }
    }
  }, [spots, size]);
  return (
    <section className="hs-base" aria-label="CRM, product, billing and market data in one warehouse, for your AI agents, your CRM and your own apps">
      <div className="hs-base__stage" ref={stage} style={{ "--size": size } as CSSProperties}>
        <span className="hs-base__face" aria-hidden="true" />
        {spots
          ? TAGS.map((t) => (
              <div key={t.id} className="hs-base__tag" data-out={t.label ? "" : undefined} style={{ left: spots[t.id].x, top: spots[t.id].y }}>
                {t.label ? <strong>{t.label}</strong> : null}
                {t.things}
              </div>
            ))
          : null}
      </div>
    </section>
  );
}
