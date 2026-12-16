// What the use cases share. Each one is a close-up of an outpost of the base (base/base.js):
// the same pad, the same pipe coming in with the energy, one of your agents at work, and one
// machine that does the job.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, makeRobot, panel } from "../base/cast.js";
import { PIPE, Route, pipeKit } from "../base/pipes.js";
import { createStage } from "../base/stage.js";

export const TONES = [TONE.yellow, TONE.pink, TONE.purple, TONE.green];
export const PAD = { s: 8.6, h: 0.42, r: 1.3 };
/** where things stand */
export const TOP = PAD.h + 0.03;

export const smooth = (u) => {
  const k = clamp(u);
  return k * k * (3 - 2 * k);
};
export const out3 = (u) => 1 - (1 - clamp(u)) ** 3;
/** 0 to 1 from `a` to `b` */
export const span = (t, a, b) => clamp((t - a) / (b - a));
/** a piece comes in: it grows to its size and stops there */
export const pop = out3;
export const blinks = (t, i = 0, every = 3.8) => {
  const k = clamp((mod(t + i * 1.13, every) - (every - 0.2)) / 0.2);
  return k <= 0 || k >= 1 ? 0 : Math.sin(Math.PI * k);
};

/** the pad, its pipe and the picture: every use case is framed the same */
export function openCase(container, { still, pixel, tone, feed = 2.15, top = 5.1 }) {
  const stage = createStage(container, { still, pixel, span: 9.5, shadow: 1024, ground: 0 });
  const { root, tex } = stage;
  const s = PAD.s;
  softShadow(root, tex.slab, 0.2, 0.14, s + 1.7, s + 1.7, 0.27, 0.005);
  mesh(G.block(s, PAD.h, s, PAD.r, 0.12, 18), M.soft(C.ink10, 0.62), root);
  mesh(G.block(s - 0.52, 0.06, s - 0.52, PAD.r - 0.24, 0.022, 16), M.soft(tone.c10, 0.7), root, 0, PAD.h - 0.03, 0);

  const clock = { value: 0 };
  const kit = pipeKit(TONES, clock);
  // the pipe comes up from the ground and goes down into the pad, so nothing is cut by the picture
  const foot = -s / 2 + 0.72;
  const up = foot - 2.15;
  const high = PAD.h + 1.5;
  const route = new Route([[up, 0.02, feed], [up, high, feed], [foot, high, feed], [foot, PAD.h, feed]], 0.8);
  kit.pipe(root, route);
  const run = kit.sparks(root, route);
  softShadow(root, tex.blob, up, feed, 2.1, 2.1, 0.3, 0.008);
  [
    [up, 0],
    [foot, PAD.h],
  ].forEach(([x, h]) => {
    mesh(G.puck(PIPE.r + 0.2, 0.2, 0.07, 48), M.soft(C.ink10, 0.55), root, x, h, feed);
    mesh(G.puck(PIPE.r + 0.12, 0.22, 0.06, 48), M.soft(TONE.blue.c30, 0.5), root, x, h + 0.14, feed);
  });

  const k = s / 2;
  // `top` is how high the picture goes, in units on the screen over the middle of the pad
  stage.frame([[-k, 0, k], [k, 0, -k], [k, -0.5, k], [0, top / 0.8165, 0]], { axis: [0, 0, 0], pad: 1.04 });
  return {
    ...stage,
    kit,
    /** what moves in every case; call it first */
    tick(t) {
      clock.value = t;
      run(t);
    },
  };
}

/** the round stage in the middle of a pad, with the stream running round it */
export function roundStage(root, kit, r, h = 0.26, color = C.ink10) {
  mesh(G.puck(r, h, 0.07, 88), M.soft(color, 0.55), root, 0, TOP, 0);
  kit.ring(group(root, 0, TOP + h * 0.5, 0), r, 0.1);
  return TOP + h;
}

/* ── companies ── */

const load = (src) =>
  new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => fail(new Error(`no logo at ${src}`));
    img.src = src;
  });

/** the logos, each as a texture: its own colours, and a grey one for a company at rest */
export async function loadLogos(list) {
  const px = 256;
  const entries = await Promise.all(
    Object.entries(list).map(async ([name, src]) => {
      const img = await load(src);
      const w = img.naturalWidth || 1;
      const h = img.naturalHeight || 1;
      const k = (px * 0.94) / Math.max(w, h);
      const draw = () => {
        const c = document.createElement("canvas");
        c.width = px;
        c.height = px;
        c.getContext("2d").drawImage(img, (px - w * k) / 2, (px - h * k) / 2, w * k, h * k);
        return c;
      };
      const own = draw();
      const grey = draw();
      const g = grey.getContext("2d");
      const d = g.getImageData(0, 0, px, px);
      for (let i = 0; i < d.data.length; i += 4) {
        const l = (0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2]) / 255;
        // from the palette's grey-mauve to nearly white
        d.data[i] = 128 + 116 * l;
        d.data[i + 1] = 106 + 134 * l;
        d.data[i + 2] = 121 + 122 * l;
      }
      g.putImageData(d, 0, 0);
      const tex = (c) => {
        const q = new THREE.CanvasTexture(c);
        q.colorSpace = THREE.SRGBColorSpace;
        q.anisotropy = 8;
        return q;
      };
      return [name, { own: tex(own), grey: tex(grey) }];
    }),
  );
  return Object.fromEntries(entries);
}

const faces = new Map();
/** a logo printed on something: flat on the ground, or standing and facing +z */
export function logoFace(parent, map, size, x, y, z, { standing = false } = {}) {
  if (!faces.has(map)) faces.set(map, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const m = new THREE.Mesh(standing ? G.plane(size, size) : G.floorPlane(size, size), faces.get(map));
  m.position.set(x, y, z);
  m.renderOrder = 3;
  parent.add(m);
  return m;
}

/** a company as a game piece: a white tile with its logo, on a base that shows how it went */
export function makeToken(parent, logo, { s = 0.9 } = {}) {
  const root = group(parent);
  const base = mesh(G.block(s, 0.15, s, s * 0.27, 0.045, 7), M.soft(C.ink50, 0.6), root);
  mesh(G.block(s - 0.04, 0.13, s - 0.04, s * 0.25, 0.04, 7), M.soft(C.ink0, 0.55), root, 0, 0.13, 0);
  const own = logoFace(root, logo.own, s * 0.6, 0, 0.264, 0);
  const grey = logoFace(root, logo.grey, s * 0.6, 0, 0.264, 0);
  grey.visible = false;
  return {
    root,
    h: 0.26,
    /** `tone` of its base, or null for a company with no news; `rest` greys the logo */
    set(tone, rest = false) {
      base.material = M.soft(tone || C.ink50, 0.6);
      own.visible = !rest;
      grey.visible = rest;
    },
  };
}

/** a flag on its pole */
export function makeFlag(parent, color, { h = 0.95 } = {}) {
  const root = group(parent);
  mesh(G.cylinder(0.028, 0.034, h, 10), M.soft(C.plum, 0.5), root);
  mesh(G.sphere(0.05, 12, 10), M.soft(C.ink0, 0.5), root, 0, h + 0.02, 0);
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

/** an envelope, its flap to the front, centred */
const FLAP = new THREE.Shape([new THREE.Vector2(-0.33, 0.2), new THREE.Vector2(0.33, 0.2), new THREE.Vector2(0, -0.07)]);
export function makeLetter(parent, seal = C.pink30) {
  const root = group(parent);
  mesh(panel(0.78, 0.5, 0.08, 0.08, 0.03), M.soft(C.ink0, 0.6), root, 0, 0, -0.04);
  const flap = mesh(new THREE.ExtrudeGeometry(FLAP, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.02, bevelSegments: 2 }), M.soft(C.ink40, 0.7), root, 0, 0, 0.042, false);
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
