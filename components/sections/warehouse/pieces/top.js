// The top floor of the small warehouse. No three.js here: the scene draws its blocks (pieces.js), and the
// page puts a mark on each of them (use-cases/House.tsx).

import { flat } from "../base/view.js";

/** the picture of a floor: how wide it is in the scene's units, and round which point */
export const PICTURE = [5.4, [0, 0.14, 0]];
export const BLOCK = { side: 1.28, foot: 0.12, high: 0.3 };
/** the blocks, two each way: at the back, on the left, on the right, in front */
export const PLACES = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => [a * 0.73, b * 0.73]);
/** the middle of the top of each, from 0 to 1, from the left and from the top of the picture */
export const TOPS = PLACES.map(([x, z]) => {
  const [wide, middle] = PICTURE;
  const [right, up] = flat([x, BLOCK.foot + BLOCK.high, z]);
  const [right0, up0] = flat(middle);
  return [0.5 + (right - right0) / wide, 0.5 - (up - up0) / wide];
});
