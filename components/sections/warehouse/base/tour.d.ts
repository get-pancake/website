/** how many steps the tour has, the whole picture being the first */
export const STOPS: number;
/** the window of a step, in a picture `aspect` times as wide as high: [left, right, bottom, top] */
export function stopOn(step: number, aspect: number): [number, number, number, number];
/** how much closer a window is than the first one */
export function zoomOf(window: readonly number[], aspect: number): number;
/** where each tag stands in the scene */
export const HOLDS: Record<string, readonly [number, number, number]>;
/** whether a tag shows at a step */
export function shows(step: number, id: string): boolean;
