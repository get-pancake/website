// The picture's camera, in plain numbers: a true isometric view. The page uses it too, to put the
// tags on the still before the scene is there.

const DEG = Math.PI / 180;
export const AZ = 45 * DEG;
export const EL = 35.264 * DEG;

/** where a point of the scene is on the picture's plane, in the scene's units: right, up */
export const flat = ([x, y, z]) => [x * Math.cos(AZ) - z * Math.sin(AZ), y * Math.cos(EL) - (x * Math.sin(AZ) + z * Math.cos(AZ)) * Math.sin(EL)];

/** the window that holds `points` in a picture `aspect` times as wide as high: [left, right, bottom,
    top]. With `axis`, that point stays on its middle line */
export function windowOn(points, aspect, { axis = null, pad = 1.03 } = {}) {
  const at = points.map(flat);
  const [x0, x1] = [Math.min(...at.map((p) => p[0])), Math.max(...at.map((p) => p[0]))];
  const [y0, y1] = [Math.min(...at.map((p) => p[1])), Math.max(...at.map((p) => p[1]))];
  const cx = axis ? flat(axis)[0] : (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const half = Math.max((y1 - y0) / 2, Math.max(x1 - cx, cx - x0) / aspect) * pad;
  return [cx - half * aspect, cx + half * aspect, cy - half, cy + half];
}

/** where a point is in a window: 0 to 1, from its left and from its top */
export const inWindow = (point, [left, right, bottom, top]) => {
  const [x, y] = flat(point);
  return [(x - left) / (right - left), (top - y) / (top - bottom)];
};
