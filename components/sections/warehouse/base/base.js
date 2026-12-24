// The warehouse as a little base that runs by itself: an isometric scene in the kitchen's toy
// finish. Your tools and the data providers are the fields on the left. Astronauts pull the raw
// ore up to its layer (crew.js); every customer comes together on its way down, one layer after the
// other (strata.js); and three pipes take the energy to your agents, your CRM and your own apps
// (pipes.js). layout.js says where everything stands, and stage.js keeps it smooth.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { BASE, EDGE, FIELD, LANE, LANE_X, LEVEL, OUT, ROAD, ROD_X, VIEW, road, slope } from "./layout.js";
import { PIPE, Route, pipeKit, socket } from "./pipes.js";
import { AZ, createStage } from "./stage.js";
import { DARK, buildStrata } from "./strata.js";
import { buildCrew } from "./crew.js";
import { HOLDS, shows, stopOn, zoomOf } from "./tour.js";
import { TONE, crystal, makeAstronaut, makeRobot, panel, rock } from "./cast.js";
import { blinks, smooth, soft } from "./time.js";

/** the lanes from the left, and their layers from the top. They are colours, and nothing else */
const TONES = [TONE.yellow, TONE.pink, TONE.purple, TONE.green];

const STAGE = 0.24; // the height of an outpost's stage
const ROUND_PAD = 3.2; // the pad under the layers
const MOUTH = BASE.h + 1.14; // the top of the hub, where the customers go in
const RUN = BASE.h + 0.6; // the pipes, over the base
const GROUND = LEVEL + PIPE.r + 0.02; // and on the ground
const TURN = OUT.z[0]; // the elbow of the first pipe, as far on x as on z: on the middle line
const DOWN = 6.35; // where the last one goes into the floor

/** the crystals of each field: x, z, height, radius, lean */
const FIELDS = [
  [[-0.66, 0.16, 1.2, 0.3, 0.12], [-0.1, 0.58, 0.86, 0.26, -0.1], [0.5, 0.36, 1.02, 0.28, -0.12], [-0.2, 0.0, 0.6, 0.2, 0.04], [0.74, -0.14, 0.48, 0.17, -0.18]],
  [[-0.6, 0.42, 0.92, 0.27, 0.1], [0.04, 0.22, 1.26, 0.31, -0.05], [0.62, 0.5, 0.82, 0.25, -0.14], [0.72, -0.12, 0.54, 0.18, -0.1], [-0.72, -0.16, 0.5, 0.18, 0.16]],
  [[-0.66, 0.24, 1.0, 0.28, 0.12], [-0.06, 0.62, 0.7, 0.23, 0.04], [0.56, 0.22, 1.24, 0.31, -0.1], [0.02, 0.04, 0.82, 0.23, -0.04], [0.66, 0.72, 0.46, 0.17, -0.16]],
  [[-0.5, 0.5, 1.14, 0.3, 0.08], [0.14, 0.2, 0.84, 0.25, -0.06], [0.66, 0.44, 1.06, 0.28, -0.14], [-0.74, 0.0, 0.62, 0.2, 0.14], [0.2, 0.72, 0.5, 0.18, 0.0]],
];

function plate(root, tex, x, z, w, d, tone) {
  softShadow(root, tex.rect, x + 0.1, z + 0.05, w + 1.3, d + 1.3, 0.2, 0.006);
  mesh(G.block(w, LEVEL, d, 0.52, 0.09, 12), M.soft(C.ink10, 0.62), root, x, 0, z);
  mesh(G.block(w - 0.36, 0.05, d - 0.36, 0.38, 0.02, 10), M.soft(tone.c10, 0.7), root, x, LEVEL - 0.02, z);
}

/** a lane: one plate that lies on its field and bends up to the edge of the base */
function laneGeo() {
  const thick = 0.2;
  const round = 0.05;
  const start = ROAD.from + 0.5;
  const along = Array.from({ length: 41 }, (_, k) => lerp(start, ROAD.to, k / 40));
  // `d` under its top, straight through the plate
  const at = (z, d = 0) => {
    const a = Math.atan(slope(z));
    return [z - d * Math.sin(a), road(z) - d * Math.cos(a)];
  };
  const a = Math.atan(slope(ROAD.to));
  const [cz, cy] = at(ROAD.to, thick / 2);
  const tip = Array.from({ length: 9 }, (_, k) => {
    const b = a - ((k + 1) / 10) * Math.PI; // from its top, round to the other side
    return [cz + (thick / 2) * Math.sin(b), cy + (thick / 2) * Math.cos(b)];
  });
  const side = [...along.map((z) => at(z)), ...tip, ...along.reverse().map((z) => at(z, thick))];
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(side.map(([z, y]) => new THREE.Vector2(-z, y))), { depth: LANE - 2 * round, bevelEnabled: true, bevelThickness: round, bevelSize: round, bevelOffset: -round, bevelSegments: 3 });
  g.translate(0, 0, round - LANE / 2);
  g.rotateY(Math.PI / 2);
  return G.smooth(g);
}

function buildOutposts(g, tex) {
  OUT.z.forEach((z) => {
    plate(g, tex, OUT.x, z, OUT.s, OUT.s, TONE.blue);
    mesh(G.puck(1.3, STAGE, 0.07, 72), M.soft(C.ink10, 0.55), g, OUT.x, LEVEL, z);
  });
  // your CRM: its board, with a card for each deal
  const board = group(g, OUT.x + 0.16, LEVEL + STAGE, OUT.z[1] - 0.5);
  [-0.85, 0.85].forEach((x) => mesh(G.block(0.2, 0.5, 0.2, 0.08, 0.03), M.soft(C.ink50), board, x, 0, 0));
  mesh(panel(2.62, 1.84, 0.24, 0.2, 0.06), M.soft(C.plum, 0.6), board, 0, 1.24, -0.1);
  [[0, 0, 0], [0, 1, 1], [0, 2, 2], [1, 0, 2], [1, 1, 3], [2, 0, 0], [2, 1, 1]].forEach(([c, k, tone]) => mesh(CARD(), M.soft(TONES[tone].c30), board, ...cell(c, k)));
  // your own apps: a window under construction, and its crane
  const win = group(g, OUT.x + 0.2, LEVEL + STAGE, OUT.z[2] - 0.55);
  mesh(panel(2.3, 1.75, 0.2, 0.2, 0.06), M.soft(C.ink0, 0.5), win, 0, 0.875, 0);
  mesh(panel(2.12, 0.26, 0.1, 0.05, 0.02), M.soft(C.plum, 0.6), win, 0, 1.51, 0.18, false);
  [C.pink30, C.yellow30, C.green20].forEach((c, k) => mesh(G.sphere(0.045, 12, 10), M.soft(c, 0.5), win, -0.87 + k * 0.16, 1.51, 0.235, false));
  [
    [-0.62, 0.95, 0.78, 0.5, TONE.yellow],
    [-0.62, 0.36, 0.78, 0.44, TONE.green],
    [0.42, 0.36, 1.06, 0.44, TONE.purple],
  ].forEach(([x, y, w, h, tone]) => mesh(panel(w, h, 0.1, 0.1, 0.03), M.soft(tone.c30), win, x, y, 0.17));
  const crane = group(g, ...CRANE);
  mesh(G.block(0.5, 0.2, 0.5, 0.12, 0.05), M.soft(C.plum, 0.6), crane, 0, -2.97, 0);
  mesh(G.block(0.2, 3.0, 0.2, 0.06, 0.03), M.soft(C.yellow30, 0.55), crane, 0, -2.87, 0);
  const jib = group(crane);
  jib.rotation.y = AZ;
  mesh(G.block(2.75, 0.2, 0.2, 0.06, 0.03), M.soft(C.yellow30, 0.55), jib, 0.95, 0, 0);
  mesh(G.block(0.4, 0.34, 0.34, 0.08, 0.04), M.soft(C.ink50), jib, -0.34, -0.1, 0);
}
const CARD = () => panel(0.68, 0.36, 0.1, 0.09, 0.03);
/** the place of a card on the board: column, row */
const cell = (c, k, up = 0) => [(c - 1) * 0.79, 1.82 - k * 0.46, 0.08 + up];
const CRANE = [OUT.x - 1.16, LEVEL + 3.03, OUT.z[2] + 1.16]; // its top
const HOOK = 2.12; // how far out it lifts

/** the window goes to the next step of the tour like a camera on a rail: it sets off softly and stops
    without going past. `PULL` is how fast, in 1/s */
const PULL = 4.6;
/** builds the scene in `container`; `time` is the moment it starts at. With `tour`, the container says
    which step it is at (`data-step`), and the picture and its tags go there (base/tour.js) */
export async function createBase(container, { still = false, time, signal, tour = false }) {
  const stage = await createStage(container, { view: VIEW, still, signal, cover: [-7.3, 13.1, -9.95, 10.45], shadow: 1216 });
  const { root, tex, breath, fixed } = stage;
  const clock = { value: 0 };
  const kit = pipeKit(TONES, clock);

  // the base: a plinth, tiled on top, and the pad the layers float over
  await fixed((g) => {
    softShadow(g, tex.slab, 0.2, 0.1, BASE.s + 2, BASE.s + 2, 0.24, 0.005);
    mesh(G.block(BASE.s, BASE.h, BASE.s, BASE.r, 0.18, 18), M.soft(C.ink30, 0.7), g);
    mesh(G.puck(ROUND_PAD, 0.12, 0.05, 96), M.soft(C.ink0, 0.5), g, 0, BASE.h, 0);
    mesh(G.disc(ROUND_PAD - 0.35, 96), M.soft(C.ink20, 0.7), g, 0, BASE.h + 0.125, 0, false).receiveShadow = true;
  });
  const n = Math.floor(BASE.s - 0.6);
  const tiles = new THREE.InstancedMesh(G.block(0.95, 0.06, 0.95, 0.15, 0.028, 4, 2), M.soft("#ffffff", 0.7), n * n);
  const m4 = new THREE.Matrix4();
  const light = new THREE.Color(C.ink10);
  const dark = new THREE.Color(C.ink20).lerp(new THREE.Color(C.yellow20), 0.06);
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++) {
      tiles.setMatrixAt(a * n + b, m4.makeTranslation(a - (n - 1) / 2, BASE.h - 0.02, b - (n - 1) / 2));
      tiles.setColorAt(a * n + b, (a + b) % 2 ? light : dark);
    }
  tiles.receiveShadow = true;
  root.add(tiles);
  kit.ring(group(root, 0, BASE.h + 0.1, 0), ROUND_PAD, 0.09);
  await breath();

  // the fields, and their lanes
  const lane = laneGeo();
  await breath();
  for (const [i, tone] of TONES.entries())
    await fixed((g) => {
      const x = LANE_X[i];
      softShadow(g, tex.rect, x + 0.1, (ROAD.from + EDGE) / 2, LANE + 1, ROAD.from - EDGE + 1, 0.2, 0.005);
      plate(g, tex, x, FIELD.front - FIELD.d / 2, FIELD.w, FIELD.d, tone);
      mesh(lane, M.soft(tone.c30), g, x, 0, 0);
      for (let z = 8.32; z > ROAD.to + 0.3; z -= 0.56) {
        const dash = mesh(G.block(0.1, 0.02, 0.28, 0.05, 0.008, 4, 1), M.soft(tone.c20), g, x, road(z) - 0.004, z, false);
        dash.rotation.x = Math.atan(slope(z));
        dash.receiveShadow = true;
      }
      FIELDS[i].forEach(([cx, cz, h, r, lean], k) => {
        crystal(g, tone, h, r, x + cx, LEVEL, FIELD.z + cz, lean, k * 1.3 + i);
        rock(g, r * 1.75, x + cx + (k % 2 ? 0.14 : -0.1), LEVEL - 0.03, FIELD.z + cz + 0.13, k * 1.9 + i);
      });
    });

  const layers = await buildStrata(stage, kit, TONES, MOUTH);

  // the hub at the foot of the rod, and the three pipes out of it
  const drop = EDGE + 0.95;
  const end = OUT.x - OUT.s / 2 + 0.34;
  const routes = OUT.z.map((z) =>
    z === 0
      ? new Route([[ROD_X, RUN, 0], [drop, RUN, 0], [drop, GROUND, 0], [end, GROUND, 0]])
      : new Route([[ROD_X, RUN, 0], [ROD_X, RUN, z], [drop, RUN, z], [drop, GROUND, z], [end, GROUND, z]]),
  );
  await fixed((g) => {
    mesh(G.puck(0.92, 0.2, 0.08, 56), M.soft(C.ink10, 0.55), g, ROD_X, BASE.h + 0.03, 0);
    mesh(G.puck(0.74, MOUTH - BASE.h - 0.1, 0.2, 56), M.soft(TONE.blue.c30, 0.5), g, ROD_X, BASE.h + 0.1, 0);
    mesh(new THREE.TorusGeometry(0.53, 0.07, 14, 52).rotateX(Math.PI / 2), M.soft(TONE.blue.c20, 0.5), g, ROD_X, MOUTH, 0);
    mesh(G.disc(0.52, 48), M.glow(DARK), g, ROD_X, MOUTH + 0.006, 0, false);
    routes.forEach((route, i) => {
      const len = route.getLength();
      const ring = (s, look) => kit.collar(g, route, s / len, { band: TONE.blue.c30, ...look });
      ring(0.84);
      if (OUT.z[i] !== 0) ring(Math.abs(OUT.z[i]) - PIPE.elbow * 0.5 - 0.5);
      // where it comes down, and its plug at the outpost
      ring(len - (end - drop - 0.42));
      ring(len - 0.16, { r: PIPE.r + 0.15, h: 0.44, color: TONE.blue.c30 });
      [0.34, 0.74].forEach((k) => mesh(G.block(0.3, GROUND - 0.2, 0.86, 0.1, 0.05, 5), M.soft(C.ink10, 0.6), g, lerp(drop, end, k), 0, OUT.z[i]));
    });
  });
  // and a fourth one, from the elbow of the first: over the front corner of the base and into the floor,
  // on the middle line of the picture. The use cases under it take it from there (cases/kit.js)
  const under = new Route([[TURN, RUN, TURN], [DOWN, RUN, DOWN], [DOWN, 0, DOWN]]);
  await fixed((g) => {
    mesh(G.puck(0.66, 1.06, 0.2, 52), M.soft(TONE.blue.c30, 0.5), g, TURN, RUN - 0.56, TURN);
    mesh(G.puck(0.72, 0.2, 0.07, 52), M.soft(C.ink10, 0.5), g, TURN, RUN - 0.62, TURN);
    kit.collar(g, under, 0.3, { band: TONE.blue.c30 });
    softShadow(g, tex.blob, DOWN + 0.1, DOWN + 0.05, 2.6, 2.6, 0.34, 0.012);
    socket(g, DOWN, 0.02, DOWN);
  });
  routes.push(under);
  const sparks = [];
  for (const route of routes) {
    kit.pipe(root, route);
    sparks.push(kit.sparks(root, route));
    await breath();
  }

  // the outposts: your agents on the first one, then what moves on the two others
  await fixed((g) => buildOutposts(g, tex));
  OUT.z.forEach((z) => kit.ring(group(root, OUT.x, LEVEL + STAGE * 0.52, z), 1.3, 0.085));
  const robots = [
    [0.74, -0.68, C.pink30],
    [0.7, 0.7, C.yellow30],
    [-0.68, -0.72, C.purple30],
    [-0.64, 0.72, C.green20],
  ].map(([x, z, knob]) => {
    const r = makeRobot({ knob, scale: 0.98 }, tex);
    root.add(r.root);
    return { ...r, x: OUT.x + x, z: OUT.z[0] + z };
  });
  const board = group(root, OUT.x + 0.16, LEVEL + STAGE, OUT.z[1] - 0.5);
  const deal = mesh(CARD(), M.soft(TONES[3].c30), board);
  const stops = [cell(0, 3), cell(1, 2), cell(2, 2)];
  const hook = group(root, CRANE[0] + HOOK * Math.cos(AZ), CRANE[1], CRANE[2] - HOOK * Math.sin(AZ));
  const cable = mesh(G.cylinder(0.018, 0.018, 1, 8), M.soft(C.plum), hook, 0, -1, 0, false);
  const block = mesh(panel(1.0, 0.48, 0.1, 0.12, 0.03), M.soft(TONE.pink.c30), hook, 0, -1.25, -0.06);
  await breath();

  const crew = await buildCrew(stage, TONES);
  const engineer = makeAstronaut({ tone: TONE.blue, scale: 0.8, ground: tex.blob });
  root.add(engineer.root);
  await breath();

  let eye = null;
  let speed = [0, 0, 0, 0];
  const on = {};
  let was = time;
  function look(t) {
    const step = Number(container.dataset.step) || 0;
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const to = stopOn(step, aspect);
    const dt = clamp(t - was, 0, 0.05);
    const jump = still || !eye || t < was;
    was = t;
    if (jump) {
      eye = to;
      speed = [0, 0, 0, 0];
    } else {
      speed = speed.map((v, i) => v + (PULL * PULL * (to[i] - eye[i]) - 2 * PULL * v) * dt);
      eye = eye.map((x, i) => x + speed[i] * dt);
    }
    stage.aim(eye);
    container.style.setProperty("--zoom", zoomOf(eye, aspect).toFixed(3));
    for (const [id, at] of Object.entries(HOLDS)) {
      const want = shows(step, id) ? 1 : 0;
      on[id] = jump ? want : clamp((on[id] ?? want) + Math.sign(want - (on[id] ?? want)) * dt * 4);
      stage.tag(id, ...at, on[id]);
    }
  }

  function draw(t) {
    if (tour) look(t);
    clock.value = t;
    layers(t);
    crew(t);
    sparks.forEach((run) => run(t));
    {
      // the engineer goes from one pipe to the next, with a look at each
      const u = mod(t / 13 + 0.2, 1) * 2;
      const back = u >= 1;
      const k = u % 1;
      const walk = clamp((k - 0.36) / 0.64);
      const turn = soft(k, 0.24, 0.36); // it faces the front pipe at 0
      const way = smooth(walk);
      engineer.walk({ x: 7.0, y: 0, z: back ? lerp(-2.6, -1.2, way) : lerp(-1.2, -2.6, way), face: (back ? 1 - turn : turn) * Math.PI, beat: walk * Math.PI * 6, stride: clamp(Math.min(walk, 1 - walk) / 0.12), blink: blinks(t, 0, 3.9) });
    }
    robots.forEach((r, i) => r.pose({ x: r.x, y: LEVEL + STAGE, z: r.z, face: AZ + (i - 1.5) * 0.12, look: Math.sin(t * 0.7 + i * 1.9) * 0.4, hover: 0.02 + 0.03 * Math.sin(t * 1.6 + i * 1.4), blink: blinks(t, i) }));
    // a deal goes from one column to the next
    const w = mod(t / 9 + 0.3, 1) * 3;
    const [from, to] = w < 1 ? [stops[0], stops[1]] : [stops[1], stops[2]];
    const go = w < 2 ? soft(w % 1, 0.62, 0.92) : 1;
    deal.position.set(lerp(from[0], to[0], go), lerp(from[1], to[1], go), from[2] + 0.16 * Math.sin(Math.PI * go));
    deal.scale.setScalar(Math.max(0.01, soft(w, 0, 0.14) * (1 - soft(w, 2.86, 3))));
    // and the crane sets the last block of the window
    const c = mod(t / 9, 1);
    const down = 0.55 + 0.75 * soft(c, 0, 0.35) * (1 - soft(c, 0.6, 0.95));
    cable.scale.y = down;
    cable.position.y = -down;
    block.position.y = -down - 0.22;
  }
  return stage.play(draw, { time });
}
