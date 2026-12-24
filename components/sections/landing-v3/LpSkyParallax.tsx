"use client";

import { useEffect } from "react";

import { mountSkyParallax } from "./lp-sky-parallax";

/**
 * Headless: mounts the blue band's cloud parallax (lp-sky-parallax.ts) for every
 * `.lp-sky-cloud` on the page: the reasons' two, the testimonials' and, when it is there, the deep dive's three.
 * Homepage only; the driver finds the clouds by class. Owner: blue-band package.
 */
export function LpSkyParallax() {
  useEffect(() => mountSkyParallax(document), []);
  return null;
}
