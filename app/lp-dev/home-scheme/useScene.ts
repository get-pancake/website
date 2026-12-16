"use client";

import { useEffect, type RefObject } from "react";

import type { Scene } from "./base/base";

/**
 * Sets a scene up over its still, and lets it go: when the visitor comes near, one scene at a time,
 * the nearest first. base/stage.js does the rest (the pauses, the takeover, the pace).
 *
 * The still is the picture for who asked for less motion, and where WebGL is missing or too slow. A
 * phone gives the memory back once the place is far, and sets the scene up again on the way back.
 */

export type Options = { font: string; still: boolean; time?: number; signal: AbortSignal };

const NEAR = "150% 0px";
const FAR = "300% 0px";
const PHONE = "(max-width: 767px)";

type Job = { el: HTMLElement; boot: () => Promise<void> };
const waiting: Job[] = [];
let working = false;
const away = ({ el }: Job) => {
  const { top, bottom } = el.getBoundingClientRect();
  return Math.abs((top + bottom - window.innerHeight) / 2);
};
async function next() {
  if (working || !waiting.length) return;
  working = true;
  const job = waiting.reduce((a, b) => (away(b) < away(a) ? b : a));
  waiting.splice(waiting.indexOf(job), 1);
  await job.boot();
  working = false;
  next();
}

/** `time` is for the captures: the scene shows that moment, and stays there */
export function useScene(stage: RefObject<HTMLDivElement>, name: string, make: (el: HTMLDivElement, options: Options) => Promise<Scene>, time?: number) {
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = time !== undefined;
    if (!still && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const phone = window.matchMedia(PHONE);
    const scenes = ((window as unknown as { __scenes?: Record<string, Scene> }).__scenes ??= {}); // for the captures
    let near: IntersectionObserver;
    let far: IntersectionObserver | undefined;
    let job: Job | undefined;
    let boot = new AbortController();
    const stop = () => {
      boot.abort();
      far?.disconnect();
      if (job && waiting.includes(job)) waiting.splice(waiting.indexOf(job), 1);
      delete scenes[name];
    };
    const watch = () => {
      const own = (boot = new AbortController());
      const { signal } = own;
      near = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          near.disconnect();
          if (phone.matches && !still) {
            far = new IntersectionObserver(
              ([f]) => {
                if (f.isIntersecting) return;
                stop();
                watch();
              },
              { rootMargin: FAR },
            );
            far.observe(el);
          }
          job = {
            el,
            async boot() {
              try {
                const font = getComputedStyle(el.querySelector(".hs-face")!).fontFamily;
                await document.fonts.load(`600 64px ${font}`, "CRM");
                if (signal.aborted) return;
                const scene = await make(el, { font, still, time, signal });
                if (!signal.aborted) scenes[name] = scene;
              } catch (e) {
                // let go, or no WebGL: the still stays, and what was set up goes
                if (signal.aborted) return;
                own.abort();
                if (process.env.NODE_ENV === "development") console.error(name, e);
              }
            },
          };
          waiting.push(job);
          setTimeout(next); // once the others that are near too are in the line
        },
        { rootMargin: NEAR },
      );
      near.observe(el);
    };
    watch();
    return () => {
      near.disconnect();
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `make` is the scene's own, it never changes
  }, [stage, name, time]);
}
