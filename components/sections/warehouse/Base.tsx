"use client";

/* eslint-disable @next/next/no-img-element -- the vendors' own marks, unmodified */
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { ClaudeMark, CodexMark, GrokBotMark, MuseMark } from "@/components/sections/landing-v3/LpAgentMarks";

import { CORNERS, SMALL, SPOTS } from "./base/layout";
import { LAYERS, MARKS, type MarkId } from "./data";
import stills from "./stills.json";
import { useScene } from "./useScene";

/**
 * Block 1, in the window's slot: the warehouse as a little base that runs by itself, in the
 * kitchen's toy finish (base/base.js). Its still and its tags are in the page from the start; the
 * live scene takes over from them.
 */

const logos = (ids: readonly MarkId[]) => ids.map((id) => <img key={id} src={MARKS[id].src} alt={MARKS[id].name} />);

/** `out`: what the warehouse feeds, on the right. On the left a tool's own marks say what it is; the
    market is not a tool of the visitor's, so its sign says its name, and how much there is */
const TAGS: readonly { id: string; label?: string; out?: boolean; things: ReactNode }[] = [
  { id: "crm", things: logos(["hubspot", "salesforce", "attio"]) },
  { id: "product", things: logos(["posthog", "analytics"]) },
  { id: "billing", things: logos(["stripe"]) },
  {
    id: "market",
    label: "Market data",
    things: (
      <>
        {logos(["crunchbase", "indeed", "g2", "similarweb"])}
        <b>50+</b>
      </>
    ),
  },
  {
    id: "ai",
    label: "AI agents",
    out: true,
    things: (
      <>
        <ClaudeMark />
        <CodexMark />
        <GrokBotMark />
        <MuseMark />
      </>
    ),
  },
  { id: "crm-out", label: "CRM", out: true, things: logos(["hubspot", "salesforce", "attio"]) },
  { id: "apps", label: "Custom apps", out: true, things: null },
];

/** the names of the layers are on their plates, in the scene. On a phone they would be too small to
    read there: the plates go, and the page says them beside the layers, in the same colours */
const NAMES = Object.entries(LAYERS);

export function Base({ time }: { time?: number }) {
  const stage = useRef<HTMLDivElement>(null);
  useScene(stage, "base", async (el, options) => (await import("./base/base")).createBase(el, { ...options, time: time ?? stills.base.at }), time);
  // on a narrow window the tags at the edges come back into the picture, and on each side none
  // covers the one under it
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const tags = Array.from(el.querySelectorAll<HTMLElement>(".hs-base__tag"));
    const ins = tags.filter((t) => t.dataset.out === undefined);
    const outs = tags.filter((t) => t.dataset.out !== undefined).reverse(); // from the top down
    const place = () => {
      const box = el.parentElement!.getBoundingClientRect();
      const room = el.clientWidth > SMALL ? 3 : 2;
      for (const side of [ins, outs]) {
        let last: DOMRect | null = null;
        for (const tag of side) {
          tag.style.margin = "0px";
          const t = tag.getBoundingClientRect();
          const over = Math.max(0, t.right + 8 - box.right) - Math.max(0, box.left + 8 - t.left);
          tag.style.marginLeft = `${-over}px`;
          const meets = last && t.left - over < last.right && t.right - over > last.left && t.top < last.bottom + room;
          if (last && meets) tag.style.marginTop = `${last.bottom + room - t.top}px`;
          last = tag.getBoundingClientRect();
        }
      }
    };
    const watch = new ResizeObserver(place);
    watch.observe(el);
    document.fonts.ready.then(place);
    return () => watch.disconnect();
  }, []);
  return (
    <section className="hs-base" id="how-it-works" aria-label="CRM, product, billing and market data in one warehouse, for your AI agents, your CRM and your own apps">
      <div className="hs-base__stage" ref={stage}>
        <span className="hs-face" aria-hidden="true" />
        <picture className="hs-still">
          <source media={`(max-width: ${SMALL}px)`} srcSet="/lp-scheme/still/base-small.webp" />
          <img src="/lp-scheme/still/base.webp" srcSet="/lp-scheme/still/base-1280.webp 1280w, /lp-scheme/still/base.webp 2560w" sizes="min(100vw, 1280px)" alt="" />
        </picture>
        {NAMES.map(([id, { name, tone }]) => (
          <span key={id} className="hs-base__name" aria-hidden="true" style={{ "--x": `${CORNERS[id][0]}cqw`, "--y": `${CORNERS[id][1]}cqh`, background: tone } as CSSProperties}>
            {name}
          </span>
        ))}
        {TAGS.map((t) => (
          <div key={t.id} className="hs-base__tag" data-out={t.out ? "" : undefined} data-tag-id={t.id} style={{ "--x": `${SPOTS[t.id][0]}cqw`, "--y": `${SPOTS[t.id][1]}cqh` } as CSSProperties}>
            {t.label ? <strong>{t.label}</strong> : null}
            {t.things}
          </div>
        ))}
      </div>
    </section>
  );
}
