// Identify your ambassadors. Your users are in front. Your agent finds the one who uses your
// product the most, and that one goes up and gets the megaphone. Somebody new comes to the free
// place each time. Three ambassadors, then the next round starts.

import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE, makePerson } from "../base/cast.js";
import { veer } from "../base/time.js";
import { AZ } from "../base/view.js";
import { megaphone } from "../pieces/pieces.js";
import { TOP, agent, blinks, dye, openCase, pop, smooth, soft, span } from "./kit.js";

const STEP = 6;
const HIGH = 0.72; // the podiums
const PODIUMS = [
  { x: -1.1, z: -2.15, tone: TONE.pink },
  { x: 1.0, z: -2.15, tone: TONE.purple },
  { x: 3.1, z: -2.15, tone: TONE.yellow },
];
/** where the users stand, on x and z; the first three go up, in that order */
const CROWD = [
  [-0.45, 2.05],
  [0.8, 0.8],
  [2.05, -0.45],
  [1.35, 3.1],
  [3.1, 1.35],
];
/** where the new ones come from, each to its place */
const DOORS = [
  [-0.75, 3.95],
  [3.75, 3.75],
  [3.95, 0.35],
];
const LOOP = STEP * PODIUMS.length + 1.4;
const HOST = [-3.15, -1.15];
/** the names of the two places */
const USERS = [3.2, TOP, 3.2];
const STAGE = [4.7, TOP, -0.9]; // in front of them: nothing is said there
const SIZE = 0.94;

export async function createAmbassadors(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.purple });
  const { root, tex, kit, breath } = stage;

  await stage.fixed((g) => {
    PODIUMS.forEach(({ x, z, tone }) => {
      softShadow(g, tex.blob, x + 0.07, z + 0.06, 2.7, 2.7, 0.3, TOP + 0.01);
      mesh(G.puck(0.98, 0.2, 0.07, 60), M.soft(C.ink10, 0.5), g, x, TOP, z);
      mesh(G.puck(0.82, HIGH - 0.16, 0.08, 56), M.soft(tone.c30, 0.5), g, x, TOP + 0.16, z);
    });
    mesh(G.puck(0.86, 0.2, 0.07, 52), M.soft(C.ink10, 0.5), g, HOST[0], TOP, HOST[1]);
  });
  kit.ring(group(root, HOST[0], TOP + 0.1, HOST[1]), 0.86, 0.075);
  const tops = PODIUMS.map(({ x, z }) => dye(mesh(G.puck(0.7, 0.08, 0.03, 52), M.soft(C.ink0, 0.5), root, x, TOP + HIGH - 0.04, z)));
  const spots = CROWD.map(([x, z]) => dye(mesh(G.puck(0.6, 0.08, 0.03, 44), M.soft(C.ink0, 0.6), root, x, TOP, z)));
  const horns = PODIUMS.map(({ x, z }) => {
    const g = group(root, x + 0.62, TOP + HIGH + 0.62, z + 0.12);
    const horn = group(g);
    megaphone(horn);
    horn.scale.setScalar(0.5);
    bake(horn);
    return g;
  });
  await breath();

  const person = () => {
    const who = makePerson({ scale: SIZE, az: AZ }, tex);
    root.add(who.root);
    return who;
  };
  const users = CROWD.map((spot, i) => ({ ...person(), spot, i }));
  await breath();
  const fresh = PODIUMS.map((_, i) => ({ ...person(), door: DOORS[i], spot: CROWD[i], i }));
  await breath();
  const robot = agent(root, tex, HOST, C.yellow30, 1.16);

  const far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const way = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  function draw(t) {
    stage.tick(t);
    const v = mod(t, LOOP);
    users.forEach(({ pose, spot, i }) => {
      const up = PODIUMS[i];
      if (!up) return pose({ x: spot[0], y: TOP + 0.06, z: spot[1], face: Math.PI * 1.06, blink: blinks(t, i) });
      // 0.2 why that one, 2.5 it goes to its podium, 3.6 it is up there and gets the megaphone
      const u = v - i * STEP;
      const foot = [up.x, up.z + 1.1];
      const long = far(spot, foot);
      const go = span(u, 2.4, 2.4 + 0.45 + long * 0.22);
      const there = 2.85 + long * 0.22;
      const climb = soft(u, there - 0.05, there + 0.4);
      const came = smooth(go);
      const x = lerp(spot[0], foot[0], came);
      const z = lerp(lerp(spot[1], foot[1], came), up.z, climb);
      const y = lerp(0.06 * (1 - came), HIGH + 0.04, climb) + 0.34 * 4 * climb * (1 - climb);
      pose({
        x,
        y: TOP + y,
        z,
        face: go > 0 ? veer(way(spot, foot), AZ, soft(u, there + 0.1, there + 0.6)) : Math.PI * 1.06,
        beat: came * long * 4.2,
        stride: 4 * go * (1 - go),
        blink: blinks(t, i),
      });
      spots[i](C.ink0, TONE.pink.c30, soft(u, 0.1, 0.4) * (1 - soft(u, 2.6, 3)));
      tops[i](C.ink0, TONE.green.c30, soft(u, there + 0.35, there + 0.7));
      const horn = pop(span(u, there + 0.4, there + 0.8));
      horns[i].visible = horn > 0.02;
      horns[i].scale.setScalar(Math.max(horn, 0.01));
      stage.tag(`fan-${i}`, spot[0], TOP + 1.16, spot[1], Math.min(span(u, 0.3, 0.55), 1 - span(u, 2.3, 2.5)));
      const told = Math.max(there + 0.6, 4.1); // once your agent has nothing more to say
      stage.tag(`fan-does-${i}`, up.x, TOP + HIGH + 1.24, up.z, Math.min(span(u, told, told + 0.25), i === PODIUMS.length - 1 ? 1 : 1 - span(u, STEP - 0.15, STEP + 0.05)));
    });
    // somebody new for the place that is free
    fresh.forEach(({ pose, door, spot, root: g, i }) => {
      const u = v - i * STEP - 4.1;
      const long = far(door, spot);
      const go = span(u, 0.1, 0.6 + long * 0.24);
      const came = smooth(go);
      const size = pop(span(u, 0, 0.35));
      pose({
        x: lerp(door[0], spot[0], came),
        y: TOP + 0.06 * soft(go, 0.85, 0.97),
        z: lerp(door[1], spot[1], came),
        face: veer(way(door, spot), Math.PI * 1.06, soft(go, 0.85, 1)),
        beat: came * long * 4.2,
        stride: 4 * go * (1 - go),
        blink: blinks(t, i + 5),
        show: size > 0.02,
      });
      g.scale.setScalar(SIZE * Math.max(size, 0.01));
    });
    const n = clamp(Math.floor(v / STEP), 0, PODIUMS.length - 1);
    const u = v - n * STEP;
    stage.tag("fan-agent", HOST[0], TOP + 2.02, HOST[1], Math.min(span(u, 1.3, 1.55), 1 - span(u, 3.9, 4.1)));
    stage.tag("agent", HOST[0] + 0.62, TOP + 0.05, HOST[1] + 0.62);
    stage.tag("fan-users", ...USERS);
    stage.tag("fan-stage", ...STAGE);
    robot(t, { y: TOP + 0.2, face: AZ, look: lerp(0.35 - 0.2 * n, 0.62, soft(u, 2.7, 3.4) * (1 - soft(u, STEP - 0.4, STEP))) });
  }
  return stage.play(draw, { ...options, round: (t) => Math.floor(t / LOOP) });
}
