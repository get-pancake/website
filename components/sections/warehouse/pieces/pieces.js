// Small things, one function each. Each one alone is a small picture (public/lp-scheme/piece), drawn from
// here by `node scripts/home-scheme-stills.mjs pieces`: the marks of the use cases in the menu of the bar,
// the robot, and the floors of the warehouse in small (House.tsx). Some of them are in the scenes too (cases/).

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { TONE, makePerson, makeRobot, panel } from "../base/cast.js";
import { ringGeo } from "../base/strata.js";
import { createStage } from "../base/stage.js";
import { AZ, EL, flat } from "../base/view.js";
import { BLOCK, PICTURE, PLACES } from "./top.js";

const DEG = Math.PI / 180;
/** turns a thing to the picture: 0 is upright, 1 is flat on the picture's plane */
const face = (g, lean = 1, turn = 0, roll = 0) => g.rotation.set(-EL * lean, AZ + turn, roll, "YXZ");
/** points the top of a thing some way: to the right of the picture, up, and to whoever looks */
function aim(g, right, up, near) {
  const s = Math.SQRT1_2;
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(right * s + near * s, up, near * s - right * s).normalize());
}
/** a flat shape with round edges, facing +z, centred on its own middle */
function slab(shape, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: 24 });
  g.translate(0, 0, bevel - depth / 2);
  return G.smooth(g);
}

/** a turned shape, its outline a soft line through `points` ([radius, height]) */
function turned(key, points, seg = 72) {
  const line = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(points.length * 7);
  return G.lathe(key, line.map(({ x, y }) => [Math.max(x, 0), y]), seg);
}

/** for a thing that shows its inside */
const both = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, side: THREE.DoubleSide });

/* ── the marks of the use cases ── */

function lifebuoy(g) {
  face(g, 0.55, -0.32, 0.3);
  const band = (r, n, arc) => new THREE.TorusGeometry(0.74, r, 28, n, arc);
  mesh(band(0.3, 72, Math.PI * 2), M.soft(C.ink0, 0.42), g);
  [0, 1, 2, 3].forEach((k) => (mesh(band(0.312, 22, 0.74), M.soft(C.pink40, 0.42), g).rotation.z = k * 90 * DEG + 0.42));
}

export function megaphone(g) {
  const horn = group(g);
  aim(horn, 0.86, 0.34, 0.62);
  const line = [[0.2, 0], [0.22, 0.2], [0.3, 0.55], [0.46, 0.92], [0.74, 1.24]];
  const wall = line.map(([r, y]) => [r, y]);
  mesh(G.lathe("horn", [...wall, [0.8, 1.29], [0.74, 1.3], [0.44, 1.02], [0.2, 0.72], [0, 0.62]], 56), M.soft(C.purple30, 0.45), horn);
  mesh(new THREE.TorusGeometry(0.77, 0.075, 20, 64).rotateX(Math.PI / 2), M.soft(C.ink0, 0.45), horn, 0, 1.27, 0);
  mesh(G.puck(0.3, 0.46, 0.1, 40), M.soft(C.ink0, 0.45), horn, 0, -0.38, 0);
  mesh(G.puck(0.2, 0.14, 0.05, 32), M.soft(C.pink30, 0.45), horn, 0, -0.5, 0);
  mesh(G.sphere(0.16, 28, 20), M.soft(C.yellow30, 0.4), horn, 0, 0.82, 0);
  // the grip hangs under it
  const grip = group(g);
  face(grip, 0.2, 0.2, 0.18);
  mesh(G.capsule(0.13, 0.56, 20), M.soft(C.plum, 0.5), grip, 0.02, -0.5, 0.02);
}

/** a floor of a building, its roof on */
function floorOf(g, tone, y = 0) {
  const s = 1.72;
  const h = 0.74;
  mesh(G.block(s, h, s, 0.42, 0.08, 16), M.soft(tone.c30, 0.52), g, 0, y, 0);
  [0, 90].forEach((turn) => {
    const wall = group(g, 0, y, 0);
    wall.rotation.y = turn * DEG;
    [-0.4, 0.4].forEach((x) => mesh(panel(0.46, 0.42, 0.12, 0.05, 0.015), M.glow(C.yellow10), wall, x, h / 2, s / 2 - 0.02, false));
  });
  mesh(G.block(s + 0.12, 0.14, s + 0.12, 0.47, 0.06, 16), M.soft(C.ink0, 0.5), g, 0, y + h - 0.02, 0);
}
function building(g) {
  floorOf(g, TONE.yellow);
  // the new one, on its way down
  floorOf(g, TONE.pink, 1.34);
}

const heartShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.62);
  s.bezierCurveTo(-0.3, -0.36, -0.72, -0.08, -0.72, 0.28);
  s.bezierCurveTo(-0.72, 0.6, -0.26, 0.74, 0, 0.36);
  s.bezierCurveTo(0.26, 0.74, 0.72, 0.6, 0.72, 0.28);
  s.bezierCurveTo(0.72, -0.08, 0.3, -0.36, 0, -0.62);
  return s;
};
export function heart(parent, size = 1) {
  const g = group(parent);
  mesh(slab(heartShape(), 0.34, 0.11), M.soft(C.pink40, 0.4), g);
  g.scale.setScalar(size);
  return g;
}
function fan(g, tex) {
  const who = makePerson({ scale: 1.28, az: AZ }, tex);
  g.add(who.root);
  who.pose({ x: 0, z: 0, face: AZ });
  const love = heart(g, 0.62);
  love.position.set(0.72, 1.42, -0.42);
  face(love, 1, 0, -0.2);
}

/** somebody, found */
function lens(g, tex) {
  const who = makePerson({ scale: 1.08, az: AZ }, tex);
  g.add(who.root);
  who.pose({ x: 0, z: 0, face: AZ });
  // the glass stands between them and whoever looks, flat on the picture
  const glass = group(g, 0.95, 1.33, 0.95);
  face(glass, 1);
  mesh(new THREE.TorusGeometry(1.02, 0.16, 28, 96), M.soft(C.blue30, 0.42), glass);
  const grip = group(glass);
  grip.rotation.z = 45 * DEG;
  mesh(G.capsule(0.21, 0.72, 28), M.soft(C.plum, 0.5), grip, 0, -1.72, 0);
  mesh(new THREE.TorusGeometry(0.19, 0.07, 16, 40).rotateX(Math.PI / 2), M.soft(C.ink0, 0.45), grip, 0, -1.24, 0);
}

function bell(g) {
  face(g, 1.36, 0.1, -0.3);
  const out = [[0.16, 1.16], [0.36, 1.06], [0.5, 0.84], [0.56, 0.52], [0.64, 0.22], [0.82, 0]];
  const side = [[0.82, 0], [0.8, -0.07], [0.72, -0.05], [0.5, 0.24], [0.42, 0.6], [0, 0.8]];
  mesh(turned("bell", [...[[0, 1.18], ...out].reverse()]), both(C.yellow30), g);
  mesh(turned("bell-in", side), both(C.yellow40), g);
  mesh(new THREE.TorusGeometry(0.595, 0.05, 16, 64).rotateX(Math.PI / 2), M.soft(C.ink0, 0.42), g, 0, 0.42, 0);
  mesh(new THREE.TorusGeometry(0.15, 0.065, 16, 40), M.soft(C.plum, 0.5), g, 0, 1.26, 0);
  mesh(G.sphere(0.22, 28, 20), M.soft(C.pink40, 0.42), g, 0, -0.06, 0);
}

function dish(g) {
  mesh(G.puck(0.62, 0.2, 0.07, 48), M.soft(C.blue30, 0.48), g);
  mesh(G.cylinder(0.1, 0.16, 0.62, 24), M.soft(C.ink0, 0.48), g, 0, 0.16, 0);
  mesh(G.sphere(0.17, 24, 18), M.soft(C.blue30, 0.48), g, 0, 0.82, 0);
  const bowl = group(g, 0, 0.88, 0);
  aim(bowl, 0.8, 0.62, 0.36);
  mesh(G.bowl(0.98, 0.24, 0.46, 0.09, 64), both(C.ink0), bowl);
  mesh(G.disc(0.6, 48), M.soft(C.blue10, 0.5), bowl, 0, 0.2, 0, false);
  mesh(G.cylinder(0.04, 0.04, 0.72, 12), M.soft(C.ink60, 0.5), bowl, 0, 0.12, 0);
  mesh(G.sphere(0.17, 24, 18), M.soft(C.pink40, 0.4), bowl, 0, 0.9, 0);
}

function book(g) {
  face(g, 0, 0);
  const tilt = group(g);
  tilt.rotation.x = 26 * DEG;
  const pages = group(tilt);
  [-1, 1].forEach((side) => {
    const half = group(pages);
    half.rotation.z = side * 9 * DEG;
    mesh(G.block(1.16, 0.1, 1.62, 0.12, 0.04, 8), M.soft(C.purple40, 0.5), half, side * 0.58, 0, 0);
    mesh(G.block(1.02, 0.2, 1.44, 0.07, 0.05, 6), M.soft(C.ink0, 0.6), half, side * 0.53, 0.08, 0);
    const ink = side < 0 ? [C.yellow30, C.ink50, C.ink50, C.ink50] : [C.ink50, C.ink50, C.pink30, C.ink50];
    ink.forEach((color, i) => mesh(G.block(i === 3 ? 0.42 : 0.72, 0.03, 0.12, 0.05, 0.01, 5), M.soft(color, 0.6), half, side * 0.53 - (i === 3 ? 0.15 : 0), 0.275, -0.45 + i * 0.28, false));
  });
  // what it is about, on its edge
  [C.yellow30, C.pink30, C.green20, C.blue30].forEach((color, i) => {
    const tab = group(pages);
    tab.rotation.z = 9 * DEG;
    mesh(G.block(0.22, 0.09, 0.24, 0.05, 0.02, 5), M.soft(color, 0.5), tab, 1.13, 0.12, -0.5 + i * 0.32);
  });
}

/** a flame with a small tongue on its left, its foot at 0 */
function flameShape(k) {
  const s = new THREE.Shape();
  const to = (...p) => s.bezierCurveTo(...p.map((v) => v * k));
  s.moveTo(0, 0);
  to(0.42, 0, 0.72, 0.28, 0.72, 0.68);
  to(0.72, 1.06, 0.42, 1.2, 0.31, 1.66);
  to(0.27, 1.8, 0.16, 1.82, 0.06, 1.71); // the tips are round
  to(-0.14, 1.48, -0.16, 1.3, -0.18, 1.16);
  to(-0.2, 1.04, -0.28, 1.04, -0.33, 1.16);
  to(-0.4, 1.32, -0.5, 1.32, -0.56, 1.2);
  to(-0.68, 1.0, -0.72, 0.86, -0.72, 0.68);
  to(-0.72, 0.28, -0.42, 0, 0, 0);
  return s;
}
function flames(g) {
  mesh(G.puck(0.96, 0.22, 0.08, 64), M.soft(C.plum, 0.5), g);
  mesh(new THREE.TorusGeometry(0.72, 0.07, 16, 72).rotateX(Math.PI / 2), M.soft(C.pink30, 0.45), g, 0, 0.22, 0);
  flame(group(g, 0, 0.3, 0));
}
/** a fire, its foot at 0 */
function flame(fire) {
  face(fire, 0.8);
  [
    [0.98, C.yellow40, 0.42, 0],
    [0.6, C.yellow30, 0.3, 0.25],
    [0.3, C.yellow10, 0.2, 0.39],
  ].forEach(([k, color, depth, z]) => mesh(slab(flameShape(k), depth, 0.09 * k), M.soft(color, 0.45), fire, 0, 0.05, z, z === 0));
}

/** a piece of a puzzle, `k` times its size: a knob on the top and on the right, a hole on the left and
    under it. Each side is drawn as the one at the bottom, from left to right, then turned */
function puzzleShape(k) {
  const a = 0.74; // half of its side
  const c = 0.14; // its corners
  const r = 0.2; // a knob
  const n = 0.1; // half of its neck, where it is the thinnest
  const e = 0.08; // and how round that is
  const far = Math.sqrt((r + e) ** 2 - (n + e) ** 2);
  const touch = -Math.atan2(far, n + e); // where the round of the neck meets the knob
  const [q, half] = [Math.PI / 2, Math.PI];
  const points = [-1, 1, 1, -1].flatMap((out, side) => {
    const line = [];
    const arc = (x, y, radius, from, to) => {
      for (let i = 0; i <= 18; i++) {
        const at = from + ((to - from) * i) / 18;
        line.push(new THREE.Vector2(x + radius * Math.cos(at), y + radius * Math.sin(at)).rotateAround(new THREE.Vector2(), side * q).multiplyScalar(k));
      }
    };
    arc(-a + c, -a + c, c, half, half + q);
    arc(-n - e, -a - out * e, e, out * q, out * touch);
    arc(0, -a - out * (e + far), r, out * (touch + half), out * (2 * half - touch));
    arc(n + e, -a - out * e, e, out * (half - touch), out * q);
    return line;
  });
  // where two of them meet, one point: a doubled one would make a spike of the round edge
  return new THREE.Shape(points.filter((p, i) => p.distanceTo(points[(i || points.length) - 1]) > 1e-3));
}
function puzzle(g) {
  face(g, 0.75, -0.3, 0.16);
  mesh(slab(puzzleShape(1.24), 0.42, 0.07), M.soft(C.green20, 0.42), g);
}

/** a floor of the warehouse, with what it holds. The pages pile up the four (use-cases/House.tsx) */
const floor = (deep, light, fill) => (g) => {
  const [s, w, h, r] = [3.5, 0.24, 0.24, 0.5];
  mesh(ringGeo(s, w, h, r, 0.05), M.soft(deep, 0.5), g);
  const sheet = new THREE.ShapeGeometry(G.roundedRectShape(s - 2 * w + 0.04, s - 2 * w + 0.04, r - w, 12)).rotateX(-Math.PI / 2);
  const glass = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ color: light, roughness: 0.35, transparent: true, opacity: 0.8 }));
  glass.position.y = h * 0.5;
  glass.receiveShadow = true;
  g.add(glass);
  fill(g);
};
/** small blocks of its own colour, on some of its sixteen places */
const held = (deep, places) => (g) => places.forEach((at) => mesh(G.block(0.62, 0.26, 0.62, 0.14, 0.06, 6), M.soft(deep, 0.5), g, ((at % 4) - 1.5) * 0.74, BLOCK.foot, (Math.floor(at / 4) - 1.5) * 0.74));
/** and white ones on the top floor, for the marks */
const blank = (g) => PLACES.forEach(([x, z]) => mesh(G.block(BLOCK.side, BLOCK.high, BLOCK.side, 0.18, 0.06, 8), M.soft(C.ink0, 0.5), g, x, BLOCK.foot, z));

/* ── the pictures ── */

function robot(g, tex) {
  const r = makeRobot({ knob: C.pink30, scale: 1.4 }, tex);
  g.add(r.root);
  r.pose({ x: 0, z: 0, face: AZ, look: 0 });
}
/** each one: what it is, and the square of the picture that holds it: how wide, and round which point */
const PIECES = {
  "who-to-reach-out-to": [lens, 3.3, [0.1, 0.14, -0.1]],
  "churn-alerts": [lifebuoy, 2.5, [0, 0, 0]],
  ambassadors: [megaphone, 2.6, [0.3, 0.08, -0.16]],
  "bigger-plans": [building, 3.5, [0, 1.06, 0]],
  "warm-contacts": [fan, 2.75, [0.12, 0.8, -0.08]],
  "market-upsell": [bell, 2.35, [-0.02, 0.46, 0.1]],
  "fresh-tam": [dish, 2.6, [0.14, 0.72, -0.14]],
  "account-story": [book, 2.85, [0, 0.08, 0]],
  "hot-accounts": [flames, 2.8, [0, 0.86, 0]],
  "missing-roles": [puzzle, 3, [0.1, 0.16, -0.1]],
  robot: [robot, 2.6, [0, 0.82, 0]],
  "floor-yellow": [floor(C.yellow30, C.yellow20, blank), ...PICTURE],
  "floor-pink": [floor(C.pink30, C.pink20, held(C.pink30, [1, 2, 5, 7, 8, 10, 13, 15])), ...PICTURE],
  "floor-purple": [floor(C.purple30, C.purple20, held(C.purple30, [0, 2, 3, 6, 9, 11, 12])), ...PICTURE],
  "floor-green": [floor(C.green20, C.green10, held(C.green20, [1, 3, 4, 6, 7, 9, 10, 14, 15])), ...PICTURE],
};

/** draws one of them in `container`, once */
export async function createPiece(name, container) {
  const [build, wide, middle] = PIECES[name];
  const [x, y] = flat(middle);
  const stage = await createStage(container, { view: [x - wide / 2, x + wide / 2, y - wide / 2, y + wide / 2], still: true, cover: [-3, 3, -3, 3.4], shadow: 2048 });
  build(group(stage.root), stage.tex);
  return stage.play(() => {}, {});
}
