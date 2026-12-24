// Identify who to reach out to. One account: its people stand round a table, its logo on it, and some
// places are empty. Your agent looks through the board of contacts, finds who is missing, and that
// person takes the place. Then the next account is there.

import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, makePerson, panel } from "../base/cast.js";
import { veer } from "../base/time.js";
import { AZ } from "../base/view.js";
import { TOP, agent, blinks, dye, logoFace, openCase, pop, smooth, soft, span } from "./kit.js";

const DEG = Math.PI / 180;
const STEP = 6; // seconds for one person
const TABLE = { x: 0.3, z: 1.4, r: 1.36, h: 0.6 };
const SEAT = 2.36; // how far from the middle of it they stand
/** the places, round the table: those you know, and the two that are empty, in the order they fill */
const KNOWN = [72, 144, 216];
const MISSING = [288, 0];
const ACCOUNTS = ["Airbnb", "Reddit"];
const LOOP = STEP * MISSING.length + 1.4; // an account
const BOARD = { x: 1.62, z: -3.15, w: 4.6, h: 2.86, d: 0.3 };
const [COLS, LINES] = [4, 2];
const CARD = { w: 0.92, h: 1.02 };
/** which card it is, for each account: the ones at the end of the board, nearest to the places */
const FOUND = [
  [5, 7],
  [1, 6],
];
const HOST = [-2.15, -2.6];
const KNOWS = [-1.5, TOP, 4.3]; // the name of those you know
const FACES = [TONE.yellow, TONE.pink, TONE.purple, TONE.blue, TONE.pink, TONE.yellow, TONE.blue, TONE.purple];

const at = (deg) => [TABLE.x + Math.cos(deg * DEG) * SEAT, TABLE.z + Math.sin(deg * DEG) * SEAT];
/** which way somebody looks to see the middle of the table */
const inward = ([x, z]) => Math.atan2(TABLE.x - x, TABLE.z - z);

export async function createContacts(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.blue });
  const { root, tex, kit, breath } = stage;
  const art = await stage.art(ACCOUNTS);

  const cards = Array.from({ length: COLS * LINES }, (_, i) => ({
    x: BOARD.x + (mod(i, COLS) - (COLS - 1) / 2) * (CARD.w + 0.14),
    y: TOP + 1.72 - Math.floor(i / COLS) * (CARD.h + 0.14),
  }));
  const front = BOARD.z + BOARD.d;
  await stage.fixed((g) => {
    // the table
    softShadow(g, tex.blob, TABLE.x + 0.08, TABLE.z + 0.05, 3.7, 3.7, 0.3, TOP + 0.01);
    mesh(G.puck(0.62, 0.16, 0.06, 48), M.soft(C.ink50, 0.55), g, TABLE.x, TOP, TABLE.z);
    mesh(G.cylinder(0.3, 0.36, TABLE.h - 0.1, 28), M.soft(C.ink10, 0.5), g, TABLE.x, TOP + 0.06, TABLE.z);
    mesh(G.puck(TABLE.r, 0.2, 0.08, 80), M.soft(C.ink0, 0.5), g, TABLE.x, TOP + TABLE.h - 0.12, TABLE.z);
    // the board, and what your agent stands on
    softShadow(g, tex.rect, BOARD.x + 0.05, BOARD.z + 0.16, BOARD.w + 0.7, 1.3, 0.28, TOP + 0.012);
    mesh(panel(BOARD.w, BOARD.h, 0.32, BOARD.d, 0.08), M.soft(C.ink0, 0.5), g, BOARD.x, TOP + BOARD.h / 2, BOARD.z);
    mesh(G.puck(0.9, 0.22, 0.07, 52), M.soft(C.ink10, 0.5), g, HOST[0], TOP, HOST[1]);
    // who is on it
    cards.forEach(({ x, y }, i) => {
      const who = group(g, x, y, front + 0.05);
      const disc = (r, deep, color, up, out) => (mesh(G.puck(r, deep, 0.03, 36), M.soft(color, 0.6), who, 0, up, out, false).rotation.x = Math.PI / 2);
      mesh(panel(0.62, 0.3, 0.14, 0.07, 0.025), M.soft(FACES[i].c30, 0.6), who, 0, -0.3, 0.01, false);
      disc(0.27, 0.1, C.yellow20, 0.08, 0.02);
      disc(0.2, 0.02, C.yellow30, 0.08, 0.115);
      [-0.08, 0.08].forEach((k) => mesh(panel(0.055, 0.1, 0.027, 0.02, 0.005), M.soft(C.plum, 0.4), who, k, 0.09, 0.14, false));
    });
  });
  kit.ring(group(root, TABLE.x, TOP + TABLE.h - 0.02, TABLE.z), TABLE.r, 0.07);
  kit.ring(group(root, HOST[0], TOP + 0.11, HOST[1]), 0.9, 0.075);
  const tiles = cards.map(({ x, y }) => dye(mesh(panel(CARD.w, CARD.h, 0.18, 0.06, 0.02), M.soft(C.ink20, 0.7), root, x, y, front - 0.01, false)));
  const logos = ACCOUNTS.map((id) => {
    const logo = logoFace(root, art[id], 1.34, TABLE.x, TOP + TABLE.h + 0.09, TABLE.z);
    logo.rotation.y = AZ; // upright on the picture
    return logo;
  });
  await breath();

  const place = (deg) => {
    const [x, z] = at(deg);
    return dye(mesh(G.puck(0.64, 0.1, 0.04, 44), M.soft(C.ink0, 0.55), root, x, TOP, z));
  };
  const person = (scale = 0.94) => {
    const who = makePerson({ scale, az: AZ }, tex);
    root.add(who.root);
    return who;
  };
  KNOWN.forEach((deg) => place(deg)(C.ink0, TONE.green.c30, 1));
  const known = KNOWN.map((deg) => ({ ...person(), spot: at(deg) }));
  const missing = MISSING.map((deg) => ({ ...person(), spot: at(deg), skin: place(deg) }));
  await breath();
  const robot = agent(root, tex, HOST, C.yellow30, 1.16);

  function draw(t) {
    stage.tick(t);
    const round = mod(Math.floor(t / LOOP), ACCOUNTS.length);
    const v = mod(t, LOOP);
    logos.forEach((logo, k) => (logo.visible = k === round));
    known.forEach(({ pose, spot: [x, z] }, k) => pose({ x, y: TOP + 0.08, z, face: inward([x, z]), blink: blinks(t, k) }));
    const lit = tiles.map(() => [0, 0]);
    missing.forEach(({ pose, root: g, spot, skin }, k) => {
      // 0 the empty place, 1.5 the card, 1.9 the person sets off from the board, 3.2 there
      const u = v - k * STEP;
      const card = cards[FOUND[round][k]];
      const from = [card.x, front + 0.42];
      const far = Math.hypot(spot[0] - from[0], spot[1] - from[1]);
      const go = span(u, 2.1, 2.1 + 0.5 + far * 0.2);
      const came = smooth(go);
      const size = pop(span(u, 1.85, 2.2));
      const there = 2.6 + far * 0.2;
      const done = soft(u, there, there + 0.35);
      lit[FOUND[round][k]] = [soft(u, 1.4, 1.65), done];
      pose({
        x: lerp(from[0], spot[0], came),
        y: TOP + lerp(0, 0.08, soft(go, 0.8, 0.95)),
        z: lerp(from[1], spot[1], came),
        face: veer(Math.atan2(spot[0] - from[0], spot[1] - from[1]), inward(spot), soft(u, there - 0.2, there + 0.3)),
        beat: came * far * 4.2,
        stride: 4 * go * (1 - go),
        blink: blinks(t, k + 4),
        show: size > 0.02,
      });
      g.scale.setScalar(0.94 * Math.max(size, 0.01));
      skin(C.ink0, TONE.green.c30, done);
      const id = `${round}-${k}`;
      stage.tag(`contact-${id}`, spot[0], TOP + 0.5, spot[1], Math.min(span(u, 0.25, 0.5), 1 - span(u, there - 0.75, there - 0.55)));
      stage.tag(`contact-agent-${id}`, HOST[0], TOP + 2.02, HOST[1], Math.min(span(u, 1.5, 1.75), 1 - span(u, there + 0.6, there + 0.8)));
      stage.tag(`contact-found-${id}`, spot[0], TOP + 1.2, spot[1], Math.min(span(u, there + 0.15, there + 0.4), k ? 1 : 1 - span(u, STEP - 0.2, STEP)));
    });
    // those of the other account are away
    ACCOUNTS.forEach((_, r) => r !== round && missing.forEach((_, k) => ["contact", "contact-agent", "contact-found"].forEach((name) => stage.tag(`${name}-${r}-${k}`, 0, 0, 0, 0))));
    tiles.forEach((tint, i) => (lit[i][1] > 0 ? tint(TONE.pink.c30, TONE.green.c30, lit[i][1]) : tint(C.ink20, TONE.pink.c30, lit[i][0])));
    stage.tag("agent", HOST[0] + 0.62, TOP + 0.05, HOST[1] + 0.62);
    stage.tag("contact-known", ...KNOWS);
    const n = Math.min(Math.floor(v / STEP), MISSING.length - 1);
    const u = v - n * STEP;
    ACCOUNTS.forEach((_, r) => stage.tag(`contact-board-${r}`, BOARD.x + 0.25, TOP + BOARD.h + 0.5, BOARD.z, r === round ? 1 : 0));
    robot(t, { y: TOP + 0.22, face: AZ, look: lerp(0.05, 0.62, soft(u, 0.9, 1.4) * (1 - soft(u, 2.3, 2.9))) });
  }
  return stage.play(draw, { ...options, round: (t) => Math.floor(t / LOOP) });
}
