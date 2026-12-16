"use client";

import { useRef, type CSSProperties } from "react";

import { CompanyMark, companyPicture } from "../Source";
import stills from "../stills.json";
import { useScene } from "../useScene";
import type { UseCasePage } from "./data";

/**
 * The picture at the top of a use case's page (machines.js), over its still: a scene of the homepage's
 * world, with the three accounts of the page. First what happens at one, then what to do about it.
 */
const STILLS: Record<string, { at: number; tags?: Record<string, number[]> }> = stills;

export function PageScene({ page, label, time, first }: { page: Pick<UseCasePage, "slug" | "scene" | "people">; label: string; time?: number; first?: boolean }) {
  const { slug, scene, people } = page;
  const stage = useRef<HTMLDivElement>(null);
  const { at, tags = {} } = STILLS[slug];
  useScene(stage, slug, async (el, options) => (await import("./machines")).createSpot(el, { name: slug, people, marks: scene.map(({ who }) => companyPicture(who, el)), ...options, time: time ?? at }), time);
  const note = (id: string) => {
    const [x, y, on] = tags[id] ?? [];
    return { "data-tag": id, style: on ? ({ visibility: "visible", "--x": `${x}cqw`, "--y": `${y}cqh`, "--on": on } as CSSProperties) : undefined };
  };
  return (
    <div className="hs-scene" data-scene={slug} ref={stage} role="img" aria-label={label}>
      <span className="hs-face" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn at its own size from the scene */}
      <img className="hs-still" src={`/lp-scheme/still/${slug}.webp`} srcSet={`/lp-scheme/still/${slug}-1280.webp 1280w, /lp-scheme/still/${slug}.webp 1920w`} sizes="(max-width: 900px) 108vw, 760px" alt="" decoding="async" {...(first ? { fetchPriority: "high" } : { loading: "lazy" })} />
      {scene.map(({ who, news }, i) => (
        <div key={who} className="hs-note" {...note(`${slug}-${i}`)}>
          {people ? null : <CompanyMark name={who} />}
          <span>
            <b>{who}</b> {news}
          </span>
        </div>
      ))}
      {scene.map(({ who, next }, i) => (
        <div key={who} className="hs-note" data-small="yes" {...note(`${slug}-next-${i}`)}>
          <span>{next}</span>
        </div>
      ))}
    </div>
  );
}
