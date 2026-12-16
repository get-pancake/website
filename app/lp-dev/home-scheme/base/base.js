// The warehouse as a little base that runs by itself: an isometric scene in the kitchen's toy
// finish. Your tools are the fields on the left, one for each kind of data; a crew in space suits
// brings the raw ore in; it floats up to its layer, where the layers arrange themselves and link
// what belongs to one customer (strata.js, crew.js); the four become one stream, and three pipes
// take it to your agents, your CRM and your own apps (pipes.js).
//
// The animation is a pure function of time (`draw(t)`), so any moment is a still.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod, bump } from "@/components/sections/landing-v3/kitchen/util.js";
import { PIPE, Route, pipeKit } from "./pipes.js";
import { AZ, EL, createStage } from "./stage.js";
import { STRATA, buildStrata } from "./strata.js";
import { buildCrew } from "./crew.js";
import { TONE, crystal, makeAstronaut, makeCart, makeRobot, panel, pixelText, rock } from "./cast.js";

const DEG = Math.PI / 180;

const KINDS = [
  { id: "crm", label: "CRM", tone: TONE.yellow },
  { id: "product", label: "Product", tone: TONE.pink },
  { id: "billing", label: "Billing", tone: TONE.purple },
  { id: "market", label: "Market", tone: TONE.green },
];
const TONES = KINDS.map((k) => k.tone);

const LEVEL = 0.3; // the top of the lanes and the pads
const BASE = { s: 11, h: 1.3, r: 1.25 };
const DOCK_X = [-3.9, -1.3, 1.3, 3.9];
const PAD = { s: 2.3, z: 10.1 };
const LANE = 1.56;
// from the front to the back: your agents, your CRM, your own apps
const OUT = { s: 3.1, x: 10.6, z: [4.1, 0, -4.1], ids: ["ai", "crm-out", "apps"] };
const EDGE = BASE.s / 2;
const smooth = (u) => {
  const k = clamp(u);
  return k * k * (3 - 2 * k);
};
const STAGE = 0.24; // the height of an outpost's stage
const ROUND_PAD = 3.2; // the pad under the layers
const CREW = 0.74; // the size of the crew on the ground

/** the crystals of each pad: x, z, height, radius, lean */
const FIELDS = [
  [[-0.66, 0.16, 1.2, 0.3, 0.12], [-0.1, 0.58, 0.86, 0.26, -0.1], [0.5, 0.36, 1.02, 0.28, -0.12], [-0.2, 0.0, 0.6, 0.2, 0.04], [0.74, -0.14, 0.48, 0.17, -0.18]],
  [[-0.6, 0.42, 0.92, 0.27, 0.1], [0.04, 0.22, 1.26, 0.31, -0.05], [0.62, 0.5, 0.82, 0.25, -0.14], [0.72, -0.12, 0.54, 0.18, -0.1], [-0.72, -0.16, 0.5, 0.18, 0.16]],
  [[-0.66, 0.24, 1.0, 0.28, 0.12], [-0.06, 0.62, 0.7, 0.23, 0.04], [0.56, 0.22, 1.24, 0.31, -0.1], [0.02, 0.04, 0.82, 0.23, -0.04], [0.66, 0.72, 0.46, 0.17, -0.16]],
  [[-0.5, 0.5, 1.14, 0.3, 0.08], [0.14, 0.2, 0.84, 0.25, -0.06], [0.66, 0.44, 1.06, 0.28, -0.14], [-0.74, 0.0, 0.62, 0.2, 0.14], [0.2, 0.72, 0.5, 0.18, 0.0]],
];

function plate(root, tex, x, z, s, tone) {
  softShadow(root, tex.rect, x + 0.1, z + 0.05, s + 1.3, s + 1.3, 0.2, 0.006);
  mesh(G.block(s, LEVEL, s, 0.52, 0.09, 12), M.soft(C.ink10, 0.62), root, x, 0, z);
  mesh(G.block(s - 0.36, 0.05, s - 0.36, 0.38, 0.02, 10), M.soft(tone.c10, 0.7), root, x, LEVEL - 0.02, z);
}

const GATE = { h: 2.12, z: 0.16 };
/** a tunnel mouth in the side of the base: the lane runs into its dark, the ore floats out of its top */
function gate(root, x, tone) {
  const g = group(root, x, 0, EDGE);
  mesh(G.archBlock(1.86, GATE.h, 0.95, 1.3, 1.74, 0.36, 0.08), M.soft(tone.c30), g, 0, 0, GATE.z);
  mesh(panel(1.36, 1.8, 0.03, 0.06, 0.01), M.glow("#1d0120"), g, 0, 0.9, 0.02, false);
  const rim = mesh(new THREE.TorusGeometry(0.36, 0.07, 14, 44), M.soft(tone.c20, 0.5), g, 0, GATE.h + 0.01, GATE.z);
  rim.rotation.x = Math.PI / 2;
  mesh(G.disc(0.35, 36), M.glow("#1d0120"), g, 0, GATE.h + 0.012, GATE.z, false);
}

/** an app window under construction, and a board of deals: what the outposts are for */
function windowPanel(parent, w, h) {
  mesh(panel(w, h, 0.2, 0.2, 0.06), M.soft(C.ink0, 0.5), parent, 0, h / 2, 0);
  mesh(panel(w - 0.18, 0.26, 0.1, 0.05, 0.02), M.soft(C.plum, 0.6), parent, 0, h - 0.24, 0.18, false);
  [0, 1, 2].forEach((k) => mesh(G.sphere(0.045, 12, 10), M.soft([C.pink30, C.yellow30, C.green20][k], 0.5), parent, -w / 2 + 0.28 + k * 0.16, h - 0.24, 0.235, false));
}

function buildOutposts(root, tex, kit) {
  const at = (k) => group(root, OUT.x, LEVEL + STAGE, OUT.z[k]);
  OUT.z.forEach((z) => {
    plate(root, tex, OUT.x, z, OUT.s, TONE.blue);
    // the stage of each outpost, with the stream running round it
    mesh(G.puck(1.3, STAGE, 0.07, 72), M.soft(C.ink10, 0.55), root, OUT.x, LEVEL, z);
    kit.ring(group(root, OUT.x, LEVEL + STAGE * 0.52, z), 1.3, 0.085);
  });
  // your agents: four robots on their pad
  const ai = at(0);
  const robots = [
    [0.74, -0.68, C.pink30],
    [0.7, 0.7, C.yellow30],
    [-0.68, -0.72, C.purple30],
    [-0.64, 0.72, C.green20],
  ].map(([x, z, knob]) => {
    const r = makeRobot({ knob, scale: 0.98 }, tex);
    ai.add(r.root);
    return { ...r, x, z };
  });
  // your CRM: its board, with a card for each deal
  const crm = at(1);
  const board = group(crm, 0.16, 0, -0.5);
  [-0.85, 0.85].forEach((x) => mesh(G.block(0.2, 0.5, 0.2, 0.08, 0.03), M.soft(C.ink50), board, x, 0, 0));
  const face = group(board, 0, 0.32, -0.1);
  mesh(panel(2.62, 1.84, 0.24, 0.2, 0.06), M.soft(C.plum, 0.6), face, 0, 0.92, 0);
  const slot = (c, k) => [(c - 1) * 0.79, 1.5 - k * 0.46];
  const card = (tone) => mesh(panel(0.68, 0.36, 0.1, 0.09, 0.03), M.soft(tone.c30), face, 0, 0, 0.18);
  const put = (m, [x, y]) => m.position.set(x, y, 0.18);
  [[0, 0, 0], [0, 1, 1], [0, 2, 2], [1, 0, 2], [1, 1, 3], [2, 0, 0], [2, 1, 1]].forEach(([c, k, tone]) => put(card(TONES[tone]), slot(c, k)));
  const deal = { m: card(TONES[3]), at: [slot(0, 3), slot(1, 2), slot(2, 2)] };
  // your own apps: a window, and the crane that sets its last block
  const apps = at(2);
  const win = group(apps, 0.2, 0, -0.55);
  windowPanel(win, 2.3, 1.75);
  [
    [-0.62, 0.95, 0.78, 0.5, TONE.yellow],
    [-0.62, 0.36, 0.78, 0.44, TONE.green],
    [0.42, 0.36, 1.06, 0.44, TONE.purple],
  ].forEach(([x, y, w, h, tone]) => mesh(panel(w, h, 0.1, 0.1, 0.03), M.soft(tone.c30), win, x, y, 0.17));
  const crane = group(apps, -1.16, 0.06 - STAGE, 1.16);
  mesh(G.block(0.5, 0.2, 0.5, 0.12, 0.05), M.soft(C.plum, 0.6), crane);
  mesh(G.block(0.2, 3.0, 0.2, 0.06, 0.03), M.soft(C.yellow30, 0.55), crane, 0, 0.1, 0);
  const jib = group(crane, 0, 2.97, 0);
  jib.rotation.y = AZ;
  mesh(G.block(2.75, 0.2, 0.2, 0.06, 0.03), M.soft(C.yellow30, 0.55), jib, 0.95, 0, 0);
  mesh(G.block(0.4, 0.34, 0.34, 0.08, 0.04), M.soft(C.ink50), jib, -0.34, -0.1, 0);
  const hook = group(jib, 2.12, 0, 0);
  hook.rotation.y = -AZ;
  const cable = mesh(G.cylinder(0.018, 0.018, 1, 8), M.soft(C.plum), hook, 0, -1, 0, false);
  const block = mesh(panel(1.0, 0.48, 0.1, 0.12, 0.03), M.soft(TONE.pink.c30), hook, 0, -1.25, -0.06);
  return { robots, deal, jib, hook, cable, block };
}

export function createBase(container, { font, still = false, time = 0, pixel = 0 } = {}) {
  const stage = createStage(container, { still, pixel, cover: [-8, 13.6, -10.2, 10.6], shadow: 1280, fine: 2560 });
  const { root, tex } = stage;
  const clock = { value: 0 };
  const kit = pipeKit(TONES, clock);

  // the base: a plinth with the docks in its sides, tiled on top
  softShadow(root, tex.slab, 0.2, 0.1, BASE.s + 2, BASE.s + 2, 0.24, 0.005);
  mesh(G.block(BASE.s, BASE.h, BASE.s, BASE.r, 0.18, 18), M.soft(C.ink30, 0.7), root);
  const n = Math.floor(BASE.s - 0.6);
  const tiles = new THREE.InstancedMesh(G.block(0.95, 0.06, 0.95, 0.15, 0.028, 4, 2), M.soft("#ffffff", 0.7), n * n);
  const m4 = new THREE.Matrix4();
  const light = new THREE.Color(C.ink10);
  const dark = new THREE.Color(C.ink20).lerp(new THREE.Color(C.yellow20), 0.06);
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++) {
      m4.makeTranslation(a - (n - 1) / 2, BASE.h - 0.02, b - (n - 1) / 2);
      tiles.setMatrixAt(a * n + b, m4);
      tiles.setColorAt(a * n + b, (a + b) % 2 ? light : dark);
    }
  tiles.receiveShadow = true;
  root.add(tiles);

  // the pad the layers float over, with the stream running round it
  mesh(G.puck(ROUND_PAD, 0.12, 0.05, 96), M.soft(C.ink0, 0.5), root, 0, BASE.h, 0);
  mesh(G.disc(ROUND_PAD - 0.35, 96), M.soft(C.ink20, 0.7), root, 0, BASE.h + 0.125, 0, false).receiveShadow = true;
  kit.ring(group(root, 0, BASE.h + 0.1, 0), ROUND_PAD, 0.09);
  const docks = DOCK_X.map((x) => [x, GATE.h + 0.1, EDGE + GATE.z]);
  const colX = STRATA.half + 1.02;
  const strata = buildStrata(root, kit, KINDS, { font, docks, pad: BASE.h + 0.12, streamX: colX });

  // the lanes in, from each pad to its dock
  const inLen = PAD.z - PAD.s / 2 - EDGE + 0.6;
  KINDS.forEach(({ tone }, i) => {
    const x = DOCK_X[i];
    plate(root, tex, x, PAD.z, PAD.s, tone);
    mesh(G.block(LANE, LEVEL - 0.02, inLen, 0.05, 0.04, 4), M.soft(tone.c30), root, x, 0, EDGE + inLen / 2 - 0.3);
    for (let z = EDGE + 1.15; z < PAD.z - PAD.s / 2 - 0.25; z += 0.62) mesh(G.block(0.1, 0.02, 0.3, 0.05, 0.008, 4, 1), M.soft(tone.c20), root, x, LEVEL - 0.022, z, false).receiveShadow = true;
    gate(root, x, tone);
    FIELDS[i].forEach(([cx, cz, h, r, lean], k) => {
      crystal(root, tone, h, r, x + cx, LEVEL, PAD.z + cz, lean, k * 1.3 + i);
      rock(root, r * 1.75, x + cx + (k % 2 ? 0.14 : -0.1), LEVEL - 0.03, PAD.z + cz + 0.13, k * 1.9 + i);
    });
  });
  // the way out: a stream that gains a strand a layer, then three pipes
  const floorY = (i) => strata.level(i) + STRATA.h + STRATA.cell / 2;
  const runY = BASE.h + 0.6;
  const groundY = LEVEL + PIPE.r + 0.02;
  const headY = floorY(0) + 0.5;
  const column = new Route([[colX, headY, 0], [colX, runY, 0]]);
  kit.pipe(root, column, { bare: true, tip: 0.42, from: KINDS.map((_, i) => (i ? headY - floorY(i) : 0)), twist: 0.42, swell: 0.05 });
  const hoops = KINDS.map(({ tone }, i) => {
    const hoop = mesh(new THREE.TorusGeometry(0.6, 0.12, 18, 56), M.soft(tone.c30, 0.45), root, colX, floorY(i), 0);
    hoop.rotation.x = Math.PI / 2;
    return hoop;
  });
  // the hub, at its foot
  mesh(G.puck(0.92, 0.2, 0.08, 56), M.soft(C.ink10, 0.55), root, colX, BASE.h + 0.03, 0);
  mesh(G.puck(0.74, 1.04, 0.2, 56), M.soft(TONE.blue.c30, 0.5), root, colX, BASE.h + 0.1, 0);
  const drop = EDGE + 0.95;
  const end = OUT.x - OUT.s / 2 + 0.34;
  const routes = OUT.z.map((z) =>
    z === 0
      ? new Route([[colX, runY, 0], [drop, runY, 0], [drop, groundY, 0], [end, groundY, 0]])
      : new Route([[colX, runY, 0], [colX, runY, z], [drop, runY, z], [drop, groundY, z], [end, groundY, z]]),
  );
  const sparks = [];
  routes.forEach((route, i) => {
    const len = route.getLength();
    kit.pipe(root, route);
    sparks.push(kit.sparks(root, route));
    const at = (s) => s / len;
    kit.collar(root, route, at(0.84), { band: TONE.blue.c30 });
    if (OUT.z[i] !== 0) kit.collar(root, route, at(Math.abs(OUT.z[i]) - PIPE.elbow * 0.5 - 0.5), { band: TONE.blue.c30 });
    // where it comes down, and its plug at the outpost
    const foot = end - drop - 0.42;
    kit.collar(root, route, at(len - foot), { band: TONE.blue.c30 });
    kit.collar(root, route, at(len - 0.16), { r: PIPE.r + 0.15, h: 0.44, color: TONE.blue.c30 });
    [0.34, 0.74].forEach((k) => mesh(G.block(0.3, groundY - 0.2, 0.86, 0.1, 0.05, 5), M.soft(C.ink10, 0.6), root, lerp(drop, end, k), 0, OUT.z[i]));
  });
  const posts = buildOutposts(root, tex, kit);

  // the crew: one on each lane, with its cart
  const crew = KINDS.map(({ tone }) => {
    const who = makeAstronaut({ tone, scale: CREW, ground: tex.blob });
    const cart = makeCart(tone);
    root.add(who.root, cart.root);
    return { who, cart };
  });
  const engineer = makeAstronaut({ tone: TONE.blue, scale: CREW, ground: tex.blob });
  root.add(engineer.root);
  const operators = buildCrew(root, strata, colX);
  // one more in the warehouse: a pixel "+1" over the dock
  const pops = KINDS.map(({ tone }) => {
    const g = pixelText("+1", 0.14, tone.c40);
    g.rotation.set(-EL, AZ, 0, "YXZ");
    root.add(g);
    return g;
  });

  /* ── one moment ── */
  const ROUND = 4 * strata.beat; // a trip there and back; the four lanes start one beat apart
  const TRIP = 0.38; // the share of it that each way takes
  const FAR = PAD.z - PAD.s / 2 - 0.45;
  const NEAR = EDGE - 1.45;
  function draw(t) {
    clock.value = t;
    const floats = strata.draw(t);
    hoops.forEach((hoop, i) => (hoop.position.y = floorY(i) + floats[i][1]));
    operators(t);
    sparks.forEach((run) => run(t));
    crew.forEach(({ who, cart }, lane) => {
      // to the gate, in the warehouse, back to the field, then a turn while the cart fills
      const u = mod(t / ROUND - lane / 4, 1);
      const back = u > TRIP + 0.02;
      const out = clamp((u - TRIP - 0.04) / TRIP);
      const walk = back ? 1 - out : clamp(u / TRIP);
      const turn = smooth((u - 2 * TRIP - 0.05) / 0.1);
      const a = back ? Math.PI * (1 - turn) : 0; // 0 walks to the warehouse
      const dir = [Math.sin(a), -Math.cos(a)];
      const x = DOCK_X[lane];
      const z = lerp(FAR, NEAR, walk);
      const face = Math.atan2(dir[0], dir[1]);
      who.walk({ x, y: LEVEL, z, az: AZ, face, beat: walk * Math.PI * 9, stride: clamp(Math.min(walk, 1 - walk) / 0.07), pull: true, blink: bump(clamp((mod(t + lane * 1.5, 3.4) - 3.2) / 0.2)), show: z > EDGE - 0.5 });
      const cz = z - dir[1] * 0.86;
      cart.root.visible = cz > EDGE - 0.45;
      cart.root.position.set(x - dir[0] * 0.86, LEVEL, cz);
      cart.root.rotation.y = face;
      const full = back ? smooth((u - 0.94) / 0.05) : 1;
      cart.load.visible = full > 0.01;
      cart.load.scale.setScalar(Math.max(full, 0.01));
    });
    pops.forEach((g, lane) => {
      // one more, each time a cart is in
      const k = (mod(t / ROUND - lane / 4 - TRIP + 0.02, 1) * ROUND) / 1.5;
      g.visible = k < 1;
      g.position.set(DOCK_X[lane], 2.95 + 0.75 * (1 - (1 - clamp(k)) ** 3), EDGE + 0.35);
      g.scale.setScalar(Math.min(clamp(k / 0.12), clamp((1 - k) / 0.2)) || 1e-3);
    });
    {
      // from one pipe to the next, with a look at each
      const u = mod(t / 13 + 0.2, 1);
      const there = u < 0.5;
      const k = there ? u / 0.5 : (u - 0.5) / 0.5;
      const walk = clamp((k - 0.36) / 0.64);
      const a = there ? smooth((k - 0.24) / 0.12) : 1 - smooth((k - 0.24) / 0.12); // 0 faces the front pipe
      const z = there ? lerp(-1.2, -2.6, smooth(walk)) : lerp(-2.6, -1.2, smooth(walk));
      engineer.walk({ x: 7.0, y: 0, z, az: AZ, face: a * Math.PI, beat: walk * Math.PI * 6, stride: clamp(Math.min(walk, 1 - walk) / 0.12), blink: bump(clamp((mod(t, 3.9) - 3.7) / 0.2)) });
    }
    posts.robots.forEach((r, i) =>
      r.pose({ x: r.x, z: r.z, face: AZ + (i - 1.5) * 0.12, look: Math.sin(t * 0.7 + i * 1.9) * 0.4, hover: 0.02 + 0.03 * Math.sin(t * 1.6 + i * 1.4), blink: bump(clamp((mod(t + i * 1.1, 3.8) - 3.6) / 0.2)) }),
    );
    // a deal goes from one column to the next
    const w = mod(t / 9 + 0.3, 1) * 3;
    const [from, to] = w < 1 ? [0, 1] : [1, 2];
    const go = w < 2 ? smooth(((w % 1) - 0.62) / 0.3) : 1;
    const size = w < 0.14 ? smooth(w / 0.14) : w > 2.86 ? smooth((3 - w) / 0.14) : 1;
    const { m, at } = posts.deal;
    m.position.set(lerp(at[from][0], at[to][0], go), lerp(at[from][1], at[to][1], go), 0.18 + 0.16 * Math.sin(Math.PI * go));
    m.scale.setScalar(Math.max(size, 0.01));
    const c = mod(t / 9, 1);
    const down = c < 0.35 ? c / 0.35 : c < 0.6 ? 1 : c < 0.95 ? 1 - (c - 0.6) / 0.35 : 0;
    const drop = 0.55 + 0.75 * (down * down * (3 - 2 * down));
    posts.cable.scale.y = drop;
    posts.cable.position.y = -drop;
    posts.block.position.y = -drop - 0.22;
  }

  // the picture holds the fields, the outposts and the top layer, and the layers stay on the page's axis
  stage.frame(
    [
      [DOCK_X[0] - PAD.s / 2, 0, PAD.z + PAD.s / 2],
      [DOCK_X[3] + PAD.s / 2, -0.2, PAD.z + PAD.s / 2],
      [OUT.x + OUT.s / 2, 0, OUT.z[2] - OUT.s / 2],
      [OUT.x + OUT.s / 2, -0.2, OUT.z[0] + OUT.s / 2],
      [-STRATA.half + 0.7, strata.top + 2.0, -STRATA.half + 0.7],
    ],
    { axis: [0, 0, 0] },
  );
  const spots = () => ({
    ...Object.fromEntries(KINDS.map((k, i) => [k.id, stage.place(DOCK_X[i], 0.1, PAD.z + PAD.s / 2 + 0.1)])),
    ...Object.fromEntries(OUT.ids.map((id, i) => [id, stage.place(OUT.x + OUT.s / 2 + 0.1, 0.1, OUT.z[i])])),
  });
  return stage.play(draw, spots, time);
}
