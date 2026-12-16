// High reply rate sequences. One letter at a time: something happens at a company (the "!"), your
// agent writes to that one, and the flag of its mailbox goes up. Most of the flags are up.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, panel, pixelText } from "../base/cast.js";
import { AZ, EL } from "../base/stage.js";
import { TOP, agent, dye, loadLogos, logoFace, makeLetter, openCase, out3, pop, smooth, span } from "./kit.js";

const DEG = Math.PI / 180;
// in the order the letters go out; x and z on the pad
const BOXES = [
  { co: "Framer", x: -1.15, z: 3.75 },
  { co: "Figma", x: 3.05, z: -0.85 },
  { co: "Notion", x: -0.95, z: 1.75 },
  { co: "Supabase", x: 1.25, z: -3.0 },
  { co: "Webflow", x: 1.1, z: 3.25 },
  { co: "Miro", x: 3.1, z: 1.4 },
  { co: "Linear", x: 1.1, z: 1.0 },
];
const STEP = 3.4; // seconds between two letters
const LOOP = STEP * BOXES.length;
const HOME = [-2.2, -2.35]; // your agent
const W = 1.06;

function archShape(w, h) {
  const s = new THREE.Shape();
  const r = w / 2;
  const c = 0.1;
  s.moveTo(-r + c, 0);
  s.lineTo(r - c, 0);
  s.quadraticCurveTo(r, 0, r, c);
  s.lineTo(r, h - r);
  s.absarc(0, h - r, r, 0, Math.PI, false);
  s.lineTo(-r, c);
  s.quadraticCurveTo(-r, 0, -r + c, 0);
  return s;
}
const arch = (w, h, d, b) => {
  const g = new THREE.ExtrudeGeometry(archShape(w - 2 * b, h - 2 * b), { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 20 });
  g.translate(0, b, b);
  return G.smooth(g);
};

function makeBox(root, shapes, logo, x, z) {
  const g = group(root, x, TOP, z);
  mesh(G.puck(0.5, 0.1, 0.04, 36), M.soft(C.ink10, 0.6), g);
  mesh(G.block(0.22, 0.6, 0.22, 0.07, 0.03), M.soft(C.ink50, 0.6), g, 0, 0.06, 0);
  const box = group(g, 0, 0.62, 0);
  const body = mesh(shapes.body, M.soft(C.ink10, 0.55), box, 0, 0, -0.75);
  mesh(shapes.door, M.soft(C.ink0, 0.5), box, 0, -0.02, 0.6);
  logoFace(box, logo.own, 0.56, 0, 0.54, 0.735, { standing: true });
  // the flag, on the side
  const flag = group(box, W / 2 + 0.05, 0.36, 0.1);
  mesh(G.puck(0.09, 0.08, 0.03, 16), M.soft(C.plum, 0.5), flag, 0.0, 0, 0, false).rotation.z = -Math.PI / 2;
  const arm = group(flag, 0.05, 0, 0);
  mesh(G.block(0.06, 0.92, 0.09, 0.025, 0.015, 3), M.soft(C.plum, 0.5), arm, 0, -0.04, 0);
  const cloth = mesh(panel(0.46, 0.34, 0.06, 0.08, 0.025), M.soft(C.pink30, 0.5), arm, -0.04, 0.76, -0.18);
  cloth.rotation.y = Math.PI / 2;
  return { g, box, body, arm };
}

export async function createSequences(container, { logos, still, time, pixel } = {}) {
  const art = await loadLogos(Object.fromEntries(BOXES.map(({ co }) => [co, logos[co]])));
  const stage = openCase(container, { still, pixel, tone: TONE.purple });
  const { root, tex, kit } = stage;

  // your agent on its stage, with the letters that wait
  mesh(G.puck(1.28, 0.3, 0.07, 64), M.soft(C.ink10, 0.55), root, HOME[0], TOP, HOME[1]);
  kit.ring(group(root, HOME[0], TOP + 0.15, HOME[1]), 1.28, 0.09);
  const robot = agent(root, tex, HOME, C.yellow30, 1.2);
  const pile = group(root, HOME[0] + 0.82, TOP + 0.3, HOME[1] - 0.45);
  [0, 1, 2, 3].forEach((i) => {
    const l = makeLetter(pile, [C.pink30, C.yellow30, C.green20, C.purple30][i]);
    l.rotation.set(-Math.PI / 2, 0, 0.5 + i * 0.16);
    l.position.y = 0.05 + i * 0.085;
  });

  const shapes = { body: arch(W, 1.06, 1.38, 0.05), door: arch(W + 0.08, 1.1, 0.13, 0.04) };
  const boxes = BOXES.map((b, i) => {
    const m = makeBox(root, shapes, art[b.co], b.x, b.z);
    const bang = pixelText("!", 0.15, C.pink40);
    bang.rotation.set(-EL, AZ, 0, "YXZ");
    const plus = pixelText("+1", 0.11, TONE.green.c40);
    plus.rotation.copy(bang.rotation);
    root.add(bang, plus);
    return { ...b, ...m, skin: dye(m.body), bang, plus, i };
  });
  const letters = [0, 1].map(() => makeLetter(root));

  const start = new THREE.Vector3(HOME[0] + 0.9, TOP + 1.95, HOME[1] - 0.5);
  function draw(t) {
    stage.tick(t);
    letters.forEach((l) => (l.visible = false));
    let aim = null;
    for (const b of boxes) {
      const u = mod(t - b.i * STEP, LOOP);
      // 0 the signal, 1 the letter leaves, 2.1 it lands, 3 the answer; the flag goes down for the next round
      const sees = u < 0.8 ? pop(span(u, 0, 0.25)) * (1 - smooth(span(u, 0.55, 0.75))) : 0;
      b.bang.visible = sees > 0.02;
      b.bang.scale.setScalar(Math.max(sees, 0.01));
      b.bang.position.set(b.x, TOP + 2.45, b.z);
      const fly = span(u, 1, 2.1);
      if (u > 0.45 && u < 2.1) {
        const l = letters[b.i % 2];
        l.visible = true;
        const k = smooth(fly) * 0.4 + fly * 0.6;
        const up = out3(span(u, 0.45, 0.95));
        l.position.set(lerp(start.x, b.x, k), lerp(start.y + (up - 1) * 1.3, TOP + 1.25, k) + 2.5 * 4 * k * (1 - k), lerp(start.z, b.z + 0.1, k));
        l.rotation.set(-0.35 + 0.5 * Math.sin(k * Math.PI), AZ, 0.5 * Math.sin(k * Math.PI * 2), "YXZ");
        l.scale.setScalar(Math.max(0.01, clamp(up * 2) * (1 - 0.55 * smooth(span(fly, 0.86, 1)))));
      }
      if (u < STEP) aim = b;
      const yes = u < 2.6 ? 0 : 1 - smooth(span(u, LOOP - 0.7, LOOP - 0.2));
      const lift = u < LOOP - 1 ? pop(span(u, 2.6, 3.05)) : yes;
      b.arm.rotation.x = lerp(-96, 0, clamp(lift)) * DEG;
      b.skin(C.ink30, TONE.purple.c30, smooth(span(u, 2.55, 2.85)) * yes);
      const p = span(u, 2.65, 3.9);
      b.plus.visible = p > 0 && p < 1;
      b.plus.position.set(b.x + 0.1, TOP + 2.3 + 0.7 * (1 - (1 - p) ** 3), b.z - 0.1);
      b.plus.scale.setScalar(Math.max(0.01, Math.min(clamp(p / 0.12), clamp((1 - p) / 0.2))));
      // what happened there, then what they answer
      stage.tag(`seq-signal-${b.i}`, b.x, TOP + 1.95, b.z, Math.min(span(u, 0.6, 0.8), 1 - span(u, 2.0, 2.2)));
      stage.tag(`seq-reply-${b.i}`, b.x, TOP + 1.95, b.z, Math.min(span(u, 2.8, 3.05), 1 - span(u, STEP + 1.5, STEP + 1.75)));
    }
    const to = aim || boxes[0];
    robot(t, { y: TOP + 0.3, face: AZ, look: clamp(Math.atan2(to.x - HOME[0], to.z - HOME[1]) - AZ, -0.6, 0.6) });
  }
  return stage.play(draw, () => ({}), time);
}
