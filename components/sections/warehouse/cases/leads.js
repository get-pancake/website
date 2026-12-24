// Never miss a lead. Three ways in: your posts, your site, your trial. One person at a time comes
// through a gate and walks down its lane. Your agent sees every one of them and adds them to your CRM: the
// place under that person turns green. The places fill up, then the next round starts.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, makePerson, panel } from "../base/cast.js";
import { veer } from "../base/time.js";
import { AZ, EL } from "../base/view.js";
import { heart } from "../pieces/pieces.js";
import { TOP, agent, blinks, dye, openCase, pop, smooth, soft, span } from "./kit.js";

const STEP = 5.6; // seconds between two people
const BACK = -3.05; // where the gates stand, on z
const LANES = [
  { x: -1.55, tone: TONE.pink },
  { x: 0.55, tone: TONE.blue },
  { x: 2.65, tone: TONE.yellow },
];
/** the places of a lane: the first one to come goes to the front */
const ROWS = [2.95, 1.3];
/** which lane, in the order they come */
const COME = [0, 1, 2, 1, 0, 2];
const LEADS = COME.map((lane, i) => ({ ...LANES[lane], lane, row: COME.slice(0, i).filter((other) => other === lane).length }));
const LOOP = STEP * LEADS.length + 1.2;
const HOST = [-3.3, -0.95]; // your agent

/** an arch you walk through */
function gate(wide, high, wall, deep) {
  const [W, w, h, b] = [wide / 2, wide / 2 - wall, high - wall, 0.06];
  const s = new THREE.Shape();
  s.moveTo(-W, 0);
  s.lineTo(-w, 0);
  s.lineTo(-w, h - w);
  s.absarc(0, h - w, w, Math.PI, 0, true);
  s.lineTo(w, 0);
  s.lineTo(W, 0);
  s.lineTo(W, high - W);
  s.absarc(0, high - W, W, 0, Math.PI, false);
  s.lineTo(-W, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: deep - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 22 });
  g.translate(0, 0, b);
  return G.smooth(g);
}
/** what is in the opening: the dark of a way in */
function inside(wide, high) {
  const s = new THREE.Shape();
  const w = wide / 2;
  s.moveTo(-w, 0);
  s.lineTo(w, 0);
  s.lineTo(w, high - w);
  s.absarc(0, high - w, w, 0, Math.PI, false);
  s.lineTo(-w, 0);
  return new THREE.ShapeGeometry(s, 22);
}

/** what each gate is: a like, a page of your site, the key of a trial. They face the picture */
const SIGNS = [
  (g) => heart(g, 0.6),
  (g) => {
    mesh(panel(1.02, 0.78, 0.15, 0.18, 0.05), M.soft(C.ink0, 0.45), g, 0, 0, -0.09);
    mesh(panel(0.84, 0.17, 0.07, 0.05, 0.015), M.soft(TONE.blue.c30, 0.5), g, 0, 0.2, 0.08, false);
    mesh(panel(0.5, 0.1, 0.05, 0.05, 0.015), M.soft(C.ink50, 0.6), g, -0.17, -0.04, 0.08, false);
    mesh(panel(0.34, 0.1, 0.05, 0.05, 0.015), M.soft(C.ink50, 0.6), g, -0.25, -0.21, 0.08, false);
  },
  (g) => {
    const key = group(g, 0.02, 0.02, 0);
    key.rotation.z = -0.62;
    const gold = M.soft(C.yellow40, 0.42);
    mesh(new THREE.TorusGeometry(0.25, 0.1, 18, 44), gold, key, 0, 0.3, 0);
    mesh(G.capsule(0.085, 0.72, 16), gold, key, 0, -0.32, 0);
    [-0.5, -0.26].forEach((y) => mesh(panel(0.3, 0.14, 0.05, 0.15, 0.04), gold, key, 0.16, y, -0.075));
  },
];

export async function createLeads(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.green });
  const { root, tex, kit, breath } = stage;

  const shapes = { gate: gate(1.72, 2.2, 0.28, 0.72), inside: inside(1.2, 1.95) };
  await stage.fixed((g) => {
    LANES.forEach(({ x, tone }, i) => {
      softShadow(g, tex.rect, x + 0.06, BACK + 0.1, 2.3, 1.35, 0.26, TOP + 0.012);
      mesh(G.block(1.42, 0.07, 6.2, 0.36, 0.025, 10), M.soft(tone.c20, 0.66), g, x, TOP - 0.01, 0.72);
      mesh(shapes.gate, M.soft(tone.c30, 0.5), g, x, TOP, BACK - 0.36);
      mesh(shapes.inside, M.soft(C.plum, 0.7), g, x, TOP, BACK - 0.2, false);
      mesh(G.cylinder(0.05, 0.06, 0.4, 12), M.soft(C.ink0, 0.5), g, x, TOP + 2.12, BACK);
      const sign = group(g, x, TOP + 2.82, BACK);
      sign.rotation.set(-EL * 0.8, AZ * 0.72, 0, "YXZ");
      SIGNS[i](sign);
    });
    mesh(G.puck(0.86, 0.2, 0.07, 52), M.soft(C.ink10, 0.5), g, HOST[0], TOP, HOST[1]);
  });
  kit.ring(group(root, HOST[0], TOP + 0.1, HOST[1]), 0.86, 0.075);
  await breath();

  const leads = LEADS.map((lead, i) => {
    const z = ROWS[lead.row];
    const place = mesh(G.puck(0.6, 0.1, 0.04, 44), M.soft(C.ink0, 0.55), root, lead.x, TOP + 0.04, z);
    const who = makePerson({ scale: 0.94, az: AZ }, tex);
    root.add(who.root);
    const far = z - BACK - 0.2;
    return { ...lead, ...who, i, z, far, long: 0.55 + far * 0.24, skin: dye(place), look: clamp(Math.atan2(lead.x - HOST[0], z - HOST[1]) - AZ, -0.5, 0.55) };
  });
  await breath();
  const robot = agent(root, tex, HOST, C.pink30, 1.16);

  function draw(t) {
    stage.tick(t);
    const v = mod(t, LOOP);
    for (const { i, x, z, far, long, skin, pose, root: g } of leads) {
      // 0 the gate, then down the lane; 3.25 your agent has seen it, and it stays there
      const a = v - i * STEP;
      const go = span(a, 0.1, 0.1 + long);
      const came = smooth(go);
      const size = pop(span(a, 0.05, 0.4));
      const seen = soft(a, 3.25, 3.6);
      pose({
        x,
        y: TOP + lerp(0.06, 0.14, soft(go, 0.82, 0.95)),
        z: lerp(BACK + 0.2, z, came),
        face: veer(0, AZ, soft(a, long - 0.1, long + 0.4)),
        beat: came * far * 4.2,
        stride: 4 * go * (1 - go),
        hop: Math.sin(Math.PI * span(a, 3.25, 3.65)) ** 2,
        blink: blinks(t, i),
        show: size > 0.02,
      });
      g.scale.setScalar(0.94 * Math.max(size, 0.01));
      skin(C.ink0, TONE.green.c30, seen);
      const at = [x, TOP + 1.22, g.position.z];
      stage.tag(`lead-${i}`, ...at, Math.min(span(a, 0.9, 1.15), 1 - span(a, 3.1, 3.3)));
      stage.tag(`lead-new-${i}`, ...at, Math.min(span(a, 3.45, 3.7), 1 - span(a, STEP - 0.2, STEP)));
    }
    // it turns to the one who comes
    const n = clamp(Math.floor(v / STEP), 0, leads.length - 1);
    const u = v - n * STEP;
    robot(t, { y: TOP + 0.2, face: AZ, look: lerp(n ? leads[n - 1].look : 0.3, leads[n].look, soft(u, 0.1, 0.8)) });
    stage.tag("lead-agent", HOST[0], TOP + 2.0, HOST[1], Math.min(span(u, 1.7, 1.95), 1 - span(u, 4.2, 4.4)));
    stage.tag("agent", HOST[0] + 0.62, TOP + 0.05, HOST[1] + 0.62);
    stage.tag("lead-place", 0.55, TOP, 4.35);
    LANES.forEach(({ x }, i) => stage.tag(`lead-way-${i}`, x + 0.1, TOP + 1.62, BACK + 0.02));
  }
  return stage.play(draw, { ...options, round: (t) => Math.floor(t / LOOP) });
}
