// Continuous ICP fine-tuning. The ICP is a target, and the deals keep redrawing it: a company
// that answers moves in, one that signs gets its flag in the middle and stays there until the next
// one lands on it, one that never answers turns grey and slides off. Your agent turns the dial each
// time.

import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE } from "../base/cast.js";
import { TOP, agent, dye, lap, makeFlag, makeToken, openCase, pop, smooth, soft, span } from "./kit.js";

const WIN = ["Linear", "Figma", "Supabase", "Notion", "Framer", "Vercel", "Webflow", "Airtable", "Mixpanel"];
const LOSE = ["Loom", "Brex", "Miro"];
const STEP = 3; // seconds between two deals
const LIFE = STEP * WIN.length;
// the target, from its edge to its middle
const RING = [
  { r: 3.42, y: 0.0, h: 0.3, color: C.pink30 },
  { r: 2.36, y: 0.28, h: 0.24, color: C.ink10 },
  { r: 1.36, y: 0.5, h: 0.24, color: C.pink30 },
];
const TIGHT = [1, 0.95, 0.9]; // how wide the two inner rings are, with each line of the ICP
const DEG = Math.PI / 180;

export async function createIcp(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.yellow });
  const { root, tex, kit, breath } = stage;
  const art = await stage.art([...WIN, ...LOSE]);

  const disc = ({ r, y, h, color }, parent) => mesh(G.puck(r, h, 0.07, 96), M.soft(color, 0.6), parent, 0, TOP + y, 0);
  const desk = (parent) => {
    const g = group(parent, 3.62, TOP + 0.6, -2.5);
    g.rotation.x = 34 * DEG;
    return g;
  };
  await stage.fixed((g) => {
    disc(RING[0], g);
    mesh(G.puck(0.18, 0.5, 0.06, 24), M.soft(C.ink50, 0.55), g, 3.62, TOP, -2.5);
    mesh(G.puck(0.5, 0.15, 0.06, 44), M.soft(C.ink0, 0.5), desk(g), 0, -0.06, 0);
  });
  const rings = [disc(RING[1], root), disc(RING[2], root)];
  kit.ring(group(root, 0, TOP + 0.13, 0), RING[0].r + 0.02, 0.1);
  const level = RING.map((q) => TOP + q.y + q.h);

  // the dial, and your agent behind it
  const dial = group(desk(root), 0, 0.09, 0);
  mesh(G.puck(0.36, 0.17, 0.07, 40), M.soft(TONE.blue.c30, 0.5), dial);
  mesh(G.block(0.08, 0.05, 0.26, 0.035, 0.015, 4), M.soft(C.ink0, 0.5), dial, 0, 0.15, -0.15);
  bake(dial);
  const robot = agent(root, tex, [3.36, -3.5], C.pink30);
  await breath();

  const deals = WIN.map((name, i) => {
    const k = makeToken(root, art[name]);
    const flag = makeFlag(k.root, TONE.green.c30, { h: 0.78 });
    flag.root.position.set(-0.26, k.h, -0.26);
    flag.root.rotation.y = 45 * DEG;
    return { ...k, skin: dye(k.base), flag, i, a: ((i % 3) * 120 + 45) * DEG };
  });
  const lost = LOSE.map((name, i) => ({ ...makeToken(root, art[name]), i, a: [42, 50, 46][i] * DEG }));
  await breath();
  const put = (m, r, a, y) => m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
  /** from one ring to the next, over the edge */
  const jump = (k, a, b, h = 0.55) => lerp(a, b, k) + h * 4 * k * (1 - k);

  function draw(t) {
    stage.tick(t);
    // the ICP gets tighter twice, then opens again for the next round
    const [n, since] = lap(t, 3 * STEP);
    const line = mod(n, 3);
    const tight = lerp(TIGHT[(line + 2) % 3], TIGHT[line], soft(since, 0, 0.9));
    rings.forEach((m) => m.scale.set(tight, 1, tight));
    let news = null;
    let cold = null;
    for (const d of deals) {
      // its life: on the edge, then it answers, then it signs, and the next one there presses it
      // into the target
      const u = mod(t - d.i * STEP, LIFE);
      const inn = pop(span(u, 0, 0.75));
      const one = smooth(span(u, 2 * STEP - 1.0, 2 * STEP - 0.45));
      const two = smooth(span(u, 4 * STEP - 1.0, 4 * STEP - 0.45));
      const sits = smooth(span(u, 4 * STEP - 0.45, 4 * STEP - 0.12));
      const under = smooth(span(u, 7 * STEP - 0.45, 7 * STEP - 0.12));
      d.root.visible = under < 1;
      const r = two > 0 ? lerp(1.86 * tight, 0.76, two) : lerp(2.9, 1.86 * tight, one);
      const tall = d.h + 0.02;
      const y = two > 0 ? jump(two, level[1], level[2] + tall) - tall * (sits + under) : jump(one, level[0], level[1]);
      // and it comes in on a curve
      put(d.root, r, d.a + (two > 0 ? lerp(20, 0, two) : lerp(46, 20, one)) * DEG, y + (1 - inn) * 2.6);
      const wide = Math.max(0.01, inn) * (1 - 0.4 * under); // pressed, it stays under the one above
      d.root.scale.set(wide, Math.max(0.01, inn), wide);
      if (two > 0) d.skin(TONE.yellow.c30, TONE.green.c30, soft(two, 0.4, 1));
      else d.skin(C.ink50, TONE.yellow.c30, soft(one, 0.4, 1));
      const up = pop(span(u, 4 * STEP - 0.4, 4 * STEP)) - smooth(span(u, 7 * STEP - 0.95, 7 * STEP - 0.6));
      d.flag.root.visible = up > 0;
      d.flag.root.scale.setScalar(Math.max(0.01, up));
      d.flag.cloth.rotation.y = 0.16 * Math.sin(t * 3.1 + d.i);
      const say = Math.min(span(u, 4 * STEP - 0.4, 4 * STEP - 0.15), 1 - span(u, 5 * STEP - 1.2, 5 * STEP - 0.9));
      if (say > 0) news = { p: d.root.position, say };
    }
    for (const d of lost) {
      const u = mod(t - d.i * 3 * STEP - 1.4, LIFE);
      const inn = pop(span(u, 0, 0.75));
      const off = smooth(span(u, 2.4 * STEP, 2.4 * STEP + 1.1));
      const gone = smooth(span(u, 4.6 * STEP, 4.6 * STEP + 0.5));
      d.root.visible = u < 4.6 * STEP + 0.5;
      put(d.root, lerp(2.9, 4.5, off), d.a, lerp(level[0], TOP, smooth(span(off, 0.35, 0.8))) + (1 - inn) * 2.6);
      d.root.scale.setScalar(Math.max(0.01, inn * (1 - gone)));
      d.logo.rest.value = soft(u, 2.1 * STEP - 0.15, 2.1 * STEP + 0.25);
      const say = Math.min(span(u, 2.1 * STEP, 2.1 * STEP + 0.25), 1 - span(u, 4.2 * STEP, 4.2 * STEP + 0.3));
      if (say > 0) cold = { p: d.root.position, say };
    }
    // a step of the dial for each deal
    const [clicks, u] = lap(t, STEP);
    dial.rotation.y = -(clicks + soft(u, STEP - 0.75, STEP - 0.2)) * 40 * DEG;
    robot(t, { face: 6 * DEG, look: -0.25 + 0.2 * Math.sin(t * 0.8) });
    const told = Math.min(span(since, 0.2, 0.6), 1 - span(since, 3 * STEP - 0.2, 3 * STEP));
    [0, 1, 2].forEach((i) => stage.tag(`icp-${i}`, -2.75, TOP + 0.62, -2.75, i === line ? told : 0));
    stage.tag("icp-yes", news ? news.p.x : 0, news ? news.p.y + 1.2 : 0, news ? news.p.z : 0, news ? news.say : 0);
    stage.tag("icp-no", cold ? cold.p.x : 0, cold ? cold.p.y + 0.5 : 0, cold ? cold.p.z : 0, cold ? cold.say : 0);
  }
  return stage.play(draw, options);
}
