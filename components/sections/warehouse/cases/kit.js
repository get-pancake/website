// What the use cases share. Each one is a close-up of an outpost of the base (base/base.js):
// the same pad, the same pipe coming in with the energy, one of your agents at work, and one
// machine that does the job.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE, makeRobot, panel } from "../base/cast.js";
import { Route, pipeKit, socket } from "../base/pipes.js";
import { createStage } from "../base/stage.js";
import { blinks, lap, smooth, soft } from "../base/time.js";
import { EL, windowOn } from "../base/view.js";

export { blinks, lap, smooth, soft };

const CALM = 0.45; // the energy runs slower here than in the base: the story is elsewhere
const PAD = { s: 8.6, h: 0.42, r: 1.3 };
/** where things stand */
export const TOP = PAD.h + 0.03;
/** the picture: every use case is framed the same, in the shape scheme.css gives its box. It goes 5.1
    units up the screen over the middle of the pad */
const K = PAD.s / 2;
export const VIEW = windowOn([[-K, 0, K], [K, 0, -K], [K, -0.5, K], [0, 5.1 / Math.cos(EL), 0]], 39 / 28, { axis: [0, 0, 0], pad: 1.04 });

/** how high the pipe starts: over the top of the picture, at any place on the pad */
const CEILING = 7.4;

/** 0 to 1 from `a` to `b` */
export const span = (t, a, b) => clamp((t - a) / (b - a));
/** a piece comes in: it sets off softly, then it takes its time to stop */
export const pop = (u) => {
  const k = clamp(u);
  return 1 - (1 - k) ** 3 * (1 + 3 * k);
};

/** the pad, its pipe and the picture. `art(names)` loads the logos of those companies */
export async function openCase(container, { logos, tone, still, signal }) {
  const stage = await createStage(container, { view: VIEW, still, signal, cover: [-5.6, 5.6, -5.2, 6], shadow: 608 });
  const { root, tex, breath, fixed } = stage;
  const s = PAD.s;
  // the pipe of the warehouse went into the floor (base/base.js): here it comes down from the ceiling,
  // over the top of the picture, and plugs into the pad
  const foot = -K + 0.72;
  const feed = 2.15;
  await fixed((g) => {
    softShadow(g, tex.slab, 0.2, 0.14, s + 1.7, s + 1.7, 0.27, 0.005);
    mesh(G.block(s, PAD.h, s, PAD.r, 0.12, 18), M.soft(C.ink10, 0.62), g);
    mesh(G.block(s - 0.52, 0.06, s - 0.52, PAD.r - 0.24, 0.022, 16), M.soft(tone.c10, 0.7), g, 0, PAD.h - 0.03, 0);
    softShadow(g, tex.blob, foot + 0.1, feed - 0.05, 2, 2, 0.34, PAD.h + 0.045);
    socket(g, foot, PAD.h, feed);
  });

  const clock = { value: 0 };
  const kit = pipeKit([TONE.yellow, TONE.pink, TONE.purple, TONE.green], clock);
  const route = new Route([[foot, CEILING, feed], [foot, PAD.h, feed]]);
  kit.pipe(root, route, { shade: false });
  const run = kit.sparks(root, route);
  await breath();
  return {
    ...stage,
    kit,
    art: (names) => loadLogos(names, (id) => logos[id] || `/integrations/${id}.svg`, breath),
    /** a picture as small as on a phone: its tags have their short words (scheme.css has the same measure) */
    small: () => container.clientWidth <= 520,
    /** what moves in every case; call it first */
    tick(t) {
      clock.value = t * CALM;
      run(t * CALM);
    },
  };
}

/* ── companies ── */

const load = (src) =>
  new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => fail(new Error(`no logo at ${src}`));
    img.src = src;
  });

/** the logos of `names`, each as a texture */
async function loadLogos(names, src, breath) {
  const px = 256;
  const images = await Promise.all(names.map((name) => load(src(name))));
  const art = {};
  for (const [i, img] of images.entries()) {
    const w = img.naturalWidth || 1;
    const h = img.naturalHeight || 1;
    const k = (px * 0.94) / Math.max(w, h);
    const c = document.createElement("canvas");
    c.width = px;
    c.height = px;
    c.getContext("2d").drawImage(img, (px - w * k) / 2, (px - h * k) / 2, w * k, h * k);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    art[names[i]] = map;
    await breath();
  }
  return art;
}

/** a company at rest, or somebody: its colours go from the palette's grey-mauve to nearly white. `after`: the
    part of the shader that has just given it its own */
const atRest = (after) => (shader, rest) => {
  shader.uniforms.rest = rest;
  shader.fragmentShader = `uniform float rest;\n${shader.fragmentShader.replace(
    `#include <${after}>`,
    `#include <${after}>
  float light = dot(sRGBTransferOETF(vec4(diffuseColor.rgb, 1.0)).rgb, vec3(0.3, 0.59, 0.11));
  vec4 grey = vec4(mix(vec3(128.0, 106.0, 121.0), vec3(244.0, 240.0, 243.0), light) / 255.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, sRGBTransferEOTF(grey).rgb, rest);`,
  )}`;
};
const logoAtRest = atRest("map_fragment");
const bodyAtRest = atRest("color_fragment");

/** somebody who can be at rest, a person or a crowd of them. What it returns has how much in its `value`, from
    their own colours at 0 */
export function resting(who, value = 1) {
  const rest = { value };
  who.traverse((o) => {
    if (!o.material?.vertexColors) return;
    o.material = o.material.clone();
    o.material.onBeforeCompile = (shader) => bodyAtRest(shader, rest);
  });
  return rest;
}

/** a logo printed on something: flat on the ground, or standing and facing +z. Its `rest.value` is
    how grey it is, from its own colours at 0 */
export function logoFace(parent, map, size, x, y, z, { standing = false, rest = 0 } = {}) {
  const ink = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = Object.assign(new THREE.Mesh(standing ? G.plane(size, size) : G.floorPlane(size, size), ink), { rest: { value: rest } });
  ink.onBeforeCompile = (shader) => logoAtRest(shader, m.rest);
  m.position.set(x, y, z);
  m.renderOrder = 3;
  parent.add(m);
  return m;
}

/** a company as a game piece: a white tile with its logo, on a base that shows how it went */
export function makeToken(parent, map, { s = 0.9 } = {}) {
  const root = group(parent);
  const base = mesh(G.block(s, 0.15, s, s * 0.27, 0.045, 7), M.soft(C.ink50, 0.6), root);
  const tile = mesh(G.block(s - 0.04, 0.13, s - 0.04, s * 0.25, 0.04, 7), M.soft(C.ink0, 0.55), root, 0, 0.13, 0);
  const logo = logoFace(root, map, s * 0.6, 0, 0.264, 0);
  return { root, h: 0.26, base, tile, logo };
}

/** a flag on its pole */
export function makeFlag(parent, color, { h = 0.95 } = {}) {
  const root = group(parent);
  const pole = group(root);
  mesh(G.cylinder(0.028, 0.034, h, 10), M.soft(C.plum, 0.5), pole);
  mesh(G.sphere(0.05, 12, 10), M.soft(C.ink0, 0.5), pole, 0, h + 0.02, 0);
  bake(pole);
  const cloth = group(root, 0, h - 0.2, 0);
  mesh(panel(0.48, 0.32, 0.07, 0.05, 0.015), M.soft(color, 0.6), cloth, 0.26, 0, -0.025);
  return { root, cloth };
}

/** a piece that changes colour, from one to the other; it gets a material of its own */
export function dye(piece) {
  const m = piece.material.clone();
  piece.material = m;
  const a = new THREE.Color();
  const b = new THREE.Color();
  return (from, to, k) => m.color.lerpColors(a.set(from), b.set(to), k);
}

/** the agent of every case: the base's robot */
export function agent(root, tex, at, knob = C.pink30, scale = 1.12) {
  const r = makeRobot({ knob, scale }, tex);
  root.add(r.root);
  return (t, { x = at[0], y = TOP, z = at[1], face = Math.PI / 4, look = Math.sin(t * 0.7) * 0.3 } = {}) => r.pose({ x, y, z, face, look, hover: 0.02 + 0.025 * Math.sin(t * 1.7), blink: blinks(t, 2) });
}

/** an envelope in the colour of your agents, its flap to the front, centred */
const FLAP = new THREE.Shape([new THREE.Vector2(-0.33, 0.2), new THREE.Vector2(0.33, 0.2), new THREE.Vector2(0, -0.07)]);
export function makeLetter(parent, seal = C.pink30) {
  const root = group(parent);
  mesh(panel(0.78, 0.5, 0.08, 0.08, 0.03), M.soft(TONE.blue.c30, 0.55), root, 0, 0, -0.04);
  const flap = mesh(new THREE.ExtrudeGeometry(FLAP, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.02, bevelSegments: 2 }), M.soft(C.ink0, 0.6), root, 0, 0, 0.042, false);
  flap.receiveShadow = false;
  const dot = mesh(G.sphere(0.075, 16, 12), M.soft(seal, 0.5), root, 0, -0.05, 0.065, false);
  dot.scale.z = 0.4;
  return root;
}

const words = new Map();
/** a word in the page's display face, standing and facing +z; `size` is its line, `x` its left edge */
export function word(parent, text, font, size, x, y, z, color = C.plum) {
  const key = `${text}:${color}`;
  if (!words.has(key)) {
    const k = 160;
    const cv = document.createElement("canvas");
    const g = cv.getContext("2d");
    const set = () => {
      g.font = `600 ${k * 0.9}px ${font}`;
      g.letterSpacing = `${-0.012 * k}px`;
    };
    set();
    cv.width = Math.ceil(g.measureText(text).width) + 8;
    cv.height = k;
    set();
    g.fillStyle = color;
    g.fillText(text, 2, k * 0.77);
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    words.set(key, { w: cv.width / k, mat: new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }) });
  }
  const { w, mat } = words.get(key);
  const m = new THREE.Mesh(G.plane(w * size, size), mat);
  m.position.set(x + (w * size) / 2, y, z);
  m.renderOrder = 3;
  parent.add(m);
  return m;
}
