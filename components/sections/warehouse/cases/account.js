// The full account story, and the next step. Somebody on the team asks, your agent and its crane put the
// story of the account together block by block, one from each part of the warehouse and in its colour,
// then your agent says what comes next.

import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, makePerson, panel } from "../base/cast.js";
import { AZ } from "../base/view.js";
import { TOP, agent, blinks, lap, logoFace, openCase, pop, smooth, soft, span, word } from "./kit.js";

const DEG = Math.PI / 180;
const WIN = { x: 0.7, z: -0.3, w: 5.1, h: 3.15, d: 0.3 };
const ROW = { w: 4.66, h: 0.68 };
const SLOT = [2.06, 1.28, 0.5]; // the middle of each row
// each account: its name, then what happened there and the tool that knows it
const STORIES = [
  [
    "Meridian Bank",
    [
      ["HubSpot", "Security is stuck", TONE.yellow],
      ["PostHog", "7 people active", TONE.pink],
      ["The market", "New CIO since Monday", TONE.green],
    ],
  ],
  [
    "Atlas Mobility",
    [
      ["Gong", "Budget approved", TONE.yellow],
      ["RB2B", "Back on pricing", TONE.pink],
      ["The market", "Opened a Berlin office", TONE.green],
    ],
  ],
];
/** when somebody asks, when the crane picks each row up, when it sets it, and when your agent answers */
const ASK = [0.2, 2.2];
const PICK = [0.9, 2.25, 3.6];
const SET = PICK.map((a) => a + 1.2);
const NEXT = [5.0, 8.1];
const LOOP = 9.2;
const [ASKS, LOOKS] = [Math.atan2(-0.95, -0.3), Math.atan2(-0.35, -0.94)]; // which way the team looks

export async function createAccount(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.purple });
  const { root, tex, breath } = stage;
  const { font } = options;
  const art = await stage.art([...new Set(STORIES.flatMap(([, rows]) => rows.map(([tool]) => tool)))]);

  // the story: a window with three places to fill; and the mast and the arm of the crane over it
  const face = WIN.d;
  const mast = [-2.9, 0.1];
  const high = 3.78;
  await stage.fixed((g) => {
    softShadow(g, tex.rect, WIN.x + 0.05, WIN.z + 0.1, WIN.w + 0.7, 1.5, 0.3, TOP + 0.012);
    const frame = group(g, WIN.x, TOP, WIN.z);
    mesh(panel(WIN.w, WIN.h, 0.3, WIN.d, 0.08), M.soft(C.ink0, 0.5), frame, 0, WIN.h / 2, 0);
    mesh(panel(WIN.w - 0.3, 0.52, 0.16, 0.07, 0.02), M.soft(C.plum, 0.6), frame, 0, 2.75, face - 0.02, false);
    [0, 1, 2].forEach((k) => mesh(G.sphere(0.065, 14, 10), M.soft([C.pink30, C.yellow30, C.green20][k], 0.6), frame, WIN.w / 2 - 0.86 + k * 0.22, 2.75, face + 0.07, false));
    SLOT.forEach((y) => (mesh(panel(ROW.w, ROW.h, 0.18, 0.03, 0.01), M.soft(C.ink40, 0.8), frame, 0, y, face - 0.015, false).receiveShadow = true));
    const crane = group(g, mast[0], TOP, mast[1]);
    mesh(G.block(0.86, 0.2, 0.86, 0.22, 0.06, 8), M.soft(C.plum, 0.55), crane);
    mesh(G.block(0.3, high, 0.3, 0.08, 0.04), M.soft(C.yellow30, 0.55), crane, 0, 0.1, 0);
    mesh(G.block(5.96, 0.28, 0.28, 0.08, 0.04), M.soft(C.yellow30, 0.55), crane, 2.72, high - 0.04, 0);
    [0.9, 1.8, 2.7, 3.6, 4.5, 5.4].forEach((x) => mesh(G.block(0.1, 0.3, 0.3, 0.04, 0.02), M.soft(C.yellow40, 0.55), crane, x, high - 0.05, 0));
  });
  const win = group(root, WIN.x, TOP, WIN.z);
  const makeRow = ([tool, line, tone]) => {
    const g = group(win);
    mesh(panel(ROW.w, ROW.h, 0.18, 0.14, 0.04), M.soft(tone.c20, 0.6), g);
    const left = -ROW.w / 2 + 0.42;
    mesh(panel(0.48, 0.48, 0.14, 0.06, 0.02), M.soft(C.ink0, 0.5), g, left, 0, 0.12, false);
    logoFace(g, art[tool], tool === "The market" ? 0.42 : 0.3, left, 0, 0.186, { standing: true });
    word(g, line, font, 0.44, left + 0.42, 0, 0.146);
    return g;
  };
  const stories = STORIES.map(([name, rows]) => ({ name: word(win, name, font, 0.4, -WIN.w / 2 + 0.4, 2.75, face + 0.062, C.ink0), rows: rows.map(makeRow) }));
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
  const home = [-2.3, 1.55];
  const robot = agent(root, tex, home, C.pink30, 1.12);
  await breath();

  const hang = mast[0] + 1.9; // where the crane picks a row up, on x
  const above = high - 0.6 - ROW.h / 2; // and how high, in the middle of the row
  function draw(t) {
    stage.tick(t);
    const [round, u] = lap(t, LOOP);
    const n = mod(round, STORIES.length);
    stories.forEach(({ name, rows }, s) => {
      name.visible = s === n;
      rows.forEach((g) => (g.visible = s === n));
    });
    let tx = hang;
    let low = high - 0.12 - ROW.h / 2 - above; // how far the hook hangs
    stories[n].rows.forEach((g, k) => {
      // a row hangs from the crane, goes along and down to its place, and it goes once all is said
      const a = PICK[k];
      const over = soft(u, a + 0.12, a + 0.72);
      const down = soft(u, a + 0.68, SET[k]);
      const size = pop(span(u, a - 0.1, a + 0.2)) * (1 - soft(u, LOOP - 0.9 + k * 0.12, LOOP - 0.45 + k * 0.12));
      g.visible = size > 0.02;
      g.position.set(lerp(hang, WIN.x, over) - WIN.x, lerp(above, SLOT[k], down), face + 0.02 + 0.16 * (1 - soft(down, 0.75, 1)));
      g.scale.setScalar(Math.max(size, 0.01));
      // then the hook goes up, and back for the next
      tx += (WIN.x - hang) * over * (1 - soft(u, SET[k] + 0.06, SET[k] + (k < 2 ? 0.2 : 0.8)));
      low += (above - SLOT[k]) * down * (1 - soft(u, SET[k] + 0.02, SET[k] + (k < 2 ? 0.16 : 0.6)));
    });
    trolley.position.x = tx;
    cable.scale.y = low - 0.1;
    cable.position.y = 0.1 - low;
    hook.position.y = -low;

    // one asks, all of them look at it, and they hop once they know what to do
    const hops = (from, to) => Math.sin((Math.PI * (u - from)) / 0.36) ** 2 * soft(u, from, from + 0.1) * (1 - soft(u, to - 0.1, to));
    team.forEach(({ pose, x, z, i }) => {
      const asks = i ? 0 : soft(u, 0.1, 0.4) * (1 - soft(u, 1.8, 2.2));
      pose({ x, y: TOP, z, face: lerp(LOOKS, ASKS, asks), hop: hops(NEXT[0] + 0.15, NEXT[0] + 1.23) + (i ? 0 : hops(0.2, 1.64)), blink: blinks(t, i) });
    });
    const shows = ([from, to]) => Math.min(span(u, from, from + 0.25), 1 - span(u, to - 0.2, to));
    stage.tag("account-ask", team[0].x, TOP + 1.3, team[0].z, shows(ASK));
    STORIES.forEach((_, s) => stage.tag(`account-next-${s}`, home[0], TOP + 2.05, home[1], s === n ? shows(NEXT) : 0));
    const work = smooth(span(u, PICK[0] - 0.2, PICK[0] + 0.3)) * (1 - smooth(span(u, SET[2], SET[2] + 0.5)));
    robot(t, { face: 40 * DEG, look: lerp(0.2 * Math.sin(t * 0.7), 0.5 * Math.sin(t * 1.3), work) + 0.1 });
  }
  return stage.play(draw, options);
}
