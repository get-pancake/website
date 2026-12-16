// What the scenes share: the renderer, the kitchen's light, a true isometric camera fitted to the
// scene, and the loop. A scene is a function of time, so any moment is a still.

import * as THREE from "three";
import { C } from "@/components/sections/landing-v3/kitchen/palette.js";
import * as G from "@/components/sections/landing-v3/kitchen/geo.js";
import * as T from "@/components/sections/landing-v3/kitchen/textures.js";
import { group } from "@/components/sections/landing-v3/kitchen/world.js";

const DEG = Math.PI / 180;
export const AZ = 45 * DEG;
export const EL = 35.264 * DEG;

/* the light: the kitchen's studio (kitchen.js, makeStudio and blurStudio) */
function studio(renderer) {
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
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  return target;
}

/** `cover` is what the shadows need of the scene, seen from the light: [left, right, bottom, top]. The
    tighter it is, the smaller the map (`shadow`, in px) can be, and the map is half of the cost */
export function createStage(container, { still = false, pixel = 0, ground = 0.13, span = 17, light = [-9, 22, 13], cover = [-span, span, -span * 0.88, span * 0.88], shadow = 2048, fine = 4096 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: !pixel, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: still });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;" + (pixel ? "image-rendering:pixelated;" : "");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const env = studio(renderer);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.62;
  const fill = new THREE.DirectionalLight("#ffe9f0", 0.75);
  fill.position.set(18, 9, 5);
  scene.add(fill);
  const key = new THREE.DirectionalLight("#fff0dc", 1.75);
  key.position.set(...light);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(still ? fine : shadow);
  const [left, right, bottom, top] = cover;
  Object.assign(key.shadow.camera, { left, right, bottom, top, near: 2, far: 60 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.035;
  key.shadow.radius = 5;
  key.shadow.blurSamples = 14;
  scene.add(key, key.target);

  const root = group(scene);
  const tex = { blob: T.blobShadow(), rect: T.rectShadow(1, 1, 0.2, 0.2), slab: T.rectShadow(1, 1, 0.12, 0.07) };
  if (ground) {
    const floor = new THREE.Mesh(G.floorPlane(80, 80), new THREE.ShadowMaterial({ color: C.plum, opacity: ground }));
    floor.receiveShadow = true;
    root.add(floor);
  }

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 220);
  const look = new THREE.Vector3(0, 2, 0);
  camera.position.set(Math.sin(AZ) * Math.cos(EL), Math.sin(EL), Math.cos(AZ) * Math.cos(EL)).multiplyScalar(90).add(look);
  camera.lookAt(look);
  camera.updateMatrixWorld();
  const v = new THREE.Vector3();
  let width = 0;
  let height = 0;
  let aim = null;
  /** the picture holds these points; with `axis`, that point stays on its middle line */
  const frame = (points, { axis = null, pad = 1.03 } = {}) => (aim = { points, axis, pad, window: null });
  /** or the picture is a window of `h` units, centred on a point */
  const windowOn = (point, h) => (aim = { points: [point], axis: point, pad: 1, window: h });
  function resize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    if (w === width && h === height) return false;
    width = w;
    height = h;
    renderer.setPixelRatio(pixel ? 1 / pixel : Math.min(window.devicePixelRatio || 1, still ? 3 : 2));
    renderer.setSize(w, h, false);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of aim.points) {
      v.set(...p).applyMatrix4(camera.matrixWorldInverse);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    let cx = (x0 + x1) / 2;
    if (aim.axis) cx = v.set(...aim.axis).applyMatrix4(camera.matrixWorldInverse).x;
    const side = Math.max(x1 - cx, cx - x0);
    const half = aim.window ? aim.window / 2 : Math.max((y1 - y0) / 2, side / (w / h)) * aim.pad;
    const cy = (y0 + y1) / 2;
    Object.assign(camera, { left: cx - (half * w) / h, right: cx + (half * w) / h, top: cy + half, bottom: cy - half });
    camera.updateProjectionMatrix();
    return true;
  }
  /** where a point of the scene is in the picture, in px */
  const place = (x, y, z) => {
    v.set(x, y, z).project(camera);
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
  };

  /** a tag of the page (`data-tag`) that a point of the scene holds; `on` is how much of it shows */
  const tags = new Map();
  const tag = (name, x, y, z, on = 1) => {
    if (!tags.has(name)) tags.set(name, container.querySelector(`[data-tag="${name}"]`));
    const el = tags.get(name);
    if (!el) return;
    const p = place(x, y, z);
    const half = el.offsetWidth / 2 + 4;
    const left = Math.min(Math.max(p.x, half), container.clientWidth - half);
    el.style.setProperty("--tip", `${(p.x - left).toFixed(1)}px`);
    el.style.left = `${left.toFixed(1)}px`;
    el.style.top = `${p.y.toFixed(1)}px`;
    el.style.opacity = on;
    el.style.setProperty("--on", on);
    el.style.visibility = on > 0.01 ? "visible" : "hidden";
  };

  /** starts the scene; returns what the page holds on to. `round(t)` is the round of the loop: when
      it changes, the last picture melts into the next one */
  function play(draw, spots, time = 0, round = () => 0) {
    let raf = 0;
    let start = 0;
    let now = time;
    let veil = null;
    // it stops when it is off the screen, and goes on from the same moment
    const watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      start = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
    });
    const render = () => renderer.render(scene, camera);
    function melt() {
      render(); // the canvas does not keep its picture, so once more
      veil ??= document.createElement("canvas");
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
    function loop(ms) {
      if (!start) start = ms - now * 1000;
      const next = (ms - start) / 1000;
      if (round(next) !== round(now)) melt();
      now = next;
      draw(now);
      render();
      raf = requestAnimationFrame(loop);
    }
    resize();
    draw(time);
    render();
    if (!still) watch.observe(container);
    return {
      spots,
      info: () => renderer.info.render,
      seek(t) {
        now = t;
        start = 0;
        draw(t);
        render();
      },
      resize() {
        const changed = resize();
        if (changed) {
          draw(now);
          render();
        }
        return changed;
      },
      dispose() {
        watch.disconnect();
        cancelAnimationFrame(raf);
        env.dispose();
        scene.traverse((o) => {
          if (o.isMesh && o.material && o.material.map) o.material.map.dispose();
        });
        renderer.dispose();
        renderer.forceContextLoss(); // a browser keeps few of them
        canvas.remove();
        veil?.remove();
      },
    };
  }
  return { scene, root, tex, frame, windowOn, place, tag, play };
}
