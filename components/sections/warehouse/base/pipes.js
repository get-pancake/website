// The way out of the warehouse: energy in glass pipes. Every layer puts its colour in one column,
// so the stream gains a strand a layer; at the foot it is one stream of four, and it splits in
// three. The stream is drawn by a shader on a tube (no texture): four ribbons that wind, and
// pulses that run along them.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as M from "@/components/sections/landing-v3/kitchen/mats.js";
import { mesh, group } from "@/components/sections/landing-v3/kitchen/world.js";

export const PIPE = { r: 0.42, flow: 0.27, elbow: 0.62 };

/** straight runs joined by round elbows; its points are spaced by length */
export class Route extends THREE.Curve {
  constructor(points, elbow = PIPE.elbow) {
    super();
    this.runs = [];
    this.total = 0;
    const p = points.map((q) => new THREE.Vector3(...q));
    const add = (len, at) => {
      if (len < 1e-5) return;
      this.runs.push({ from: this.total, len, at });
      this.total += len;
    };
    const line = (a, b) => add(a.distanceTo(b), (k, out) => out.lerpVectors(a, b, k));
    let from = p[0];
    for (let i = 1; i < p.length; i++) {
      if (i === p.length - 1) {
        line(from, p[i]);
        break;
      }
      const d1 = p[i].clone().sub(p[i - 1]);
      const d2 = p[i + 1].clone().sub(p[i]);
      const r = Math.min(elbow, d1.length() / 2, d2.length() / 2);
      d1.normalize();
      d2.normalize();
      line(from, p[i].clone().addScaledVector(d1, -r));
      const o = p[i].clone().addScaledVector(d1, -r).addScaledVector(d2, r);
      add((r * Math.PI) / 2, (k, out) => {
        const a = (k * Math.PI) / 2;
        return out.copy(o).addScaledVector(d2, -r * Math.cos(a)).addScaledVector(d1, r * Math.sin(a));
      });
      from = p[i].clone().addScaledVector(d2, r);
    }
  }
  getPoint(u, out = new THREE.Vector3()) {
    const s = Math.min(Math.max(u, 0), 1) * this.total;
    const run = this.runs.find((r) => s <= r.from + r.len) || this.runs[this.runs.length - 1];
    return run.at(Math.min(1, (s - run.from) / run.len), out);
  }
  getLength() {
    return this.total;
  }
}

const FLOW_VERT = `
uniform float t; uniform float len; uniform float swell; uniform float shift; uniform float tip; uniform float r;
varying vec2 vUv; varying float vS; varying float vPulse; varying vec3 vN;
void main() {
  vUv = uv;
  vS = uv.x * len + shift;
  // a pulse every 3.4 units, round in front and long behind
  float ph = fract(vS / 3.4 - t * 0.4);
  vPulse = smoothstep(0.42, 0.88, ph) * (1.0 - smoothstep(0.93, 0.995, ph));
  vec3 p = position + normal * (swell * vPulse * vPulse + swell * 0.16 * sin(vS * 5.0 - t * 6.0));
  // a bare stream starts round, over its first 'tip' units
  if (tip > 0.0) { float k = clamp(uv.x * len / tip, 0.0, 1.0); p -= normal * r * (1.0 - sqrt(k * (2.0 - k))); }
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FLOW_FRAG = `
uniform float t; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 hot; uniform vec3 deep;
uniform float twist; uniform vec4 from; uniform float gap;
varying vec2 vUv; varying float vS; varying float vPulse; varying vec3 vN;
void main() {
  // how many colours run here: one more after each layer
  float n = step(from.x, vS) + step(from.y, vS) + step(from.z, vS) + step(from.w, vS);
  if (n < 0.5) discard;
  float wob = 0.05 * sin(vS * 2.6 - t * 3.2) + 0.03 * sin(vS * 6.1 - t * 5.0);
  float a = fract(vUv.y + vS * twist - t * 0.55 + wob) * 4.0;
  float i = mod(floor(a), n);
  float f = abs(fract(a) - 0.5) * 2.0;
  vec3 c = i < 0.5 ? c0 : i < 1.5 ? c1 : i < 2.5 ? c2 : c3;
  float facing = abs(normalize(vN).z);
  // deep at the seams and the rim, its own colour in the body, white hot at the head of a pulse
  c = mix(c, c * 0.62 + deep * 0.1, smoothstep(1.0 - gap, 1.0, f) * 0.9);
  c = mix(c, c * 0.72, (1.0 - smoothstep(0.1, 0.6, facing)) * 0.7);
  float head = vPulse * vPulse * vPulse;
  c = mix(c, hot, head * smoothstep(0.45, 1.0, facing) * (0.3 + 0.55 * (1.0 - f)));
  c = mix(c, hot, smoothstep(0.3, 0.0, f) * 0.16 * facing);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

/** the glass: clear in the middle, blue at the edge, with one crisp light along it */
const GLASS_VERT = `
varying vec3 vN;
void main() { vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const GLASS_FRAG = `
uniform vec3 edge; uniform vec3 body; uniform float clear;
varying vec3 vN;
void main() {
  vec3 n = normalize(vN);
  float rim = pow(1.0 - abs(n.z), 1.7);
  float light = smoothstep(0.972, 0.984, dot(n, normalize(vec3(-0.26, 0.74, 0.62))));
  float back = smoothstep(0.965, 0.98, dot(n, normalize(vec3(0.36, -0.78, 0.5)))) * 0.4;
  vec3 c = mix(body, edge, rim);
  c = mix(c, vec3(1.0), max(light, back));
  gl_FragColor = vec4(c, max(mix(clear, 0.8, rim), max(light * 0.9, back)));
  #include <colorspace_fragment>
}`;

const lin = (c) => new THREE.Color(c);

/** where a pipe goes into the ground, or comes to a pad: a ring of the pad's, and a blue one */
export function socket(g, x, y, z, r = PIPE.r) {
  mesh(G.puck(r + 0.2, 0.2, 0.07, 48), M.soft(C.ink10, 0.55), g, x, y, z);
  mesh(G.puck(r + 0.12, 0.22, 0.06, 48), M.soft(C.blue30, 0.5), g, x, y + 0.14, z);
}

/** `clear` is how much of the glass shows in its middle */
export const glass = ({ edge = C.blue30, body = C.blue10, clear = 0.05 } = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: GLASS_VERT,
    fragmentShader: GLASS_FRAG,
    uniforms: { edge: { value: lin(edge) }, body: { value: lin(body) }, clear: { value: clear } },
    transparent: true,
    depthWrite: false,
  });

export function pipeKit(tones, clock) {
  const [c0, c1, c2, c3] = tones.map((t) => lin(t.flow));
  const shellGlass = glass();
  const inside = new THREE.MeshBasicMaterial({ color: C.plum, side: THREE.BackSide, toneMapped: false });
  const flow = (len, { swell = 0.085, twist = 0.3, from = [-1, -1, -1, -1], gap = 0.2, shift = 0, only = null, tip = 0, r = 0 } = {}) =>
    new THREE.ShaderMaterial({
      vertexShader: FLOW_VERT,
      fragmentShader: FLOW_FRAG,
      side: THREE.DoubleSide,
      uniforms: {
        t: clock,
        len: { value: len },
        swell: { value: swell },
        twist: { value: twist },
        gap: { value: gap },
        shift: { value: shift },
        tip: { value: tip },
        r: { value: r },
        from: { value: new THREE.Vector4(...from) },
        c0: { value: only ? lin(only.flow) : c0 },
        c1: { value: only ? lin(only.c30) : c1 },
        c2: { value: only ? lin(only.flow) : c2 },
        c3: { value: only ? lin(only.c20) : c3 },
        hot: { value: lin("#fffdf6") },
        deep: { value: lin(C.plum) },
      },
    });

  /** a pipe along `route`, with what runs in it; `bare` is the stream alone. `shade`: whether it throws a
      shadow (one that comes from far over the picture does not: nobody would see what it is the shadow of) */
  function pipe(parent, route, { r = PIPE.r, full = PIPE.flow / PIPE.r, bare = false, shade = true, ...look } = {}) {
    const len = route.getLength();
    const seg = Math.max(24, Math.round(len * 14));
    const tube = (radius, around = 28) => new THREE.TubeGeometry(route, seg, radius, around, false);
    const g = group(parent);
    g.add(new THREE.Mesh(tube(r * full, 40), flow(len, { ...look, r: r * full })));
    if (bare) return { g, len };
    const shell = tube(r, 36);
    const front = new THREE.Mesh(shell, shellGlass);
    front.castShadow = shade;
    front.renderOrder = 5;
    g.add(new THREE.Mesh(shell, inside), front);
    return { g, len };
  }

  /** sparks that run between the stream and the glass, faster than it; returns their `draw(t)` */
  function sparks(parent, route, { every = 0.46, speed = 2.1, r = 0.345 } = {}) {
    const len = route.getLength();
    const n = Math.floor(len / every);
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff6dc", toneMapped: false }), n);
    dots.frustumCulled = false;
    parent.add(dots);
    const m = new THREE.Matrix4();
    const at = new THREE.Vector3();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const lean = new THREE.Vector3(0.35, 0.8, 0.49).normalize();
    return (t) => {
      for (let i = 0; i < n; i++) {
        const s = (((i + 0.37 * Math.sin(i * 7.3)) * every + t * speed) % len + len) % len;
        route.getPointAt(s / len, at);
        route.getTangentAt(s / len, a);
        b.crossVectors(a, lean).normalize();
        a.cross(b);
        const w = i * 2.4 + s * 0.9;
        const k = (0.026 + 0.018 * Math.abs(Math.sin(i * 3.1))) * Math.min(1, s * 3, (len - s) * 3);
        at.addScaledVector(b, Math.cos(w) * r).addScaledVector(a, Math.sin(w) * r);
        m.makeScale(k, k, k).setPosition(at);
        dots.setMatrixAt(i, m);
      }
      dots.instanceMatrix.needsUpdate = true;
    };
  }

  /** a collar on a pipe, at `u` of its route */
  const UP = new THREE.Vector3(0, 1, 0);
  function collar(parent, route, u, { r = PIPE.r + 0.13, h = 0.26, color = C.ink10, band = null } = {}) {
    const at = route.getPointAt(u);
    const g = group(parent, at.x, at.y, at.z);
    g.quaternion.setFromUnitVectors(UP, route.getTangentAt(u));
    mesh(G.puck(r, h, 0.07, 44), M.soft(color, 0.5), g, 0, -h / 2, 0);
    if (band) mesh(G.puck(r + 0.025, h * 0.36, 0.03, 44), M.soft(band, 0.5), g, 0, -h * 0.18, 0);
    return g;
  }

  /** the same stream, running round a ring */
  function ring(parent, radius, thick) {
    const path = new THREE.Curve();
    path.getPoint = (u, out = new THREE.Vector3()) => out.set(Math.cos(u * Math.PI * 2) * radius, 0, -Math.sin(u * Math.PI * 2) * radius);
    const len = Math.PI * 2 * radius;
    const m = new THREE.Mesh(new THREE.TubeGeometry(path, 120, thick, 12, true), flow(len, { swell: 0, twist: 2 / len, gap: 0.05 }));
    parent.add(m);
    return m;
  }
  return { pipe, collar, ring, sparks };
}
