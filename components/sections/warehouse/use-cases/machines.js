// The picture at the top of a use case's page: its mark of the menu (pieces/pieces.js), now a machine
// on the pad of the homepage's scenes, behind the three accounts of the page. One round for each, from
// the left to the right: something happens at an account, the machine does its one move, and your agent
// says what to do next.

import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { bake } from "../base/bake.js";
import { TONE, makePerson, panel } from "../base/cast.js";
import { AZ } from "../base/view.js";
import { TOP, agent, dye, makeToken, openCase, pop, soft, span } from "../cases/kit.js";
import { bell, book, dish, flame, floorOf, heart, lifebuoy, megaphone, puzzlePiece } from "../pieces/pieces.js";

const DEG = Math.PI / 180;
const STEP = 5.2; // seconds for a round
const MACHINE = [-0.3, -0.95];
const SCALE = 1.22; // of the machine
const ROBOT = [3.2, -0.75];
/** the accounts, along the edge on the left */
const SEATS = [-1.6, 0.05, 1.7].map((x) => [x, 3.05]);
/** it begins to move once its account is up */
const GO = 0.55;
/** up with its account, and back down at the end of the round */
const held = (u, up = 0.9) => pop(span(u, GO, GO + up)) * (1 - soft(u, STEP - 0.7, STEP));

/** a round foot under a machine; returns its height */
function foot(g, tex, r, tone, h = 0.3) {
  softShadow(g, tex.blob, 0.1, 0.06, r * 2.7, r * 2.7, 0.3, 0.012);
  mesh(G.puck(r, h, 0.09, 64), M.soft(C.ink0, 0.5), g);
  mesh(G.puck(r - 0.16, 0.1, 0.04, 64), M.soft(tone.c30, 0.5), g, 0, h - 0.03, 0);
  return h + 0.07;
}

/** each one builds its machine in `g`, standing at 0, and gives back how it moves, `u` seconds into
    round `n` */
const MACHINES = {
  "churn-alerts": {
    tone: TONE.blue,
    build(g, tex) {
      const y = foot(g, tex, 1.4, TONE.pink);
      const hold = group(g, 0, y - 0.04, 0);
      hold.rotation.y = AZ;
      [-0.86, 0.86].forEach((x) => mesh(G.block(0.34, 0.5, 0.9, 0.12, 0.05, 8), M.soft(C.plum, 0.5), hold, x, 0, 0));
      const ring = group(g, 0, y + 1.7, 0);
      lifebuoy(ring);
      bake(ring);
      ring.scale.setScalar(1.6);
      ring.rotation.set(-0.12, AZ, 0, "YXZ");
      return (u, n) => (ring.rotation.z = (n + pop(span(u, GO, GO + 1.3))) * 90 * DEG);
    },
  },
  ambassadors: {
    tone: TONE.yellow,
    build(g, tex) {
      const y = foot(g, tex, 1.1, TONE.purple);
      mesh(G.cylinder(0.16, 0.2, 1.4, 24), M.soft(C.plum, 0.5), g, 0, y - 0.04, 0);
      mesh(G.sphere(0.34, 28, 20), M.soft(C.ink0, 0.45), g, 0, y + 1.4, 0);
      const neck = group(g, 0, y + 1.52, 0);
      neck.rotation.order = "YXZ";
      const horn = group(neck, -0.2, 0.2, 0.2);
      megaphone(horn);
      bake(horn);
      horn.scale.setScalar(1.62);
      return (u) => {
        const up = held(u);
        neck.rotation.z = lerp(-0.22, 0.12, up);
        neck.rotation.x = lerp(0.2, -0.08, up);
      };
    },
  },
  "bigger-plans": {
    tone: TONE.green,
    build(g, tex) {
      const k = 1.32;
      softShadow(g, tex.rect, 0.16, 0.1, 1.72 * k * 1.7, 1.72 * k * 1.7, 0.3, 0.012);
      mesh(G.block(1.72 * k + 0.5, 0.2, 1.72 * k + 0.5, 0.8, 0.06, 16), M.soft(C.ink0, 0.5), g);
      const floors = [TONE.yellow, TONE.pink, TONE.purple, TONE.blue].map((tone, i) => {
        const one = group(g, 0, 0.17 + i * 0.74 * k, 0);
        floorOf(one, tone);
        bake(one);
        one.scale.setScalar(k);
        return one;
      });
      // a floor more each round: it grows out of the roof
      return (u, n) =>
        floors.forEach((one, i) => {
          const up = i <= n ? 1 : i === n + 1 ? pop(span(u, GO, GO + 1.1)) : 0;
          one.visible = up > 0.001;
          one.scale.y = k * Math.max(up, 0.001);
        });
    },
  },
  "warm-contacts": {
    tone: TONE.purple,
    build(g, tex) {
      const y = foot(g, tex, 1.15, TONE.purple);
      mesh(G.cylinder(0.16, 0.2, 1, 24), M.soft(C.plum, 0.5), g, 0, y - 0.04, 0);
      const love = heart(g);
      love.position.y = y + 2.15;
      love.rotation.set(-0.12, AZ, 0, "YXZ");
      return (u) => love.scale.setScalar(lerp(1.7, 2.3, held(u, 1.1)));
    },
  },
  "market-upsell": {
    tone: TONE.purple,
    build(g, tex) {
      // an arch, and the bell that hangs from it
      const frame = group(g);
      frame.rotation.y = AZ;
      softShadow(g, tex.blob, 0.1, 0.06, 4.6, 4.6, 0.3, 0.012);
      mesh(G.block(4.1, 0.26, 1.6, 0.6, 0.08, 14), M.soft(C.ink0, 0.5), frame);
      [-1.68, 1.68].forEach((x) => mesh(G.block(0.32, 3.4, 0.42, 0.14, 0.05, 8), M.soft(C.plum, 0.5), frame, x, 0.22, 0));
      mesh(G.block(4.1, 0.4, 0.56, 0.16, 0.06, 8), M.soft(C.plum, 0.5), frame, 0, 3.46, 0);
      bake(frame);
      const pivot = group(g, 0, 3.5, 0);
      pivot.rotation.order = "YXZ";
      pivot.rotation.y = AZ;
      mesh(G.cylinder(0.1, 0.12, 0.6, 16), M.soft(C.ink0, 0.5), pivot, 0, -0.6, 0);
      const body = group(pivot, 0, -2.1, 0);
      bell(body, false);
      body.rotation.set(0, 0, 0);
      body.scale.setScalar(1.38);
      bake(body);
      return (u) => (pivot.rotation.z = 0.26 * Math.sin((u - GO) * 6.6) * Math.exp(-0.95 * Math.max(0, u - GO)) * soft(u, GO, GO + 0.15));
    },
  },
  "fresh-tam": {
    tone: TONE.yellow,
    build(g) {
      const body = group(g);
      dish(body);
      body.scale.setScalar(1.75);
      // it looks at each account in turn
      const to = [-128, -104, -82];
      return (u, n) => (body.rotation.y = lerp(to[mod(n - 1, 3)], to[n], pop(span(u, GO, GO + 1.1))) * DEG);
    },
  },
  "account-story": {
    tone: TONE.green,
    build(g, tex) {
      // a desk that leans to the reader, and the book on it
      const desk = group(g);
      desk.rotation.y = AZ;
      softShadow(g, tex.blob, 0.1, 0.06, 5, 5, 0.3, 0.012);
      mesh(G.block(3.2, 0.26, 2.3, 0.6, 0.08, 14), M.soft(C.ink0, 0.5), desk);
      mesh(G.block(0.7, 1.2, 0.7, 0.2, 0.06, 8), M.soft(C.plum, 0.5), desk, 0, 0.2, 0);
      bake(desk);
      const hold = group(g, 0, 1.6, 0);
      const { pages, leaf } = book(hold);
      bake(pages);
      hold.scale.setScalar(1.72);
      return (u) => (leaf.rotation.z = lerp(-9, 189, soft(u, GO, GO + 1.2)) * DEG);
    },
  },
  "hot-accounts": {
    tone: TONE.pink,
    build(g, tex) {
      softShadow(g, tex.blob, 0.1, 0.06, 4.4, 4.4, 0.3, 0.012);
      mesh(G.puck(1.6, 0.34, 0.1, 72), M.soft(C.ink0, 0.5), g);
      mesh(G.puck(1.36, 0.22, 0.07, 72), M.soft(C.plum, 0.45), g, 0, 0.26, 0);
      const fire = group(g, 0, 0.56, 0);
      flame(fire);
      bake(fire);
      return (u, n, t) => {
        const hot = held(u, 1.1);
        const size = lerp(0.95, 1.62, hot);
        fire.scale.set(size, size * (1 + 0.03 * Math.sin(t * 6.4)), size);
      };
    },
  },
  "missing-roles": {
    tone: TONE.blue,
    build(g, tex) {
      const k = 1.12; // of a piece
      const half = 0.74 * k;
      const wall = group(g);
      wall.rotation.y = AZ;
      softShadow(g, tex.blob, 0.1, 0.06, 4.8, 4.8, 0.3, 0.012);
      const fixed = group(wall);
      mesh(G.block(3.9, 0.28, 1.5, 0.5, 0.08, 14), M.soft(C.ink0, 0.5), fixed);
      mesh(panel(half * 4 + 0.5, half * 4 + 0.5, 0.36, 0.5, 0.08), M.soft(C.ink40, 0.6), fixed, 0, 0.2 + half * 2 + 0.25, -0.5);
      bake(fixed);
      // the four roles of a deal: another one is missing each round, until your agent finds who it is
      const pieces = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y], i) => {
        const one = group(wall, x * half, 0.45 + half * (2 + y), 0);
        puzzlePiece(one, k, [C.yellow30, C.pink30, C.purple30, C.green20][i], [y < 0 ? 0 : 2, x < 0 ? 3 : 1]);
        return one;
      });
      const order = [3, 0, 1];
      return (u, n) =>
        pieces.forEach((one, i) => {
          // it comes forward out of the wall
          const back = i === order[n] ? 1 - pop(span(u, 1.75, 2.75)) : i === order[n + 1] ? soft(u, STEP - 0.6, STEP - 0.05) : 0;
          one.position.z = lerp(0.2, -0.28, back);
        });
    },
  },
};

const REST = 0.16; // how high a seat is
const UP = 0.5; // and how much higher when something happens there
const TONES = [TONE.yellow, TONE.pink, TONE.purple];

/** `people`: the accounts are persons, and not companies */
export async function createSpot(container, { name, people, ...options }) {
  const { tone, build } = MACHINES[name];
  const stage = await openCase(container, { ...options, tone });
  const { root, tex, breath } = stage;
  const art = people ? null : await stage.art(["mark-0", "mark-1", "mark-2"]);
  const g = group(root, MACHINE[0], TOP, MACHINE[1]);
  const move = build(g, tex);
  g.scale.setScalar(SCALE);
  await breath();

  const seats = SEATS.map(([x, z], i) => {
    softShadow(root, tex.rect, x + 0.06, z + 0.04, 1.95, 1.95, 0.26, TOP + 0.012);
    const under = mesh(G.block(1.36, 1, 1.36, 0.4, 0.05, 9), M.soft(C.ink40, 0.6), root, x, TOP, z);
    const seat = { x, z, under, skin: dye(under) };
    if (people) {
      const who = makePerson({ tone: TONES[i], scale: 1.08, az: AZ }, tex);
      root.add(who.root);
      return { ...seat, who, tall: 1 };
    }
    const token = makeToken(root, art[`mark-${i}`], { s: 1.22 });
    return { ...seat, token, base: dye(token.base), tall: 0.78 };
  });
  await breath();
  const robot = agent(root, tex, ROBOT, C.yellow30, 1.45);
  await breath();

  function draw(t) {
    stage.tick(t);
    const round = Math.floor(t / STEP);
    const n = mod(round, 3);
    const u = t - round * STEP;
    move(u, n, t);
    const out = 1 - soft(u, STEP - 0.55, STEP - 0.05);
    seats.forEach(({ x, z, under, skin, who, token, base, tall }, i) => {
      const k = i === n ? soft(u, 0.05, 0.6) * out : 0;
      const h = REST + UP * k;
      under.scale.y = h;
      skin(C.ink40, TONES[i].c30, k);
      if (who) {
        // it turns to the picture when something happens, and looks around otherwise
        who.pose({ x, y: TOP + h - 0.02, z, face: AZ + (1 - k) * (0.5 * Math.sin(t * 0.5 + i * 2.1)) });
      } else {
        token.root.position.set(x, TOP + h - 0.02, z);
        token.logo.rest.value = 1 - k;
        base(C.ink50, TONES[i].c40, k);
      }
      const gone = 1 - soft(u, STEP - 0.4, STEP - 0.1);
      stage.tag(`${name}-${i}`, x, TOP + h + tall, z, i === n ? soft(u, 0.3, 0.6) * gone : 0);
      stage.tag(`${name}-next-${i}`, ROBOT[0], TOP + 2.95, ROBOT[1], i === n ? soft(u, 1.9, 2.2) * gone : 0);
    });
    // it looks at the machine, then at you
    robot(t, { look: lerp(0.06 * Math.sin(t * 0.8), -0.72, soft(u, 0.35, 0.8) * (1 - soft(u, 1.55, 2))) });
  }
  return stage.play(draw, { ...options, round: (t) => Math.floor(t / (STEP * 3)) });
}
