// See which accounts are heating up. Every account on one board, at rest. Your agent listens: a wave
// goes over all of them, and the one where something is new lights up and rises.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";
import { lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, bang } from "../base/cast.js";
import { AZ, EL } from "../base/view.js";
import { TOP, agent, lap, logoFace, makeToken, openCase, pop, soft, span } from "./kit.js";

const N = 6;
const PITCH = 1.05;
const MID = 0.78; // the middle of the board, on x and z
const STEP = 6; // seconds between two waves
const DISH = [-2.98, -2.98];
const NAME = [0.7, TOP, 4.9]; // the name of the board: in front of it, nothing is said there
// row by row, from the back; the ones in `NEWS` are where they are on purpose
const BOARD = [
  ["zoom", "brex", "Twitch", "framer", "asana", "loom"],
  ["Figma", "Dropbox", "Shopify", "sentry", "miro", "quickbooks"],
  ["trello", "mixpanel", "webflow", "Airbnb", "Instacart", "tiktok"],
  ["Replit", "Spotify", "jira", "Vercel", "Lovable", "Discord"],
  ["airtable", "clickup", "Coinbase", "zendesk", "Netflix", "docker"],
  ["Perplexity", "cloudflare", "Reddit", "calendly", "paypal", "instagram"],
];
const NEWS = [
  { id: "Lovable", tone: TONE.pink },
  { id: "Spotify", tone: TONE.yellow },
  { id: "Reddit", tone: TONE.green },
  { id: "Airbnb", tone: TONE.purple },
  { id: "Figma", tone: TONE.yellow },
  { id: "Coinbase", tone: TONE.pink },
];

export async function createSignals(container, options) {
  const stage = await openCase(container, { ...options, tone: TONE.blue });
  const { root, tex, kit, breath } = stage;
  const ids = BOARD.flat();
  const art = await stage.art(ids);

  // the board, and what the dish stands on
  const s = N * PITCH + 0.24;
  await stage.fixed((g) => {
    mesh(G.block(s, 0.16, s, 0.62, 0.06, 14), M.soft(TONE.blue.c20, 0.6), g, MID, TOP, MID);
    mesh(G.puck(0.95, 0.24, 0.07, 56), M.soft(C.ink10, 0.5), g, DISH[0], TOP, DISH[1]);
    mesh(G.cylinder(0.13, 0.2, 1.15, 24), M.soft(C.ink50, 0.5), g, DISH[0], TOP + 0.22, DISH[1]);
    mesh(G.sphere(0.2, 22, 16), M.soft(TONE.blue.c30, 0.5), g, DISH[0], TOP + 1.38, DISH[1]);
  });
  const y0 = TOP + 0.13;
  const cells = ids.map((id, n) => {
    const x = MID + ((n % N) - (N - 1) / 2) * PITCH;
    const z = MID + (Math.floor(n / N) - (N - 1) / 2) * PITCH;
    return { id, x, z, far: Math.hypot(x - DISH[0], z - DISH[1]) };
  });
  // those at rest, for good
  const calm = cells.filter((c) => !NEWS.some((q) => q.id === c.id));
  calm.forEach((c) => (c.logo = logoFace(root, art[c.id], 0.56, c.x, 0, c.z, { rest: 1 })));
  const tiles = new THREE.InstancedMesh(G.block(0.92, 0.22, 0.92, 0.25, 0.05, 6), M.soft("#ffffff", 0.6), calm.length);
  tiles.castShadow = true;
  tiles.receiveShadow = true;
  root.add(tiles);
  const m4 = new THREE.Matrix4();
  const dry = new THREE.Color(C.ink20);
  const wet = new THREE.Color(C.blue20);
  const white = new THREE.Color(C.ink0);
  const color = new THREE.Color();
  await breath();

  // those with news: at rest they look like the others, then each gets its colours and goes up
  const news = NEWS.map((q, i) => {
    const cell = cells.find((c) => c.id === q.id);
    const token = makeToken(root, art[q.id], { s: 0.98 });
    const own = (piece) => (piece.material = piece.material.clone()).color;
    const pillar = mesh(G.block(0.96, 1, 0.96, 0.26, 0.045, 7), M.soft(q.tone.c30, 0.6), root);
    const sign = bang(0.15, C.pink40);
    sign.rotation.set(-EL, AZ, 0, "YXZ");
    root.add(sign);
    const late = 0.22 + cell.far / 5.2; // the wave is on it, seconds after it set off
    return { ...q, i, cell, late, token, base: own(token.base), tile: own(token.tile), c30: new THREE.Color(q.tone.c30), pillar, sign };
  });
  await breath();

  // the ear of the scene, and your agent by it
  kit.ring(group(root, DISH[0], TOP + 0.12, DISH[1]), 0.95, 0.08);
  const dish = group(root, DISH[0], TOP + 1.42, DISH[1]);
  const both = M.soft(C.ink0, 0.5).clone(); // its own copy: this finish is shared, and in the other scenes it would draw grey lines along the edges
  both.side = THREE.DoubleSide;
  mesh(G.bowl(1.05, 0.26, 0.5, 0.08, 56), both, dish);
  mesh(G.cylinder(0.035, 0.035, 0.72, 10), M.soft(C.ink60, 0.5), dish, 0, 0.2, 0);
  const tip = mesh(G.sphere(0.13, 20, 14), M.soft(C.pink30, 0.4), dish, 0, 0.95, 0);
  const robot = agent(root, tex, [-0.95, -3.2], C.yellow30, 1.12);

  function draw(t) {
    stage.tick(t);
    const [n, u] = lap(t, STEP);
    const front = (u - 0.1) * 5.2; // how far the wave is
    /** how much of the wave is on a tile */
    const wave = ({ far }) => {
      const d = (front - far) / 0.9;
      return d > -1 && d < 1 ? Math.cos((d * Math.PI) / 2) ** 2 : 0;
    };
    calm.forEach((c, k) => {
      const w = wave(c);
      const y = y0 + 0.2 * w;
      tiles.setMatrixAt(k, m4.makeTranslation(c.x, y, c.z));
      tiles.setColorAt(k, color.copy(dry).lerp(wet, w * 0.9));
      c.logo.position.y = y + 0.226;
    });
    tiles.instanceMatrix.needsUpdate = true;
    tiles.instanceColor.needsUpdate = true;
    let says = 0;
    for (const { i, cell, late, token, base, tile, c30, pillar, sign } of news) {
      // seconds since the wave was on it, for the one time out of six it has news
      const a = mod(t - i * STEP, STEP * news.length) - late;
      // up when it lights, back in its row a step later, at rest two steps later
      const k = soft(a, 0, 0.25) * (1 - soft(a, STEP * 2.2, STEP * 2.6));
      const rise = soft(a, 0, 0.5) * (1 - 0.9 * soft(a, STEP - 0.7, STEP)) * k;
      const w = wave(cell) * (1 - k);
      const up = rise * 0.95;
      const y = y0 - 0.04 + 0.2 * w + up;
      const size = lerp(0.94, 1 + 0.16 * rise, k);
      token.root.position.set(cell.x, y, cell.z);
      token.root.scale.set(size, 1, size);
      color.copy(dry).lerp(wet, w * 0.9);
      base.lerpColors(color, c30, k);
      tile.lerpColors(color, white, k);
      token.logo.rest.value = 1 - k;
      pillar.visible = up > 0.01;
      pillar.position.set(cell.x, y0 - 0.04, cell.z);
      pillar.scale.set(size, up + 0.06, size);
      const call = a < STEP ? pop(span(a, 0.02, 0.3)) * (1 - soft(a, 0.65, 0.85)) : 0;
      sign.visible = call > 0.02;
      sign.scale.setScalar(Math.max(call, 0.01));
      sign.position.set(cell.x, y0 + 2.05, cell.z);
      // what it is, until the next wave sets off
      const end = STEP + 0.15 - late;
      const over = [cell.x, y0 + up + 0.55, cell.z];
      stage.tag(`signal-${i}`, ...over, Math.min(span(a, 0.6, 0.82), 1 - span(a, 3.1, 3.3)));
      stage.tag(`signal-done-${i}`, ...over, Math.min(span(a, 3.4, 3.62), 1 - span(a, end - 0.2, end)));
      if (a > 0 && a < STEP) says = Math.min(span(a, 1.5, 1.75), 1 - span(a, 3.7, 3.9));
    }
    stage.tag("signal-agent", -0.95 + 0.42, TOP + 1.02, -3.2 - 0.42, says);
    stage.tag("agent", -0.95 + 0.98, TOP + 0.05, -3.2 - 0.72);
    stage.tag("signal-board", ...NAME);
    // the dish looks where the news came from, and listens again
    const to = news[mod(n, news.length)].cell;
    const was = news[mod(n - 1, news.length)].cell;
    const aim = (c) => Math.atan2(c.x - DISH[0], c.z - DISH[1]);
    dish.rotation.set(0.72 + 0.04 * Math.sin(t * 1.1), lerp(aim(was), aim(to), soft(u, 0, 0.9)), 0, "YXZ");
    tip.scale.setScalar(1 + 0.35 * (1 - span(u, 0.05, 0.5)) * span(u, 0, 0.05));
    robot(t, { x: -0.95, z: -3.2, face: 30 * (Math.PI / 180), look: 0.35 * Math.sin(t * 0.6) });
  }
  return stage.play(draw, options);
}
