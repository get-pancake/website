// The warehouse itself: four layers that float one over the other, one for each kind of data. They
// never move; what comes through them does. On a layer, the ore a porter tips out (crew.js) is cut
// into slabs, and the slabs wait in line along the front edge. A customer comes together on its way
// down: it leaves the top layer as one slab, goes down the rod at one steady pace, and takes one more
// slab at each layer. At the foot it is whole, and it goes into the hub, where the energy starts.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { hash, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { INTAKE, ROD_X, STRATA, level, slot } from "./layout.js";
import { Route } from "./pipes.js";
import { panel } from "./cast.js";
import { gone, smooth } from "./time.js";

export const BEAT = 5.5; // seconds between two customers
const LOAD = 5; // the slabs in a load of ore
export const ROUND = LOAD * BEAT; // seconds between two loads of a layer
const SLAB = { s: 0.7, d: 0.24, r: 0.16 };
const GROW = 1.2; // how long a slab takes to come out of the ore
const LEG = 2.2; // how long it takes from the end of its line to the rod
const EARLY = 0.2; // it is there a little before its customer
const LAG = 1.125 * BEAT; // from a layer to the next: just over a beat, so they give their slabs in turn
const SOFT = 0.6; // how long anything takes to get to its pace
const TURN = 0.5; // how round the corner of a line is

export const DARK = "#1d0120"; // inside the hub

const { n, p, half, step, h, w, r } = STRATA;
const PACE = p / BEAT; // of a line: one place a beat
const FALL = (step - SLAB.d) / LAG; // of a customer
const bed = (i) => level(i) + h + 0.01; // what the slabs of a layer lie on

/* ── the lines ── */

const [END_X, LINE_Z] = slot(n - 1, n - 1);
const END_Z = 0.3; // where a line ends, beside the rod
/** from the ore along the front edge, round the corner, to the side the rod is on */
const LINES = INTAKE.map((a) => {
  const [x0] = slot(a, 0);
  const turn = a < n - 1 ? TURN : 0;
  const front = END_X - turn - x0;
  const arc = (turn * Math.PI) / 2;
  return {
    long: front + arc + LINE_Z - turn - END_Z,
    at(d) {
      if (d < front) return [x0 + d, LINE_Z];
      if (d < front + arc) return [END_X - turn * (1 - Math.sin((d - front) / turn)), LINE_Z - turn * (1 - Math.cos((d - front) / turn))];
      return [END_X, LINE_Z - turn - (d - front - arc)];
    },
  };
});

/* ── when things happen: customer `j` leaves the top layer at j * BEAT ── */

const taken = (i, j) => j * BEAT + (i ? i * LAG + SOFT / 2 : 0); // its slab of layer `i`
const leaves = (i, j) => taken(i, j) - EARLY - LEG;
const starts = (i, j) => leaves(i, j) - LINES[i].long / PACE - SOFT / 2;
/** a load lands just before its first slab is cut. This is the customer each one starts with. With this
    order and BEAT, one or two porters are on their way at any time, so the eye has somebody to follow;
    the four do not land at once, and no porter is in the way of another */
const FIRST = [4, 4, 0, 1];
export const landing = (i) => starts(i, FIRST[i]) - GROW - 0.1;
export const intake = (i) => [slot(INTAKE[i], 0)[0], bed(i), LINE_Z];
/** how big what is left of a load is, `u` seconds after it landed */
export function left(u) {
  const k = (u - 0.1) / BEAT;
  const cut = Math.floor(k);
  if (cut < 0) return 1;
  const size = (c) => Math.cbrt(Math.max(0, LOAD - c) / LOAD);
  return lerp(size(cut), size(cut + 1), smooth(((k - cut) * BEAT) / GROW));
}

/* ── the pieces ── */

/** a square ring with round corners */
function ringGeo(s, wide, high, round, bevel) {
  const shape = G.roundedRectShape(s, s, round, 12);
  shape.holes.push(new THREE.Path(G.roundedRectShape(s - 2 * wide, s - 2 * wide, Math.max(0.12, round - wide), 12).getPoints().reverse()));
  const g = new THREE.ExtrudeGeometry(shape, { depth: high - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 1 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return G.smooth(g);
}

const FAR = 2; // how far the rails go on behind a layer
/** at the back, the rails go on past the frames and fade */
function beyond(kinds) {
  const pos = [];
  const col = [];
  const idx = [];
  const edge = half + 0.02;
  const t = 0.028;
  kinds.forEach(({ tone }, i) => {
    const c = new THREE.Color(tone.c30);
    const y = level(i) + h - 0.05;
    const add = (x0, z0, x1, z1, wx, wz) => {
      const k = pos.length / 3;
      pos.push(x0 - wx, y, z0 - wz, x0 + wx, y, z0 + wz, x1 + wx, y, z1 + wz, x1 - wx, y, z1 - wz);
      for (const a of [0.9, 0.9, 0, 0]) col.push(c.r, c.g, c.b, a);
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    for (let k = 0; k < n; k++) {
      const [at] = slot(k, 0);
      add(-edge, at, -edge - FAR, at, 0, t);
      add(at, -edge, at, -edge - FAR, t, 0);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.renderOrder = 2.6;
  return m;
}

/** a word in the page's display face, on a clear ground: one unit high, `wide` units long */
function wordFace(text, font, wide) {
  const k = 256;
  const cv = document.createElement("canvas");
  cv.width = Math.round(wide * k);
  cv.height = k;
  const g = cv.getContext("2d");
  g.font = `600 ${k * 0.92}px ${font}`;
  g.letterSpacing = `${-0.018 * k}px`;
  g.fillStyle = C.plum;
  g.textBaseline = "alphabetic";
  g.fillText(text, 0, k * 0.78);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** the slabs at rest: what a layer already holds, out of the way of its line */
function stored(i) {
  const all = [];
  for (let a = 0; a < n - 1; a++) for (let b = 0; b < n - 1; b++) if (hash(a * 7 + b * 13 + 1, i * 5 + 3) < 0.62) all.push([a, b]);
  for (let a = 0; a < INTAKE[i] - 1; a++) all.push([a, n - 1]);
  return all.map(([a, b]) => slot(a, b));
}

const PLATE = { h: 0.68, w: 2.3, z: 2.62 }; // a name plate, and its left end on the side of a layer

/** builds the layers; `mouth` is the height of the hub's, and `named()` says whether the picture is big
    enough for the name plates. Returns their `draw(t)` */
export async function buildStrata({ root, fixed }, kit, kinds, { font, mouth, named }) {
  const s = half * 2;
  const frame = ringGeo(s, w, h, r, 0.07);
  const sheet = new THREE.ShapeGeometry(G.roundedRectShape(s - 2 * w + 0.04, s - 2 * w + 0.04, Math.max(0.12, r - w), 12)).rotateX(-Math.PI / 2);
  for (const [i, { tone }] of kinds.entries()) {
    await fixed((g) => {
      g.position.y = level(i);
      mesh(frame, M.soft(tone.c30, 0.5), g);
      // the ring on the rod, and what holds it
      mesh(new THREE.TorusGeometry(0.64, 0.12, 18, 56).rotateX(Math.PI / 2), M.soft(tone.c30, 0.5), g, ROD_X, h / 2, 0);
      mesh(G.block(0.5, 0.2, 0.4, 0.06, 0.05, 4), M.soft(tone.c30, 0.5), g, half + 0.14, h / 2 - 0.1, 0);
      const glassy = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ color: tone.c20, roughness: 0.35, transparent: true, opacity: 0.45, depthWrite: false }));
      glassy.position.y = h * 0.5;
      glassy.receiveShadow = true;
      glassy.renderOrder = 2.4 - i * 0.1; // from the bottom one up
      g.add(glassy);
    });
  }
  // their names, each on a plate that hangs beside the rod
  const size = PLATE.h * 0.86;
  let plates;
  await fixed((g) => {
    plates = g;
    kinds.forEach(({ label, tone }, i) => {
      const board = group(g, half - 0.02, level(i) + h - PLATE.h / 2 + 0.07, PLATE.z - PLATE.w / 2);
      board.rotation.y = Math.PI / 2;
      mesh(panel(PLATE.w, PLATE.h, 0.15, 0.14, 0.04), M.soft(tone.c30, 0.5), board);
      const word = new THREE.Mesh(G.plane(4.2 * size, size), new THREE.MeshBasicMaterial({ map: wordFace(label, font, 4.2), transparent: true, depthWrite: false, toneMapped: false }));
      word.position.set(4.2 * size * 0.5 - PLATE.w / 2 + 0.2, 0, 0.146);
      word.renderOrder = 3;
      board.add(word);
    });
  });

  // the rails, and the slabs at rest
  const m4 = new THREE.Matrix4();
  const turned = new THREE.Matrix4().makeRotationY(Math.PI / 2);
  const still = (geo, rough, places) => {
    const all = new THREE.InstancedMesh(geo, M.soft("#ffffff", rough), places.length);
    places.forEach(([x, y, z, color, side], k) => {
      all.setMatrixAt(k, side ? m4.copy(turned).setPosition(x, y, z) : m4.makeTranslation(x, y, z));
      all.setColorAt(k, new THREE.Color(color));
    });
    all.castShadow = all.receiveShadow = true;
    root.add(all);
  };
  still(
    G.block(s - 2 * w + 0.1, 0.06, 0.07, 0.03, 0.02, 2, 1),
    0.5,
    kinds.flatMap(({ tone }, i) => Array.from({ length: n }, (_, k) => slot(k, 0)[0]).flatMap((at) => [[0, level(i) + h - 0.05, at, tone.c20], [at, level(i) + h - 0.05, 0, tone.c20, true]])),
  );
  root.add(beyond(kinds));
  const slab = G.block(SLAB.s, SLAB.d, SLAB.s, SLAB.r, 0.065, 6);
  still(slab, 0.5, kinds.flatMap(({ tone }, i) => stored(i).map(([x, z]) => [x, bed(i), z, tone.c20])));

  // the rod: a thin stream that has one more colour under each layer
  const head = bed(0) + SLAB.d + 0.34;
  kit.pipe(root, new Route([[ROD_X, head, 0], [ROD_X, mouth - 0.1, 0]]), { r: 0.1, full: 1, bare: true, tip: 0.16, swell: 0.014, twist: 0.5, gap: 0.1, from: kinds.map((_, i) => (i ? head - bed(i) : 0)) });

  // the slabs on their way, from the ore to the hub
  const life = kinds.map((_, i) => SOFT / 2 + (bed(0) - (i - 1) * SLAB.d - mouth) / FALL - (starts(i, 0) - GROW));
  const count = life.map((k) => Math.ceil(k / BEAT) + 1);
  const slabs = new THREE.InstancedMesh(slab, M.soft("#ffffff", 0.45), count.reduce((a, b) => a + b));
  slabs.castShadow = slabs.receiveShadow = true;
  slabs.frustumCulled = false;
  root.add(slabs);
  const tint = kinds.map(({ tone }) => new THREE.Color(tone.c30));
  const dark = new THREE.Color(DARK);
  const color = new THREE.Color();
  for (let k = 0; k < slabs.count; k++) slabs.setColorAt(k, dark);

  return (t) => {
    plates.visible = named();
    let at = 0;
    kinds.forEach((_, i) => {
      const last = Math.floor((t - starts(i, 0) + GROW) / BEAT); // the one that comes out of the ore now
      for (let q = 0; q < count[i]; q++) {
        const j = last - mod(last - q, count[i]); // each piece goes with one customer, to the end
        let [x, y, z, big, sunk] = [ROD_X, bed(i), 0, 1, 0];
        const leg = (t - leaves(i, j)) / LEG;
        if (leg < 0) {
          const since = t - starts(i, j);
          big = smooth(1 + since / GROW);
          [x, z] = LINES[i].at(PACE * SOFT * gone(since / SOFT));
        } else if (leg < 1) {
          // from the pace of the line, round to the rod, and it stops there
          x = lerp(END_X, ROD_X, smooth(leg));
          z = END_Z * (1 + 2 * leg) * (1 - leg) ** 2 - PACE * LEG * leg * (1 - leg) ** 2;
        } else if (t > taken(i, j)) {
          y = bed(0) - i * SLAB.d - FALL * SOFT * gone((t - j * BEAT) / SOFT);
          sunk = (mouth + 0.3 - (y + SLAB.d)) / 0.3; // into the dark of the hub
          if (sunk > 1) big = 0;
        }
        big = Math.max(big, 1e-4);
        slabs.setMatrixAt(at, m4.makeScale(big, big, big).setPosition(x, y, z));
        slabs.setColorAt(at++, color.lerpColors(tint[i], dark, smooth(sunk)));
      }
    });
    slabs.instanceMatrix.needsUpdate = true;
    slabs.instanceColor.needsUpdate = true;
  };
}
