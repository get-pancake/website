// Upsell when the market says it is time. One letter at a time: there is news at a customer (the "!"),
// your agent writes to that one, and the flag of its mailbox goes up. Most of the flags are up.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE, bang, panel } from "../base/cast.js";
import { AZ, EL, flat } from "../base/view.js";
import { TOP, VIEW, agent, dye, lap, logoFace, makeLetter, openCase, pop, smooth, soft, span } from "./kit.js";

const DEG = Math.PI / 180;
// in the order the letters go out: from side to side. x and z are on the pad. The scene comes in on the
// last two (stills.json): what they say is over nothing but the pad. The customers are the ones of Case.tsx
const BOXES = [
  { co: "Replit", x: -1.15, z: 3.75 },
  { co: "Dropbox", x: 3.05, z: -0.85 },
  { co: "Perplexity", x: 1.1, z: 3.25 },
  { co: "Discord", x: 1.25, z: -3.0 },
  { co: "Twitch", x: 3.1, z: 1.4 },
  { co: "Instacart", x: 1.55, z: 1.5 },
  { co: "Shopify", x: -0.95, z: 1.75 },
];
const STEP = 6; // seconds between two letters
const LOOP = STEP * BOXES.length;
const HOME = [-2.2, -2.35]; // your agent
const NAME = [3.2, TOP, 3.4]; // the name of the mailboxes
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

/** what never moves of a mailbox: its foot, its door, the hinge of its flag */
function standBox(parent, shapes, { x, z }) {
  const g = group(parent, x, TOP, z);
  mesh(G.puck(0.5, 0.1, 0.04, 36), M.soft(C.ink10, 0.5), g);
  mesh(G.block(0.22, 0.6, 0.22, 0.07, 0.03), M.soft(C.ink50, 0.5), g, 0, 0.06, 0);
  mesh(shapes.door, M.soft(C.ink0, 0.5), g, 0, 0.6, 0.6);
  mesh(G.puck(0.09, 0.08, 0.03, 16), M.soft(C.plum, 0.5), g, W / 2 + 0.05, 0.98, 0.1).rotation.z = -Math.PI / 2;
}
function makeBox(root, shapes, logo, { x, z }) {
  const box = group(root, x, TOP + 0.62, z);
  const body = mesh(shapes.body, M.soft(C.ink10, 0.55), box, 0, 0, -0.75);
  logoFace(box, logo, 0.56, 0, 0.54, 0.735, { standing: true });
  // the flag, on the side
  const arm = group(box, W / 2 + 0.1, 0.36, 0.1);
  mesh(G.block(0.06, 0.92, 0.09, 0.025, 0.015, 3), M.soft(C.plum, 0.5), arm, 0, -0.04, 0);
  mesh(panel(0.46, 0.34, 0.06, 0.08, 0.025), M.soft(C.pink30, 0.5), arm, -0.04, 0.76, -0.18).rotation.y = Math.PI / 2;
  bake(arm);
  return { skin: dye(body), arm };
}

export async function createMarket(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.purple });
  const { root, tex, kit, breath } = stage;
  const art = await stage.art(BOXES.map((b) => b.co));

  // your agent on its stage, with the letters that wait
  const shapes = { body: arch(W, 1.06, 1.38, 0.05), door: arch(W + 0.08, 1.1, 0.13, 0.04) };
  await stage.fixed((g) => {
    mesh(G.puck(1.28, 0.3, 0.07, 64), M.soft(C.ink10, 0.5), g, HOME[0], TOP, HOME[1]);
    BOXES.forEach((b) => standBox(g, shapes, b));
    const pile = group(g, HOME[0] + 0.82, TOP + 0.3, HOME[1] - 0.45);
    [C.pink30, C.yellow30, C.green20, C.purple30].forEach((seal, i) => {
      const l = makeLetter(pile, seal);
      l.rotation.set(-Math.PI / 2, 0, 0.5 + i * 0.16);
      l.position.y = 0.05 + i * 0.085;
    });
  });
  kit.ring(group(root, HOME[0], TOP + 0.15, HOME[1]), 1.28, 0.09);
  const robot = agent(root, tex, HOME, C.yellow30, 1.2);
  const boxes = BOXES.map((b, i) => {
    const sign = bang(0.15, C.pink40);
    sign.rotation.set(-EL, AZ, 0, "YXZ");
    root.add(sign);
    // which way your agent looks to see it
    const look = clamp(Math.atan2(b.x - HOME[0], b.z - HOME[1]) - AZ, -0.6, 0.6);
    return { ...b, ...makeBox(root, shapes, art[b.co], b), sign, look, i };
  });
  const letters = [0, 1].map(() => makeLetter(root));
  await breath();

  const start = new THREE.Vector3(HOME[0] + 0.9, TOP + 1.95, HOME[1] - 0.5);
  // how high each letter flies: 2.5 over the straight line, or as high as the picture goes. One that
  // would pass over your agent's face makes a bow, to the side it goes to
  const half = new THREE.Vector3();
  for (const b of boxes) {
    half.set(b.x, TOP + 1.25, b.z + 0.1).lerp(start, 0.5);
    b.arc = Math.min(2.5, (VIEW[3] - 0.5 - flat(half.toArray())[1]) / Math.cos(EL));
    const side = b.x - b.z - HOME[0] + HOME[1];
    b.bow = side < -2.5 || side > 1 ? 0 : side < -1 ? -0.6 : 0.75;
  }
  function draw(t) {
    stage.tick(t);
    letters.forEach((l) => (l.visible = false));
    for (const b of boxes) {
      const u = mod(t - b.i * STEP, LOOP);
      // 0 the news, 2.3 the letter leaves, 3.45 it lands, 3.6 the answer, and all is still until the
      // next one; the flag goes down for the next round
      const sees = u < 0.7 ? pop(span(u, 0, 0.2)) * (1 - smooth(span(u, 0.4, 0.6))) : 0;
      b.sign.visible = sees > 0.02;
      b.sign.scale.setScalar(Math.max(sees, 0.01));
      b.sign.position.set(b.x, TOP + 2.45, b.z);
      const fly = span(u, 2.3, 3.45);
      if (u > 0.8 && u < 3.45) {
        const l = letters[b.i % 2];
        l.visible = true;
        const k = smooth(fly);
        const up = pop(span(u, 0.8, 1.4));
        const mid = 4 * k * (1 - k);
        l.position.set(lerp(start.x, b.x, k) + b.bow * mid, lerp(start.y + (up - 1) * 1.3, TOP + 1.25, k) + b.arc * mid, lerp(start.z, b.z + 0.1, k) - b.bow * mid);
        l.rotation.set(-0.35 + 0.5 * Math.sin(k * Math.PI), AZ, 0.5 * Math.sin(k * Math.PI * 2), "YXZ");
        l.scale.setScalar(Math.max(0.01, pop(span(u, 0.8, 1.2)) * (1 - 0.55 * smooth(span(fly, 0.86, 1)))));
      }
      const yes = u < 3.4 ? 0 : 1 - smooth(span(u, LOOP - 0.25, LOOP));
      b.arm.rotation.x = lerp(-96, 0, soft(u, 3.45, 3.9) * yes) * DEG;
      b.skin(C.ink30, TONE.purple.c30, smooth(span(u, 3.4, 3.7)) * yes);
      // what happened there, then what they answer
      stage.tag(`market-${b.i}`, b.x, TOP + 1.95, b.z, Math.min(span(u, 0.4, 0.65), 1 - span(u, 2.65, 2.85)));
      stage.tag(`market-yes-${b.i}`, b.x, TOP + 1.95, b.z, Math.min(span(u, 3.6, 3.85), 1 - span(u, STEP - 0.15, STEP + 0.05)));
    }
    const [n, u] = lap(t, STEP);
    stage.tag("market-agent", HOME[0], TOP + 2.15, HOME[1], Math.min(span(u, 1.0, 1.25), 1 - span(u, 3.3, 3.5)));
    stage.tag("agent", HOME[0] + 0.95, TOP + 0.05, HOME[1] + 0.29); // on the right: the news of the mailbox on its left is as high
    stage.tag("market-boxes", ...NAME);
    const [was, to] = [n - 1, n].map((k) => boxes[mod(k, boxes.length)].look);
    robot(t, { y: TOP + 0.3, face: AZ, look: lerp(was, to, soft(u, 0, 0.5)) });
  }
  return stage.play(draw, options);
}
