// Custom apps for your sales team. Somebody on the team asks, your agent and its crane put the app
// together block by block, and the team works through it.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE, makePerson, panel } from "../base/cast.js";
import { AZ, EL } from "../base/view.js";
import { TOP, agent, blinks, dye, lap, logoFace, openCase, pop, smooth, soft, span, word } from "./kit.js";

const DEG = Math.PI / 180;
const WIN = { x: 0.7, z: -0.3, w: 5.1, h: 3.15, d: 0.3 };
const ROW = { w: 4.66, h: 0.68 };
const SLOT = [2.06, 1.28, 0.5]; // the middle of each row
const BOX = -ROW.w / 2 + 0.42; // the tick box, on x
const LOOP = 12.9;
const LISTS = [
  [
    ["Linear", "Back on pricing", TONE.yellow],
    ["Figma", "Opened the quote", TONE.pink],
    ["Notion", "Trial ends Friday", TONE.purple],
  ],
  [
    ["Webflow", "Asked for a demo", TONE.pink],
    ["Miro", "Came back today", TONE.purple],
    ["Framer", "New signup", TONE.yellow],
  ],
];
/** when the crane picks each row up, when it sets it, and when somebody ticks it */
const PICK = [0.9, 2.8, 4.7];
const SET = PICK.map((a) => a + 1.4);
const DONE = [7.1, 8.2, 9.3];
const [ASKS, LOOKS] = [Math.atan2(-0.95, -0.3), Math.atan2(-0.35, -0.94)]; // which way the team looks

/** the team's pointer, with its white edge */
const ARROW = [[0, 0], [0, -1], [0.24, -0.78], [0.4, -1.14], [0.58, -1.06], [0.42, -0.71], [0.73, -0.69]];
function pointer(parent) {
  const at = (bevel, depth) => {
    const s = new THREE.Shape(ARROW.map(([x, y]) => new THREE.Vector2(x * 0.78, y * 0.78)));
    return G.smooth(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: bevel, bevelSegments: 4 }));
  };
  // on top of everything, as a pointer is
  [
    [0.13, 0.04, C.ink0, -0.08],
    [0.045, 0.05, C.pink40, 0.04],
  ].forEach(([bevel, depth, color, z], i) => {
    const m = mesh(at(bevel, depth), new THREE.MeshStandardMaterial({ color, roughness: 0.5, depthTest: false, transparent: true }), parent, 0.06, -0.1, z, false);
    m.renderOrder = 8 + i;
  });
}
/** a tick: two bars that meet */
function tick(parent, x, z) {
  const g = group(parent, x, 0, z);
  const bar = (w, cx, cy, turn) => (mesh(panel(w, 0.075, 0.037, 0.04, 0.012), M.soft(C.ink0, 0.5), g, cx, cy, 0, false).rotation.z = turn);
  bar(0.17, -0.085, -0.035, -45 * DEG);
  bar(0.31, 0.055, 0.015, 47 * DEG);
  return bake(g);
}

export async function createApps(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.purple });
  const { root, tex, breath } = stage;
  const { font } = options;
  const art = await stage.art(LISTS.flat().map(([co]) => co));

  // the app: a window with three places to fill; and the mast and the arm of the crane over it
  const face = WIN.d;
  const mast = [-2.9, 0.1];
  const high = 3.78;
  await stage.fixed((g) => {
    softShadow(g, tex.rect, WIN.x + 0.05, WIN.z + 0.1, WIN.w + 0.7, 1.5, 0.3, TOP + 0.012);
    const frame = group(g, WIN.x, TOP, WIN.z);
    mesh(panel(WIN.w, WIN.h, 0.3, WIN.d, 0.08), M.soft(C.ink0, 0.5), frame, 0, WIN.h / 2, 0);
    mesh(panel(WIN.w - 0.3, 0.52, 0.16, 0.07, 0.02), M.soft(C.plum, 0.6), frame, 0, 2.75, face - 0.02, false);
    word(frame, "Call list", font, 0.4, -WIN.w / 2 + 0.4, 2.75, face + 0.062, C.ink0);
    [0, 1, 2].forEach((k) => mesh(G.sphere(0.065, 14, 10), M.soft([C.pink30, C.yellow30, C.green20][k], 0.6), frame, WIN.w / 2 - 0.86 + k * 0.22, 2.75, face + 0.07, false));
    SLOT.forEach((y) => (mesh(panel(ROW.w, ROW.h, 0.18, 0.03, 0.01), M.soft(C.ink40, 0.8), frame, 0, y, face - 0.015, false).receiveShadow = true));
    const crane = group(g, mast[0], TOP, mast[1]);
    mesh(G.block(0.86, 0.2, 0.86, 0.22, 0.06, 8), M.soft(C.plum, 0.55), crane);
    mesh(G.block(0.3, high, 0.3, 0.08, 0.04), M.soft(C.yellow30, 0.55), crane, 0, 0.1, 0);
    mesh(G.block(5.96, 0.28, 0.28, 0.08, 0.04), M.soft(C.yellow30, 0.55), crane, 2.72, high - 0.04, 0);
    [0.9, 1.8, 2.7, 3.6, 4.5, 5.4].forEach((x) => mesh(G.block(0.1, 0.3, 0.3, 0.04, 0.02), M.soft(C.yellow40, 0.55), crane, x, high - 0.05, 0));
  });
  const win = group(root, WIN.x, TOP, WIN.z);

  const makeRow = ([co, line, tone]) => {
    const g = group(win);
    mesh(panel(ROW.w, ROW.h, 0.18, 0.14, 0.04), M.soft(tone.c20, 0.6), g);
    const box = mesh(panel(0.42, 0.42, 0.12, 0.06, 0.02), M.soft(C.ink0, 0.5), g, BOX, 0, 0.12, false);
    const mark = tick(g, BOX, 0.185);
    mesh(panel(0.48, 0.48, 0.14, 0.06, 0.02), M.soft(C.ink0, 0.5), g, BOX + 0.62, 0, 0.12, false);
    logoFace(g, art[co], 0.3, BOX + 0.62, 0, 0.186, { standing: true });
    word(g, line, font, 0.44, BOX + 1.04, 0, 0.146);
    return { g, box: dye(box), mark };
  };
  const lists = LISTS.map((list) => list.map(makeRow));
  await breath();

  // what runs along the arm
  const trolley = group(root, 0, TOP + high - 0.1, mast[1]);
  mesh(G.block(0.5, 0.18, 0.44, 0.08, 0.04), M.soft(C.plum, 0.6), trolley, 0, -0.06, 0);
  const cable = mesh(G.cylinder(0.026, 0.026, 1, 8), M.soft(C.plum), trolley, 0, -1, 0, false);
  const hook = mesh(G.block(0.34, 0.16, 0.2, 0.06, 0.03), M.soft(C.plum, 0.6), trolley);

  // the people it is for
  const team = [
    [0.85, 3.4, TONE.pink],
    [2.2, 2.95, TONE.blue],
    [3.4, 2.25, TONE.yellow],
  ].map(([x, z, tone], i) => {
    const m = makePerson({ tone, scale: 0.84, az: AZ, headset: true }, tex);
    root.add(m.root);
    return { ...m, x, z, i };
  });
  const cursor = group(root);
  cursor.rotation.set(-EL, AZ, 0, "YXZ");
  pointer(cursor);
  const home = [-2.3, 1.55];
  const robot = agent(root, tex, home, C.pink30, 1.12);
  await breath();

  const front = WIN.z + face + 0.02; // where a row sits, on z
  const hang = mast[0] + 1.9; // where the crane picks a row up, on x
  const above = high - 0.6 - ROW.h / 2; // and how high, in the middle of the row
  function draw(t) {
    stage.tick(t);
    const [round, u] = lap(t, LOOP);
    const n = mod(round, 2);
    lists.forEach((list, l) => list.forEach(({ g }) => (g.visible = l === n)));
    let tx = hang;
    let low = high - 0.12 - ROW.h / 2 - above; // how far the hook hangs
    lists[n].forEach(({ g, box, mark }, k) => {
      // a row hangs from the crane, goes along and down to its place, and it goes when the day is done
      const a = PICK[k];
      const over = soft(u, a + 0.15, a + 0.85);
      const down = soft(u, a + 0.8, SET[k]);
      const size = pop(span(u, a - 0.1, a + 0.22)) * (1 - soft(u, 12 + k * 0.14, 12.5 + k * 0.14));
      g.visible = size > 0.02;
      g.position.set(lerp(hang, WIN.x, over) - WIN.x, lerp(above, SLOT[k], down), face + 0.02 + 0.16 * (1 - soft(down, 0.75, 1)));
      g.scale.setScalar(Math.max(size, 0.01));
      // then the hook goes up, and back for the next
      tx += (WIN.x - hang) * over * (1 - soft(u, SET[k] + 0.2, SET[k] + 0.95));
      low += (above - SLOT[k]) * down * (1 - soft(u, SET[k] + 0.06, SET[k] + 0.7));
      const yes = span(u, DONE[k], DONE[k] + 0.25);
      box(C.ink0, TONE.green.c40, soft(yes, 0, 0.6));
      mark.visible = yes > 0;
      mark.scale.setScalar(Math.max(pop(yes), 0.01));
    });
    trolley.position.x = tx;
    cable.scale.y = low - 0.1;
    cable.position.y = 0.1 - low;
    hook.position.y = -low;

    // the pointer goes from one box to the next and clicks
    const way = [[2.4, 1.4, 2.0], ...SLOT.map((y) => [WIN.x + BOX + 0.05, TOP + y - 0.02, front + 0.35]), [2.4, 1.2, 2.0]];
    const when = [DONE[0] - 1, ...DONE, DONE[2] + 1.3];
    let k = when.findIndex((w) => u < w) - 1;
    if (u < when[0]) k = 0;
    if (u >= when[4]) k = 3;
    const go = smooth(span(u, when[k + 1] - 0.85, when[k + 1] - 0.12));
    const from = way[k];
    const to = way[k + 1];
    cursor.position.set(lerp(from[0], to[0], go), lerp(from[1], to[1], go) + 0.05 * Math.sin(t * 2), lerp(from[2], to[2], go));
    const seen = Math.min(span(u, when[0], when[0] + 0.3), 1 - span(u, when[4] - 0.3, when[4]));
    const near = Math.min(...DONE.map((w) => Math.abs(u - w)));
    cursor.visible = seen > 0.02;
    cursor.scale.setScalar(Math.max(0.01, 0.72 * seen * (1 - 0.22 * soft(near, 0.16, 0))));
    // one asks, all of them look at it, and they hop when something is done
    const hops = (from, to) => Math.sin((Math.PI * (u - from)) / 0.36) ** 2 * soft(u, from, from + 0.1) * (1 - soft(u, to - 0.1, to));
    const glad = DONE.reduce((sum, w) => sum + hops(w, w + 0.72), 0);
    team.forEach(({ pose, x, z, i }) => {
      const asks = i ? 0 : soft(u, 0.2, 0.5) * (1 - soft(u, 2.0, 2.4));
      pose({ x, y: TOP, z, face: lerp(LOOKS, ASKS, asks), hop: glad + (i ? 0 : hops(0.3, 2.1)), blink: blinks(t, i) });
    });
    stage.tag("apps-ask", team[0].x, TOP + 1.3, team[0].z, Math.min(span(u, 0.3, 0.55), 1 - span(u, 6.3, 6.5)));
    const work = smooth(span(u, 0.7, 1.3)) * (1 - smooth(span(u, 6.1, 6.7)));
    robot(t, { face: 40 * DEG, look: lerp(0.2 * Math.sin(t * 0.7), 0.5 * Math.sin(t * 1.3), work) + 0.1 });
  }
  return stage.play(draw, options);
}
