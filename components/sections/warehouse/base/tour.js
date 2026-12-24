// The tour of the product page (product/Tour.tsx): what the picture of the warehouse shows at each of its
// steps. The scene is the homepage's (base.js) and nothing in it changes: only the window on it moves, and
// the tags go with it. Plain numbers, no three.js: the captures of the stills read them too.

import { BASE, EDGE, FIELD, IN, LANE_X, OUT, STRATA, level } from "./layout.js";
import { windowOn } from "./view.js";

const [ai, crm, apps] = OUT.z;
const side = OUT.s / 2;

/** at each step: what has to be in the picture, and how far the window goes past it (`up` leaves room under
    it and `aside` on its right, for the card of the step); then the tags that show */
const STEPS = [
  {
    points: [
      [LANE_X[0] - FIELD.w / 2, 0, FIELD.front],
      [LANE_X[3] + FIELD.w / 2, -0.2, FIELD.front],
      [OUT.x + side, 0, apps - side],
      [OUT.x + side, -0.2, ai + side],
      [-STRATA.half, level(0) + 0.9, -STRATA.half],
    ],
    pad: 1.06,
    tags: [...IN, ...OUT.ids],
  },
  {
    points: [
      [LANE_X[0] - FIELD.w / 2, 0, FIELD.front],
      [LANE_X[3] + FIELD.w / 2, -0.4, FIELD.front + 0.4],
      [LANE_X[0], BASE.h + 2.4, EDGE - 1.6],
      [LANE_X[3] + 1, BASE.h, EDGE],
    ],
    pad: 1.12,
    tags: IN,
  },
  {
    points: [
      [-STRATA.half, level(0) + 0.7, -STRATA.half],
      [-STRATA.half, level(1), STRATA.half],
      [STRATA.half + 1.6, level(1), 0],
      [STRATA.half, BASE.h, STRATA.half],
    ],
    // the four layers alone, on the left: the card stands beside them, on nothing
    pad: 1.2,
    up: 0.06,
    aside: 0.22,
    tags: [],
  },
  {
    points: [
      [OUT.x - side - 0.4, 0, ai - side],
      [OUT.x + side + 0.4, -0.2, ai + side],
      [OUT.x + side, 0, ai - side - 0.6],
      [OUT.x - side - 1.4, 0, ai + side],
      [OUT.x, 3.4, ai],
    ],
    pad: 1.34,
    up: 0.16,
    tags: ["ai"],
  },
  {
    points: [
      [OUT.x - side - 0.6, 0, crm + side],
      [OUT.x + side + 0.4, -0.2, crm + side],
      [OUT.x + side + 0.4, 0, apps - side],
      [OUT.x - side, 4.2, apps - side],
    ],
    pad: 1.3,
    up: 0.17,
    aside: 0.04,
    tags: ["crm-out", "apps"],
  },
];
export const STOPS = STEPS.length;

/** the window of a step, in a picture `aspect` times as wide as high */
export function stopOn(step, aspect) {
  const { points, pad, up = 0, aside = 0 } = STEPS[step];
  const [left, right, bottom, top] = windowOn(points, aspect, { pad });
  const down = (top - bottom) * up;
  const over = (right - left) * aside;
  return [left + over, right + over, bottom - down, top - down];
}
/** how much closer a window is than the first one: the tags grow with it (product.css) */
export const zoomOf = ([left, right], aspect) => {
  const all = stopOn(0, aspect);
  return (all[1] - all[0]) / (right - left);
};

/** where each tag stands in the scene, and whether it shows at a step */
export const HOLDS = {
  ...Object.fromEntries(IN.map((id, i) => [id, [LANE_X[i], 0.1, FIELD.front + 0.1]])),
  ...Object.fromEntries(OUT.ids.map((id, i) => [id, [OUT.x + side + 0.1, 0.1, OUT.z[i]]])),
};
export const shows = (step, id) => STEPS[step].tags.includes(id);
