// The base's units, in the kitchen's toy finish: the astronauts and their carts, the robots, the
// little pancakes of the use cases, and the data itself, as ore.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { bake } from "./bake.js";
import { glass } from "./pipes.js";
import { AZ } from "./view.js";

export const TONE = {
  yellow: { c10: C.yellow10, c20: C.yellow20, c30: C.yellow30, c40: C.yellow40, flow: "#ffb14d" },
  pink: { c10: C.pink10, c20: C.pink20, c30: C.pink30, c40: C.pink40, flow: "#ff5f8f" },
  purple: { c10: C.purple10, c20: C.purple20, c30: C.purple30, c40: C.purple40, flow: "#a96bff" },
  green: { c10: C.green10, c20: "#a8e5c9", c30: C.green20, c40: "#2ea878", flow: "#45cf98" },
  blue: { c10: C.blue10, c20: C.blue20, c30: C.blue30, c40: C.blue40, flow: "#4f78ff" },
};

/** a rounded rectangle standing up, facing +z: width on x, height on y, centred; its back is z = 0 */
const panels = new Map();
export function panel(w, h, r, d, bevel = 0.03) {
  const key = [w, h, r, d, bevel].join();
  if (!panels.has(key)) {
    const b = Math.min(bevel, d / 2 - 1e-3);
    const g = new THREE.ExtrudeGeometry(G.roundedRectShape(w, h, r, 8), {
      depth: d - 2 * b,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelOffset: -b,
      bevelSegments: 3,
      curveSegments: 1,
    });
    g.translate(0, 0, b);
    panels.set(key, G.smooth(g));
  }
  return panels.get(key);
}

const facets = new Map();
export function facet(color) {
  if (!facets.has(color))
    facets.set(color, new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.2, flatShading: true }));
  return facets.get(color);
}

/** a crystal of data: six sides and a cut tip, standing on y = 0 */
export function crystal(parent, tone, h, r, x = 0, y = 0, z = 0, lean = 0, turn = 0) {
  const g = group(parent, x, y, z);
  const geo = G.lathe(`crystal:${h}:${r}`, [[0, 0], [r * 0.82, 0], [r, h * 0.16], [r * 0.94, h * 0.7], [r * 0.34, h * 0.96], [0, h]], 6);
  const m = mesh(geo, facet(tone.c30), g);
  m.rotation.y = turn;
  g.rotation.z = lean;
  return g;
}

const ROCK = "#b39da8";
let rockGeo = null;
/** a lump of rock: raw data is never just the part you want */
export function rock(parent, s, x, y, z, seed = 0) {
  rockGeo = rockGeo || new THREE.DodecahedronGeometry(1, 0);
  const m = mesh(rockGeo, facet(ROCK), parent, x, y + s * 0.34, z);
  m.scale.set(s * 0.66, s * 0.5, s * 0.6);
  m.rotation.set(seed * 1.3, seed * 2.1, seed * 0.7);
  return m;
}
/** several pieces of one finish as one mesh, to use as many times as it takes */
function one(build) {
  const g = new THREE.Group();
  build(g);
  const [m] = bake(g).children;
  m.matrixAutoUpdate = true;
  return m;
}

/** a load of ore, as it lies in a cart: crystals, and some of the rock they were in */
export const makeLoad = (tone) =>
  one((g) => {
    rock(g, 0.3, -0.13, -0.03, 0.17, 0.6);
    rock(g, 0.26, 0.15, -0.03, -0.16, 2.3);
    crystal(g, tone, 0.52, 0.15, -0.05, -0.02, -0.1, 0.14, 0.4);
    crystal(g, tone, 0.42, 0.135, 0.1, -0.02, 0.1, -0.34, 1.7);
    crystal(g, tone, 0.32, 0.11, -0.14, -0.02, 0.12, 0.5, 2.9);
  });

const AXLE = [0.12, -0.22]; // the back one: y, z
/**
 * A cart: a tray on four wheels that goes towards +z. Its origin is on the ground, and it tips round
 * its back axle (`tray`, turned on x). `BED` is where its load lies and `NOSE` where it is pulled, both
 * in the tray.
 */
export const BED = new THREE.Vector3(0, 0.32 - AXLE[0], -AXLE[1]);
export const NOSE = new THREE.Vector3(0, 0.25 - AXLE[0], 0.42 - AXLE[1]);
export function makeCart(tone) {
  const root = new THREE.Group();
  const tray = group(root, 0, AXLE[0], AXLE[1]);
  const g = group(tray, 0, -AXLE[0], -AXLE[1]);
  const part = (geo, color, x, y, z) => mesh(geo, M.soft(color, 0.55), g, x, y, z);
  part(G.block(0.66, 0.2, 0.74, 0.12, 0.05, 6), C.ink0, 0, 0.13, 0);
  part(G.block(0.5, 0.03, 0.58, 0.08, 0.01, 5, 1), tone.c20, 0, 0.315, 0);
  part(G.block(0.14, 0.1, 0.14, 0.05, 0.02, 4), C.ink60, 0, 0.2, 0.4);
  [-1, 1].forEach((sx) => [-0.22, 0.22].forEach((z) => (part(G.cylinder(0.12, 0.12, 0.08, 18), C.plum, sx * 0.3 + (sx < 0 ? -0.06 : -0.02), 0.12, z).rotation.z = -Math.PI / 2)));
  bake(tray);
  return { root, tray };
}

const PERSON = [
  { r: 0.5, h: 0.235, off: [-0.035, 0.02] },
  { r: 0.49, h: 0.235, off: [0.05, -0.02] },
  { r: 0.5, h: 0.235, off: [-0.01, 0.01] },
];
const PERSON_EYES = [
  { x: -0.13, z: 0.07, rx: 0.066, rz: 0.118 },
  { x: 0.115, z: 0.045, rx: 0.082, rz: 0.142 },
];

/**
 * A person: the kitchen's little stack (chef.js), with a headset in its `tone` if it is in sales.
 * The eyes are on the top pancake, so the face shows from above whichever way it walks.
 */
export function makePerson({ tone, scale = 1, az, headset = false }, tex) {
  const tones = [TONE.pink, TONE.purple, TONE.yellow];
  const root = new THREE.Group();
  root.scale.setScalar(scale);
  softShadow(root, tex.blob, 0.03, 0, 1.7, 1.7, 0.36, 0.012);
  const body = group(root);
  const layers = [];
  let y = 0.02;
  PERSON.forEach((d, i) => {
    const g = group(body, d.off[0], y, d.off[1]);
    const inner = group(g, 0, d.h / 2, 0);
    mesh(G.puck(d.r, d.h, 0.095, 40), M.soft(tones[i].c20, 0.72), inner, 0, -d.h / 2, 0);
    mesh(G.disc(d.r - 0.098, 36), M.soft(tones[i].c30, 0.72), inner, 0, d.h / 2 + 0.0015, 0);
    bake(inner);
    layers.push({ g, inner, off: d.off, h: d.h });
    y += d.h - 0.035;
  });
  const head = layers[2];
  head.g.position.y += 0.03;
  const top = head.h / 2;
  const eyeMat = M.ceramic(C.plum, 0.2, 1);
  const eyes = PERSON_EYES.map((e) => {
    const m = mesh(G.sphere(1, 18, 12), eyeMat, head.inner, e.x, top + 0.004, e.z, false);
    m.scale.set(e.rx, 0.03, e.rz);
    return m;
  });
  head.g.rotation.y = az;
  if (headset) {
    const set = group(head.inner, 0, -0.02, -0.1);
    set.rotation.x = -0.5;
    mesh(new THREE.TorusGeometry(0.5, 0.045, 12, 40, Math.PI), M.soft(C.plum, 0.5), set);
    [-1, 1].forEach((s) => (mesh(G.puck(0.15, 0.12, 0.04, 24), M.soft(tone.c30, 0.5), set, s * 0.5 + (s > 0 ? -0.04 : 0.04), 0, 0).rotation.z = (-s * Math.PI) / 2));
    bake(set);
  }

  const glove = M.soft(C.ink0, 0.6);
  const hands = [-1, 1].map(() => mesh(G.sphere(0.105, 18, 12), glove, root, 0, 0.4, 0));

  /** it looks towards `face`, 0 is +z; `beat` is the phase of its steps and `stride` how big they
      are, `hop` is how high it jumps, all 0 for one who stands */
  function pose({ x, y: h = 0, z, face, beat = 0, stride = 0, hop = 0, blink = 0, show = true }) {
    root.visible = show;
    if (!show) return;
    root.position.set(x, h, z);
    const dir = [Math.sin(face), Math.cos(face)];
    const sway = Math.sin(beat) * stride;
    const up = Math.sin(beat) ** 2 * stride + hop;
    body.position.y = up * 0.07;
    const s = 1 + up * 0.04;
    body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
    const side = [-dir[1], dir[0]];
    layers.forEach((l, i) => {
      const k = i * 0.016 * sway;
      l.g.position.x = l.off[0] + side[0] * k - dir[0] * 0.012 * i * up;
      l.g.position.z = l.off[1] + side[1] * k - dir[1] * 0.012 * i * up;
    });
    head.inner.rotation.x = 0.3;
    head.inner.rotation.z = sway * 0.05;
    // the eyes look where it goes
    const lx = dir[0] * Math.cos(az) - dir[1] * Math.sin(az);
    const lz = dir[0] * Math.sin(az) + dir[1] * Math.cos(az);
    eyes.forEach((m, i) => {
      const e = PERSON_EYES[i];
      m.position.x = e.x + lx * 0.07;
      m.position.z = e.z + lz * 0.05;
      m.scale.z = e.rz * (1 - 0.92 * blink);
    });
    hands.forEach((m, i) => {
      const k = i ? 1 : -1;
      const reach = 0.06 + 0.12 * k * sway;
      m.position.set(dir[0] * reach + side[0] * k * 0.56, 0.34 + up * 0.07, dir[1] * reach + side[1] * k * 0.56);
    });
  }
  return { root, pose };
}

const UP = new THREE.Vector3(0, 1, 0);
/** an arm, a leg or a bar, from one point to another; returns how to set it */
export function limb(parent, r, mat) {
  const m = mesh(G.lathe(`limb:${r}`, [[0, 0], [r * 0.92, 0], [r * 1.06, 0.28], [r * 1.04, 0.72], [r * 0.86, 1], [0, 1]], 18), mat, parent);
  const way = new THREE.Vector3();
  return (a, b) => {
    way.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    m.position.set(...a);
    m.scale.set(1, way.length(), 1);
    m.quaternion.setFromUnitVectors(UP, way.normalize());
  };
}

const SPACE_EYES = [
  { x: -0.115, z: 0.03, rx: 0.056, rz: 0.1 },
  { x: 0.1, z: 0.015, rx: 0.068, rz: 0.118 },
];
export const STAND = 0.82; // from its boots to the middle of its body, at scale 1
const suits = new Map();
let bubble = null;
const back = new THREE.Quaternion();
const gaze = new THREE.Euler();

/** the feet of somebody who walks: `beat` is the phase of the steps and `stride` how big they are, 0
    for one who stands. `s` is how far the legs are apart, `up` how high the body is. No corner in any
    of it: the body rolls from one foot to the other */
export function steps(beat, stride) {
  const s = Math.sin(beat) * stride;
  const c = Math.cos(beat);
  const up = c * c * stride;
  const foot = (side) => [side * 0.17, -0.68 - 0.05 * up + (side * c < 0 ? 0.13 * up : 0), -side * 0.24 * s];
  return { s, up, feet: [foot(-1), foot(1)] };
}

/**
 * An astronaut: a little pancake in a space suit, its face in a clear helmet. It faces +z at
 * face = 0. Its origin is the middle of its body, so it can float at any angle.
 */
export function makeAstronaut({ tone, scale = 1, ground = null }) {
  bubble ??= glass({ edge: C.blue30, body: C.blue10, clear: 0.1 });
  if (!suits.has(tone)) {
    const part = (g, geo, color, x, y, z) => mesh(geo, M.soft(color, 0.52), g, x, y, z);
    suits.set(tone, {
      // two rolls and a belt, the pack on its back, the panel on its chest, the collar
      body: one((g) => {
        part(g, G.puck(0.35, 0.3, 0.14, 36), C.ink0, 0, -0.36, 0);
        part(g, G.puck(0.375, 0.085, 0.04, 36), tone.c30, 0, -0.1, 0);
        part(g, G.puck(0.4, 0.32, 0.15, 36), C.ink0, 0, -0.07, 0);
        part(g, G.block(0.54, 0.58, 0.28, 0.12, 0.07, 6), C.ink0, 0, -0.32, -0.44);
        part(g, G.block(0.4, 0.1, 0.06, 0.03, 0.02, 4), tone.c30, 0, 0.06, -0.59);
        part(g, panel(0.26, 0.17, 0.05, 0.07, 0.02), C.ink40, 0, 0.06, 0.37);
        part(g, G.sphere(0.034, 10, 8), C.pink30, -0.055, 0.065, 0.445);
        part(g, G.sphere(0.034, 10, 8), C.blue30, 0.055, 0.065, 0.445);
        part(g, G.puck(0.37, 0.1, 0.045, 40), tone.c30, 0, 0.22, 0);
      }),
      // its head is the whole little stack, so it has no wrong side
      head: one((g) => {
        part(g, G.puck(0.32, 0.17, 0.075, 36), C.pink20, 0.015, -0.32, 0.01);
        part(g, G.puck(0.33, 0.17, 0.075, 36), C.purple20, -0.015, -0.18, -0.01);
        part(g, G.puck(0.34, 0.17, 0.075, 36), C.yellow20, 0, -0.04, 0);
        part(g, G.disc(0.262, 32), C.yellow30, 0, 0.1315, 0);
      }),
    });
  }
  const parts = suits.get(tone);
  const root = new THREE.Group();
  root.scale.setScalar(scale);
  const shade = ground && softShadow(root, ground, 0.03, 0, 1.35, 1.35, 0.34, -STAND + 0.015);
  const body = group(root);
  const suit = M.soft(C.ink0, 0.52);
  const trim = M.soft(tone.c30, 0.52);
  body.add(parts.body.clone());
  const head = group(body, 0, 0.57, 0.02);
  head.add(parts.head.clone());
  const eyes = SPACE_EYES.map((e) => {
    const m = mesh(G.sphere(1, 18, 12), M.ceramic(C.plum, 0.2, 1), head, e.x, 0.134, e.z, false);
    m.scale.set(e.rx, 0.025, e.rz);
    return m;
  });
  mesh(G.sphere(0.48, 36, 24), bubble, body, 0, 0.57, 0.02, false).renderOrder = 6;
  const arms = [-1, 1].map(() => limb(body, 0.115, suit));
  const gloves = [-1, 1].map(() => mesh(G.sphere(0.135, 18, 12), trim, body));
  const legs = [-1, 1].map(() => limb(body, 0.14, suit));
  const boots = [-1, 1].map(() => mesh(G.block(0.27, 0.2, 0.36, 0.12, 0.07, 6), trim, body));

  /** `hands` and `feet` are where they reach, in the body's own space, left then right; `air` is how
      much it is off the ground */
  function pose({ x, y, z, face = 0, pitch = 0, roll = 0, hands, feet, blink = 0, air = 0 }) {
    root.position.set(x, y, z);
    if (shade) shade.material.opacity = 0.34 * (1 - air);
    body.rotation.set(pitch, face, roll, "YXZ");
    // the face is on the top of the stack: it stays turned to the picture, whatever the body does
    const aside = face - AZ;
    head.quaternion.setFromEuler(gaze.set(0.56 + 0.24 * Math.cos(aside), AZ + 0.5 * Math.sin(aside), 0, "YXZ")).premultiply(back.copy(body.quaternion).invert());
    eyes.forEach((m, i) => (m.scale.z = SPACE_EYES[i].rz * (1 - 0.92 * blink)));
    [0, 1].forEach((k) => {
      const s = k ? 1 : -1;
      arms[k]([s * 0.3, 0.12, 0], hands[k]);
      gloves[k].position.set(...hands[k]);
      legs[k]([s * 0.16, -0.28, 0], feet[k]);
      boots[k].position.set(feet[k][0], feet[k][1] - 0.14, feet[k][2] + 0.05);
    });
  }
  /** on foot */
  function walk({ x, y, z, face, beat, stride, blink = 0 }) {
    const { s, up, feet } = steps(beat, stride);
    pose({ x, y: y + (STAND + 0.05 * up) * scale, z, face, blink, pitch: 0.07 * stride, roll: 0.05 * s, feet, hands: [[-0.52, -0.1, 0.12 - 0.26 * s], [0.52, -0.1, 0.12 + 0.26 * s]] });
  }
  /** where its hand is in the scene: 0 the left one, 1 the right one */
  const hand = (k, out) => gloves[k].getWorldPosition(out);
  return { root, pose, walk, hand };
}

/** "!", in pixels: something is new here */
const MARK = [2, 1, 0, -2];
export function bang(size, color) {
  const g = new THREE.Group();
  const box = G.block(size * 0.94, size * 0.94, size * 0.7, size * 0.12, size * 0.08, 2, 1);
  MARK.forEach((r) => [-0.5, 0.5].forEach((k) => mesh(box, M.soft(color, 0.55), g, k * size, r * size, 0, false)));
  return bake(g);
}

/** a robot: a screen for a face, the site's blue. Faces +z at face = 0. */
export function makeRobot({ tone = TONE.blue, knob = C.pink30, scale = 1 }, tex) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);
  softShadow(root, tex.blob, 0, 0, 1.3, 1.3, 0.34, 0.012);
  const body = group(root);
  const trunk = group(body);
  mesh(G.puck(0.26, 0.12, 0.05, 28), M.soft(C.plum, 0.52), trunk);
  mesh(G.block(0.58, 0.44, 0.46, 0.18, 0.09, 8), M.soft(tone.c30, 0.52), trunk, 0, 0.12, 0);
  [-1, 1].forEach((s) => mesh(G.capsule(0.075, 0.2, 12), M.soft(C.ink0, 0.52), trunk, s * 0.38, 0.34, 0.03));
  bake(trunk);
  const head = group(body, 0, 0.6, 0);
  const skull = group(head);
  mesh(G.block(0.86, 0.62, 0.66, 0.24, 0.13, 10), M.soft(C.ink0, 0.5), skull);
  mesh(G.cylinder(0.022, 0.022, 0.2, 10), M.soft(C.ink60, 0.5), skull, 0, 0.6, 0);
  mesh(G.sphere(0.075, 16, 12), M.soft(knob, 0.5), skull, 0, 0.84, 0);
  bake(skull);
  mesh(panel(0.64, 0.4, 0.15, 0.06, 0.02), M.ceramic(C.plum, 0.25, 0.9), head, 0, 0.31, 0.3, false);
  const eyes = [-0.14, 0.14].map((x) => {
    const e = mesh(G.sphere(1, 14, 10), M.glow(C.yellow10), head, x, 0.32, 0.362, false);
    e.scale.set(0.05, 0.085, 0.012);
    return e;
  });
  function pose({ x, y = 0, z, face = 0, look = 0, hover = 0, blink = 0 }) {
    root.position.set(x, y, z);
    root.rotation.y = face;
    body.position.y = hover;
    head.rotation.y = look;
    eyes.forEach((e) => (e.scale.y = 0.085 * (1 - 0.9 * blink)));
  }
  return { root, pose };
}
