// The warehouse itself: four layers that float one over the other, one for each kind of data, and
// run by themselves. A layer is an open frame with rails, and cells that glide on them. Ore comes
// in weightless at the left corner of its layer and becomes a cell; the four cells of one customer
// travel together, one under the other; at the front corner they line up, and a thread of energy
// links them; then each one goes into the stream (pipes.js), as one more strand of it.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, hash, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { Route } from "./pipes.js";
import { cluster, panel } from "./cast.js";

/** `n` rails each way, `p` apart, in a frame of half side `half`; the lowest layer floats at `y0` and
    the next ones `step` higher; `h`, `w` and `r` are the frame's bar and its corners */
export const STRATA = { n: 5, p: 1.04, half: 3.06, y0: 2.9, step: 1.94, h: 0.34, w: 0.36, r: 0.82, cell: 0.66 };
const PLATE = 0.68; // the height of a name plate
const PANE = 0.45; // how much the sheet of a layer covers what is under it
const FAR = 2; // how far the rails go on behind a layer

const BEAT = 2.4; // seconds between two moves
const MOVE = 0.9; // how long a move takes
const WAVE = 0.1; // a layer moves a little after the one over it
const HOLD = 1.5; // how long the layers stay in line
const FLIGHT = 4; // beats an ore takes to come up
const LOOSE = [[0.32, 0.14], [-0.26, 0.28], [0.28, -0.26], [-0.32, -0.12]]; // where each layer rests between two customers
const NEAR = 0.85; // how far in front of the thread a hand holds it
const ease = (k) => {
  const u = clamp(k);
  return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
};

/** a square ring with round corners */
function ringGeo(s, w, h, r, bevel) {
  const shape = G.roundedRectShape(s, s, r, 12);
  shape.holes.push(new THREE.Path(G.roundedRectShape(s - 2 * w, s - 2 * w, Math.max(0.12, r - w), 12).getPoints().reverse()));
  const g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 1 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return G.smooth(g);
}

/** at the back, the rails go on past the frame and fade */
function beyond(tone) {
  const pos = [];
  const col = [];
  const idx = [];
  const c = new THREE.Color(tone.c30);
  const edge = STRATA.half + 0.02;
  const t = 0.028;
  const y = STRATA.h - 0.05;
  const add = (x0, z0, x1, z1, wx, wz) => {
    const k = pos.length / 3;
    pos.push(x0 - wx, y, z0 - wz, x0 + wx, y, z0 + wz, x1 + wx, y, z1 + wz, x1 - wx, y, z1 - wz);
    for (const a of [0.9, 0.9, 0, 0]) col.push(c.r, c.g, c.b, a);
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  for (let k = 0; k < STRATA.n; k++) {
    const at = (k - (STRATA.n - 1) / 2) * STRATA.p;
    add(-edge, at, -edge - FAR, at, 0, t);
    add(at, -edge, at, -edge - FAR, t, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.renderOrder = 2.6;
  return m;
}

/** a word in the page's display face, on a clear ground: one unit high, `w` wide */
function wordFace(text, font, w) {
  const k = 256;
  const cv = document.createElement("canvas");
  cv.width = Math.round(w * k);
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

/** where a cell can be: column `a` from the left, row `b` from the back */
const { n, p } = STRATA;
const slot = (a, b) => [(a - (n - 1) / 2) * p, (b - (n - 1) / 2) * p];
/** the way of a customer: along the front edge, round the corner, to the stream */
const WAY = [...Array.from({ length: n }, (_, a) => [a, n - 1]), ...Array.from({ length: (n - 1) / 2 }, (_, k) => [n - 1, n - 2 - k])];
const CORNER = n - 1;
const OUT = WAY.length; // the step that takes it into the stream

/** the other cells: each beat a few of them glide to a free place next to them. The second half of
    the round plays the moves back, so the round ends as it starts */
function shuffle(seed, full, beats = 10) {
  const free = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (!WAY.some(([x, y]) => x === a && y === b)) free.push([a, b]);
  const open = (a, b) => free.some(([x, y]) => x === a && y === b);
  const order = free.map((s, k) => [hash(k + 1, seed), s]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const at = order.slice(0, full).map((s) => [...s]);
  const rounds = [at.map((s) => [...s])];
  let last = new Set();
  for (let k = 0; k < beats; k++) {
    const taken = new Set(at.map(String));
    const moved = new Set();
    const list = at.map((_, c) => [hash(c * 7 + k * 31, seed + 5), c]).sort((x, y) => x[0] - y[0]);
    for (const [, c] of list) {
      if (moved.size >= 3) break;
      if (last.has(c)) continue;
      const ways = [[1, 0], [0, 1], [-1, 0], [0, -1]].map((w, q) => [hash(q + c * 3 + k * 13, seed + 9), w]).sort((x, y) => x[0] - y[0]);
      for (const [, [da, db]] of ways) {
        const to = [at[c][0] + da, at[c][1] + db];
        if (!open(...to) || taken.has(String(to))) continue;
        at[c] = to; // the place it leaves stays taken until the next beat
        taken.add(String(to));
        moved.add(c);
        break;
      }
    }
    last = moved;
    rounds.push(at.map((s) => [...s]));
  }
  // the one that moves most, not too close to an edge
  const far = ([a, b]) => Math.abs(a - 1.2) + Math.abs(b - 1.4);
  const score = (c) => rounds.reduce((k, q, j) => k + (j && String(q[c]) !== String(rounds[j - 1][c]) ? 1 : 0) - 0.4 * far(q[c]), 0);
  const busy = at.map((_, c) => c).sort((x, y) => score(y) - score(x))[0];
  return { count: full, rounds, busy, at: (beat, c) => { const k = mod(beat, 2 * beats); return rounds[k <= beats ? k : 2 * beats - k][c]; } };
}

/**
 * `docks` is where the ore of each kind comes up from, [x, y, z]; `pad` the height of the ground
 * under the layers; `streamX` where the stream stands, at z = 0.
 */
export function buildStrata(root, kit, kinds, { font, docks, pad, streamX }) {
  const { half, y0, step, h, w, r, cell } = STRATA;
  const s = half * 2;
  const frame = ringGeo(s, w, h, r, 0.07);
  const sheet = new THREE.ShapeGeometry(G.roundedRectShape(s - 2 * w + 0.04, s - 2 * w + 0.04, Math.max(0.12, r - w), 12)).rotateX(-Math.PI / 2);
  const top = h + 0.01; // what a cell stands on
  const level = (i) => y0 + (kinds.length - 1 - i) * step;
  /** where a layer floats: it comes into line each time a customer gets to the corner, and lets go
      once the thread is there */
  const drift = (i, t) => {
    const u = mod((t - i * WAVE) / BEAT, 2) * BEAT;
    const loose = u < HOLD ? 1 - ease(u / MOVE) : ease((u - HOLD) / 1.1);
    const [a, b] = LOOSE[i];
    return [a * loose + 0.03 * Math.sin(t * 0.5 + i * 2.1), 0.05 * Math.sin(t * 0.8 + i * 1.25) + (1.5 - i) * 0.08 * loose, b * loose + 0.03 * Math.cos(t * 0.43 + i * 1.7)];
  };

  const layers = kinds.map(({ label, tone }, i) => {
    const g = group(root, 0, level(i), 0);
    mesh(frame, M.soft(tone.c30, 0.5), g);
    const glassy = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ color: tone.c20, roughness: 0.35, transparent: true, opacity: PANE, depthWrite: false }));
    glassy.position.y = h * 0.5;
    glassy.receiveShadow = true;
    glassy.renderOrder = 2.4 - i * 0.1; // from the bottom one up
    g.add(glassy);
    const len = s - 2 * w + 0.1;
    const rods = new THREE.InstancedMesh(G.block(len, 0.06, 0.07, 0.03, 0.02, 2, 1), M.soft(tone.c20, 0.5), n * 2);
    const m = new THREE.Matrix4();
    for (let k = 0; k < n; k++) {
      const at = (k - (n - 1) / 2) * p;
      rods.setMatrixAt(k, m.makeTranslation(0, h - 0.05, at));
      rods.setMatrixAt(n + k, m.makeRotationY(Math.PI / 2).setPosition(at, h - 0.05, 0));
    }
    rods.castShadow = rods.receiveShadow = true;
    g.add(rods);
    g.add(beyond(tone));
    // its name, on a plate that hangs on the lit side
    const size = PLATE * 0.86;
    const pw = PLATE * 4.2;
    const board = group(g, -half + 0.52 + pw / 2, h - PLATE / 2 + 0.07, half - 0.02);
    mesh(panel(pw, PLATE, 0.15, 0.14, 0.04), M.soft(tone.c30, 0.5), board);
    const word = new THREE.Mesh(G.plane(4.2 * size, size), new THREE.MeshBasicMaterial({ map: wordFace(label, font, 4.2), transparent: true, depthWrite: false, toneMapped: false }));
    word.position.set(4.2 * size * 0.5 - pw / 2 + 0.2, 0, 0.146);
    word.renderOrder = 3;
    board.add(word);
    return g;
  });

  // the cells: the customers on their way, and the ones that wait
  const riders = Math.ceil((OUT + 1) / 2) + 1;
  const rest = kinds.map((_, i) => shuffle(i * 17 + 3, i ? 9 : 10));
  const count = kinds.length * riders + rest.reduce((k, q) => k + q.count, 0);
  const cells = new THREE.InstancedMesh(G.block(cell, cell, cell, 0.16, 0.075, 6), M.soft("#ffffff", 0.45), count);
  cells.castShadow = cells.receiveShadow = true;
  cells.frustumCulled = false;
  root.add(cells);
  const shades = kinds.map(({ tone }) => [tone.c30, tone.c20, tone.c30, tone.c40].map((c) => new THREE.Color(c)));
  const hot = new THREE.Color(1.3, 1.26, 1.16); // brighter than white: it is lit

  // the ore on its way up
  const flights = kinds.map(({ tone }, i) => Array.from({ length: Math.ceil(FLIGHT / 2) + 1 }, (_, k) => cluster(root, tone, 0.52, k * 1.9 + i)));

  // the thread that links the four cells of a customer, down to the pad: a thin stream, in four
  // pieces so that it bends with the layers
  const ends = kinds.map((_, i) => level(i) + top + cell / 2);
  const from = ends.map((y) => ends[0] - y - 0.01);
  const threads = Array.from({ length: 3 }, () =>
    ends.map((y, i) => {
      const len = y - (i < ends.length - 1 ? ends[i + 1] : pad);
      const g = group(root);
      kit.pipe(g, new Route([[0, 0, 0], [0, -len, 0]]), { r: 0.1, full: 0.95, bare: true, swell: 0.014, twist: 0.5, gap: 0.1, shift: ends[0] - y, from });
      return { g, len };
    }),
  );

  /** the way up of an ore: from its dock, round the left of the layers, in at the corner */
  const climb = (i, e, [dx, dy, dz]) => {
    const f = clamp(e);
    const curve = (a, b, c) => (1 - f) ** 2 * a + 2 * (1 - f) * f * b + f * f * c;
    const [ox, oy, oz] = docks[i];
    const [sx, sz] = slot(0, n - 1);
    const y = level(i) + dy + top + 0.3;
    return [curve(ox, -half - 1.6, sx + dx), curve(oy, y + 0.7, y), curve(oz, half + 1.6, sz + dz)];
  };

  const m4 = new THREE.Matrix4();
  const tint = new THREE.Color();
  const way = new THREE.Vector3();
  const DOWN = new THREE.Vector3(0, -1, 0);
  function draw(t) {
    let k = 0;
    const put = (x, y, z, size, color) => {
      m4.makeScale(size, size, size).setPosition(x, y + (cell * (1 - size)) / 2, z);
      cells.setMatrixAt(k, m4);
      cells.setColorAt(k, color);
      k++;
    };
    const off = kinds.map((_, i) => drift(i, t));
    kinds.forEach((_, i) => {
      const [dx, dy, dz] = off[i];
      layers[i].position.set(dx, level(i) + dy, dz);
      const y = level(i) + dy + top;
      const beat = (t - i * WAVE) / BEAT;
      // the customers: one every second beat
      const first = Math.floor(beat / 2);
      for (let q = 0; q < riders; q++) {
        const u = beat - 2 * (first - q);
        const step = Math.floor(u);
        const go = ease(((u - step) * BEAT) / MOVE);
        let [x, z] = slot(...WAY[Math.min(step, OUT - 1)]);
        let size = 1;
        if (step > 0 && step < OUT) {
          const [x0, z0] = slot(...WAY[step - 1]);
          x = lerp(x0, x, go);
          z = lerp(z0, z, go);
        } else if (step === 0) {
          size = ease((u * BEAT - 0.1) / 0.45); // the ore has just come in
        } else if (step >= OUT) {
          const out = clamp((u - OUT) * BEAT / 1.1);
          x = lerp(x, streamX - dx, ease(out));
          size = step > OUT ? 0 : 1 - ease((out - 0.45) / 0.5);
        }
        const lit = step < CORNER ? 0 : step > CORNER ? 1 : ease(((u - step) * BEAT - MOVE - (kinds.length - 1 - i) * WAVE) / 0.45);
        tint.copy(shades[i][(first - q) & 1]).lerp(hot, 0.86 * lit);
        put(x + dx, y, z + dz, Math.max(size, 1e-4), tint);
      }
      // the others move while the customers rest
      const b = beat + 0.5;
      const now = Math.floor(b);
      const go = ease(((b - now) * BEAT) / MOVE);
      for (let c = 0; c < rest[i].count; c++) {
        const [x0, z0] = slot(...rest[i].at(now, c));
        const [x1, z1] = slot(...rest[i].at(now + 1, c));
        put(lerp(x0, x1, go) + dx, y, lerp(z0, z1, go) + dz, 1, shades[i][Math.floor(hash(c, i + 40) * 3.4)]);
      }
      // the ore
      for (let q = 0; q < flights[i].length; q++) {
        const j = first + q; // the customer it belongs to
        const g = flights[i][mod(j, flights[i].length)];
        const e = 1 - (2 * j - beat) / FLIGHT; // 0 at the dock, 1 when it lands
        g.visible = e > 0;
        if (!g.visible) continue;
        g.position.set(...climb(i, e, off[i]));
        g.rotation.set(0.35 * Math.sin(t * 0.7 + j), t * 0.5 + j * 2, 0.3 * Math.cos(t * 0.6 + j * 1.4));
        g.scale.setScalar(Math.max(e > 1 ? 1 - ease(((e - 1) * FLIGHT * BEAT) / 0.4) : ease(e / 0.07), 1e-3));
      }
    });
    while (k < count) put(0, -50, 0, 1e-4, hot);
    cells.instanceMatrix.needsUpdate = true;
    cells.instanceColor.needsUpdate = true;
    // the threads: from the corner on, for as long as the four cells are in the layers
    const beat = (t - (kinds.length - 1) * WAVE) / BEAT;
    const first = Math.floor(beat / 2);
    threads.forEach((thread, q) => {
      const u = beat - 2 * (first - 1 - q);
      const step = Math.floor(u);
      const since = (u - step) * BEAT;
      const on = step < CORNER || step > OUT ? 0 : step === CORNER ? ease((since - MOVE) / 0.3) : step === OUT ? 1 - ease(since / 0.35) : 1;
      const at = (i) => {
        // each cell moves with its own layer
        const v = (t - i * WAVE) / BEAT - 2 * (first - 1 - q);
        const n1 = Math.min(Math.floor(v), OUT - 1);
        const [x1, z1] = slot(...WAY[n1]);
        const [x0, z0] = n1 > 0 ? slot(...WAY[n1 - 1]) : [x1, z1];
        const go = v >= OUT ? 1 : ease(((v - n1) * BEAT) / MOVE);
        return [lerp(x0, x1, go) + off[i][0], ends[i] + off[i][1], lerp(z0, z1, go) + off[i][2]];
      };
      thread.forEach(({ g, len }, i) => {
        g.visible = on > 0.01;
        if (!g.visible) return;
        const a = at(i);
        const b = i < thread.length - 1 ? at(i + 1) : [a[0] - off[i][0], pad, a[2] - off[i][2]];
        way.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        g.position.set(...a);
        g.scale.set(on, way.length() / len, on);
        g.quaternion.setFromUnitVectors(DOWN, way.normalize());
      });
    });
    return off;
  }
  /** how much the customer at the corner is linked: 0 to 1 */
  const linked = (t) => {
    const u = mod((t - (kinds.length - 1) * WAVE) / BEAT, 2) * BEAT;
    return u < BEAT ? ease((u - MOVE + 0.3) / 0.45) : 1 - ease((u - BEAT) / 0.7);
  };
  /** the thread at the corner, over the cell of the third layer, for a hand: brought forward along
      the view, so that the frame in front does not hide it */
  const threadAt = (t) => {
    const [x, z] = slot(...WAY[CORNER]);
    const [dx, dy, dz] = drift(2, t);
    return [x + dx + NEAR, level(2) + dy + top + cell + 0.14 + NEAR, z + dz + NEAR];
  };
  /** the left corner of the top layer, where a line is tied */
  const cornerAt = (t) => {
    const [dx, dy, dz] = drift(0, t);
    return [-half + 0.3 + dx, level(0) + h * 0.7 + dy, half - 0.3 + dz];
  };
  /** the middle of one cell of the top layer, at the back: an operator is at it */
  const pushed = rest[0].busy;
  const cellAt = (t) => {
    const b = t / BEAT + 0.5;
    const now = Math.floor(b);
    const go = ease(((b - now) * BEAT) / MOVE);
    const [x0, z0] = slot(...rest[0].at(now, pushed));
    const [x1, z1] = slot(...rest[0].at(now + 1, pushed));
    const [dx, dy, dz] = drift(0, t);
    return [lerp(x0, x1, go) + dx, level(0) + dy + top + cell / 2, lerp(z0, z1, go) + dz];
  };
  /** the ore of kind `i` that lands at `beat` (even), at time t */
  const oreAt = (i, t, landing) => climb(i, 1 - (landing - (t - i * WAVE) / BEAT) / FLIGHT, drift(i, t));
  return { draw, level, half, linked, threadAt, cornerAt, cellAt, oreAt, beat: BEAT, flight: FLIGHT, top: level(0) + h };
}
