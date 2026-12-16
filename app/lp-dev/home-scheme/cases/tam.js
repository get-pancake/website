// TAM monitoring. The whole market on one board, at rest. Your agent listens: a wave goes over
// every company, and the one where something is new lights up and rises.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, pixelText } from "../base/cast.js";
import { AZ, EL } from "../base/stage.js";
import { TOP, agent, loadLogos, logoFace, makeToken, openCase, pop, smooth, span } from "./kit.js";

const N = 6;
const PITCH = 1.05;
const MID = 0.78; // the middle of the board, on x and z
const STEP = 4.2; // seconds between two waves
const DISH = [-2.98, -2.98];
// row by row, from the back; the ones in `NEWS` are where they are on purpose
const BOARD = [
  ["zoom", "Brex", "mark-2", "Intercom", "asana", "Loom"],
  ["Miro", "mark-0", "canva", "sentry", "Figma", "quickbooks"],
  ["trello", "Mixpanel", "Notion", "mark-3", "dropbox", "Framer"],
  ["mark-4", "shopify", "jira", "Vercel", "mark-1", "discord"],
  ["Airtable", "clickup", "mark-5", "zendesk", "Linear", "docker"],
  ["Perplexity", "cloudflare", "Webflow", "calendly", "Supabase", "mark-6"],
];
const NEWS = [
  { id: "mark-1", tone: TONE.pink },
  { id: "canva", tone: TONE.yellow },
  { id: "Webflow", tone: TONE.green },
  { id: "mark-3", tone: TONE.purple },
  { id: "Miro", tone: TONE.yellow },
  { id: "mark-5", tone: TONE.pink },
];

export async function createTam(container, { logos, marks, still, time, pixel } = {}) {
  const src = (id) => (id.startsWith("mark-") ? marks[+id.slice(5)] : logos[id] || `/integrations/${id}.svg`);
  const ids = BOARD.flat();
  const art = await loadLogos(Object.fromEntries(ids.map((id) => [id, src(id)])));
  const stage = openCase(container, { still, pixel, tone: TONE.blue });
  const { root, tex, kit } = stage;

  // the board
  const s = N * PITCH + 0.24;
  mesh(G.block(s, 0.16, s, 0.62, 0.06, 14), M.soft(TONE.blue.c20, 0.6), root, MID, TOP, MID);
  const y0 = TOP + 0.13;
  const cells = ids.map((id, n) => {
    const x = MID + ((n % N) - (N - 1) / 2) * PITCH;
    const z = MID + (Math.floor(n / N) - (N - 1) / 2) * PITCH;
    return { id, x, z, far: Math.hypot(x - DISH[0], z - DISH[1]), logo: logoFace(root, art[id].grey, 0.56, x, 0, z) };
  });
  const tiles = new THREE.InstancedMesh(G.block(0.92, 0.22, 0.92, 0.25, 0.05, 6), M.soft("#ffffff", 0.6), cells.length);
  tiles.castShadow = true;
  tiles.receiveShadow = true;
  root.add(tiles);
  const m4 = new THREE.Matrix4();
  const calm = new THREE.Color(C.ink20);
  const wet = new THREE.Color(C.blue20);
  const color = new THREE.Color();

  const news = NEWS.map((q, i) => {
    const cell = cells.find((c) => c.id === q.id);
    const token = makeToken(root, art[q.id], { s: 0.98 });
    token.set(q.tone.c30);
    const pillar = mesh(G.block(0.98, 1, 0.98, 0.265, 0.045, 7), M.soft(q.tone.c30, 0.6), root);
    const bang = pixelText("!", 0.15, C.pink40);
    bang.rotation.set(-EL, AZ, 0, "YXZ");
    root.add(bang);
    return { ...q, i, cell, token, pillar, bang };
  });

  // the ear of the scene, and your agent by it
  mesh(G.puck(0.95, 0.24, 0.07, 56), M.soft(C.ink10, 0.55), root, DISH[0], TOP, DISH[1]);
  kit.ring(group(root, DISH[0], TOP + 0.12, DISH[1]), 0.95, 0.08);
  const post = group(root, DISH[0], TOP + 0.22, DISH[1]);
  mesh(G.cylinder(0.13, 0.2, 1.15, 24), M.soft(C.ink50, 0.5), post);
  mesh(G.sphere(0.2, 22, 16), M.soft(TONE.blue.c30, 0.45), post, 0, 1.16, 0);
  const dish = group(post, 0, 1.2, 0);
  const bowl = mesh(G.bowl(1.05, 0.26, 0.5, 0.08, 56), M.soft(C.ink0, 0.5), dish);
  bowl.material.side = THREE.DoubleSide;
  mesh(G.cylinder(0.035, 0.035, 0.72, 10), M.soft(C.ink60, 0.5), dish, 0, 0.2, 0);
  const tip = mesh(G.sphere(0.13, 20, 14), M.soft(C.pink30, 0.4), dish, 0, 0.95, 0);
  const robot = agent(root, tex, [-0.95, -3.2], C.yellow30, 1.12);

  function draw(t) {
    stage.tick(t);
    const u = mod(t, STEP);
    const n = Math.floor(t / STEP);
    const front = (u - 0.1) * 5.2; // how far the wave is
    const lit = new Map();
    for (const q of news) {
      const v = mod(t - q.i * STEP, STEP * news.length);
      const start = 0.1 + q.cell.far / 5.2 + 0.12; // when the wave is on it
      const a = v - start;
      // up when it lights, back in its row a step later, at rest two steps later
      const rise = pop(span(a, 0, 0.45)) * (1 - 0.9 * smooth(span(a, STEP - 0.7, STEP)));
      const there = a > 0 && a < STEP * 2.6;
      q.token.root.visible = there;
      if (there) lit.set(q.cell, true);
      const up = rise * 0.95;
      q.token.root.position.set(q.cell.x, y0 - 0.02 + up, q.cell.z);
      q.pillar.visible = there && up > 0.12;
      q.pillar.position.set(q.cell.x, y0 - 0.04, q.cell.z);
      const size = 1 + 0.16 * clamp(rise) - 0.06 * smooth(span(a, STEP * 2.4, STEP * 2.6));
      q.token.root.scale.set(size, 1, size);
      q.pillar.scale.set(size, up + 0.08, size);
      const bang = a < STEP ? pop(span(a, 0.02, 0.3)) * (1 - smooth(span(a, 0.65, 0.85))) : 0;
      q.bang.visible = bang > 0.02;
      q.bang.scale.setScalar(Math.max(bang, 0.01));
      q.bang.position.set(q.cell.x, y0 + 2.05, q.cell.z);
      stage.tag(`tam-${q.i}`, q.cell.x, y0 + up + 0.55, q.cell.z, a < STEP ? Math.min(span(a, 0.6, 0.82), 1 - span(a, STEP - 0.75, STEP - 0.5)) : 0);
    }
    cells.forEach((c, k) => {
      const d = front - c.far;
      const w = d > -0.9 && d < 0.9 ? Math.cos((d / 0.9) * (Math.PI / 2)) ** 2 : 0;
      const hide = lit.has(c);
      const y = y0 + 0.2 * w;
      const size = hide ? 0.001 : 1;
      m4.makeScale(size, size, size).setPosition(c.x, y, c.z);
      tiles.setMatrixAt(k, m4);
      tiles.setColorAt(k, color.copy(calm).lerp(wet, w * 0.9));
      c.logo.visible = !hide;
      c.logo.position.y = y + 0.226;
    });
    tiles.instanceMatrix.needsUpdate = true;
    tiles.instanceColor.needsUpdate = true;
    // the dish looks where the news came from, and listens again
    const to = news[mod(n, news.length)].cell;
    const was = news[mod(n - 1, news.length)].cell;
    const aim = (c) => Math.atan2(c.x - DISH[0], c.z - DISH[1]);
    const k = smooth(span(u, 0, 0.9));
    dish.rotation.set(0.72 + 0.04 * Math.sin(t * 1.1), aim(was) + (aim(to) - aim(was)) * k, 0, "YXZ");
    tip.scale.setScalar(1 + 0.35 * (1 - span(u, 0.05, 0.5)) * span(u, 0, 0.05));
    robot(t, { x: -0.95, z: -3.2, face: 30 * (Math.PI / 180), look: 0.35 * Math.sin(t * 0.6) });
  }
  return stage.play(draw, () => ({}), time);
}
