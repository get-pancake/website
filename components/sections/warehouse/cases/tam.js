// Keep your TAM fresh. The target is your market, with the companies you can sell to on it. One
// thing at a time: a company starts to fit, and it comes in; another one does not fit any more, its
// colours go and it leaves. The count on the sign goes with them.

import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE } from "../base/cast.js";
import { TOP, agent, dye, makeToken, openCase, smooth, soft, span } from "./kit.js";

const DEG = Math.PI / 180;
const STEP = 6; // seconds for one company
const WIDE = 2.72;
const MOVE = 1.3; // how long it takes to come in or to leave
/** who is on it at first: how far from the middle, and in which direction */
const IN = [
  { co: "Airbnb", r: 0.62, a: 60 },
  { co: "Spotify", r: 0.62, a: 240 },
  { co: "Netscape", r: 1.94, a: 14 },
  { co: "Discord", r: 1.94, a: 67 },
  { co: "Reddit", r: 1.94, a: 170 },
  { co: "Figma", r: 1.94, a: 222 },
  { co: "Blockbuster", r: 1.94, a: 275 },
];
/** and who is around it, on x and z */
const OUT = [
  { co: "Lovable", x: 3.6, z: 0.85 },
  { co: "Replit", x: 0.15, z: 3.62 },
  { co: "Twitch", x: -3.5, z: -0.5 },
  { co: "Dropbox", x: -1.35, z: -3.45 },
];
const on = (a, r = 1.94) => [Math.cos(a * DEG) * r, Math.sin(a * DEG) * r];
/** one company at a time, from where it is to where it goes; true: it comes in */
const MOVES = [
  { co: "Lovable", to: on(328), joins: true },
  { co: "Netscape", to: [3.2, 2.65], joins: false },
  { co: "Replit", to: on(119), joins: true },
  { co: "Blockbuster", to: [1.35, -3.5], joins: false },
];
const FIRST = 4212; // how many there are when a round starts
const LOOP = STEP * MOVES.length;
// the target, from its edge to its middle
const STEPS = [
  { k: 1, y: 0, h: 0.2, color: C.pink30 },
  { k: 0.71, y: 0.18, h: 0.08, color: C.ink10 },
  { k: 0.42, y: 0.24, h: 0.08, color: C.pink30 },
];
const RIM = 0.13;

export async function createTam(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.yellow });
  const { root, tex, kit, breath } = stage;
  const all = [...IN.map((q) => ({ ...q, in: true, from: on(q.a, q.r) })), ...OUT.map((q) => ({ ...q, in: false, from: [q.x, q.z] }))];
  const art = await stage.art(all.map(({ co }) => co));

  await stage.fixed((g) => STEPS.forEach(({ k, y, h, color }) => mesh(G.puck(WIDE * k, h, 0.04, 96), M.soft(color, 0.6), g, 0, TOP + y, 0)));
  kit.ring(group(root, 0, TOP + RIM, 0), WIDE, RIM);
  await breath();

  /** how high a piece stands there, by how far it is from the middle */
  const floor = (far) => {
    const over = (k) => smooth(span(WIDE * k - far, -0.28, 0.2));
    return STEPS.reduce((sum, { k, y, h }, i) => sum + over(k) * (y + h - (i ? STEPS[i - 1].y + STEPS[i - 1].h : 0)), 0);
  };
  const pieces = all.map((q) => {
    const token = makeToken(root, art[q.co], { s: 0.9 });
    return { ...q, ...token, skin: dye(token.base) };
  });
  const moves = MOVES.map((m, i) => ({ ...m, i, piece: pieces.find(({ co }) => co === m.co) }));
  await breath();
  const robot = agent(root, tex, [3.3, -3.4], C.pink30);

  function draw(t) {
    stage.tick(t);
    const v = mod(t, LOOP);
    pieces.forEach((p) => (p.now = { at: p.from, lift: 0, fits: p.in ? 1 : 0 }));
    let count = FIRST;
    for (const { i, joins, to, piece } of moves) {
      // 0 what is new there, 2.4 it sets off, 3.7 it is there
      const u = v - i * STEP;
      const go = smooth(span(u, 2.45, 2.45 + MOVE));
      const turn = joins ? soft(u, 2.45 + MOVE * 0.55, 2.45 + MOVE) : soft(u, 1.9, 2.3);
      if (u > 0) {
        const { from } = piece;
        piece.now = { at: [lerp(from[0], to[0], go), lerp(from[1], to[1], go)], lift: 0.3 * soft(u, 0.05, 0.4) * (1 - soft(u, 2.45 + MOVE * 0.8, 2.6 + MOVE)) + 0.5 * 4 * go * (1 - go), fits: joins ? turn : 1 - turn };
      }
      if (u > 2.5 + MOVE) count += joins ? 1 : -1;
      const [x, z] = piece.now.at;
      const y = TOP + floor(Math.hypot(x, z)) + piece.now.lift + 0.5;
      stage.tag(`tam-${i}`, x, y, z, Math.min(span(u, 0.3, 0.55), 1 - span(u, 2.3, 2.5)));
      stage.tag(`tam-done-${i}`, x, y, z, Math.min(span(u, 2.6 + MOVE, 2.85 + MOVE), 1 - span(u, STEP - 0.2, STEP)));
    }
    for (const { root: g, skin, logo, now } of pieces) {
      const [x, z] = now.at;
      g.position.set(x, TOP + floor(Math.hypot(x, z)) + now.lift, z);
      g.scale.setScalar(lerp(0.9, 1, now.fits));
      skin(C.ink40, TONE.green.c30, now.fits);
      logo.rest.value = 1 - now.fits;
    }
    const now = clamp(Math.floor(v / STEP), 0, moves.length - 1);
    const says = Math.min(span(v - now * STEP, 1.2, 1.45), 1 - span(v - now * STEP, 3.6, 3.8));
    [["tam-agent-in", true], ["tam-agent-out", false]].forEach(([id, joins]) => stage.tag(id, 3.3, TOP + 1.85, -3.4, moves[now].joins === joins ? says : 0));
    stage.tag("agent", 3.3 + 0.52, TOP, -3.4 + 0.52);
    stage.say("tam", count.toLocaleString("en-US"));
    stage.tag("tam", -2.6, TOP + 1.35, -2.6);
    const n = clamp(Math.floor(v / STEP), 0, moves.length - 1);
    const look = ({ piece }) => clamp(Math.atan2(piece.now.at[0] - 3.3, piece.now.at[1] + 3.4) - 14 * DEG, -0.5, 0.2);
    robot(t, { face: 14 * DEG, look: lerp(n ? look(moves[n - 1]) : -0.3, look(moves[n]), soft(v - n * STEP, 0, 0.6)) });
  }
  return stage.play(draw, { ...options, round: (t) => Math.floor(t / LOOP) });
}
