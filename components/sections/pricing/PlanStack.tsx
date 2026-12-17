"use client";

import { useEffect, useRef } from "react";

import type { WAREHOUSE_PLANS } from "@/lib/offer";

// The same two silhouettes as public/pancake-monster/{top,middle,bottom}-top.svg.
// Inline them so the landing page color tokens and the outline apply to each layer.
const top = "M60.3421 0C77.5795 0 91.2613 8.89088 100.6 17.8785C107.01 24.0476 110.762 31.8365 110.762 40.5622C110.762 62.089 86.5029 79.4126 57.1431 79.4126C27.7832 79.4126 2.99047 64.1615 0.198957 40.5622C-1.49509 26.2424 7.88886 18.4697 18.4534 12.091C28.9457 5.75582 45.8574 0 60.3421 0Z";
const lower = "M52.6433 0C77.5462 0 110.745 18.9885 110.745 38.5363C110.745 59.683 88.4293 79.4128 59.0314 79.4128C45.6083 79.4128 31.3042 75.6534 21.4497 70.052C9.72174 63.3858 -0.161881 55.7687 0.00200947 41.648C0.26713 18.8136 24.6588 0 52.6433 0Z";

const stacks = {
  standard: ["yellow"],
  growth: ["purple", "yellow"],
  enterprise: ["pink", "purple", "yellow"],
} as const;

const positions = [
  "translate(9 39) rotate(-3 39 18)",
  "translate(12 27) rotate(4 39 18)",
  "translate(7 15) rotate(-2 39 18)",
];

type PlanStyle = (typeof WAREHOUSE_PLANS)[number]["style"];

export function PlanStack({ plan }: { plan: PlanStyle }) {
  const ref = useRef<SVGSVGElement>(null);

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
    <svg ref={ref} className="pr-stack" viewBox="0 0 96 82" aria-hidden="true" focusable="false">
      <ellipse cx="49" cy="70" rx="38" ry="7" fill="currentColor" fillOpacity=".09" />
      {stacks[plan].map((color, index) => (
        <g className="pr-layer" key={color}>
          <g transform={positions[index]} stroke="var(--lp-brand-plum)">
            <path
              d="M0 13 Q-2 26 11 31 C25 39 57 38 69 31 Q81 26 78 12Z"
              fill={`var(--lp-${color}-20)`}
              strokeWidth="2.1"
            />
            <path
              d={color === "yellow" ? top : lower}
              transform="scale(.704 .349)"
              fill={`var(--lp-${color}-30)`}
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M12 12 Q17 7 30 6"
              fill="none"
              stroke="var(--lp-surface)"
              strokeLinecap="round"
              strokeWidth="2.9"
              opacity=".75"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}
