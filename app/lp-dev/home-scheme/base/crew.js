// The crew: one porter for each kind of data. It pulls its cart up the ramp, takes off and flies it to
// its layer; there it turns round, backs up to the edge and tips the ore out (strata.js cuts it). Then
// it goes home with the empty cart, which fills up again at the field. Nothing gets to a layer alone.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { group, softShadow } from "@/components/sections/landing-v3/kitchen/world.js";
import { clamp, lerp, mod } from "@/components/sections/landing-v3/kitchen/util.js";
import { LANE_X, ROAD, STRATA, level, road, slope } from "./layout.js";
import { ROUND, intake, landing, left } from "./strata.js";
import { BED, NOSE, STAND, limb, makeAstronaut, makeCart, makeLoad, steps } from "./cast.js";
import { blinks, gone, smooth, soft } from "./time.js";

const WHO = 0.92; // the size of a porter
const CART = 1.2; // and of its cart
const REACH = 0.84; // from the middle of the two to each of them
const HOME = 8.6; // where that middle waits, at the field (z)
const OFF = 6.2; // and where it takes off
const DOCK = { y: 0.14, z: 4.35 }; // where it stops at a layer: how high over it, and how far out

/** the way from the field to layer `i`: the ramp, then a curve up; by the distance from the field */
function makeWay(i) {
  const x = LANE_X[i];
  const [ix] = intake(i);
  const ramp = [];
  for (let k = 0; k <= 24; k++) {
    const z = lerp(HOME, OFF, k / 24);
    ramp.push(new THREE.Vector3(x, road(z), z));
  }
  const from = ramp[ramp.length - 1];
  const to = new THREE.Vector3(ix, level(i) + STRATA.h + DOCK.y, DOCK.z);
  const far = from.distanceTo(to);
  const out = new THREE.Vector3(0, slope(OFF), -1).normalize();
  const arrive = new THREE.Vector3((to.x - from.x) * 0.16, 1, -0.3).normalize();
  const curve = new THREE.CubicBezierCurve3(from, from.clone().addScaledVector(out, Math.min(1.5, far * 0.32)), to.clone().addScaledVector(arrive, -far * 0.4), to);
  const points = [...ramp.slice(0, -1), ...curve.getPoints(160)];
  const last = points.length - 1;
  const long = [0];
  for (let k = 1; k <= last; k++) long.push(long[k - 1] + points[k].distanceTo(points[k - 1]));
  // which way it goes at each point, over a short stretch
  const ways = points.map((_, k) => new THREE.Vector3().subVectors(points[Math.min(last, k + 4)], points[Math.max(0, k - 4)]).normalize());
  let k = 0;
  /** the place `s` along the way, and which way it goes there */
  function at(s, place, dir) {
    const d = clamp(s, 0, long[last]);
    while (k > 0 && long[k] > d) k--;
    while (k < last - 1 && long[k + 1] < d) k++;
    const f = (d - long[k]) / (long[k + 1] - long[k]);
    place.lerpVectors(points[k], points[k + 1], f);
    dir.lerpVectors(ways[k], ways[k + 1], f);
  }
  return { at, ground: long[ramp.length - 1], total: long[last] };
}

const WALK = 1.4; // units a second, on the ramp
const FLY = 1.9; // and in the air
const [UP, OVER, DOWN] = [0.6, 0.9, 1.1]; // how long it takes to get to each pace, and to stop
const STEP = 0.46; // the length of a step

/** how far a porter is, `t` seconds after it left; and when it gets there */
function makePace({ ground, total }) {
  const lift = ground / WALK + 0.3;
  const long = lift + (OVER + DOWN) / 2 + (total - WALK * (lift + (OVER - UP) / 2)) / FLY;
  const at = (t) => WALK * UP * gone(t / UP) + (FLY - WALK) * OVER * gone((t - lift) / OVER) - FLY * DOWN * gone((t - long + DOWN) / DOWN);
  return { at, long };
}

// at the layer, in seconds after it got there
const TURN = [-0.4, 1.0];
const BACK = [0.4, 1.2]; // it backs up to the edge
const CLOSE = 0.8; // by this much
const TIP = [1.0, 1.45, 1.75, 2.2]; // the cart tips, then comes down again
const ANGLE = 0.7;
const SLIDE = [1.2, 1.75]; // the ore goes out; it lands at the end
const AWAY = [1.8, 2.7]; // it pulls the cart off the layer
const LEAVE = 2.3; // and goes down

/** builds the four porters; returns their `draw(t)` */
export async function buildCrew({ root, tex, breath }, kinds) {
  const line = M.soft(C.plum, 0.5);
  const porters = [];
  for (const [i, { tone }] of kinds.entries()) {
    const who = makeAstronaut({ tone, scale: WHO });
    const cart = makeCart(tone);
    cart.root.scale.setScalar(CART);
    const shades = [1.5, 1.25].map((size) => softShadow(root, tex.blob, 0, 0, size, size, 0.36, 0));
    const cargo = makeLoad(tone);
    cargo.position.copy(BED);
    cart.tray.add(cargo);
    const heap = cargo.clone(); // the same one, once it is on its layer
    const tow = limb(group(root), 0.028, line);
    root.add(who.root, cart.root, heap);
    const way = makeWay(i);
    const pace = makePace(way);
    porters.push({ who, cart, shades, cargo, heap, tow, way, pace, ore: intake(i), lands: landing(i) });
    await breath();
  }

  const at = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const hand = new THREE.Vector3();
  const nose = new THREE.Vector3();
  const none = new THREE.Quaternion();

  function set(p, t, i) {
    const { way, pace } = p;
    const there = pace.long;
    const u = mod(t - p.lands + SLIDE[1] + there, ROUND); // 0 when it leaves the field
    const on = u - there; // 0 when it gets to the layer
    const home = on - LEAVE - there; // 0 when it is back at the field
    const since = on < LEAVE ? Math.min(u, there) : Math.max(0, -home); // it goes home the way it came
    const s = pace.at(since);
    way.at(s, at, dir);

    // where the two stand: the porter ahead, the cart behind it. It turns round at both ends
    const back = on < TURN[1] ? soft(on, ...TURN) : 1 + soft(home, -0.5, 1.7);
    const sky = s - way.ground; // how far it has flown
    const air = soft(sky, -0.3, 1.3);
    const level = air * soft(way.total - s, 0, 2.4);
    const yaw = Math.atan2(dir.x * 0.6 * level, dir.z * 0.3 - 0.8) + Math.PI * back;
    const climb = Math.asin(clamp(dir.y, -1, 1)) * 0.55 * level * Math.cos(Math.PI * back);
    at.z -= CLOSE * soft(on, ...BACK) * (1 - soft(on, ...AWAY));
    ahead.set(Math.sin(yaw) * Math.cos(climb), Math.sin(climb), Math.cos(yaw) * Math.cos(climb));
    const place = (k, out) => {
      out.copy(at).addScaledVector(ahead, k * REACH);
      out.y = lerp(road(out.z), out.y, air);
      return out;
    };

    // the cart, with its wheels on the ramp or in the air
    const { root: cart, tray } = p.cart;
    place(-1, cart.position);
    const uphill = -Math.cos(yaw); // 1 when it goes up the ramp, -1 down
    const lean = Math.atan(slope(cart.position.z)) * uphill;
    cart.rotation.set(-lerp(lean, climb, air), yaw, 0, "YXZ");
    const tip = soft(on, TIP[0], TIP[1]) * (1 - soft(on, TIP[2], TIP[3]));
    tray.rotation.x = -ANGLE * tip;

    // the porter: on foot it leans on the line, in the air its legs trail
    const speed = (pace.at(since + 0.01) - pace.at(since)) * 100;
    const turning = soft(home, -0.5, 0.1) * (1 - soft(home, 1.1, 1.7));
    const stride = 1 - (1 - smooth(speed / WALK)) * (1 - turning);
    const walked = (on < LEAVE ? s : way.total - s) + back * 2.4;
    const { s: swing, up, feet } = steps((walked / STEP) * Math.PI, stride * (1 - air));
    const rise = climb > 0 ? climb : 0;
    const glide = air * smooth(speed / FLY);
    const flap = 0.04 * Math.sin(t * 2.1 + i * 1.7);
    place(1, hand);
    // the shadow of each, on the ramp
    p.shades.forEach((shade, k) => {
      const q = k ? hand : cart.position;
      shade.position.set(q.x, road(q.z) + 0.025, q.z);
      shade.rotation.x = Math.atan(slope(q.z));
      shade.material.opacity = 0.36 * (1 - air);
      shade.visible = air < 0.99;
    });
    const grade = slope(hand.z) * uphill * (1 - air);
    const legs = feet.map(([x, y, z], k) => [x, lerp(y + z * grade, -0.62 + 0.1 * glide + flap * (k ? 1 : -1), air), lerp(z, -0.1 - 0.42 * glide, air)]);
    p.who.pose({
      x: hand.x,
      y: hand.y + (STAND + 0.05 * up - 0.12 * air) * WHO + air * 0.05 * Math.sin(t * 1.5 + i * 2),
      z: hand.z,
      face: yaw,
      pitch: lerp(0.2 * stride, 0.06 + 0.34 * glide - 0.3 * rise, air),
      roll: 0.05 * swing,
      blink: blinks(t, i * 1.5, 3.4),
      air,
      feet: legs,
      hands: [
        // the free arm swings on foot, and reaches out in the air
        [lerp(-0.5, -0.56, air), lerp(-0.12, 0.06 + 0.4 * glide * (rise > 0 ? 1 : 0.2), air), lerp(0.14 - 0.26 * swing, 0.18 + 0.3 * glide, air)],
        [0.38, -0.14 + 0.5 * tip, -0.52 + 0.12 * tip],
      ],
    });

    // the line between them
    p.who.root.updateMatrixWorld(true);
    cart.updateMatrixWorld(true);
    p.who.hand(1, hand);
    tray.localToWorld(nose.copy(NOSE));
    p.tow(hand.toArray(), nose.toArray());

    // the ore: in the cart, then out on the layer, where it gets smaller with each slab
    const filled = on < SLIDE[0] ? 1 : soft(u, there + LEAVE + there + 1.4, ROUND - 0.2);
    p.cargo.visible = filled > 0.01;
    p.cargo.scale.setScalar(Math.max(filled, 0.01));
    const fall = (on - SLIDE[0]) / (SLIDE[1] - SLIDE[0]);
    const size = on < SLIDE[0] ? left(on - SLIDE[1] + ROUND) : fall < 1 ? 1 : left(on - SLIDE[1]);
    p.heap.visible = size > 0.01;
    if (!p.heap.visible) return;
    const { heap, ore } = p;
    if (on >= SLIDE[0] && fall < 1) {
      tray.localToWorld(heap.position.copy(BED));
      tray.getWorldQuaternion(heap.quaternion);
      const k = smooth(fall);
      heap.position.set(lerp(heap.position.x, ore[0], k), lerp(heap.position.y, ore[1], k) + 0.4 * k * (1 - k), lerp(heap.position.z, ore[2], k));
      heap.quaternion.slerp(none, k);
    } else {
      heap.position.set(...ore);
      heap.quaternion.copy(none);
    }
    heap.scale.setScalar(CART * Math.max(size, 0.01));
  }
  return (t) => porters.forEach((p, i) => set(p, t, i));
}
