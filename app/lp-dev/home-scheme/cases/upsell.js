// Upsell machine. Each customer is a building and its lit windows are its seats. When every seat
// is taken and people wait at the door, your agent pulls the lever: the building gets a floor.
// Buildings only grow: three houses become three towers, then the next three customers are there.

import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, makePerson, panel, pixelText } from "../base/cast.js";
import { AZ, EL } from "../base/stage.js";
import { TOP, agent, blinks, loadLogos, logoFace, openCase, out3, pop, smooth, span } from "./kit.js";

const DEG = Math.PI / 180;
const F = { s: 1.72, h: 0.82, r: 0.4 };
const STEP = 3.6; // seconds between two floors
const MORE = 3; // floors each one gets
const GAP = 1.15; // how high the roof jumps
const PLOTS = [
  // where it stands, and where its people come from
  { x: -0.75, z: 2.5, tone: TONE.yellow, co: ["Notion", "Loom"], from: [2.6, 3.72] },
  { x: 0.95, z: 0.8, tone: TONE.pink, co: ["Linear", "Miro"], from: [3.3, 3.1] },
  { x: 2.65, z: -0.9, tone: TONE.purple, co: ["Figma", "Framer"], from: [3.3, 3.1] },
];
const PANES = [-0.42, 0, 0.42];
const WORK = PLOTS.length * MORE; // steps with a floor to add, then one of rest
const LOOP = (WORK + 1) * STEP;
const LEAD = 1.85; // the next customers are there before their first people come
const round = (t) => Math.floor((t + LEAD) / LOOP);

function makeFloor(parent, tone, ground) {
  const g = group(parent);
  mesh(G.block(F.s, F.h - 0.06, F.s, F.r, 0.07, 12), M.soft(tone.c30, 0.55), g);
  mesh(G.block(F.s + 0.1, 0.1, F.s + 0.1, F.r + 0.05, 0.04, 12), M.soft(C.ink10, 0.55), g, 0, F.h - 0.09, 0);
  const panes = [];
  [0, 1].forEach((side) => {
    const wall = group(g);
    wall.rotation.y = side * 90 * DEG;
    PANES.forEach((x, k) => {
      if (ground && side === 0 && k === 1) return;
      panes.push(mesh(panel(0.3, 0.42, 0.09, 0.05, 0.015), M.glow(C.plum), wall, x, F.h * 0.5 - 0.03, F.s / 2 - 0.02, false));
    });
    if (ground && side === 0) mesh(panel(0.42, 0.58, 0.17, 0.05, 0.015), M.soft(C.plum, 0.5), wall, 0, 0.3, F.s / 2 - 0.02);
  });
  return { g, panes };
}

export async function createUpsell(container, { logos, still, time, pixel } = {}) {
  const art = await loadLogos(Object.fromEntries(PLOTS.flatMap((p) => p.co).map((n) => [n, logos[n]])));
  const stage = openCase(container, { still, pixel, tone: TONE.green });
  const { root, tex } = stage;

  const plots = PLOTS.map((p, i) => {
    softShadow(root, tex.rect, p.x + 0.08, p.z + 0.04, F.s + 0.8, F.s + 0.8, 0.26, TOP + 0.012);
    const floors = Array.from({ length: MORE + 1 }, (_, k) => makeFloor(root, p.tone, k === 0));
    const roof = group(root);
    mesh(G.block(F.s - 0.2, 0.16, F.s - 0.2, F.r - 0.06, 0.06, 10), M.soft(C.ink0, 0.5), roof);
    const marks = p.co.map((n) => logoFace(roof, art[n].own, 1.02, 0, 0.165, 0));
    return { ...p, i, floors, roof, marks };
  });

  // the lever, and your agent behind it
  const desk = group(root, 3.5, TOP, -2.55);
  mesh(G.block(0.66, 0.3, 0.66, 0.18, 0.06, 8), M.soft(C.ink0, 0.5), desk);
  mesh(G.block(0.14, 0.02, 0.44, 0.06, 0.008, 5), M.soft(C.plum, 0.6), desk, 0, 0.296, 0, false);
  const stick = group(desk, 0, 0.24, 0);
  mesh(G.cylinder(0.05, 0.06, 0.62, 14), M.soft(C.ink60, 0.5), stick);
  mesh(G.sphere(0.16, 22, 16), M.soft(TONE.blue.c30, 0.4), stick, 0, 0.68, 0);
  const robot = agent(root, tex, [3.36, -3.55], C.green20);

  // two groups of three, who take turns
  const crews = [0, 1].map((c) =>
    [0, 1, 2].map((k) => {
      const m = makePerson({ tone: TONE.blue, scale: 0.6, az: AZ }, tex);
      root.add(m.root);
      return { ...m, k, seed: c * 3 + k };
    }),
  );
  /** one of them, `u` seconds after the building is full */
  function queue(p, { pose, k, seed, root: g }, u, t) {
    const z = p.z + F.s / 2 + 0.46;
    const spot = [p.x - 0.12 + k * 0.66, z];
    const door = [p.x, p.z + F.s / 2 - 0.1];
    const come = span(u, -1.5 + k * 0.16, -0.2 + k * 0.16);
    const go = span(u, 2.0 + k * 0.3, 2.5 + k * 0.3);
    const [a, b, w] = go > 0 ? [spot, door, go] : [[p.from[0] + k * 0.3, p.from[1] - k * 0.1], spot, smooth(come)];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1;
    const waits = come >= 1 && go <= 0;
    const size = Math.min(pop(span(u, -1.6 + k * 0.16, -1.3 + k * 0.16)), 1 - smooth(span(go, 0.6, 1)));
    // while they wait they look at the door, and hop
    const turn = waits ? [-0.55, -0.83] : [dx / len, dz / len];
    pose({ x: lerp(a[0], b[0], w), y: TOP, z: lerp(a[1], b[1], w), dir: turn, beat: waits ? (t + k * 0.37) * 4.4 : w * len * 5.2, blink: blinks(t, seed), show: size > 0.02 });
    g.scale.setScalar(0.6 * Math.max(size, 0.01));
  }
  const plus = pixelText("+1", 0.13, TONE.green.c40);
  plus.rotation.set(-EL, AZ, 0, "YXZ");
  root.add(plus);

  const LIT = M.glow(C.yellow10);
  const DARK = M.glow("#5b2a55");
  let shown = [];
  function draw(t) {
    stage.tick(t);
    const turn = round(t);
    const v = t - turn * LOOP; // from -LEAD on
    const step = Math.floor(v / STEP);
    const works = step >= 0 && step < WORK;
    const pull = mod(v, STEP);
    stick.rotation.x = lerp(-32, 34, works ? smooth(span(pull, 0.85, 1.1)) - smooth(span(pull, 1.7, 2.3)) : 0) * DEG;
    for (const p of plots) {
      // the floors it got so far, and the seconds since it was full the last time
      const got = clamp(Math.floor((v - p.i * STEP) / (PLOTS.length * STEP)) + 1, 0, MORE);
      const u = got ? v - (p.i + (got - 1) * PLOTS.length) * STEP : -1;
      const base = Math.max(got, 1); // floors before the last one
      // full: the roof jumps, a floor opens under it, and both come down
      const jump = u < 1.45 ? out3(span(u, 1.05, 1.45)) : 1 - span(u, 1.62, 1.9) ** 2;
      const made = pop(span(u, 1.2, 1.5));
      p.floors.forEach(({ g, panes }, k) => {
        const fresh = got > 0 && k === base;
        const size = fresh ? Math.max(made, 0.01) : 1;
        g.visible = k < base || (fresh && size > 0.02);
        g.position.set(p.x, TOP + k * F.h + (fresh ? jump * GAP : 0), p.z);
        g.scale.setScalar(size);
        // a new floor fills up, seat by seat
        panes.forEach((m, n) => (m.material = !fresh || u > 2.45 + n * 0.14 ? LIT : DARK));
      });
      p.high = (base + made) * F.h + jump * GAP;
      p.roof.position.set(p.x, TOP + p.high - 0.02, p.z);
      p.marks.forEach((m, k) => (m.visible = k === mod(turn, 2)));
    }
    // what happened there, then what it became: one building at a time
    const by = plots[works ? step % PLOTS.length : 1];
    const now = works
      ? [
          [`up-full-${mod(turn, 2)}-${step}`, Math.min(span(pull, 0.1, 0.35), 1 - span(pull, 1.8, 2.0))],
          [`up-more-${step}`, Math.min(span(pull, 2.1, 2.35), 1 - span(pull, STEP - 0.2, STEP))],
        ]
      : [];
    for (const [id] of shown) if (!now.some(([n]) => n === id)) stage.tag(id, 0, 0, 0, 0);
    for (const [id, on] of now) stage.tag(id, by.x, TOP + by.high + 0.5, by.z, on);
    shown = now;
    // who waits, and where: each group comes while the other goes in
    crews.forEach((crew, c) => {
      const n = Math.floor((t + 1.6) / STEP);
      const mine = mod(n, 2) === c ? n : n - 1;
      const at = mod(mine, WORK + 1);
      crew.forEach((m) => queue(plots[at % PLOTS.length], m, at < WORK ? t - mine * STEP : -9, t));
    });
    const q = span(pull - 1.5, 0, 1.3);
    plus.visible = works && q > 0 && q < 1;
    plus.position.set(by.x + 1.5, by.roof.position.y - 0.5 + 0.5 * out3(q), by.z - 0.9);
    plus.scale.setScalar(Math.max(0.01, Math.min(span(q, 0, 0.14), 1 - span(q, 0.8, 1))));
    // it turns to the building of the moment
    const was = works ? (step ? (step - 1) % PLOTS.length : 1) : step < 0 ? 1 : PLOTS.length - 1;
    const face = lerp(was, by.i, smooth(span(pull, 0, 0.5)));
    robot(t, { face: 4 * DEG, look: -0.5 + 0.22 * face + 0.06 * Math.sin(t * 0.9) });
  }
  return stage.play(draw, () => ({}), time, round);
}
