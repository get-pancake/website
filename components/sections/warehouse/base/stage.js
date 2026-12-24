// What the scenes share: the renderer, the kitchen's light, a true isometric camera, the set-up and
// the loop. A scene is a function of time, so any moment is a still.
//
// A visit stays smooth the way the kitchen's does (kitchen.js). The page shows a still of each scene
// from the start. Behind it the scene is set up a little at a time, with a frame of the page between
// two parts; its programs compile in the background, one after the other, and its first pictures are
// drawn out of sight, a piece at a time, so the card always has time left for the page. Then it takes
// over from the still at that very moment. From there on only what is on the screen runs, and a slow
// frame slows a scene down instead of making it jump.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as T from "@/components/sections/landing-v3/kitchen/textures.js";
import { group } from "@/components/sections/landing-v3/kitchen/world.js";
import { bake } from "./bake.js";
import { AZ, EL, inWindow } from "./view.js";

export { AZ, EL };

/* ── the set-up, a part at a time ── */

const SLICE = 4; // ms of it in one frame of the page
const afterFrame = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
let turn = Promise.resolve();
let since = 0;
let busy = 0; // how many scenes are being set up
/** a pause, once the set-up has had its slice: the page draws its next frame. The scenes take turns,
    and they all rest when the loop does */
export async function breath() {
  if (performance.now() - since < SLICE && !pacer.rest) return;
  do {
    turn = turn.then(afterFrame);
    await turn;
  } while (pacer.rest);
  since = performance.now();
}

/* ── the card: any question to it waits until it is done with what it was given, so nothing is asked
      before that ── */

/** settles once `yes()`, or once the card took the scene back; the page goes on meanwhile */
function once(gl, yes) {
  const end = performance.now() + 8000;
  return new Promise((done) => {
    const look = () => (gl.isContextLost() || yes() || performance.now() > end ? done() : setTimeout(look, 4));
    look();
  });
}
/** the programs compile in the background: settles once they are all linked */
const linked = (renderer) => once(renderer.getContext(), () => renderer.info.programs.every((p) => p.isReady()));
/** settles once the card has drawn what it was given, and says how long that took. The page had that
    time for itself, so a new slice of the set-up begins */
async function drawn(renderer) {
  const gl = renderer.getContext();
  const t = performance.now();
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  await once(gl, () => gl.getSyncParameter(fence, gl.SYNC_STATUS) === gl.SIGNALED);
  gl.deleteSync(fence);
  since = performance.now();
  return since - t;
}
/**
 * Some programs live inside three: the blur of the light, and what draws and blurs the shadows. This
 * runs `fn` with nothing drawn, and compiles what it would have drawn (for the lights of `into`).
 */
function rehearse(renderer, fn, into = null) {
  const { render, renderBufferDirect } = renderer;
  const seen = new Set();
  const compile = (o, material, camera) => {
    const kind = [material.uuid, material.side, !!material.map, material.alphaTest > 0, !!o.isInstancedMesh, !!o.instanceColor].join();
    if (seen.has(kind)) return;
    seen.add(kind);
    renderer.compile(Object.assign(Object.create(o), { material, children: [] }), camera, into);
    renderer.properties.get(material).currentProgram.usedTimes++; // three throws some away after a use
  };
  renderer.render = (part, camera) => part.traverse((o) => o.material && compile(o, o.material, camera));
  renderer.renderBufferDirect = (camera, scene, geometry, material, o) => compile(o, material, camera);
  fn();
  Object.assign(renderer, { render, renderBufferDirect });
}

/* ── the loop, one for the page ── */

const FULL = 2; // device pixels for one of the page, at most
const STEP = 0.75;
const COVERED = 500; // ms: the fade between two scenes is over (use-cases.css)
let ratio = 1; // how much of that the scenes are drawn at
let gaveUp = false;
const alive = new Set();
const running = new Set(); // those on the screen
let raf = 0;
let last = 0;
function tick(ms) {
  raf = requestAnimationFrame(tick);
  const gap = last ? ms - last : 0;
  last = ms;
  if (!pacer.rest) for (const scene of running) scene.run(Math.min(gap / 1000, 0.05));
  pace(gap);
}
const start = (scene) => {
  running.add(scene);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(tick);
  }
};
const stop = (scene) => {
  running.delete(scene);
  if (!running.size) {
    cancelAnimationFrame(raf);
    raf = 0;
    pacer.rest = 0; // a rest ends with the loop: the set-up of the others waits for it
  }
};

const pacer = { time: 0, frames: 0, was: 0, slow: 0, good: 0, wait: 6, calm: 0, quiet: 1, settled: false, rest: 0, blame: 0 };
/** when the page cannot keep up, the pictures get fewer pixels, if that helps: a pace the device
    chose (a phone that saves its battery) stays the same, and then they get theirs back. So they do
    when a set-up comes in the middle of that test, or when all goes well again, after a longer wait
    each time: the device was busy with something else. Under 12 frames a second all the same, the
    stills come back: a still is better than a slide show. But the scenes have to be the cause, and
    not a browser that holds back a page nobody looks at. So they rest for a moment first: the page
    must go well without them and badly with them, three times */
function pace(gap) {
  const p = pacer;
  if (!gap || gap > 1000) {
    p.time = p.frames = 0;
    p.rest = 0;
    return;
  }
  if (p.rest && p.rest++ < 3) return; // the card still has the last pictures to draw
  p.time += gap;
  p.frames++;
  if (p.time < (p.rest ? 900 : 1500)) return;
  const fps = (p.frames * 1000) / p.time;
  p.time = p.frames = 0;
  if (p.rest) {
    p.rest = 0;
    p.blame = fps > 24 ? p.blame + 1 : 0;
    if (!p.blame) {
      ratio = 1;
      p.was = 0;
      p.settled = true;
    }
    if (p.blame < 3) return;
    gaveUp = true;
    for (const scene of [...alive]) scene.dispose();
    return;
  }
  p.slow = fps < 12 ? p.slow + 1 : 0;
  p.good = fps > 57 ? p.good + 1 : 0;
  p.calm = busy ? 0 : p.calm + 1;
  if (!p.slow) p.blame = 0;
  if (p.slow > 2) {
    p.rest = 1;
  } else if (busy) {
    // a set-up weighs on the page a little: no verdict on the pixels. The test is for later, once it
    // has been quiet for longer
    if (p.was) {
      ratio /= STEP;
      p.quiet++;
    }
    p.was = 0;
  } else if (p.was && fps < p.was * 1.12) {
    ratio /= STEP;
    p.was = 0;
    p.settled = true;
  } else if (!p.settled && p.calm >= p.quiet && fps < 50 && ratio > 0.6) {
    ratio *= STEP;
    p.was = fps;
  } else {
    p.was = 0;
    if (p.good < p.wait) return;
    p.settled = false;
    if (ratio === 1) return;
    ratio = 1;
    p.good = 0;
    p.wait *= 2;
  }
}

/* ── the light: the kitchen's studio ── */

function makeStudio() {
  const env = new THREE.Scene();
  env.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(60, 32, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: new THREE.Color(1.08, 1.04, 1.0) },
          mid: { value: new THREE.Color(0.9, 0.84, 0.82) },
          bot: { value: new THREE.Color(0.8, 0.66, 0.66) },
        },
        vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader:
          "varying vec3 vDir; uniform vec3 top; uniform vec3 mid; uniform vec3 bot;" +
          "void main(){ float h = normalize(vDir).y;" +
          "vec3 c = h > 0.0 ? mix(mid, top, pow(h, 0.55)) : mix(mid, bot, pow(-h, 0.6));" +
          "gl_FragColor = vec4(c, 1.0); }",
      }),
    ),
  );
  const softbox = (color, power, pos, w, h) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  softbox("#fff3e2", 6.5, [-24, 30, 20], 26, 26);
  softbox("#ffdfea", 2.4, [28, 12, -16], 22, 14);
  softbox("#ffffff", 1.5, [12, 26, 28], 18, 12);
  return env;
}

let shades = null; // the soft shadows on the ground, drawn once for the page

/** without a graphics card the browser draws on the processor, about a picture a second */
const noCard = (gl) => /swiftshader|llvmpipe|basic render/i.test(gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));

/**
 * `view` is the picture, [left, right, bottom, top] (view.js), in the proportions scheme.css gives its
 * box. `cover` is what the shadows need of the scene, seen from the light, in the same order: the
 * tighter it is, the smaller the map can be (`shadow`, in px), and the map is half of the cost. With
 * `still`, the scene shows one moment and waits for `seek`. `signal` lets it go, at any time: the
 * still comes back.
 */
export async function createStage(container, { view, still = false, signal, light = [-9, 22, 13], cover, shadow }) {
  if (gaveUp || signal?.aborted) throw new Error("the still stays");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: still });
  if (!still && noCard(renderer.getContext())) {
    gaveUp = true;
    renderer.dispose();
    renderer.forceContextLoss();
    throw new Error("no graphics card: the still stays");
  }
  let setting = 1;
  busy++;
  const ready = () => {
    busy -= setting;
    setting = 0;
  };
  const ends = [ready];
  let over = false;
  const dispose = () => {
    if (over) return;
    over = true;
    ends.forEach((end) => end());
    canvas.remove();
    renderer.dispose();
    renderer.forceContextLoss(); // a browser keeps few of them
  };
  signal?.addEventListener("abort", dispose, { once: true });
  /** a pause of the set-up, which stops there if the scene was let go */
  const pause = async () => {
    await breath();
    if (over || gaveUp) throw new Error("the scene was let go");
  };
  renderer.debug.checkShaderErrors = still; // reading them waits for each program
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.capabilities.getMaxAnisotropy(); // asked now: later, the card is busy
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;height:100%;touch-action:pan-y pinch-zoom;visibility:hidden;width:100%";
  canvas.addEventListener("webglcontextlost", dispose, { once: true }); // the browser took it back
  container.appendChild(canvas);
  if (still) container.querySelectorAll("[data-tag]").forEach((el) => el.removeAttribute("style")); // a capture shows its own moment

  const [left, right, bottom, top] = view;
  const camera = new THREE.OrthographicCamera(left, right, top, bottom, 1, 220);
  /** the picture shows another part of the scene: its tags follow (base/tour.js) */
  const aim = (next) => {
    view = next;
    [camera.left, camera.right, camera.bottom, camera.top] = next;
    camera.updateProjectionMatrix();
  };
  camera.position.set(Math.sin(AZ) * Math.cos(EL), Math.sin(EL), Math.cos(AZ) * Math.cos(EL)).multiplyScalar(90);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  await pause();

  const scene = new THREE.Scene();
  const studio = makeStudio();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const blur = () => pmrem.fromScene(studio, 0.035);
  rehearse(renderer, () => blur().dispose());
  await linked(renderer);
  await pause();
  const env = blur();
  pmrem.dispose();
  ends.push(() => env.dispose());
  scene.environment = env.texture;
  scene.environmentIntensity = 0.62;
  const fill = new THREE.DirectionalLight("#ffe9f0", 0.75);
  fill.position.set(18, 9, 5);
  const key = new THREE.DirectionalLight("#fff0dc", 1.75);
  key.position.set(...light);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(shadow);
  Object.assign(key.shadow.camera, { left: cover[0], right: cover[1], bottom: cover[2], top: cover[3], near: 2, far: 60 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.035;
  key.shadow.radius = 5;
  key.shadow.blurSamples = 14;
  scene.add(fill, key, key.target);
  await drawn(renderer);
  await pause();

  const root = group(scene);
  shades ??= { blob: T.blobShadow(), rect: T.rectShadow(1, 1, 0.2, 0.2), slab: T.rectShadow(1, 1, 0.12, 0.07) };
  await pause();

  /** a part that never moves: built in a group of its own, made into a few meshes, then a pause */
  async function fixed(build) {
    const g = group(root);
    build(g);
    bake(g);
    await pause();
  }

  /** a tag of the page (`data-tag`) that a point of the scene holds; `on` is how much of it shows.
      scheme.css keeps it inside the picture */
  const tags = new Map();
  ends.push(() => tags.forEach((q) => q && (q.el.style.cssText = q.css)));
  const set = (q, key, value) => {
    if (q[key] === value) return;
    q[key] = value;
    q.el.style.setProperty(key, value);
  };
  function tag(name, x, y, z, on = 1) {
    if (!tags.has(name)) {
      const el = container.querySelector(`[data-tag="${name}"]`);
      tags.set(name, el && { el, css: el.style.cssText, name: el.dataset.small === "name" });
    }
    const q = tags.get(name);
    if (!q) return;
    q.on = on > 0.01 ? +on.toFixed(3) : 0;
    set(q, "visibility", q.on ? "visible" : "hidden");
    if (!q.on) return;
    const [a, b] = inWindow([x, y, z], view);
    set(q, "--x", `${(a * 100).toFixed(3)}cqw`);
    set(q, "--y", `${(b * 100).toFixed(3)}cqh`);
    if (!q.name) set(q, "--on", `${q.on}`);
  }
  /** the name of a place gives way to what is said over it, a little before they touch (scheme.css fades it) */
  function giveWay() {
    const here = [...tags.values()].filter((q) => q?.on);
    const said = here.filter((q) => !q.name && q.on > 0.1).map((q) => q.el.getBoundingClientRect());
    const boxes = here.filter((q) => q.name).map((q) => [q, q.el.getBoundingClientRect()]);
    for (const [q, a] of boxes) set(q, "--on", said.some((b) => a.left < b.right + 2 && b.left < a.right + 2 && a.top < b.bottom + 2 && b.top < a.bottom + 2) ? "0" : `${q.on}`);
  }

  /** the words of a tag that go with the scene (`data-words`) */
  const said = new Map();
  ends.push(() => said.forEach(({ el, first }) => (el.textContent = first)));
  function say(name, words) {
    if (!said.has(name)) {
      const el = container.querySelector(`[data-tag="${name}"] [data-words]`);
      said.set(name, { el, first: el.textContent, now: el.textContent });
    }
    const q = said.get(name);
    if (q.now !== words) q.el.textContent = q.now = words;
  }

  /** the scene starts: `draw(t)` sets it at a moment, `time` is the first one. `round(t)` is the round
      of its loop: when it changes, the last picture melts into the next one */
  async function play(draw, { time = 0, round = () => 0 } = {}) {
    let now = time;
    let going = 0; // it sets off softly from its still
    let beat = 0;
    let size = "";
    const render = (eye = camera) => renderer.render(scene, eye);
    function fit() {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const dpr = still ? Math.min(window.devicePixelRatio || 1, 3) : Math.min(window.devicePixelRatio || 1, FULL) * ratio;
      if (size === `${w} ${h} ${dpr}`) return false;
      size = `${w} ${h} ${dpr}`;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      return true;
    }

    // its programs first, for all it will ever show, one after the other: with many at once, the card
    // has no time left for the page
    draw(now);
    const away = [];
    const all = [];
    root.traverse((o) => {
      if (!o.visible) away.push(o);
      if (o.material) all.push(o);
      o.visible = true;
    });
    await pause();
    for (const o of all) {
      renderer.compile(o, camera, scene);
      await linked(renderer);
      await pause();
    }
    rehearse(renderer, () => renderer.shadowMap.render([key], scene, camera), scene);
    await linked(renderer);
    await pause();
    fit();
    // then what each piece needs on the card. The first drawing with a program is the slow one: one
    // piece for each, its shadow and then itself; and after them the others, a dozen at a time
    const elsewhere = new THREE.OrthographicCamera(); // it sees nothing: only the shadow is drawn
    elsewhere.position.y = 500;
    const met = new Set();
    const steps = [];
    const others = [];
    all.forEach((o) => {
      o.layers.disableAll();
      const kind = `${renderer.properties.get(o.material).currentProgram.id} ${!!o.isInstancedMesh} ${o.castShadow || o.receiveShadow}`;
      if (met.has(kind)) others.push(o);
      else steps.push([[o], elsewhere], [[o], camera]);
      met.add(kind);
    });
    for (let i = 0; i < others.length; i += 12) steps.push([others.slice(i, i + 12), camera]);
    for (let i = 0, most = 1; i < steps.length; ) {
      // as many as the page, and then the card, can take in a frame
      const t = performance.now();
      let n = 0;
      while (n < most && i < steps.length && performance.now() - t < SLICE) {
        const [pieces, eye] = steps[i++];
        pieces.forEach((o) => o.layers.enable(0));
        render(eye);
        pieces.forEach((o) => o.layers.disableAll());
        n++;
      }
      const took = await drawn(renderer);
      most = took < 12 ? n * 2 : took < 24 ? n : 1;
      await pause();
    }
    all.forEach((o) => o.layers.enable(0));
    away.forEach((o) => (o.visible = false));

    const veil = document.createElement("canvas");
    ends.push(() => veil.remove());
    function melt() {
      render(); // the canvas does not keep its picture, so once more
      veil.width = canvas.width;
      veil.height = canvas.height;
      veil.style.cssText = "height:100%;pointer-events:none;width:100%";
      const g = veil.getContext("2d");
      // on the page's own colour, so the soft shadows do not count twice
      let paper = container;
      while (paper.parentElement && /^(transparent|rgba\(.*, 0\))$/.test(getComputedStyle(paper).backgroundColor)) paper = paper.parentElement;
      g.fillStyle = getComputedStyle(paper).backgroundColor;
      g.fillRect(0, 0, veil.width, veil.height);
      g.drawImage(canvas, 0, 0);
      container.appendChild(veil);
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: "cubic-bezier(0.65, 0, 0.35, 1)" }).onfinish = () => veil.remove();
    }
    const api = {
      info: () => renderer.info.render,
      run(dt) {
        fit();
        going = Math.min(1, going + dt);
        const next = now + dt * going;
        if (round(next) !== round(now)) melt();
        now = next;
        draw(now);
        render();
        if ((beat += dt) > 0.1) giveWay(beat = 0);
      },
      seek(t) {
        now = t;
        fit();
        draw(now);
        render();
        giveWay();
      },
      /** back to its first moment, for the next time it is in front */
      rewind() {
        now = time;
        going = 0;
      },
      dispose,
    };
    api.seek(time);
    canvas.style.visibility = "";
    container.dataset.live = "";
    ready();
    alive.add(api);
    if (!still) {
      // off the screen it stops, and it goes on from the same moment. Where scenes take turns on one
      // place (useScene.ts), each turn tells its story from the start: the scene waits on its first
      // moment until the place says `data-play`, and it goes back there once the next one covers it
      const turn = container.closest("[data-place] > *");
      const place = turn?.parentElement;
      let seen = false;
      let leave = 0;
      const gone = () => {
        stop(api);
        api.rewind();
      };
      const look = () => {
        clearTimeout(leave);
        if (turn && !turn.hasAttribute("data-on")) leave = setTimeout(gone, COVERED);
        else if (seen && (!place || place.hasAttribute("data-play"))) start(api);
        else stop(api);
      };
      const watch = new IntersectionObserver(
        (changes) => {
          seen = changes[changes.length - 1].isIntersecting; // how it is now (useScene.ts)
          look();
        },
        { rootMargin: "120px" },
      );
      watch.observe(container);
      const turns = new MutationObserver(look);
      if (turn) {
        turns.observe(turn, { attributeFilter: ["data-on"] });
        turns.observe(place, { attributeFilter: ["data-play"] });
      }
      ends.push(() => {
        clearTimeout(leave);
        watch.disconnect();
        turns.disconnect();
      });
    }
    ends.push(() => {
      stop(api);
      alive.delete(api);
      delete container.dataset.live;
    });
    await drawn(renderer); // the next scene finds the card free
    return api;
  }
  return { root, tex: shades, breath: pause, fixed, tag, say, play, aim };
}
