// The base's units, in the kitchen's toy finish: the crew in space suits and its carts, the robots,
// the little pancakes of the use cases, and the data itself, as ore.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { glass } from "./pipes.js";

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
/** ore: a crystal still in its rock */
export function ore(parent, tone, s, x = 0, y = 0, z = 0, seed = 0) {
  const g = group(parent, x, y, z);
  rock(g, s, 0, 0, 0, seed);
  crystal(g, tone, s * 0.86, s * 0.27, s * 0.06, s * 0.28, 0, 0.3 - 0.6 * Math.abs(Math.sin(seed)), seed);
  return g;
}
/** a lump that floats, seen from every side: three crystals round a rock */
export function cluster(parent, tone, s, seed = 0) {
  const g = group(parent);
  rock(g, s * 0.78, 0, -s * 0.26, 0, seed);
  [[0, 0, 1.15, 0.3], [0.75, 2.1, 0.86, 0.24], [0.8, 4.2, 0.78, 0.22]].forEach(([lean, turn, h, r], k) => {
    const c = group(g);
    c.rotation.set(0, turn + seed, 0);
    crystal(c, tone, s * h, s * r, k ? s * 0.1 : 0, -s * 0.05, 0, -lean, seed + k);
  });
  return g;
}
/** a cart: a tray on four wheels, and the ore in it */
export function makeCart(tone) {
  const root = new THREE.Group();
  mesh(G.block(0.66, 0.2, 0.74, 0.12, 0.05, 6), M.soft(C.ink0, 0.55), root, 0, 0.13, 0);
  mesh(G.block(0.5, 0.03, 0.58, 0.08, 0.01, 5, 1), M.soft(tone.c20, 0.7), root, 0, 0.315, 0, false).receiveShadow = true;
  const wheel = G.cylinder(0.12, 0.12, 0.08, 18);
  [-1, 1].forEach((sx) =>
    [-0.22, 0.22].forEach((z) => {
      const w = mesh(wheel, M.soft(C.plum, 0.6), root, sx * 0.3 + (sx < 0 ? -0.06 : -0.02), 0.12, z);
      w.rotation.z = -Math.PI / 2;
    }),
  );
  const bar = mesh(G.capsule(0.03, 0.36, 8), M.soft(C.ink60, 0.5), root, 0, 0.3, 0.52);
  bar.rotation.x = 1.1;
  const load = group(root, 0, 0.32, 0);
  ore(load, tone, 0.44, -0.06, -0.02, -0.1, 0.6);
  ore(load, tone, 0.32, 0.12, -0.02, 0.16, 2.3);
  return { root, load };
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
    mesh(G.disc(d.r - 0.098, 36), M.soft(tones[i].c30, 0.72), inner, 0, d.h / 2 + 0.0015, 0, false).receiveShadow = true;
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
    mesh(new THREE.TorusGeometry(0.5, 0.045, 12, 40, Math.PI), M.soft(C.plum, 0.45), set);
    [-1, 1].forEach((s) => (mesh(G.puck(0.15, 0.12, 0.04, 24), M.soft(tone.c30, 0.5), set, s * 0.5 + (s > 0 ? -0.04 : 0.04), 0, 0).rotation.z = (-s * Math.PI) / 2));
  }

  const glove = M.soft(C.ink0, 0.6);
  const hands = [-1, 1].map(() => mesh(G.sphere(0.105, 18, 12), glove, root, 0, 0.4, 0));

  /** `dir` is the way it walks, [x, z]; `beat` the phase of its steps, null when it stands */
  function pose({ x, y: h = 0, z, dir, beat = null, blink = 0, show = true }) {
    root.visible = show;
    if (!show) return;
    root.position.set(x, h, z);
    const up = beat === null ? 0 : Math.abs(Math.sin(beat));
    const sway = beat === null ? 0 : Math.sin(beat);
    body.position.y = up * 0.07;
    const s = 1 + (beat === null ? 0 : (up - 0.5) * 0.05);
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
/** an arm or a leg, from one point to another; returns how to set it */
function limb(parent, r, mat) {
  const m = mesh(G.lathe(`limb:${r}`, [[0, 0], [r * 0.92, 0], [r * 1.06, 0.28], [r * 1.04, 0.72], [r * 0.86, 1], [0, 1]], 18), mat, parent);
  const way = new THREE.Vector3();
  return (a, b) => {
    way.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    m.position.set(...a);
    m.scale.set(1, way.length(), 1);
    m.quaternion.setFromUnitVectors(UP, way.normalize());
  };
}

/** several coloured pieces as one mesh: [geometry, colour, x, y, z, turn round x] */
function fuse(pieces) {
  const pos = [];
  const nor = [];
  const col = [];
  const idx = [];
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  for (const [geo, color, x = 0, y = 0, z = 0, rx = 0] of pieces) {
    m.makeRotationX(rx).setPosition(x, y, z);
    c.set(color);
    const from = pos.length / 3;
    const { position, normal } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      pos.push(...v.fromBufferAttribute(position, i).applyMatrix4(m));
      nor.push(...v.fromBufferAttribute(normal, i).transformDirection(m));
      col.push(c.r, c.g, c.b);
    }
    if (geo.index) for (const i of geo.index.array) idx.push(from + i);
    else for (let i = 0; i < position.count; i++) idx.push(from + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

const SPACE_EYES = [
  { x: -0.115, z: 0.03, rx: 0.056, rz: 0.1 },
  { x: 0.1, z: 0.015, rx: 0.068, rz: 0.118 },
];
const STAND = 0.82; // from its boots to the middle of its body, at scale 1
const suits = new Map();
let bubble = null;
let paint = null;
/**
 * An operator: a little pancake in a space suit, its face in a clear helmet. It faces +z at
 * face = 0. Its origin is the middle of its body, so it can float at any angle.
 */
export function makeAstronaut({ tone, scale = 1, ground = null }) {
  bubble ??= glass({ edge: C.blue30, body: C.blue10, clear: 0.1 });
  paint ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0 });
  if (!suits.has(tone))
    suits.set(tone, {
      // two rolls and a belt, the pack on its back, the panel on its chest, the collar
      body: fuse([
        [G.puck(0.35, 0.3, 0.14, 36), C.ink0, 0, -0.36, 0],
        [G.puck(0.375, 0.085, 0.04, 36), tone.c30, 0, -0.1, 0],
        [G.puck(0.4, 0.32, 0.15, 36), C.ink0, 0, -0.07, 0],
        [G.block(0.54, 0.58, 0.28, 0.12, 0.07, 6), C.ink0, 0, -0.32, -0.44],
        [G.block(0.4, 0.1, 0.06, 0.03, 0.02, 4), tone.c30, 0, 0.06, -0.59],
        [panel(0.26, 0.17, 0.05, 0.07, 0.02), C.ink40, 0, 0.06, 0.37],
        [G.sphere(0.034, 10, 8), C.pink30, -0.055, 0.065, 0.445],
        [G.sphere(0.034, 10, 8), C.blue30, 0.055, 0.065, 0.445],
        [G.puck(0.37, 0.1, 0.045, 40), tone.c30, 0, 0.22, 0],
      ]),
      // its head is the whole little stack, so it has no wrong side
      face: fuse([
        [G.puck(0.32, 0.17, 0.075, 36), C.pink20, 0.015, -0.32, 0.01],
        [G.puck(0.33, 0.17, 0.075, 36), C.purple20, -0.015, -0.18, -0.01],
        [G.puck(0.34, 0.17, 0.075, 36), C.yellow20, 0, -0.04, 0],
        [G.disc(0.262, 32), C.yellow30, 0, 0.1315, 0],
      ]),
    });
  const { body: bodyGeo, face: faceGeo } = suits.get(tone);
  const root = new THREE.Group();
  root.scale.setScalar(scale);
  if (ground) softShadow(root, ground, 0.03, 0, 1.35, 1.35, 0.34, -STAND + 0.015);
  const body = group(root);
  const suit = M.soft(C.ink0, 0.52);
  const trim = M.soft(tone.c30, 0.52);
  mesh(bodyGeo, paint, body);
  const head = group(body, 0, 0.57, 0.02);
  const face = group(head);
  mesh(faceGeo, paint, face);
  const eyes = SPACE_EYES.map((e) => {
    const m = mesh(G.sphere(1, 18, 12), M.ceramic(C.plum, 0.2, 1), face, e.x, 0.134, e.z, false);
    m.scale.set(e.rx, 0.025, e.rz);
    return m;
  });
  mesh(G.sphere(0.48, 36, 24), bubble, body, 0, 0.57, 0.02, false).renderOrder = 6;
  const arms = [-1, 1].map(() => limb(body, 0.115, suit));
  const gloves = [-1, 1].map(() => mesh(G.sphere(0.135, 18, 12), trim, body));
  const legs = [-1, 1].map(() => limb(body, 0.14, suit));
  const boots = [-1, 1].map(() => mesh(G.block(0.27, 0.2, 0.36, 0.12, 0.07, 6), trim, body));

  const at = new THREE.Vector3();
  /** `hands` and `feet` are where they reach, in the body's own space, left then right. `grab` is
      what each hand holds, in the scene, and `grip` how much it holds it */
  function pose({ x, y, z, face: turn = 0, pitch = 0, roll = 0, hands, feet, grab = null, grip = 0, look = 0, tilt = 0.82, blink = 0, show = true }) {
    root.visible = show;
    if (!show) return;
    root.position.set(x, y, z);
    body.rotation.set(pitch, turn, roll, "YXZ");
    head.rotation.y = look;
    face.rotation.x = tilt;
    eyes.forEach((m, i) => (m.scale.z = SPACE_EYES[i].rz * (1 - 0.92 * blink)));
    let h = hands ?? [[-0.56, -0.06, 0.22], [0.56, -0.06, 0.22]];
    if (grab && grip > 0) {
      root.updateMatrixWorld(true);
      h = h.map((p, k) => {
        if (!grab[k]) return p;
        body.worldToLocal(at.set(...grab[k]));
        return [p[0] + (at.x - p[0]) * grip, p[1] + (at.y - p[1]) * grip, p[2] + (at.z - p[2]) * grip];
      });
    }
    const f = feet ?? [[-0.17, -0.68, 0.02], [0.17, -0.68, 0.02]];
    [0, 1].forEach((k) => {
      const s = k ? 1 : -1;
      arms[k]([s * 0.3, 0.12, 0], h[k]);
      gloves[k].position.set(...h[k]);
      legs[k]([s * 0.16, -0.28, 0], f[k]);
      boots[k].position.set(f[k][0], f[k][1] - 0.14, f[k][2] + 0.05);
    });
  }
  /** on foot: `beat` is the phase of its steps and `stride` how big they are, 0 when it stands;
      `pull` is a hand behind it. The face is on the top of the stack, so it looks at `az` whichever
      way it walks */
  function walk({ x, y, z, face: turn, az, beat, stride, pull = false, blink = 0, show = true }) {
    const front = Math.cos(turn - az);
    const s = Math.sin(beat) * stride;
    const up = Math.abs(Math.cos(beat)) * stride;
    const lift = (k) => Math.max(0, k * stride) * 0.13;
    pose({
      x, z, face: turn, blink, show,
      look: az - turn - 0.5 * Math.sin(az - turn),
      tilt: 0.56 + 0.24 * front,
      y: y + (STAND + 0.05 * up) * scale,
      pitch: 0.07 * stride, roll: 0.05 * s,
      feet: [[-0.17, -0.68 + lift(Math.cos(beat)) - 0.05 * up, 0.24 * s], [0.17, -0.68 + lift(-Math.cos(beat)) - 0.05 * up, -0.24 * s]],
      hands: [[-0.52, -0.1, 0.12 - 0.26 * s], pull ? [0.34, -0.16, -0.62] : [0.52, -0.1, 0.12 + 0.26 * s]],
    });
  }
  return { root, pose, walk };
}
/** a pixel font for the little pops, one box a pixel */
const PIXELS = { "+": ["...", ".#.", "###", ".#.", "..."], 1: [".#.", "##.", ".#.", ".#.", "###"], "!": ["##", "##", "##", "..", "##"] };
export function pixelText(text, size, color) {
  const g = new THREE.Group();
  const box = G.block(size * 0.94, size * 0.94, size * 0.7, size * 0.12, size * 0.08, 2, 1);
  const mat = M.soft(color, 0.55);
  [...text].forEach((ch, c) =>
    PIXELS[ch].forEach((row, r) => [...row].forEach((on, k) => on === "#" && mesh(box, mat, g, (c * 4 + k - (text.length * 4 - 2) / 2) * size, (2 - r) * size, 0, false))),
  );
  return g;
}

/** a robot: a screen for a face, the site's blue. Faces +z at face = 0. */
export function makeRobot({ tone = TONE.blue, knob = C.pink30, scale = 1 }, tex) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);
  softShadow(root, tex.blob, 0, 0, 1.3, 1.3, 0.34, 0.012);
  const body = group(root);
  mesh(G.puck(0.26, 0.12, 0.05, 28), M.soft(C.plum, 0.5), body);
  mesh(G.block(0.58, 0.44, 0.46, 0.18, 0.09, 8), M.soft(tone.c30, 0.55), body, 0, 0.12, 0);
  const head = group(body, 0, 0.6, 0);
  mesh(G.block(0.86, 0.62, 0.66, 0.24, 0.13, 10), M.soft(C.ink0, 0.5), head);
  mesh(panel(0.64, 0.4, 0.15, 0.06, 0.02), M.ceramic(C.plum, 0.25, 0.9), head, 0, 0.31, 0.3, false);
  const eyes = [-0.14, 0.14].map((x) => {
    const e = mesh(G.sphere(1, 14, 10), M.glow(C.yellow10), head, x, 0.32, 0.362, false);
    e.scale.set(0.05, 0.085, 0.012);
    return e;
  });
  mesh(G.cylinder(0.022, 0.022, 0.2, 10), M.soft(C.ink60, 0.5), head, 0, 0.6, 0);
  mesh(G.sphere(0.075, 16, 12), M.soft(knob, 0.45), head, 0, 0.84, 0);
  [-1, 1].forEach((s) => mesh(G.capsule(0.075, 0.2, 12), M.soft(C.ink0, 0.55), body, s * 0.38, 0.34, 0.03));
  function pose({ x, y = 0, z, face = 0, look = 0, hover = 0, blink = 0 }) {
    root.position.set(x, y, z);
    root.rotation.y = face;
    body.position.y = hover;
    head.rotation.y = look;
    eyes.forEach((e) => (e.scale.y = 0.085 * (1 - 0.9 * blink)));
  }
  return { root, pose };
}
