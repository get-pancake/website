"use client";

import { useEffect, useRef } from "react";

import mascot from "@/components/mascot/pancake-monster/assets/full-monster-orientations/middle.svg?raw";
import type { WAREHOUSE_PLANS } from "@/lib/offer";

// The mascot's own pancakes at rest (the pancake monster without its eyes): flat, two tones,
// no outline. Its first eight paths paint bottom to top: pink side and top, purple's shadow on
// pink, purple side and top, yellow's shadow on purple, yellow side and top.
const [pinkSide, pinkTop, purpleShade, purpleSide, purpleTop, yellowShade, yellowSide, yellowTop] = Array.from(
  mascot.matchAll(/\s+d="([^"]+)"/g),
  (match) => match[1],
);

const layers = {
  pink: { shade: undefined, side: pinkSide, top: pinkTop },
  purple: { shade: purpleShade, side: purpleSide, top: purpleTop },
  yellow: { shade: yellowShade, side: yellowSide, top: yellowTop },
} as const;

const stacks = {
  standard: ["yellow"],
  growth: ["purple", "yellow"],
  enterprise: ["pink", "purple", "yellow"],
} as const;

// The full stack with room around it, in the mascot's units, drawn 96 units wide so the landing
// motion (pricing.css) keeps its distances. Shorter stacks sit on the same base, centred.
const box = { x: 288.3, y: 327.9, width: 452, height: 381 };
const scale = 96 / box.width;
const shift = { standard: [16, 96], growth: [0, 40], enterprise: [0, 0] } as const;

type PlanStyle = (typeof WAREHOUSE_PLANS)[number]["style"];

export function PlanStack({ plan }: { plan: PlanStyle }) {
  const ref = useRef<SVGSVGElement>(null);
  const [dx, dy] = shift[plan];
  const place = `scale(${scale}) translate(${dx - box.x} ${dy - box.y})`;

  useEffect(() => {
    // The first row animates from first paint. Defer below-fold stacks until
    // they come into view on a phone. Without JS the same SVG settles normally.
    const stack = ref.current;
    if (!stack || typeof IntersectionObserver === "undefined") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (stack.getBoundingClientRect().top < window.innerHeight) return;

    stack.setAttribute("data-waiting", "");
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      stack.removeAttribute("data-waiting");
      observer.disconnect();
    });
    observer.observe(stack);
    return () => {
      observer.disconnect();
      stack.removeAttribute("data-waiting");
    };
  }, []);

  return (
    <svg
      ref={ref}
      className="pr-stack"
      viewBox={`0 0 96 ${Math.round(box.height * scale)}`}
      aria-hidden="true"
      focusable="false"
    >
      {stacks[plan].map((color, index) => {
        const layer = layers[color];
        return (
          <g className="pr-layer" key={color}>
            <g transform={place}>
              {/* A pancake's shadow falls on the one under it, so the lowest casts none. */}
              {index > 0 && layer.shade ? (
                <path d={layer.shade} fill="var(--lp-brand-plum)" fillOpacity=".16" />
              ) : null}
              <path d={layer.side} fill={`var(--lp-${color}-20)`} />
              <path d={layer.top} fill={`var(--lp-${color}-30)`} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
