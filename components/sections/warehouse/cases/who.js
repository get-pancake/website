// Identify who to reach out to. Everyone you know and everyone in your market stands in one crowd, at rest.
// Something happens, and one of them wakes up: your agent sees it, and that person comes to the front, on one of
// the five places of those to contact now. The places fill up, then the next round starts.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, hash, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE, makePerson } from "../base/cast.js";
import { AZ } from "../base/view.js";
import { TOP, agent, blinks, dye, openCase, resting, smooth, soft, span } from "./kit.js";

const STEP = 6; // seconds for one person
const [COLS, LINES] = [8, 6];
const SMALL = 0.58; // how big they are in the crowd
/** where somebody stands in the crowd: every other line is half a step aside */
const spot = (col, line) => [-2.02 + (col + (line % 2) / 2) * 0.78, -3.64 + line * 0.74];
/** who comes out of it, in this order: far enough from your agent, whom their words would cover */
const PICKS = [
  [5, 4],
  [7, 1],
  [3, 1],
  [4, 5],
  [5, 2],
];
const LOOP = STEP * PICKS.length + 2;
/** the places in front */
const PLACE = { x: -2.02, z: 2.62, gap: 1.3 };
const HOST = [-3.3, -1.05]; // your agent

/** the whole crowd as one piece: a person at rest (base/cast.js), their eyes closed */
function sleeper() {
  const g = new THREE.Group();
  const part = (geo, color, x, y, z) => mesh(geo, M.soft(color, 0.72), g, x, y, z);
  [
    [0.5, -0.035, 0.02, 0.02, TONE.pink],
    [0.49, 0.05, 0.22, -0.02, TONE.purple],
    [0.5, -0.01, 0.45, 0.01, TONE.yellow],
  ].forEach(([r, x, y, z, tone]) => {
    part(G.puck(r, 0.235, 0.095, 18), tone.c20, x, y, z);
    part(G.disc(r - 0.098, 18), tone.c30, x, y + 0.2365, z);
  });
  [
    [-0.13, 0.09, 0.07],
    [0.115, 0.065, 0.085],
  ].forEach(([x, z, r]) => part(G.sphere(1, 10, 6), C.plum, x, 0.69, z).scale.set(r, 0.02, 0.022));
  return bake(g).children[0];
}

export async function createWho(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.blue });
  const { root, tex, kit, breath } = stage;

  const places = PICKS.map((_, i) => [PLACE.x + i * PLACE.gap, PLACE.z]);
  await stage.fixed((g) => {
    const wide = (PICKS.length - 1) * PLACE.gap + 1.5;
    mesh(G.block(wide, 0.07, 1.5, 0.5, 0.025, 12), M.soft(TONE.pink.c20, 0.66), g, PLACE.x + ((PICKS.length - 1) * PLACE.gap) / 2, TOP - 0.01, PLACE.z);
    mesh(G.puck(0.86, 0.2, 0.07, 52), M.soft(C.ink10, 0.5), g, HOST[0], TOP, HOST[1]);
  });
  kit.ring(group(root, HOST[0], TOP + 0.1, HOST[1]), 0.86, 0.075);

  // those who sleep, for good
  const calm = Array.from({ length: COLS * LINES }, (_, n) => [n % COLS, Math.floor(n / COLS)]).filter(([col, line]) => !PICKS.some(([c, l]) => c === col && l === line));
  const one = sleeper();
  const crowd = new THREE.InstancedMesh(one.geometry, one.material, calm.length);
  const shades = new THREE.InstancedMesh(G.floorPlane(1, 1), softShadow(new THREE.Group(), tex.blob, 0, 0, 1, 1, 0.3).material, calm.length);
  const [at, m4, up] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3(0, 1, 0)];
  const [turn, size] = [new THREE.Quaternion(), new THREE.Vector3()];
  calm.forEach(([col, line], n) => {
    const [x, z] = spot(col, line);
    at.set(x + (hash(n, 1) - 0.5) * 0.09, TOP, z + (hash(n, 2) - 0.5) * 0.09);
    crowd.setMatrixAt(n, m4.compose(at, turn.setFromAxisAngle(up, AZ + (hash(n, 3) - 0.5) * 0.7), size.setScalar(SMALL)));
    at.y += 0.007;
    shades.setMatrixAt(n, m4.compose(at, turn.identity(), size.set(SMALL * 1.7, 1, SMALL * 1.7)));
  });
  crowd.castShadow = crowd.receiveShadow = true;
  shades.renderOrder = 1;
  root.add(crowd, shades);
  resting(crowd);
  await breath();

  const picks = PICKS.map(([col, line], i) => {
    const [x, z] = spot(col, line);
    const place = mesh(G.puck(0.56, 0.1, 0.04, 44), M.soft(C.ink0, 0.55), root, places[i][0], TOP + 0.04, places[i][1]);
    const step = mesh(G.puck(0.36, 1, 0.04, 40), M.soft(TONE.pink.c30, 0.55), root, x, TOP - 0.02, z);
    const who = makePerson({ scale: SMALL, az: AZ }, tex);
    root.add(who.root);
    return { ...who, i, x, z, to: places[i], step, rest: resting(who.root), skin: dye(place), look: clamp(Math.atan2(x - HOST[0], z - HOST[1]) - AZ, -0.2, 0.75) };
  });
  await breath();
  const robot = agent(root, tex, HOST, C.pink30, 1.16);

  function draw(t) {
    stage.tick(t);
    const v = mod(t, LOOP);
    for (const { i, x, z, to, step, rest, skin, pose, root: g } of picks) {
      // 0.2 something happens and they wake up, over the others; 3.3 they set off; 4.5 they are there
      const u = v - i * STEP;
      const awake = soft(u, 0.2, 0.7);
      const go = smooth(span(u, 3.3, 4.5));
      const high = 0.62 * awake * (1 - soft(u, 3.5, 4));
      const lift = lerp(high, 0.14, go) + 1.5 * 4 * go * (1 - go);
      const s = lerp(lerp(SMALL, 0.66, awake), 0.9, go);
      rest.value = 1 - awake;
      pose({ x: lerp(x, to[0], go), y: TOP + lift, z: lerp(z, to[1], go), face: AZ, blink: Math.max(1 - soft(u, 0.3, 0.6), blinks(t, i)) });
      g.scale.setScalar(s);
      step.visible = high > 0.01;
      step.scale.y = Math.max(high + 0.02, 0.01);
      skin(C.ink0, TONE.green.c30, soft(u, 4.4, 4.7));
      stage.tag(`who-${i}`, x, TOP + 0.62 + 0.62, z, Math.min(span(u, 0.55, 0.8), 1 - span(u, 3.1, 3.3)));
      stage.tag(`who-added-${i}`, to[0] + 0.4, TOP + 0.5, to[1] - 0.4, Math.min(span(u, 4.6, 4.85), 1 - span(u, STEP + 0.1, STEP + 0.35)));
    }
    const n = clamp(Math.floor(v / STEP), 0, picks.length - 1);
    const u = v - n * STEP;
    robot(t, { y: TOP + 0.2, face: AZ, look: lerp(n ? picks[n - 1].look : 0.3, picks[n].look, soft(u, 0.1, 0.8)) });
    stage.tag("who-agent", HOST[0], TOP + 2.0, HOST[1], Math.min(span(u, 1.5, 1.75), 1 - span(u, 4.8, 5)));
    stage.tag("agent", HOST[0] + 0.62, TOP + 0.05, HOST[1] + 0.62);
    stage.tag("who-crowd", 4.7, TOP, -0.7);
    stage.tag("who-now", 0.6, TOP, 4.3);
  }
  return stage.play(draw, { ...options, round: (t) => Math.floor(t / LOOP) });
}
