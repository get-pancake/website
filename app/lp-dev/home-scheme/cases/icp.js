// Continuous ICP fine-tuning. The target is the ICP, and the companies on it are the ones to write
// to. One thing at a time: a deal is lost, a deal is won, and your agent makes the target smaller,
// the line of the ICP with it. Who is left outside turns grey. It does that twice, then it wins
// again. No company moves: only the target does, so what changes is who is in.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE } from "../base/cast.js";
import { TOP, agent, dye, makeFlag, makeToken, openCase, pop, smooth, soft, span } from "./kit.js";

const DEG = Math.PI / 180;
const LOOP = 10.6; // seconds
/** how wide the target is: at first, and after each turn of the dial */
const WIDE = [3.45, 2.48, 1.42];
/** how many people work there, from and to: the line of the tag, which goes with the target */
const PEOPLE = [
  [50, 1000],
  [80, 600],
  [100, 400],
];
const TURNS = [3.5, 7.2]; // when the dial turns: there is time to read what came before
const TURN = 1.1; // how long it takes
/** who: how far from the middle, in which direction, and when the deal is won or lost. Those nobody
    heard of yet have no date */
const DEALS = [
  { co: "Notion", r: 0.9, a: 45, won: 1.4 },
  { co: "Linear", r: 0.9, a: 165, won: 5.9 },
  { co: "Vercel", r: 0.9, a: 285, won: 8.8 },
  { co: "Webflow", r: 1.99, a: 60 },
  { co: "Mixpanel", r: 1.99, a: 350, lost: 5.1 },
  { co: "Framer", r: 1.99, a: 140 },
  { co: "Airtable", r: 2.97, a: 110 },
  { co: "Miro", r: 2.97, a: 35 },
  { co: "Loom", r: 2.97, a: 170 },
  { co: "Figma", r: 2.97, a: 262 },
  { co: "Brex", r: 2.97, a: 344, lost: 0.6 },
];
// the target, from its edge to its middle: each step is as wide as that part of it
const STEPS = [
  { k: 1, y: 0, h: 0.2, color: C.pink30 },
  { k: 0.69, y: 0.18, h: 0.08, color: C.ink10 },
  { k: 0.4, y: 0.24, h: 0.08, color: C.pink30 },
];
const RIM = 0.13;

export async function createIcp(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.yellow });
  const { root, tex, kit, breath } = stage;
  const art = await stage.art(DEALS.map(({ co }) => co));

  const desk = (parent) => {
    const g = group(parent, 3.62, TOP + 0.6, -2.5);
    g.rotation.x = 34 * DEG;
    return g;
  };
  await stage.fixed((g) => {
    mesh(G.puck(0.18, 0.5, 0.06, 24), M.soft(C.ink50, 0.55), g, 3.62, TOP, -2.5);
    mesh(G.puck(0.5, 0.15, 0.06, 44), M.soft(C.ink0, 0.5), desk(g), 0, -0.06, 0);
  });
  const target = group(root, 0, TOP, 0);
  STEPS.forEach(({ k, y, h, color }) => mesh(G.puck(WIDE[0] * k, h, 0.04, 96), M.soft(color, 0.6), target, 0, y, 0));
  bake(target);

  // its edge keeps its thickness at any width: each point of it only goes in or out
  const rim = kit.ring(group(root, 0, TOP + RIM, 0), WIDE[0], RIM);
  const line = rim.geometry.getAttribute("position");
  line.setUsage(THREE.DynamicDrawUsage);
  const start = line.array.slice();
  let drawn = WIDE[0];
  function open(wide) {
    if (wide === drawn) return;
    drawn = wide;
    const by = wide - WIDE[0];
    for (let i = 0; i < start.length; i += 3) {
      const far = Math.hypot(start[i], start[i + 2]);
      line.array[i] = start[i] * (1 + by / far);
      line.array[i + 2] = start[i + 2] * (1 + by / far);
    }
    line.needsUpdate = true;
  }

  // the dial, and your agent behind it
  const dial = group(desk(root), 0, 0.09, 0);
  mesh(G.puck(0.36, 0.17, 0.07, 40), M.soft(TONE.blue.c30, 0.5), dial);
  mesh(G.block(0.08, 0.05, 0.26, 0.035, 0.015, 4), M.soft(C.ink0, 0.5), dial, 0, 0.15, -0.15);
  bake(dial);
  const robot = agent(root, tex, [3.36, -3.5], C.pink30);
  await breath();

  const deals = DEALS.map((d) => {
    const k = makeToken(root, art[d.co], { s: 0.83 });
    k.root.position.set(Math.cos(d.a * DEG) * d.r, 0, Math.sin(d.a * DEG) * d.r);
    const flag = d.won && makeFlag(k.root, TONE.green.c30, { h: 0.7 });
    if (flag) {
      flag.root.position.set(-0.24, k.h, -0.24);
      flag.root.rotation.y = 45 * DEG;
    }
    return { ...d, ...k, skin: dye(k.base), flag };
  });
  await breath();

  function draw(t) {
    stage.tick(t);
    const u = mod(t, LOOP);
    const turned = TURNS.map((at) => smooth(span(u, at, at + TURN)));
    const now = ([a, b, c]) => lerp(lerp(a, b, turned[0]), c, turned[1]);
    const wide = now(WIDE);
    target.scale.set(wide / WIDE[0], 1, wide / WIDE[0]);
    open(wide);
    dial.rotation.y = -(turned[0] + turned[1]) * 75 * DEG;

    let yes = null;
    let no = null;
    for (const d of deals) {
      // on the step under it, and then on the ground once the edge has passed
      const on = (k) => smooth(span(wide * k - d.r, -0.3, 0.2));
      const high = STEPS.reduce((sum, { k, y, h }, i) => sum + on(k) * (y + h - (i ? STEPS[i - 1].y + STEPS[i - 1].h : 0)), 0);
      const out = 1 - on(1);
      d.root.position.y = TOP + high;
      d.root.scale.setScalar(1 - 0.14 * out);
      const won = d.won ? soft(u, d.won, d.won + 0.4) : 0;
      const lost = d.lost ? soft(u, d.lost, d.lost + 0.35) : 0;
      if (d.won) d.skin(C.ink50, TONE.green.c30, won);
      else d.skin(C.ink50, C.ink40, Math.max(out, lost));
      d.logo.rest.value = Math.max(out, lost);
      // what came of it, until the dial turns
      const end = TURNS.find((at) => at > (d.won ?? d.lost)) ?? LOOP - 0.3;
      if (d.flag) {
        const up = pop(span(u, d.won, d.won + 0.5));
        d.flag.root.visible = up > 0;
        d.flag.root.scale.setScalar(Math.max(0.01, up));
        d.flag.cloth.rotation.y = 0.16 * Math.sin(t * 3.1 + d.a);
        const say = Math.min(span(u, d.won + 0.1, d.won + 0.35), 1 - span(u, end, end + 0.25));
        if (say > 0) yes = { p: d.root.position, say };
      } else if (d.lost) {
        const say = Math.min(span(u, d.lost + 0.1, d.lost + 0.35), 1 - span(u, end, end + 0.25));
        if (say > 0) no = { p: d.root.position, say };
      }
    }
    robot(t, { face: 6 * DEG, look: -0.25 + 0.2 * Math.sin(t * 0.8) });

    const [few, many] = [0, 1].map((end) => now(PEOPLE.map((line) => line[end])));
    stage.say("icp", `${Math.round(few / 5) * 5} to ${(Math.round(many / 20) * 20).toLocaleString("en-US")}`);
    stage.tag("icp", -2.75, TOP + 1, -2.75);
    stage.tag("icp-yes", yes ? yes.p.x : 0, yes ? yes.p.y + 1.12 : 0, yes ? yes.p.z : 0, yes ? yes.say : 0);
    stage.tag("icp-no", no ? no.p.x : 0, no ? no.p.y + 0.46 : 0, no ? no.p.z : 0, no ? no.say : 0);
  }
  // the next round starts over with a wide target: one picture melts into the other
  return stage.play(draw, { ...options, round: (t) => Math.floor(t / LOOP) });
}
