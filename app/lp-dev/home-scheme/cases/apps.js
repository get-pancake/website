// Custom apps for your sales team. Somebody on the team asks, your agent and its crane put the app
// together block by block, and the team works through it.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, makePerson, panel, pixelText } from "../base/cast.js";
import { AZ, EL } from "../base/stage.js";
import { TOP, agent, blinks, loadLogos, logoFace, openCase, out3, pop, smooth, span, word } from "./kit.js";

const DEG = Math.PI / 180;
const WIN = { x: 0.7, z: -0.3, w: 5.1, h: 3.15, d: 0.3 };
const ROW = { w: 4.66, h: 0.68 };
const SLOT = [2.06, 1.28, 0.5]; // the middle of each row
const BOX = -ROW.w / 2 + 0.42; // the tick box, on x
const LOOP = 13;
const LISTS = [
  [
    ["Linear", "Back on pricing", TONE.yellow],
    ["Figma", "Opened the quote", TONE.pink],
    ["Notion", "Trial ends Friday", TONE.purple],
  ],
  [
    ["Webflow", "Asked for a demo", TONE.pink],
    ["Miro", "Out of seats", TONE.purple],
    ["Framer", "New signup", TONE.yellow],
  ],
];
/** when the crane sets each row, and when somebody ticks it */
const SET = [2.6, 4.2, 5.8];
const DONE = [4.9, 6.7, 8.3];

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
  return g;
}

export async function createApps(container, { logos, font, still, time, pixel } = {}) {
  const art = await loadLogos(Object.fromEntries(LISTS.flat().map(([co]) => [co, logos[co]])));
  const stage = openCase(container, { still, pixel, tone: TONE.purple });
  const { root, tex } = stage;

  // the app: a window with three places to fill
  const win = group(root, WIN.x, TOP, WIN.z);
  softShadow(root, tex.rect, WIN.x + 0.05, WIN.z + 0.1, WIN.w + 0.7, 1.5, 0.3, TOP + 0.012);
  mesh(panel(WIN.w, WIN.h, 0.3, WIN.d, 0.08), M.soft(C.ink0, 0.5), win, 0, WIN.h / 2, 0);
  const face = WIN.d;
  mesh(panel(WIN.w - 0.3, 0.52, 0.16, 0.07, 0.02), M.soft(C.plum, 0.6), win, 0, 2.75, face - 0.02, false);
  word(win, "Call list", font, 0.4, -WIN.w / 2 + 0.4, 2.75, face + 0.062, C.ink0);
  [0, 1, 2].forEach((k) => mesh(G.sphere(0.065, 14, 10), M.soft([C.pink30, C.yellow30, C.green20][k], 0.5), win, WIN.w / 2 - 0.86 + k * 0.22, 2.75, face + 0.07, false));
  SLOT.forEach((y) => (mesh(panel(ROW.w, ROW.h, 0.18, 0.03, 0.01), M.soft(C.ink40, 0.8), win, 0, y, face - 0.015, false).receiveShadow = true));

  const makeRow = ([co, line, tone]) => {
    const g = group(win);
    mesh(panel(ROW.w, ROW.h, 0.18, 0.14, 0.04), M.soft(tone.c20, 0.6), g);
    const box = mesh(panel(0.42, 0.42, 0.12, 0.06, 0.02), M.soft(C.ink0, 0.5), g, BOX, 0, 0.12, false);
    const mark = tick(g, BOX, 0.185);
    mesh(panel(0.48, 0.48, 0.14, 0.06, 0.02), M.soft(C.ink0, 0.5), g, BOX + 0.62, 0, 0.12, false);
    logoFace(g, art[co].own, 0.3, BOX + 0.62, 0, 0.186, { standing: true });
    word(g, line, font, 0.44, BOX + 1.04, 0, 0.146);
    return { g, box, mark };
  };
  const lists = LISTS.map((list) => list.map(makeRow));

  // the crane: its arm runs over the window
  const mast = [-2.9, 0.1];
  const high = 3.78;
  const crane = group(root, mast[0], TOP, mast[1]);
  mesh(G.block(0.86, 0.2, 0.86, 0.22, 0.06, 8), M.soft(C.plum, 0.6), crane);
  mesh(G.block(0.3, high, 0.3, 0.08, 0.04), M.soft(C.yellow30, 0.55), crane, 0, 0.1, 0);
  mesh(G.block(5.96, 0.28, 0.28, 0.08, 0.04), M.soft(C.yellow30, 0.55), crane, 2.72, high - 0.04, 0);
  [0.9, 1.8, 2.7, 3.6, 4.5, 5.4].forEach((x) => mesh(G.block(0.1, 0.3, 0.3, 0.04, 0.02), M.soft(C.yellow40, 0.55), crane, x, high - 0.05, 0));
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
  const plus = pixelText("+1", 0.13, TONE.green.c40);
  plus.rotation.set(-EL, AZ, 0, "YXZ");
  root.add(plus);
  const home = [-2.3, 1.55];
  const robot = agent(root, tex, home, C.pink30, 1.12);

  const front = WIN.z + face + 0.02; // where a row sits, on z
  function draw(t) {
    stage.tick(t);
    const u = mod(t, LOOP);
    const n = mod(Math.floor(t / LOOP), 2);
    lists.forEach((list, l) => list.forEach(({ g }) => (g.visible = l === n)));
    let tx = mast[0] + 0.9;
    let low = 0.5; // how far the hook hangs
    lists[n].forEach(({ g, box, mark }, k) => {
      // it hangs from the crane, comes down in its place, and goes when the day is done
      const a = SET[k] - 1.5;
      const over = smooth(span(u, a + 0.1, a + 0.85));
      const down = smooth(span(u, a + 0.8, SET[k]));
      const gone = smooth(span(u, 11 + k * 0.14, 11.5 + k * 0.14));
      const size = pop(span(u, a - 0.1, a + 0.22)) * (1 - gone);
      const x = lerp(mast[0] + 1.9, WIN.x, over);
      const above = high - 0.6 - ROW.h / 2;
      const y = lerp(above, SLOT[k], down);
      g.visible = u > a - 0.1 && size > 0.02;
      g.position.set(x - WIN.x, y, face + 0.02 + 0.16 * (1 - smooth(span(down, 0.75, 1))));
      g.scale.setScalar(Math.max(size, 0.01));
      if (u > a - 0.4 && u < SET[k] + 0.1) {
        tx = x;
        low = high - 0.1 - (y + ROW.h / 2) - 0.02;
      }
      const yes = pop(span(u, DONE[k], DONE[k] + 0.25));
      box.material = M.soft(yes > 0 ? TONE.green.c40 : C.ink0, 0.5);
      mark.visible = yes > 0;
      mark.scale.setScalar(Math.max(yes, 0.01));
    });
    // between two rows it goes back up, and back for the next
    SET.forEach((s, k) => {
      const next = k < 2 ? SET[k + 1] - 1.6 : s + 1.4;
      if (u > s + 0.1 && u < next) {
        const q = span(u, s + 0.1, Math.max(next, s + 0.2));
        tx = lerp(WIN.x, mast[0] + 1.9, smooth(span(q, 0.35, 1)));
        low = lerp(high - 0.1 - (SLOT[k] + ROW.h / 2) - 0.02, 0.5, smooth(span(q, 0, 0.6)));
      }
    });
    trolley.position.x = tx;
    cable.scale.y = Math.max(low - 0.1, 0.1);
    cable.position.y = -Math.max(low - 0.1, 0.1);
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
    cursor.scale.setScalar(Math.max(0.01, 0.72 * seen * (1 - 0.22 * clamp(1 - near / 0.16))));
    const hit = DONE.findIndex((w) => u >= w && u < w + 1.2);
    plus.visible = hit >= 0;
    if (hit >= 0) {
      const q = span(u, DONE[hit], DONE[hit] + 1.2);
      plus.position.set(team[hit].x, TOP + 1.2 + 0.4 * out3(q), team[hit].z);
      plus.scale.setScalar(Math.max(0.01, Math.min(span(q, 0, 0.14), 1 - span(q, 0.8, 1))));
    }
    // one asks, all of them look at it, and they hop when something is done
    team.forEach(({ pose, x, z, i }) => {
      const asks = i === 0 && u > 0.3 && u < 2.2;
      const glad = DONE.some((w) => u > w && u < w + 0.72);
      pose({ x, y: TOP, z, dir: asks ? [-0.95, -0.3] : [-0.35, -0.94], beat: asks ? t * 4.5 : glad ? (u - DONE.filter((w) => u > w).pop()) * 8.7 : null, blink: blinks(t, i) });
    });
    stage.tag("apps-ask", team[0].x, TOP + 1.3, team[0].z, Math.min(span(u, 0.3, 0.55), 1 - span(u, 7.9, 8.2)));
    const work = u > 1 && u < 7;
    robot(t, { face: 40 * DEG, look: (work ? 0.5 * Math.sin(t * 1.3) : 0.2 * Math.sin(t * 0.7)) + 0.1 });
  }
  return stage.play(draw, () => ({}), time);
}
