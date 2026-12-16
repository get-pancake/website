"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A block whose pieces come in one after the other, once, when the visitor gets to it (pages.css:
 * opacity and transform only). What is already on the screen, or who asked for less motion, gets it as
 * it is; without a script too.
 */
export function Reveal({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    el.dataset.seen = "no";
    const view = new IntersectionObserver(
      (entries) => {
        // a jump can bring two reports in one go: a block that was reached never stays hidden
        if (!entries.some((e) => e.isIntersecting)) return;
        el.dataset.seen = "yes";
        view.disconnect();
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    view.observe(el);
    return () => view.disconnect();
  }, []);
  return (
    <div className={className} ref={box}>
      {children}
    </div>
  );
}
