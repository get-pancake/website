// Where everything stands in the main scene. No three.js here: the page reads it too, for the tags.

import { inWindow, windowOn } from "./view.js";

export const LEVEL = 0.3; // the top of the pads on the ground
export const BASE = { s: 11, h: 1.3, r: 1.25 };
export const EDGE = BASE.s / 2;

/** the lanes, from the left: one for each kind of data. Its field is at the end, on a pad `w` wide and
    `d` deep, with the crystals round `z` */
export const LANE_X = [-3.9, -1.3, 1.3, 3.9];
export const LANE = 1.5;
export const FIELD = { w: 2.3, d: 3.05, z: 10.1, front: 11.25 };
/** a lane is flat at its field, then it bends up like a launch ramp, and ends on the edge of the base */
export const ROAD = { from: 8.2, to: EDGE - 0.12 };
const BEND = (BASE.h + 0.1 - LEVEL) / (ROAD.from - EDGE) ** 2;
export const road = (z) => LEVEL + BEND * Math.max(0, ROAD.from - z) ** 2;
export const slope = (z) => 2 * BEND * Math.max(0, ROAD.from - z);

/** the outposts, from the front to the back: your agents, your CRM, your own apps */
export const OUT = { s: 3.1, x: 10.6, z: [4.1, 0, -4.1], ids: ["ai", "crm-out", "apps"] };

/** the layers: `n` rails each way, `p` apart, in a frame of half side `half`; the lowest one floats at
    `y0` and the next ones `step` higher; `h`, `w` and `r` are the frame's bar and its corners */
export const STRATA = { n: 5, p: 1.04, half: 3.06, y0: 2.9, step: 1.94, h: 0.34, w: 0.36, r: 0.82 };
export const level = (i) => STRATA.y0 + (3 - i) * STRATA.step;
/** where a slab can lie on a layer: column `a` from the left, row `b` from the back */
export const slot = (a, b) => [(a - (STRATA.n - 1) / 2) * STRATA.p, (b - (STRATA.n - 1) / 2) * STRATA.p];
/** the column of the front row where the ore of each layer is tipped out */
export const INTAKE = [0, 1, 3, 4];
/** the rod the customers come down on, beside the layers, at z = 0 */
export const ROD_X = STRATA.half + 1.02;

/** the picture: what it holds, and its shape (scheme.css has the same) */
export const ASPECT = 8 / 5;
export const VIEW = windowOn(
  [
    [LANE_X[0] - FIELD.w / 2, 0, FIELD.front],
    [LANE_X[3] + FIELD.w / 2, -0.2, FIELD.front],
    [OUT.x + OUT.s / 2, 0, OUT.z[2] - OUT.s / 2],
    [OUT.x + OUT.s / 2, -0.2, OUT.z[0] + OUT.s / 2],
    [-STRATA.half, level(0) + 0.9, -STRATA.half],
  ],
  ASPECT,
  { axis: [0, 0, 0] },
);
const spot = (...p) => inWindow(p, VIEW).map((k) => k * 100);
/** up to this many pixels wide the picture is a small one, a phone's (scheme.css has the same): the
    names on the plates could not be read, so the page says them beside the layers, and the plates go */
export const SMALL = 640;
/** the layers, from the top: the name of each stands at its right corner on a small picture (Base.tsx) */
export const LAYERS = ["crm", "product", "billing", "market"];
export const CORNERS = Object.fromEntries(LAYERS.map((id, i) => [id, spot(STRATA.half, level(i) + STRATA.h / 2, -STRATA.half)]));
/** where each tag stands, in % of the picture */
export const SPOTS = {
  ...Object.fromEntries(LAYERS.map((id, i) => [id, spot(LANE_X[i], 0.1, FIELD.front + 0.1)])),
  ...Object.fromEntries(OUT.ids.map((id, i) => [id, spot(OUT.x + OUT.s / 2 + 0.1, 0.1, OUT.z[i])])),
};
