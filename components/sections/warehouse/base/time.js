// The shapes of time the scenes are made of.

import { bump, clamp, mod } from "@/components/sections/landing-v3/kitchen/util.js";

/** 0 to 1, soft at both ends */
export const smooth = (u) => {
  const k = clamp(u);
  return k * k * (3 - 2 * k);
};
/** the same from `a` to `b` */
export const soft = (t, a, b) => smooth((t - a) / (b - a));
/** how far something is, `k` ramps after it started to move, in ramps at its full pace */
export const gone = (k) => (k <= 0 ? 0 : k < 1 ? k * k * k * (1 - k / 2) : k - 0.5);
/** a time cut in laps of `every` seconds: the number of the one now, and the seconds since it began */
export const lap = (t, every) => {
  const n = Math.floor(t / every);
  return [n, t - n * every];
};
/** from one heading to another, the short way round */
export const veer = (a, b, k) => a + k * (mod(b - a + Math.PI, 2 * Math.PI) - Math.PI);
/** how closed an eye is: a blink now and then, `i` sets who is first */
export const blinks = (t, i = 0, every = 3.8) => bump((mod(t + i * 1.13, every) - (every - 0.2)) / 0.2);
