// The operators, weightless round the layers, each one at its job: one brings the ore up, one
// glides a cell along its rail, one holds the thread when a customer lines up, one watches over
// the stream.

import * as THREE from "three";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { bump, clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { TONE, makeAstronaut } from "./cast.js";

const SIZE = 1.04;
const smooth = (u) => {
  const k = clamp(u);
  return k * k * k * (k * (6 * k - 15) + 10);
};
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const blink = (t, shift) => bump(clamp((mod(t + shift, 4.1) - 3.9) / 0.2));

/** a loose line from an operator to what it is tied to; returns how to set its ends */
function tether(root, color) {
  const n = 22;
  const links = new THREE.InstancedMesh(G.cylinder(0.026, 0.026, 1, 8), M.soft(color, 0.5), n);
  links.frustumCulled = false;
  links.castShadow = true;
  root.add(links);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const way = new THREE.Vector3();
  const size = new THREE.Vector3();
  const from = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  return (a, b, c) => {
    const at = (k) => [0, 1, 2].map((i) => (1 - k) ** 2 * a[i] + 2 * (1 - k) * k * b[i] + k * k * c[i]);
    let p = at(0);
    for (let i = 0; i < n; i++) {
      const next = at((i + 1) / n);
      way.set(next[0] - p[0], next[1] - p[1], next[2] - p[2]);
      size.set(1, way.length() * 1.04, 1);
      m.compose(from.set(...p), q.setFromUnitVectors(UP, way.normalize()), size);
      links.setMatrixAt(i, m);
      p = next;
    }
    links.instanceMatrix.needsUpdate = true;
  };
}

/** `strata` is the layers (strata.js), `streamX` where the stream stands */
export function buildCrew(root, strata, streamX) {
  const make = (tone) => {
    const a = makeAstronaut({ tone, scale: SIZE });
    root.add(a.root);
    return a;
  };
  const carrier = make(TONE.yellow);
  const pusher = make(TONE.purple);
  const linker = make(TONE.blue);
  const watcher = make(TONE.pink);
  const line = tether(root, TONE.yellow.c30);

  return (t) => {
    const { beat: BEAT, flight, half, level } = strata;
    {
      // up with one ore in three, then back down for the next
      const round = 6;
      const b = t / BEAT;
      const u = mod(b - 2 + flight, round); // the ore that lands at beat 2 of the round
      const landing = b - u + flight;
      const face = 0.95;
      const hold = [Math.sin(face) * 0.74, -0.02, Math.cos(face) * 0.74];
      const ore = strata.oreAt(0, u < flight ? t : landing * BEAT, landing);
      const next = strata.oreAt(0, landing * BEAT, landing + round).map((v, i) => v - hold[i]);
      const wait = [-half - 1.75, level(0) + 0.5, half + 0.55];
      let p;
      let grip = 1;
      if (u < flight) {
        const go = smooth((u - 2.9) / 0.9); // lets go before it lands
        p = mix(ore.map((v, i) => v - hold[i]), wait, go);
        grip = smooth((u - 0.02) / 0.1) * (1 - smooth((u - 2.75) / 0.3));
      } else {
        const go = smooth((u - flight) / (round - flight));
        p = mix(wait, next, go);
        p[0] -= 1.1 * Math.sin(Math.PI * go);
        grip = 0;
      }
      p[1] += 0.05 * Math.sin(t * 0.9);
      const side = [Math.cos(face) * 0.2, 0, -Math.sin(face) * 0.2];
      carrier.pose({
        x: p[0], y: p[1], z: p[2], face: face - 0.2 * (1 - grip), pitch: 0.1 * grip, roll: 0.06 * Math.sin(t * 0.7) - 0.1, blink: blink(t, 0),
        grab: [ore.map((v, i) => v - side[i]), ore.map((v, i) => v + side[i])], grip,
        hands: [[-0.6, 0.08 + 0.05 * Math.sin(t * 1.3), 0.2], [0.6, 0.16, 0.16]],
        feet: [[-0.2, -0.66, -0.2 + 0.05 * Math.sin(t)], [0.18, -0.66, -0.06 - 0.05 * Math.sin(t)]],
      });
      const tied = strata.cornerAt(t);
      line([p[0] - 0.36, p[1] + 0.05, p[2] - 0.3], [(p[0] + tied[0]) / 2 - 0.5, Math.min(p[1], tied[1]) - 0.5 - 0.16 * Math.abs(tied[1] - p[1]), (p[2] + tied[2]) / 2 + 0.2], tied);
    }
    {
      // behind a cell of the top layer, both hands on it
      const c = strata.cellAt(t);
      const a = strata.cellAt(t - 0.12);
      const z = strata.cellAt(t + 0.12);
      const speed = ((z[0] - a[0] - (z[2] - a[2])) * 0.707) / 0.24; // along the picture
      const edge = 0.26;
      pusher.pose({
        x: c[0] - 0.56, y: c[1] + 0.78 + 0.03 * Math.sin(t * 0.8), z: c[2] - 0.56, face: Math.PI / 4, pitch: 0.22, roll: -0.16 * clamp(speed, -1, 1) + 0.03 * Math.sin(t * 0.6), blink: blink(t, 1.4),
        grab: [[c[0] - edge, c[1] + 0.3, c[2] + edge - 0.12], [c[0] + edge - 0.12, c[1] + 0.3, c[2] - edge]], grip: 1,
        feet: [[-0.2, -0.64, -0.22 + 0.05 * Math.sin(t * 1.1)], [0.18, -0.6, -0.34 - 0.05 * Math.sin(t * 1.1)]],
      });
    }
    {
      // at the corner, a hand on the thread while it is there
      const on = strata.linked(t);
      const p = [half + 0.84 + 0.04 * Math.sin(t * 0.45), level(1) + 0.72 + 0.1 * Math.sin(t * 0.7), half - 0.86 + 0.04 * Math.cos(t * 0.5)];
      linker.pose({
        x: p[0], y: p[1], z: p[2], face: 0.6 + 0.05 * Math.sin(t * 0.4), pitch: 0.05, roll: 0.06 + 0.1 * on + 0.03 * Math.sin(t * 0.5), blink: blink(t, 2.3),
        grab: [strata.threadAt(t), null], grip: on,
        hands: [[-0.58, 0.02, 0.26], [0.56, -0.16 + 0.04 * Math.sin(t), 0.2]],
        feet: [[-0.24, -0.66, -0.1 + 0.05 * Math.sin(t * 0.9)], [0.13, -0.7, 0.04]],
      });
    }
    {
      // along the stream, from ring to ring
      const k = 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 26 + 2.4);
      const p = [streamX + 1.5, lerp(level(2) + 0.3, level(0) - 0.3, k), -1.15 + 0.05 * Math.sin(t * 0.6)];
      watcher.pose({
        x: p[0], y: p[1], z: p[2], face: 0.3, pitch: 0.04, roll: 0.2 + 0.05 * Math.sin(t * 0.5), blink: blink(t, 3.2),
        hands: [[-0.68, 0.16 + 0.06 * Math.sin(t * 0.9), 0.24], [0.56, 0.12, 0.18]],
        feet: [[-0.24, -0.66, -0.14], [0.14, -0.66, 0.06 + 0.05 * Math.sin(t)]],
      });
    }
  };
}
