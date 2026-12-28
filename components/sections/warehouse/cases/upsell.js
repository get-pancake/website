// Upsell machine. Each customer is a building and its lit windows are its people. When it is full
// and more of them wait at the door, your agent pulls the lever: the building gets a floor.
// Buildings only grow: three houses become three towers, then the next three customers are there.

import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE, makePerson, panel } from "../base/cast.js";
import { AZ } from "../base/view.js";
import { veer } from "../base/time.js";
import { TOP, agent, blinks, dye, lap, logoFace, openCase, pop, smooth, soft, span } from "./kit.js";

const DEG = Math.PI / 180;
const F = { s: 1.72, h: 0.82, r: 0.4 };
const STEP = 6; // seconds between two floors
const MORE = 3; // floors each one gets
const GAP = 1.15; // how high the roof jumps
const PLOTS = [
  // where it stands, and where its people come from
  { x: -0.75, z: 2.5, tone: TONE.yellow, co: ["Airbnb", "Shopify"], from: [2.6, 3.72] },
  { x: 0.95, z: 0.8, tone: TONE.pink, co: ["Dropbox", "Spotify"], from: [3.3, 3.1] },
  { x: 2.65, z: -0.9, tone: TONE.purple, co: ["Discord", "Figma"], from: [3.3, 3.1] },
];
/** what a building is on, by its floors: the name at its foot (Case.tsx has the same ones) */
const PLANS = ["Starter", "Team", "Business", "Enterprise"];
const PANES = [-0.42, 0, 0.42];
const WAIT = Math.atan2(-0.55, -0.83); // which way they look in the line
const WORK = PLOTS.length * MORE; // steps with a floor to add, then one of rest
const LOOP = (WORK + 1) * STEP;
const LEAD = 1.85; // the next customers are there before their first people come
const round = (t) => Math.floor((t + LEAD) / LOOP);
const [LIT, DARK] = [C.yellow10, "#5b2a55"];

/** a floor: its walls, its windows with everybody in, and for a new one each window on its own */
function makeFloor(parent, tone, ground) {
  const g = group(parent);
  const walls = group(g);
  const lit = group(g);
  const fresh = group(g);
  mesh(G.block(F.s, F.h - 0.06, F.s, F.r, 0.07, 12), M.soft(tone.c30, 0.55), walls);
  mesh(G.block(F.s + 0.1, 0.1, F.s + 0.1, F.r + 0.05, 0.04, 12), M.soft(C.ink10, 0.55), walls, 0, F.h - 0.09, 0);
  const panes = [];
  [0, 1].forEach((side) => {
    const on = (parent, geo, mat, x, y, cast) => {
      const wall = group(parent);
      wall.rotation.y = side * 90 * DEG;
      return mesh(geo, mat, wall, x, y, F.s / 2 - 0.02, cast);
    };
    PANES.forEach((x, k) => {
      if (ground && side === 0 && k === 1) return;
      const pane = (parent) => on(parent, panel(0.3, 0.42, 0.09, 0.05, 0.015), M.glow(LIT), x, F.h * 0.5 - 0.03, false);
      pane(lit);
      if (!ground) panes.push(dye(pane(fresh)));
    });
    if (ground && side === 0) on(walls, panel(0.42, 0.58, 0.17, 0.05, 0.015), M.soft(C.plum, 0.55), 0, 0.3);
  });
  bake(walls);
  bake(lit);
  return { g, lit, fresh, panes };
}

export async function createUpsell(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.green });
  const { root, tex, breath } = stage;
  const art = await stage.art(PLOTS.flatMap((p) => p.co));

  const plots = [];
  for (const [i, p] of PLOTS.entries()) {
    const floors = Array.from({ length: MORE + 1 }, (_, k) => makeFloor(root, p.tone, k === 0));
    const roof = group(root);
    mesh(G.block(F.s - 0.2, 0.16, F.s - 0.2, F.r - 0.06, 0.06, 10), M.soft(C.ink0, 0.5), roof);
    const marks = p.co.map((n) => logoFace(roof, art[n], 1.02, 0, 0.165, 0));
    plots.push({ ...p, i, floors, roof, marks });
    await breath();
  }

  // the lever, and your agent behind it
  await stage.fixed((g) => {
    PLOTS.forEach((p) => softShadow(g, tex.rect, p.x + 0.08, p.z + 0.04, F.s + 0.8, F.s + 0.8, 0.26, TOP + 0.012));
    mesh(G.block(0.66, 0.3, 0.66, 0.18, 0.06, 8), M.soft(C.ink0, 0.5), g, 3.5, TOP, -2.55);
    mesh(G.block(0.14, 0.02, 0.44, 0.06, 0.008, 5), M.soft(C.plum, 0.5), g, 3.5, TOP + 0.296, -2.55);
  });
  const stick = group(root, 3.5, TOP + 0.24, -2.55);
  mesh(G.cylinder(0.05, 0.06, 0.62, 14), M.soft(C.ink60, 0.45), stick);
  mesh(G.sphere(0.16, 22, 16), M.soft(TONE.blue.c30, 0.45), stick, 0, 0.68, 0);
  bake(stick);
  const robot = agent(root, tex, [3.36, -3.55], C.green20);

  // two groups of three, who take turns
  const crews = [0, 1].map((c) =>
    [0, 1, 2].map((k) => {
      const m = makePerson({ scale: 0.6, az: AZ }, tex);
      root.add(m.root);
      return { ...m, k, seed: c * 3 + k };
    }),
  );
  const way = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  /** one of them, `u` seconds after the building is full: it comes, it waits at the door, it goes in */
  function queue(p, { pose, k, seed, root: g }, u, t) {
    const from = [p.from[0] + k * 0.3, p.from[1] - k * 0.1];
    const spot = [p.x - 0.12 + k * 0.66, p.z + F.s / 2 + 0.46];
    const door = [p.x, p.z + F.s / 2 - 0.1];
    const there = 0.95 + k * 0.16;
    const off = 3.35 + k * 0.3;
    const [c, d] = [span(u, there - 1.05, there), span(u, off, off + 0.6)];
    const [come, go] = [smooth(c), smooth(d)];
    const [a, b, w] = d > 0 ? [spot, door, go] : [from, spot, come];
    const size = Math.min(pop(span(u, there - 1.1, there - 0.8)), 1 - soft(d, 0.45, 0.9));
    // while it waits it looks at the door, and hops
    const waits = soft(u, there - 0.1, there + 0.2) * (1 - soft(u, off - 0.35, off));
    const face = veer(veer(way(from, spot), WAIT, soft(u, there - 0.3, there + 0.15)), way(spot, door), soft(u, off - 0.35, off + 0.1));
    pose({
      x: lerp(a[0], b[0], w),
      y: TOP,
      z: lerp(a[1], b[1], w),
      face,
      beat: (come * far(from, spot) + go * far(spot, door)) * 5.2,
      stride: 4 * (c * (1 - c) + d * (1 - d)),
      hop: waits * Math.sin((t + k * 0.37) * 4.4) ** 2,
      blink: blinks(t, seed),
      show: size > 0.02,
    });
    g.scale.setScalar(0.6 * Math.max(size, 0.01));
  }
  await breath();

  let shown = [];
  function draw(t) {
    stage.tick(t);
    const turn = round(t);
    const v = t - turn * LOOP; // from -LEAD on
    const [step, pull] = lap(v, STEP);
    const works = step >= 0 && step < WORK;
    stick.rotation.x = lerp(-32, 34, works ? smooth(span(pull, 2.35, 2.6)) - smooth(span(pull, 3.3, 3.9)) : 0) * DEG;
    for (const p of plots) {
      // the floors it got so far, and the seconds since it was full the last time
      const got = clamp(Math.floor((v - p.i * STEP) / (PLOTS.length * STEP)) + 1, 0, MORE);
      const u = got ? v - (p.i + (got - 1) * PLOTS.length) * STEP : -1;
      const base = Math.max(got, 1); // floors before the last one
      // full: the roof goes up, a floor opens under it, and both come down
      const jump = soft(u, 2.5, 2.95) * (1 - soft(u, 3.1, 3.6));
      const made = pop(span(u, 2.7, 3));
      p.floors.forEach(({ g, lit, fresh, panes }, k) => {
        const last = got > 0 && k === base;
        const size = last ? Math.max(made, 0.01) : 1;
        g.visible = k < base || (last && size > 0.02);
        g.position.set(p.x, TOP + k * F.h + (last ? jump * GAP : 0), p.z);
        g.scale.setScalar(size);
        // a new floor fills up, window by window
        lit.visible = !last;
        fresh.visible = last;
        if (last) panes.forEach((glow, n) => glow(DARK, LIT, soft(u, 3.85 + n * 0.14, 4.1 + n * 0.14)));
      });
      p.high = (base + made) * F.h + jump * GAP;
      p.roof.position.set(p.x, TOP + p.high - 0.02, p.z);
      p.marks.forEach((m, k) => (m.visible = k === mod(turn, 2)));
      stage.say(`up-plan-${p.i}`, PLANS[base - 1 + (made > 0.5 ? 1 : 0)]);
      stage.tag(`up-plan-${p.i}`, p.x + F.s / 2, TOP + 0.24, p.z - 0.04);
    }
    // what happened there, what your agent does, what it became: one building at a time. The last building is as
    // high as what your agent says beside it: on a small picture they take turns
    const by = plots[works ? step % PLOTS.length : 1];
    const [saw, says] = by.i === 2 && stage.small() ? [[0.1, 2], [2, 3.75]] : [[0.75, 2.95], [1.5, 3.75]];
    const shows = ([from, to]) => Math.min(span(pull, from, from + 0.25), 1 - span(pull, to - 0.2, to));
    const now = works
      ? [
          [`up-full-${mod(turn, 2)}-${step}`, shows(saw)],
          [`up-more-${step}`, shows([3.75, STEP])],
        ]
      : [];
    for (const [id] of shown) if (!now.some(([n]) => n === id)) stage.tag(id, 0, 0, 0, 0);
    for (const [id, on] of now) stage.tag(id, by.x, TOP + by.high + 0.5, by.z, on);
    shown = now;
    stage.tag("agent", 3.36 + 1, TOP, -3.55 + 1);
    stage.tag("up-agent", 3.36, TOP + 1.9, -3.55, works ? shows(says) : 0);
    // who waits, and where: each group comes while the other goes in
    crews.forEach((crew, c) => {
      const n = Math.floor((t + 1.6) / STEP);
      const mine = mod(n, 2) === c ? n : n - 1;
      const at = mod(mine, WORK + 1);
      crew.forEach((m) => queue(plots[at % PLOTS.length], m, at < WORK ? t - mine * STEP : -9, t));
    });
    // it turns to the building of the moment
    const was = works ? (step ? (step - 1) % PLOTS.length : 1) : step < 0 ? 1 : PLOTS.length - 1;
    const face = lerp(was, by.i, smooth(span(pull, 0, 0.5)));
    robot(t, { face: 4 * DEG, look: -0.5 + 0.22 * face + 0.06 * Math.sin(t * 0.9) });
  }
  return stage.play(draw, { ...options, round });
}
