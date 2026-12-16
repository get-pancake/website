// Anti-churn machine. Your customers float in the pool; one loses its colour and drifts to the
// edge, where the water falls. Your agent is the lifeguard: it sees it go, throws the ring and
// pulls it back.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE } from "../base/cast.js";
import { AZ } from "../base/stage.js";
import { TOP, agent, dye, loadLogos, logoFace, openCase, out3, smooth, span } from "./kit.js";

const POOL = { x: 0.62, z: 0.42, s: 6.5, r: 1.7, h: 0.86, wall: 0.3 };
const WATER = TOP + POOL.h - 0.07;
const STEP = 6.4; // seconds for a rescue
const FALL = { x: 0.75, w: 1.5 }; // where the water goes over the edge, on the lit side
const EDGE = [FALL.x, POOL.z + POOL.s / 2 - 0.62];
const CHAIR = [-2.86, -2.86];
const SEAT = 1.0;
// the three that go quiet first, then the ones that are fine
const GUESTS = [
  // the first three take turns at the edge
  { co: "Airtable", x: 0.1, z: 0.35, tone: TONE.yellow },
  { co: "Webflow", x: 1.9, z: 0.75, tone: TONE.pink },
  { co: "Supabase", x: 2.7, z: 2.45, tone: TONE.purple },
  { co: "Notion", x: 0.95, z: -1.6, tone: TONE.green },
  { co: "Figma", x: 2.65, z: -1.2, tone: TONE.yellow },
  { co: "Linear", x: -1.78, z: 0.02, tone: TONE.pink },
  { co: "Vercel", x: -0.72, z: -1.72, tone: TONE.purple },
];

/** a wall round a hole, with round corners */
function poolWall({ s, r, h, wall }) {
  const bevel = 0.07;
  const shape = G.roundedRectShape(s, s, r, 16);
  const hole = G.roundedRectShape(s - wall * 2, s - wall * 2, r - wall, 16);
  shape.holes.push(new THREE.Path(hole.getPoints().reverse()));
  const g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return G.smooth(g);
}

/** the water that goes over the edge: a sheet that follows a bent line, its foam runs down it */
function fallSheet(points, w) {
  const line = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const n = 40;
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const p = line.getPointAt(i / n);
    const k = 1 + 0.12 * smooth(span(i / n, 0.35, 1));
    pos.push(p.x - (w / 2) * k, p.y, p.z, p.x + (w / 2) * k, p.y, p.z);
    uv.push(0, i / n, 1, i / n);
    if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function foam() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = C.blue20;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = C.blue10;
  [[18, 20, 90], [62, 150, 80], [104, 60, 110], [150, 190, 60], [176, 30, 70], [218, 110, 100]].forEach(([x, y, h]) => {
    [0, -256].forEach((o) => {
      g.beginPath();
      g.roundRect(x, y + o, 13, h, 6.5);
      g.fill();
    });
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

const torus = new Map();
const ringGeo = (r, thick, n = 44) => {
  const key = `${r}:${thick}`;
  if (!torus.has(key)) torus.set(key, new THREE.TorusGeometry(r, thick, 18, n).rotateX(Math.PI / 2));
  return torus.get(key);
};

export async function createChurn(container, { logos, still, time, pixel } = {}) {
  const art = await loadLogos(Object.fromEntries(GUESTS.map(({ co }) => [co, logos[co]])));
  const stage = openCase(container, { still, pixel, tone: TONE.pink });
  const { root, tex } = stage;

  // the pool
  const inner = POOL.s - POOL.wall * 2;
  softShadow(root, tex.slab, POOL.x + 0.12, POOL.z + 0.08, POOL.s + 1.2, POOL.s + 1.2, 0.24, TOP + 0.01);
  mesh(poolWall(POOL), M.soft(C.ink0, 0.5), root, POOL.x, TOP, POOL.z);
  mesh(G.block(POOL.s + 0.05, 0.22, POOL.s + 0.05, POOL.r + 0.02, 0.05, 18), M.soft(TONE.pink.c30, 0.55), root, POOL.x, TOP + 0.24, POOL.z);
  mesh(G.block(inner + 0.04, POOL.h - 0.07, inner + 0.04, POOL.r - POOL.wall, 0.02, 16), M.soft(C.blue20, 0.35), root, POOL.x, TOP, POOL.z);

  // where it goes over
  const rim = POOL.z + POOL.s / 2;
  const top = TOP + POOL.h + 0.025;
  const foamMap = foam();
  const sheet = mesh(
    fallSheet([[FALL.x, WATER + 0.012, rim - POOL.wall - 0.5], [FALL.x, WATER + 0.02, rim - POOL.wall - 0.08], [FALL.x, top, rim - POOL.wall * 0.5], [FALL.x, top - 0.04, rim + 0.02], [FALL.x, top - 0.34, rim + 0.17], [FALL.x, TOP + 0.02, rim + 0.24]], FALL.w),
    new THREE.MeshStandardMaterial({ map: foamMap, roughness: 0.35, side: THREE.DoubleSide }),
    root,
    0,
    0,
    0,
  );
  sheet.castShadow = false;
  const puddle = [[0, 0.3, 0.62], [-0.55, 0.22, 0.42], [0.6, 0.26, 0.46]].map(([x, z, r]) => ({ m: mesh(G.puck(r, 0.05, 0.02, 40), M.soft(C.blue20, 0.35), root, FALL.x + x, TOP - 0.005, rim + z), r }));

  // the customers, each on its float
  const white = (opacity) => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity, depthWrite: false, toneMapped: false });
  const wave = new THREE.RingGeometry(0.93, 1, 56).rotateX(-Math.PI / 2);
  const guests = GUESTS.map((q, i) => {
    const g = group(root);
    const tube = mesh(ringGeo(0.47, 0.17), M.soft(q.tone.c30, 0.45), g, 0, 0.1, 0);
    [0, 1, 2, 3].forEach((k) => {
      const band = mesh(new THREE.TorusGeometry(0.47, 0.178, 18, 8, 0.36).rotateX(Math.PI / 2), M.soft(C.ink0, 0.45), g, 0, 0.1, 0, false);
      band.rotation.y = k * 90 * (Math.PI / 180) + 0.6;
    });
    mesh(G.block(0.8, 0.14, 0.8, 0.22, 0.05, 7), M.soft(C.ink0, 0.5), g, 0, 0.16, 0);
    const own = logoFace(g, art[q.co].own, 0.54, 0, 0.304, 0);
    const grey = logoFace(g, art[q.co].grey, 0.54, 0, 0.304, 0);
    const ripple = new THREE.Mesh(wave, white(0));
    ripple.renderOrder = 2;
    root.add(ripple);
    return { ...q, i, g, skin: dye(tube), own, grey, ripple };
  });

  // the lifeguard, on its chair
  const chair = group(root, CHAIR[0], TOP, CHAIR[1]);
  chair.rotation.y = AZ;
  [-1, 1].forEach((x) => [-1, 1].forEach((z) => (mesh(G.block(0.13, SEAT, 0.13, 0.05, 0.02), M.soft(C.ink0, 0.5), chair, x * 0.42, 0, z * 0.36).rotation.y = 0)));
  [0.3, 0.62].forEach((y) => mesh(G.block(0.9, 0.09, 0.08, 0.04, 0.02), M.soft(TONE.pink.c30, 0.5), chair, 0, y, 0.38));
  mesh(G.block(1.2, 0.14, 1.06, 0.2, 0.05, 7), M.soft(TONE.pink.c30, 0.5), chair, 0, SEAT - 0.06, 0);
  const robot = agent(root, tex, CHAIR, C.pink30, 1.12);

  // the ring and its rope
  const buoy = group(root);
  mesh(ringGeo(0.74, 0.13, 56), M.soft(C.ink0, 0.45), buoy);
  [0, 1, 2, 3].forEach((k) => {
    const band = mesh(new THREE.TorusGeometry(0.74, 0.138, 18, 12, 0.5).rotateX(Math.PI / 2), M.soft(C.pink40, 0.45), buoy, 0, 0, 0, false);
    band.rotation.y = (k * Math.PI) / 2;
  });
  const N = 170;
  const rope = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 8, 6), M.soft(C.ink0, 0.6), N);
  rope.frustumCulled = false;
  rope.castShadow = true;
  root.add(rope);
  const m4 = new THREE.Matrix4();

  const hand = new THREE.Vector3(CHAIR[0] + 0.55, TOP + SEAT + 0.55, CHAIR[1] + 0.35);
  const at = new THREE.Vector3();
  function draw(t) {
    stage.tick(t);
    foamMap.offset.y = mod(t * 0.55, 1);
    puddle.forEach(({ m }, i) => m.scale.setScalar(1 + 0.05 * Math.sin(t * 2.2 + i * 2)));
    const n = mod(Math.floor(t / STEP), 3);
    const u = mod(t, STEP);
    let gone = null;
    for (const q of guests) {
      const bob = Math.sin(t * 1.5 + q.i * 1.7);
      const me = q.i === n;
      // it drifts off, the ring lands on it, and the rope brings it home
      const off = me ? smooth(span(u, 0.5, 2.75)) * (1 - smooth(span(u, 3.35, 4.9))) : 0;
      const idle = 1 - off;
      const x = lerp(q.x + 0.09 * Math.sin(t * 0.6 + q.i) * idle, EDGE[0], off);
      const z = lerp(q.z + 0.09 * Math.cos(t * 0.5 + q.i * 2) * idle, EDGE[1], off);
      const tip = me ? smooth(span(u, 2.35, 2.75)) * (1 - smooth(span(u, 3.2, 3.5))) : 0;
      q.g.position.set(x, WATER - 0.03 + 0.03 * bob + tip * 0.1, z + tip * 0.12);
      q.g.rotation.set(0.04 * bob + tip * (0.2 + 0.05 * Math.sin(t * 9)), 0.15 * Math.sin(t * 0.4 + q.i), 0.04 * Math.cos(t * 1.3 + q.i));
      const sad = me ? smooth(span(u, 0.25, 0.55)) * (1 - smooth(span(u, 3.3, 3.6))) : 0;
      q.skin(q.tone.c30, C.ink60, sad);
      q.own.visible = sad < 0.5;
      q.grey.visible = sad >= 0.5;
      const r = mod(t * 0.42 + q.i * 0.31, 1);
      q.ripple.position.set(x, WATER + 0.014, z);
      q.ripple.scale.setScalar(0.62 + 0.5 * r);
      q.ripple.material.opacity = 0.75 * (1 - r);
      if (me) gone = { x: q.g.position.x, z: q.g.position.z, y: q.g.position.y, i: q.i };
    }
    // the throw: an arc, then it lies round the float and goes home with it
    const fly = span(u, 1.95, 2.95);
    const home = smooth(span(u, 3.35, 4.9));
    const back = smooth(span(u, 5.05, 5.75));
    const live = u > 1.7 && u < 5.8;
    buoy.visible = live;
    rope.visible = live;
    if (live) {
      const grow = Math.min(out3(span(u, 1.7, 1.95)), 1);
      const k = fly < 1 ? fly * 0.5 + smooth(fly) * 0.5 : 1;
      at.set(lerp(hand.x, gone.x, k), lerp(hand.y, gone.y + 0.16, k) + 2.0 * 4 * k * (1 - k), lerp(hand.z, gone.z, k));
      if (back > 0) at.set(lerp(gone.x, hand.x, back), lerp(gone.y + 0.16, hand.y, back) + 1.4 * 4 * back * (1 - back), lerp(gone.z, hand.z, back));
      buoy.position.copy(at);
      buoy.rotation.set(fly < 1 ? 1.1 * Math.sin(Math.PI * k) : 0, t * (fly < 1 ? 3 : 0), 0);
      buoy.scale.setScalar(Math.max(0.01, grow * lerp(0.55, 1, k) * (1 - 0.45 * back) * (u > 5.6 ? 1 - span(u, 5.6, 5.8) : 1)));
      // it hangs when nobody pulls, it is straight when somebody does
      const sag = (fly < 1 ? -0.5 * k : back > 0 ? 0.2 : lerp(0.35, 0.05, smooth(span(u, 3.1, 3.4)))) * (home < 1 ? 1 : 0.6);
      for (let i = 0; i < N; i++) {
        const w = i / (N - 1);
        const y = lerp(hand.y, at.y, w) - sag * 4 * w * (1 - w);
        m4.makeTranslation(lerp(hand.x, at.x, w), Math.max(y, WATER + 0.02), lerp(hand.z, at.z, w));
        rope.setMatrixAt(i, m4);
      }
      rope.instanceMatrix.needsUpdate = true;
    }
    const pull = 0.06 * Math.sin((u - 3.3) * 9) * smooth(span(u, 3.3, 3.6)) * (1 - smooth(span(u, 4.5, 4.9)));
    const to = Math.atan2(gone.x - CHAIR[0], gone.z - CHAIR[1]) - AZ;
    robot(t, { y: TOP + SEAT + 0.08 + Math.abs(pull), face: AZ + pull, look: clamp(to, -0.6, 0.6) });
    [0, 1, 2].forEach((i) => stage.tag(`churn-${i}`, gone.x, gone.y + 0.55, gone.z, i === n ? Math.min(span(u, 0.45, 0.7), 1 - span(u, 3.3, 3.5)) : 0));
    stage.tag("churn-back", gone.x, gone.y + 0.55, gone.z, Math.min(span(u, 3.65, 3.9), 1 - span(u, 5.9, 6.2)));
  }
  return stage.play(draw, () => ({}), time);
}
