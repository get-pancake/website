// The five pictures of "What you get from one GTM warehouse", one a reason:
//   truth    five kinds of data come in, and make one view of an account
//   story    one person on one road: every touch, up to a new company
//   builds   each piece of work stands on the one before, and lifts the account
//   dots     three sources, one account they all have: a line goes through its three dots
//   agents   the same context goes out to every agent
// The same account is in all of them. The colours and the robots are the ones of the warehouse at the
// top of the page.

import * as THREE from "three";
import { roundedRectShape, smooth } from "../../kitchen/geo.js";
import { C, block, capsule, ceramic, cylinder, dome, glow, group, lathe, mesh, puck, soft, sphere, tube } from "./parts.js";

const SIZE = [752, 489];
const CAMERA = { elevation: 40, span: 13 };
const DEG = Math.PI / 180;

/** the five kinds of data, in the order of the sentence */
const CRM = { tone: C.yellow30, pale: C.yellow10 };
const PRODUCT = { tone: C.pink30, pale: C.pink10 };
const TALKS = { tone: C.purple30, pale: C.purple10 };
const ENRICHMENT = { tone: C.blue30, pale: C.blue10 };
const SIGNALS = { tone: C.green20, pale: C.green10 };
const DATA = [CRM, PRODUCT, TALKS, ENRICHMENT, SIGNALS];

/* ── the pieces ── */

/** a rounded plate that stands up, its back on z = 0 */
function panel(w, h, r, d, bevel = 0.02) {
  const g = new THREE.ExtrudeGeometry(roundedRectShape(w, h, r, 8), { depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 1 });
  g.translate(0, 0, bevel);
  return smooth(g);
}

/** an account: the building of a company. Its lights are on when its data is there */
function office(position, s = 1, lit = true) {
  const [w, h, d] = [1.56 * s, 1.46 * s, 1.12 * s];
  const pane = lit ? glow(C.yellow20) : soft("#5a2f57", 0.7);
  const parts = [mesh(block(w, h, d, 0.28 * s, 0.09 * s), soft(C.plum, 0.5)), mesh(block(w + 0.14 * s, 0.17 * s, d + 0.14 * s, 0.32 * s, 0.07 * s), soft(C.ink30, 0.6), [0, h - 0.05 * s, 0]), mesh(block(w - 0.16 * s, 0.06 * s, d - 0.16 * s, 0.22 * s, 0.02 * s), soft(C.ink50, 0.7), [0, h + 0.1 * s, 0])];
  const front = d / 2 - 0.025 * s;
  for (const y of [0.52, 1.02]) for (const x of [-0.42, 0, 0.42]) if (x || y > 0.8) parts.push(mesh(panel(0.27 * s, 0.3 * s, 0.07 * s, 0.06 * s), pane, [x * s, y * s, front]));
  parts.push(mesh(panel(0.3 * s, 0.6 * s, 0.1 * s, 0.06 * s), pane, [0, 0.34 * s, front]));
  return group(position, parts);
}

/** a part of a ring that lies on the ground, from `a0` to `a1` (degrees: 0 at the right, 90 at the back):
    a bar with round edges, bent. Its section goes in at both ends, so they are round too */
function sector(color, inner, outer, a0, a1, h, position) {
  const b = Math.min(0.05, h / 2 - 0.01);
  const mid = (inner + outer) / 2;
  const half = (outer - inner) / 2;
  const turns = Array.from({ length: 5 }, (_, i) => (i / 4) * 90 * DEG);
  // along it: the round of the first end, the bar, the round of the other end. [degrees, how far in]
  const end = (b / mid) / DEG;
  const rows = [
    ...turns.map((q) => [a0 + end * (1 - Math.cos(q)), b * (1 - Math.sin(q))]),
    ...Array.from({ length: 39 }, (_, i) => [a0 + end + ((a1 - a0 - 2 * end) * (i + 1)) / 40, 0]),
    ...turns.map((q) => [a1 - end * (1 - Math.cos(q)), b * (1 - Math.sin(q))]).reverse(),
  ];
  // across it: out on the floor, up, over the top and down inside
  const section = [[half, 0], ...turns.map((q) => [half - b * (1 - Math.cos(q)), h - b + b * Math.sin(q)]), [0, h], ...turns.map((q) => [-half + b * (1 - Math.cos(q)), h - b + b * Math.sin(q)]).reverse(), [-half, 0]];
  const pos = [];
  const put = (a, r, y) => pos.push(Math.cos(a * DEG) * r, y, -Math.sin(a * DEG) * r) / 3 - 1;
  const index = [];
  const n = section.length;
  for (const [a, less] of rows) for (const [r, y] of section) put(a, mid + Math.sign(r) * Math.max(0, Math.abs(r) - less), Math.min(y, h - less));
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const k = i * n + j;
      index.push(k, k + n, k + 1, k + 1, k + n, k + n + 1);
    }
  for (const [i, flip] of [[0, false], [rows.length - 1, true]]) {
    const c = put(rows[i][0], mid, 0);
    for (let j = 0; j < n - 1; j++) index.push(c, i * n + j + (flip ? 1 : 0), i * n + j + (flip ? 0 : 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return mesh(g, ceramic(color, 0.42, 0.4), position);
}
/** the five kinds of data as one ring. Each is on the side it comes from in the first picture */
const SIDES = [36, 108, 180, 252, 324];
const ringOf = (inner, outer, h, position, gap = 5) => DATA.map(({ tone }, k) => sector(tone, inner, outer, SIDES[k] - 36 + gap / 2, SIDES[k] + 36 - gap / 2, h, position));

/** a round stand, and the height of its deck */
const standOf = ({ x, r, h }) => [mesh(puck(r, h, 0.12, 96), soft(C.plum, 0.5), [x, 0, 0]), mesh(puck(r - 0.16, 0.06, 0.03, 96), soft(C.ink20, 0.64), [x, h - 0.03, 0])];
const deckOf = ({ h }) => h + 0.03;

/** a cut stone of data, as in the fields of the warehouse */
const facets = new Map();
const facet = (color) => {
  if (!facets.has(color)) facets.set(color, new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.2, flatShading: true }));
  return facets.get(color);
};
function crystal(color, h, r, position, lean, turn) {
  const stone = mesh(lathe(`crystal:${h}:${r}`, [[0, 0], [r * 0.82, 0], [r, h * 0.16], [r * 0.94, h * 0.7], [r * 0.34, h * 0.96], [0, h]], 6), facet(color));
  stone.rotation.y = turn;
  const g = group(position, stone);
  g.rotation.z = lean;
  return g;
}
const stones = (color, position, s = 1) => group(position, crystal(color, 1.02 * s, 0.26 * s, [-0.05 * s, 0, -0.1 * s], 0.04, 0.3), crystal(color, 0.6 * s, 0.2 * s, [0.32 * s, 0, 0.06 * s], -0.16, 0.9), crystal(color, 0.48 * s, 0.18 * s, [-0.35 * s, 0, 0.14 * s], 0.2, 0.1));

/** turns a flat thing to the one who looks, its foot on the ground */
const facing = (position, ...parts) => {
  const g = group(position, ...parts);
  g.rotation.x = -24 * DEG;
  return g;
};
/** a piece of research: a lens */
const lens = (position, s = 1) => {
  const glass = new THREE.MeshPhysicalMaterial({ color: C.blue10, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.75 });
  const round = mesh(new THREE.TorusGeometry(0.56, 0.115, 24, 64), soft(C.ink0, 0.42));
  const pane = mesh(cylinder(0.54, 0.54, 0.06, 48), glass);
  pane.rotation.x = 90 * DEG;
  const grip = mesh(capsule(0.12, 0.52, 18), soft(C.plum, 0.5), [0, -1.0, 0]);
  const g = group([0, 1.1, 0], round, pane, grip);
  g.rotation.z = 38 * DEG;
  const all = facing(position, g);
  all.scale.setScalar(s);
  return all;
};
/** an enrichment: the card of someone */
const card = (position, s = 1) => {
  const [w, h] = [1.5, 1.08];
  const front = 0.16;
  const line = (x, y, wide, color) => mesh(panel(wide, 0.13, 0.06, 0.05, 0.015), soft(color, 0.6), [x, y, front - 0.02]);
  const all = facing(
    position,
    mesh(panel(w, h, 0.24, 0.18, 0.05), soft(C.ink0, 0.5), [0, h / 2, 0]),
    mesh(sphere(0.13, 24, 18), soft(C.plum, 0.5), [-0.42, 0.7, front - 0.03]),
    mesh(dome(0.22, 28), soft(C.plum, 0.5), [-0.42, 0.28, front - 0.06]),
    line(0.22, 0.74, 0.62, C.plum),
    line(0.22, 0.52, 0.62, C.ink60),
    line(0.12, 0.3, 0.42, C.ink60),
  );
  all.scale.setScalar(s);
  return all;
};
/** an interaction: a bubble */
const bubble = (position, s = 1) => {
  const line = new THREE.Shape();
  const [w, h, r] = [0.78, 0.5, 0.4];
  line.moveTo(-w + r, -h);
  line.lineTo(-w + 0.62, -h);
  line.lineTo(-w + 0.36, -h - 0.34);
  line.lineTo(-w + 0.28, -h + 0.06);
  line.absarc(-w + r, -h + r, r, 250 * DEG, 180 * DEG, true);
  line.absarc(-w + r, h - r, r, 180 * DEG, 90 * DEG, true);
  line.absarc(w - r, h - r, r, 90 * DEG, 0, true);
  line.absarc(w - r, -h + r, r, 0, -90 * DEG, true);
  line.lineTo(-w + 0.62, -h);
  const g = new THREE.ExtrudeGeometry(line, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelOffset: -0.06, bevelSegments: 4, curveSegments: 20 });
  const all = facing(position, mesh(smooth(g), soft(C.ink0, 0.5), [0, 0.88, -0.1]), ...[-0.34, 0, 0.34].map((x) => mesh(sphere(0.1, 20, 14), soft(C.plum, 0.5), [x, 0.88, 0.17])));
  all.scale.setScalar(s);
  return all;
};

/** an agent: the robot of the page */
function robot(position, { knob, s = 1, nod = 0.14 }) {
  const white = soft(C.ink0, 0.5);
  const eye = (x) => {
    const m = mesh(sphere(1, 14, 10), glow(C.yellow10), [x, 0.32, 0.362]);
    m.scale.set(0.05, 0.085, 0.012);
    return m;
  };
  const head = group(
    [0, 0.6, 0],
    mesh(block(0.86, 0.62, 0.66, 0.24, 0.13, 10), white),
    mesh(cylinder(0.022, 0.022, 0.2, 10), soft(C.ink60, 0.5), [0, 0.7, 0]),
    mesh(sphere(0.075, 16, 12), soft(knob, 0.5), [0, 0.84, 0]),
    mesh(panel(0.64, 0.4, 0.15, 0.06), ceramic(C.plum, 0.25, 0.9), [0, 0.31, 0.3]),
    eye(-0.14),
    eye(0.14),
  );
  head.rotation.x = -nod;
  const g = group(position, mesh(puck(0.26, 0.12, 0.05, 28), soft(C.plum, 0.52)), mesh(block(0.58, 0.44, 0.46, 0.18, 0.09), soft(C.blue30, 0.52), [0, 0.12, 0]), mesh(capsule(0.075, 0.2, 12), white, [-0.38, 0.34, 0.03]), mesh(capsule(0.075, 0.2, 12), white, [0.38, 0.34, 0.03]), head);
  g.scale.setScalar(s);
  return g;
}

/** a line on the ground, through `points` (x, z) */
const lineOf = (points, r, y, seg = 160) => tube(points.map(([x, z]) => [x, y, z]), r, seg);
/** the points of an S: flat out of `from`, flat into `to`. `start` and `end`: how far it goes straight.
    They are as far from each other all the way, or the tube folds where it starts to turn */
function bend([x0, z0], [x1, z1], start, end) {
  const n = Math.round((x1 - x0) / 0.2);
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    const u = Math.min(1, Math.max(0, (x - x0 - start) / (x1 - x0 - start - end)));
    return [x, z0 + (z1 - z0) * u * u * (3 - 2 * u)];
  });
}

/* ── 1. one source of truth ── */

const ROWS = [-4.6, -2.3, 0, 2.3, 4.6];
const FIELD = { x: -1.95, r: 0.76, h: 0.17 };
const STAND = { x: 3.75, r: 2.35, h: 0.34 };
const ROAD = { w: 0.74, h: 0.16 };
/** how far from the middle of the stand each road comes in */
const MEETS = [-1.5, -0.8, 0, 0.8, 1.5];

export const truth = {
  size: SIZE,
  camera: { ...CAMERA, look: [0, 0.35, 0] },
  reach: 11,
  build(s) {
    const plate = [];
    ROWS.forEach((z, k) => {
      const { tone, pale } = DATA[k];
      const way = z ? bend([FIELD.x, z], [STAND.x, MEETS[k]], 0.9, k % 4 ? 1.5 : 1) : [[FIELD.x, 0], [0, 0], [STAND.x, 0]];
      const road = mesh(lineOf(way, ROAD.w / 2, 0), soft(tone, 0.6), [0, ROAD.h / 2, 0]);
      road.scale.y = ROAD.h / ROAD.w;
      s.layer(`road${k}`, s.add(road));
      plate.push(mesh(puck(FIELD.r, FIELD.h, 0.07, 56), soft(C.ink0, 0.6), [FIELD.x, 0, z]), mesh(puck(FIELD.r - 0.12, 0.05, 0.02, 56), soft(pale, 0.7), [FIELD.x, FIELD.h - 0.02, z]), stones(tone, [FIELD.x, FIELD.h + 0.02, z], 0.96));
      s.anchor(`field${k}`, [FIELD.x - FIELD.r, FIELD.h + 0.2, z]);
    });
    s.layer("plate", [...plate, ...standOf(STAND)].map((m) => s.add(m)));
    const deck = deckOf(STAND);
    const at = [STAND.x, deck, 0];
    ringOf(1.4, 1.9, 0.18, at).forEach((part, k) => s.layer(`part${k}`, s.add(part), { floor: deck }));
    s.layer("dark", s.add(office(at, 1.12, false)), { floor: deck });
    s.layer("account", s.add(office(at, 1.12)), { floor: deck });
    s.anchor("under", [STAND.x, 0, STAND.r]);
  },
};

/* ── 2. one person, the whole way ── */

/** the touches, in the order they happen, on x and z. Here a tone only tells one from the next */
const STOPS = [
  { data: CRM, at: [-4.9, 2.5] },
  { data: PRODUCT, at: [-2.45, 0.35] },
  { data: TALKS, at: [0.1, 1.95] },
  { data: ENRICHMENT, at: [2.45, -0.2] },
  { data: SIGNALS, at: [4.75, -2.0] },
];
const STOP = { r: 0.92, h: 0.16 };
const LANE = { r: 0.5, flat: 0.14 }; // the road
const AHEAD = 0.62; // the person walks in front of what stands on a stop
/** where the road comes into the picture */
const COMES = [-7.4, 2.75];

/** somebody: the little stack of the warehouse's use cases, seen from the front */
const person = (position, s = 1) => {
  const layer = (color, y, x) => mesh(puck(0.5, 0.235, 0.095, 48), soft(color, 0.7), [x, y, 0]);
  const head = group([0, 0.46, 0], layer(C.yellow20, 0, 0), mesh(puck(0.4, 0.02, 0.008, 48), soft(C.yellow30, 0.7), [0, 0.226, 0]));
  [-0.13, 0.13].forEach((x) => {
    const eye = mesh(sphere(1, 20, 14), ceramic(C.plum, 0.2, 1), [x, 0.246, 0.1]);
    eye.scale.set(0.072, 0.03, 0.126);
    head.add(eye);
  });
  head.rotation.x = 0.3;
  const g = group(position, layer(C.pink20, 0, -0.03), layer(C.purple20, 0.205, 0.04), head, ...[-1, 1].map((k) => mesh(sphere(0.115, 20, 14), soft(C.ink0, 0.6), [k * 0.56, 0.36, 0.16])));
  g.scale.setScalar(s);
  return g;
};
/** an ad: a billboard */
const billboard = (position) =>
  facing(
    position,
    ...[-0.42, 0.42].map((x) => mesh(cylinder(0.05, 0.05, 0.6, 12), soft(C.plum, 0.5), [x, 0.3, -0.02])),
    mesh(panel(1.42, 0.9, 0.18, 0.14, 0.04), soft(C.ink0, 0.5), [0, 0.98, 0]),
    mesh(panel(1.2, 0.68, 0.1, 0.05, 0.015), soft(CRM.tone, 0.55), [0, 0.98, 0.12]),
    mesh(panel(0.5, 0.12, 0.055, 0.05, 0.015), soft(C.ink0, 0.6), [-0.24, 1.08, 0.155]),
    mesh(panel(0.34, 0.12, 0.055, 0.05, 0.015), soft(C.ink0, 0.6), [-0.32, 0.87, 0.155]),
    mesh(sphere(0.15, 24, 18), soft(C.ink0, 0.5), [0.33, 0.98, 0.16]),
  );
/** an event: its tent */
const tent = (position) => {
  const gate = mesh(panel(0.34, 0.5, 0.16, 0.05, 0.015), soft(C.plum, 0.6), [0, 0.25, 0.6]);
  return group(
    position,
    mesh(puck(0.64, 0.56, 0.06, 56), soft(C.ink0, 0.5)),
    gate,
    mesh(lathe("tent", [[0, 1.3], [0.06, 1.2], [0.2, 0.96], [0.46, 0.7], [0.8, 0.52], [0.8, 0.44], [0, 0.44]].reverse(), 56), soft(PRODUCT.tone, 0.5)),
    mesh(cylinder(0.025, 0.025, 0.42, 10), soft(C.plum, 0.5), [0, 1.4, 0]),
    mesh(panel(0.34, 0.2, 0.05, 0.04, 0.012), soft(C.yellow30, 0.55), [0.18, 1.5, -0.02]),
  );
};
/** a like */
const like = (position) => {
  const line = new THREE.Shape();
  line.moveTo(0, -0.62);
  line.bezierCurveTo(-0.3, -0.36, -0.72, -0.08, -0.72, 0.28);
  line.bezierCurveTo(-0.72, 0.6, -0.26, 0.74, 0, 0.36);
  line.bezierCurveTo(0.26, 0.74, 0.72, 0.6, 0.72, 0.28);
  line.bezierCurveTo(0.72, -0.08, 0.3, -0.36, 0, -0.62);
  const g = new THREE.ExtrudeGeometry(line, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelOffset: -0.1, bevelSegments: 5, curveSegments: 24 });
  return facing(position, mesh(smooth(g), soft(TALKS.tone, 0.42), [0, 0.74, -0.06]));
};
/** a message */
const letter = (position) => {
  const flap = new THREE.Shape([new THREE.Vector2(-0.56, 0.36), new THREE.Vector2(0.56, 0.36), new THREE.Vector2(0, -0.12)]);
  const g = new THREE.ExtrudeGeometry(flap, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.03, bevelSegments: 3 });
  return facing(position, mesh(panel(1.34, 0.92, 0.16, 0.16, 0.045), soft(ENRICHMENT.tone, 0.5), [0, 0.62, 0]), mesh(smooth(g), soft(C.ink0, 0.55), [0, 0.63, 0.16]));
};

export const story = {
  size: SIZE,
  camera: { ...CAMERA, look: [0, 0.55, 0] },
  reach: 11,
  build(s) {
    const through = [COMES, ...STOPS.map(({ at }) => at)];
    const curve = new THREE.CatmullRomCurve3(through.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "catmullrom", 0.5);
    const legs = STOPS.length;
    const part = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => curve.getPoint((from + ((to - from) * i) / n) / legs));
    const road = (points, r, color, y) => {
      const m = mesh(tube(points.map((p) => [p.x, 0, p.z]), r, points.length * 5), soft(color, 0.62));
      m.scale.y = LANE.flat;
      m.position.y = r * LANE.flat + y;
      return s.add(m);
    };
    s.layer("road", road(part(0, legs, 90), LANE.r, C.ink30, 0));
    STOPS.forEach(({ data }, k) => s.layer(`leg${k}`, road(part(k, k + 1, 22), LANE.r * 0.56, data.tone, 2 * LANE.r * LANE.flat - 0.06), { shadow: false }));
    s.layer("plate", STOPS.map(({ at: [x, z] }) => s.add(mesh(puck(STOP.r, STOP.h, 0.07, 72), soft(C.ink0, 0.6), [x, 0.05, z]))));
    const deck = STOP.h + 0.05;
    const things = [billboard, tent, like, letter, (at) => office(at, 0.92)];
    STOPS.forEach(({ data, at: [x, z] }, k) => {
      s.layer(`on${k}`, [s.add(mesh(puck(STOP.r - 0.13, 0.05, 0.02, 72), soft(data.pale, 0.7), [x, deck - 0.02, z])), s.add(things[k]([x, deck + 0.02, z - 0.16]))], { floor: deck });
      s.anchor(`stop${k}`, [x, deck, z + AHEAD]);
      s.anchor(`over${k}`, [x, deck + (k === 4 ? 2.0 : 1.75), z - 0.16]);
      s.anchor(`under${k}`, [x, 0, z + STOP.r]);
    });
    const [x, z] = STOPS[legs - 1].at;
    s.layer("who", s.add(person([x, deck + 0.02, z + AHEAD], 0.94)), { floor: deck });
    // the way of the person: on the road, then in front of what stands on the stop
    for (let k = 0; k < legs; k++)
      s.line(
        `leg${k}`,
        part(k, k + 1, 14).map((p, i) => [p.x, deck, p.z + AHEAD * (k ? (i / 7 - 1) ** 2 : (i / 14) ** 2)]),
      );
  },
};

/* ── 3. context that compounds ── */

const STEP = { h: 1.18, d: 2.8, right: 5.3 };
const LEFTS = [-5.7, -2.2, 0.95];

export const builds = {
  size: SIZE,
  camera: { ...CAMERA, look: [0, 2.3, 0] },
  reach: 11,
  build(s) {
    const work = [
      [CRM, lens([-3.95, 0, -0.1], 1.06)],
      [ENRICHMENT, card([-0.62, 0, 0], 1.16)],
      [TALKS, bubble([2.1, 0, 0], 1)],
    ];
    work.forEach(([{ tone }, thing], k) => {
      const w = STEP.right - LEFTS[k];
      const y = k * STEP.h;
      const step = s.add(mesh(block(w, STEP.h, STEP.d, 0.34, 0.1), soft(tone, 0.55), [LEFTS[k] + w / 2, y, 0]));
      s.layer(`step${k}`, step, { shadow: k === 0 });
      thing.position.y = y + STEP.h;
      s.layer(`thing${k}`, s.add(thing), { floor: y + STEP.h });
      s.anchor(`left${k}`, [LEFTS[k], y + STEP.h / 2, STEP.d / 2]);
      s.anchor(`right${k}`, [STEP.right, y + STEP.h / 2, STEP.d / 2]);
    });
    const top = LEFTS.length * STEP.h;
    s.layer("account", s.add(office([4.1, top, -0.1], 1.1)), { floor: top });
    s.anchor("account", [4.1, top, 0]);
    s.anchor("lower", [4.1, top - STEP.h, 0]);
  },
};

/* ── 4. connect the dots across sources ── */

/** the frame of a sheet, lying on y = 0 */
function frame(w, d, h, wide, r) {
  const line = roundedRectShape(w, d, r, 14);
  line.holes.push(roundedRectShape(w - 2 * wide, d - 2 * wide, r - wide, 14));
  const b = 0.05;
  const g = new THREE.ExtrudeGeometry(line, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 1, steps: 1 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  return smooth(g);
}

const SHEET = { x: 1.2, w: 6.8, d: 2.3, h: 0.2, gap: 2.06, first: 2.78 };
const COLS = [-2.4, -0.8, 0.8, 2.4];
const DEEP = [-0.54, 0.54];
/** the accounts each source finds: [column, row], from the bottom sheet up. One of them is in the three */
const MATCH = [2, 1];
const FOUND = [
  { data: PRODUCT, has: [[0, 0], [1, 1]] },
  { data: SIGNALS, has: [[0, 1], [3, 0]] },
  { data: CRM, has: [[1, 0], [3, 1]] },
];

export const dots = {
  size: SIZE,
  camera: { ...CAMERA, look: [0, 3.45, 0] },
  reach: 11,
  build(s) {
    const spot = ([c, r]) => [SHEET.x + COLS[c], DEEP[r]];
    const [mx, mz] = spot(MATCH);
    FOUND.forEach(({ data, has }, k) => {
      const y = SHEET.first + k * SHEET.gap;
      const deck = y + SHEET.h;
      const token = (color, [x, z]) => s.add(mesh(block(1.04, 0.2, 0.78, 0.24, 0.07), color, [x, deck, z]));
      const glass = new THREE.MeshPhysicalMaterial({ color: data.tone, roughness: 0.35, transparent: true, opacity: 0.3, clearcoat: 0.3 });
      const all = COLS.flatMap((_, c) => DEEP.map((__, r) => [c, r]));
      s.layer(`sheet${k}`, [s.add(mesh(block(SHEET.w - 0.2, 0.1, SHEET.d - 0.2, 0.36, 0.03), glass, [SHEET.x, deck - 0.1, 0])), s.add(mesh(frame(SHEET.w, SHEET.d, SHEET.h, 0.17, 0.46), soft(data.tone, 0.5), [SHEET.x, y + 0.03, 0])), ...all.map((at) => token(soft(C.ink0, 0.6), spot(at)))], { floor: deck });
      const color = ceramic(data.tone, 0.4, 0.4);
      s.layer(`found${k}`, has.map((at) => token(color, spot(at))), { shadow: false });
      s.layer(`match${k}`, token(color, spot(MATCH)), { shadow: false });
      s.anchor(`edge${k}`, [SHEET.x - SHEET.w / 2, y + SHEET.h / 2, 0]);
      // a dot on it, and the line from there down to the next one, or to the account
      const dot = deck + 0.34;
      const to = k ? dot - SHEET.gap : 1.3;
      s.layer(`dot${k}`, s.add(mesh(sphere(0.2, 28, 20), soft(C.plum, 0.45), [mx, dot, mz])), { shadow: false });
      s.layer(`line${k}`, s.add(mesh(cylinder(0.085, 0.085, dot - to, 20), soft(C.plum, 0.5), [mx, to, mz])), { shadow: false });
    });
    s.layer("pad", s.add(mesh(puck(1.35, 0.15, 0.06, 72), soft(C.ink20, 0.64), [mx, 0, mz])));
    s.layer("dark", s.add(office([mx, 0.15, mz], 0.92, false)), { floor: 0.15 });
    s.layer("account", s.add(office([mx, 0.15, mz], 0.92)), { floor: 0.15 });
    s.anchor("account", [mx - 1.35, 0.15, mz]);
  },
};

/* ── 5. every agent on the same context ── */

const SEATS = [-3.85, 0, 3.85];
const HOME = { x: -3.8, r: 2.35, h: 0.34 };
const SEAT = { x: 2.0, r: 1.22, h: 0.18 };
const KNOBS = [C.pink30, C.yellow30, C.purple30];

export const agents = {
  size: SIZE,
  camera: { ...CAMERA, look: [0, 0.75, 0] },
  reach: 11,
  build(s) {
    const deck = deckOf(HOME);
    const at = [HOME.x, deck, 0];
    // the five colours side by side, all the way to each agent
    const ribbon = (z) =>
      DATA.map(({ tone }, n) => {
        const off = (n - 2) * 0.19;
        const line = mesh(lineOf(z ? bend([HOME.x, Math.sign(z) + off], [SEAT.x, z + off], 2.1, 1.1) : [[HOME.x, off], [0, off], [SEAT.x, off]], 0.1, 0.1), soft(tone, 0.55));
        return s.add(line);
      });
    s.layer("ribbons", SEATS.flatMap(ribbon));
    s.layer("plate", [...standOf(HOME), ...ringOf(1.4, 1.9, 0.18, at), office(at, 1.12), ...SEATS.map((z) => mesh(puck(SEAT.r, SEAT.h, 0.08, 64), soft(C.ink0, 0.6), [SEAT.x, 0, z]))].map((m) => s.add(m)));
    s.layer("rings", SEATS.flatMap((z) => ringOf(0.84, 1.07, 0.1, [SEAT.x, SEAT.h, z], 8)).map((m) => s.add(m)), { shadow: false });
    s.layer("agents", SEATS.map((z, k) => s.add(robot([SEAT.x, SEAT.h, z], { s: 1.42, knob: KNOBS[k] }))), { floor: SEAT.h });
    SEATS.forEach((z, k) => s.anchor(`agent${k}`, [SEAT.x + SEAT.r, SEAT.h + 0.6, z]));
    s.anchor("under", [HOME.x, 0, HOME.r]);
  },
};
