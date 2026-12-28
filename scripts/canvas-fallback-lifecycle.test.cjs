// Runs the real component effect with controlled browser primitives. This
// verifies lifecycle/scheduling, not visual rendering; Lighthouse covers that.
// Every scenario runs on both of its paths: drawing on the main thread, and
// drawing in the real worker script (Chromium), which gets its own scope here.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require(path.join(process.cwd(), 'node_modules/typescript'));
const DIR = 'components/sections/landing-v3/';
const compiled = new Map();
/** Compile one site file and run it in `context`; imports come from `modules`. */
function load(file, context, modules = {}) {
  if (!compiled.has(file)) {
    // import.meta only exists in ES modules; the scripts run as CommonJS here
    const source = fs.readFileSync(DIR + file, 'utf8').replaceAll('import.meta.url', JSON.stringify('file:///' + DIR + file));
    compiled.set(file, ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText);
  }
  const exports = {};
  const require = name => {
    if (name in modules) return modules[name];
    throw new Error('Unexpected dependency: ' + name);
  };
  vm.runInContext('(function (exports, require) {' + compiled.get(file) + '\n})', context)(exports, require);
  return exports;
}

/** path: 'main' (no worker in this browser), 'worker', or 'worker-unable' (one that cannot draw). */
function mount(drawCost, path) {
  let now = 100, serial = 0, draws = 0;
  const effects = [], mutations = [], intersections = [], resizes = [], offscreens = [];
  const rafs = new Map(), timers = new Map(), documentListeners = new Map();
  const workerRafs = new Map(), workers = [], messages = [];
  const media = new Map();
  const matchMedia = query => {
    if (!media.has(query)) media.set(query, { matches: !query.includes('reduced'), listeners: new Map(), addEventListener(name, fn) { this.listeners.set(fn, name); }, removeEventListener(name, fn) { this.listeners.delete(fn); } });
    return media.get(query);
  };
  const attrs = new Map([['data-lp-gl-off', '']]);
  const audience = {};
  const pose = { offsetLeft: 0, offsetTop: 0, offsetWidth: 200, offsetHeight: 200 };
  const spin = { classList: { contains: () => false } };
  const pathEl = { getAttribute: () => 'M0 0L100 0L100 100Z' };
  const svg = { classList: { contains: () => false }, viewBox: { baseVal: { width: 100, height: 100 } }, querySelector: () => pathEl };
  const arc = { offsetLeft: 0, offsetTop: 0, querySelector: selector => selector === 'svg' ? svg : selector.includes('pose') ? pose : spin };
  const box = { offsetLeft: 0, offsetTop: 0, querySelectorAll: () => Array(6).fill(arc) };
  const art = {
    clientWidth: 400, clientHeight: 600,
    style: { getPropertyValue: () => '1' },
    hasAttribute: name => attrs.has(name), setAttribute: (name, value) => attrs.set(name, value), removeAttribute: name => attrs.delete(name),
    querySelector: selector => selector.includes('canvas') ? {} : box,
    closest: () => audience,
  };
  const ctx = { setTransform() {}, clearRect() {}, drawImage() { now += drawCost; draws++; } };
  // Once handed to a worker, the page's own canvas can no longer be sized or drawn on.
  const size = { width: 0, height: 0 };
  let handedOver = null;
  const own = () => { if (handedOver) throw new Error('InvalidStateError: the canvas belongs to the worker'); };
  const canvas = {
    isConnected: true,
    get width() { return handedOver ? handedOver.width : size.width; }, set width(v) { own(); size.width = v; },
    get height() { return handedOver ? handedOver.height : size.height; }, set height(v) { own(); size.height = v; },
    getContext() { own(); return ctx; }, closest: () => art,
    transferControlToOffscreen() { own(); handedOver = { ...size, getContext: () => ctx }; return handedOver; },
  };
  class Matrix {
    constructor() { this.is2D = true; this.a = this.d = 1; this.b = this.c = this.e = this.f = 0; }
    scale() { return this; } multiply() { return this; } translate() { return this; } rotate() { return this; }
  }
  const observer = list => class { constructor(fn) { list.push(fn); } observe() {} disconnect() {} };
  const performance = { timeOrigin: 1e12, now: () => now };
  class Bitmap {
    constructor(width, height) { this.width = width; this.height = height; }
    // Counted once drawn on: the worker's 1x1 boot check never is.
    getContext() { offscreens.push(this); return { setTransform() {}, fill() {} }; }
  }
  // Messages arrive later and as copies, as between a page and a worker; a transferred canvas arrives as itself.
  const post = (deliver, message, transfer = []) => messages.push([deliver, transfer.length ? message : structuredClone(message)]);
  const deliverMessages = () => { while (messages.length) { const [deliver, data] = messages.shift(); deliver({ data }); } };
  class Worker {
    constructor(url) {
      this.terminated = false;
      const bitmaps = this.bitmaps = [];
      workers.push(this);
      const self = this.scope = {
        postMessage: message => post(e => { if (!this.terminated) this.onmessage(e); }, message),
        requestAnimationFrame(fn) { const id = ++serial; workerRafs.set(id, fn); return id; },
        cancelAnimationFrame: id => workerRafs.delete(id),
      };
      class WorkerBitmap extends Bitmap { constructor(width, height) { super(width, height); bitmaps.push(this); } }
      const scope = vm.createContext({ self, performance, clearTimeout() {}, DOMMatrix: Matrix, Path2D: class {}, OffscreenCanvas: path === 'worker-unable' ? undefined : WorkerBitmap });
      load(url.pathname.split('/').pop(), scope, { './lp-arc-draw': load('lp-arc-draw.ts', scope) });
    }
    postMessage(message, transfer) { post(e => { if (!this.terminated) this.scope.onmessage(e); }, message, transfer); }
    /** Ending a worker frees everything it holds, its canvases included. */
    terminate() {
      this.terminated = true;
      workerRafs.clear();
      for (const held of [handedOver, ...this.bitmaps]) if (held) held.width = held.height = 0;
    }
  }
  const context = vm.createContext({
    navigator: path === 'main' ? {} : { userAgentData: {} }, URL,
    ...(path === 'main' ? {} : { Worker, OffscreenCanvas: Bitmap }),
    performance, matchMedia,
    getComputedStyle: () => ({ transform: 'matrix(1,0,0,1,0,0)', fill: 'rgb(1,2,3)', width: '200px', height: '200px' }),
    DOMMatrix: Matrix, Path2D: class {},
    requestAnimationFrame(fn) { const id = ++serial; rafs.set(id, fn); return id; },
    cancelAnimationFrame: id => rafs.delete(id),
    clearTimeout: id => timers.delete(id),
    MutationObserver: observer(mutations), IntersectionObserver: observer(intersections), ResizeObserver: observer(resizes),
    document: {
      hidden: false,
      createElement: () => new Bitmap(0, 0),
      addEventListener: (name, fn) => documentListeners.set(name, fn), removeEventListener: name => documentListeners.delete(name),
    },
    window: { devicePixelRatio: 2, setTimeout(fn) { const id = ++serial; timers.set(id, fn); return id; } },
  });
  const result = load('LpArcCanvas.tsx', context, {
    react: { useRef: current => ({ current }), useState: initial => [initial, () => {}], useEffect: fn => effects.push(fn) },
    'react/jsx-runtime': { jsx: (type, props) => ({ type, props }) },
    './lp-arc-draw': load('lp-arc-draw.ts', context),
  }).LpArcCanvas();
  result.props.ref.current = canvas;
  const cleanups = effects.map(fn => fn());
  deliverMessages();
  return {
    canvas, attrs, offscreens, workers,
    /** frames waiting to run, on either thread */
    rafs: { get size() { return rafs.size + workerRafs.size; } },
    get handedOver() { return handedOver !== null; },
    unmount() { canvas.isConnected = false; cleanups.forEach(fn => fn?.()); },
    rerun() { cleanups.forEach(fn => fn?.()); effects[1](); deliverMessages(); },
    get draws() { return draws; },
    tick() {
      now += 1000 / 60;
      const callbacks = [...rafs.values(), ...workerRafs.values()]; rafs.clear(); workerRafs.clear();
      callbacks.forEach(fn => fn(now));
      deliverMessages();
    },
    idle(ms) { now += ms; },
    stage(onStage) { intersections.forEach(fn => fn([{ isIntersecting: onStage }])); deliverMessages(); },
    notifyAll() {
      mutations.forEach(fn => fn([])); resizes.forEach(fn => fn([]));
      intersections.forEach(fn => fn([{ isIntersecting: true }]));
      documentListeners.forEach(fn => fn());
      media.forEach(value => value.listeners.forEach((name, fn) => fn()));
      deliverMessages();
    },
  };
}

for (const path of ['main', 'worker', 'worker-unable']) {
  const expensive = mount(10, path); // six blits = 60ms of synchronous work per draw
  for (let i = 0; i < 3; i++) expensive.tick();
  assert.equal(expensive.draws, 18);
  assert.equal(expensive.rafs.size, 0, 'expensive fallback stops after three draws');
  assert.equal(expensive.attrs.has('data-lp-arc-canvas'), false, 'static SVG becomes visible');
  assert.equal(expensive.canvas.width, 0, 'visible backing buffer released');
  assert.equal(expensive.offscreens.length, 6, 'one bitmap per ring');
  assert.ok(expensive.offscreens.every(bitmap => bitmap.width === 0 && bitmap.height === 0), 'all bitmap backing buffers released');
  expensive.notifyAll();
  assert.equal(expensive.rafs.size, 0, 'palette/resize/GL/stage/media/visibility notifications cannot restart it');
  expensive.rerun();
  assert.equal(expensive.rafs.size, 0, 'breakpoint effect restart retains the measured stop');

  const severe = mount(40, path); // six blits = 240ms, sufficient evidence from one draw
  severe.tick();
  assert.equal(severe.draws, 6, 'one severe draw is not repeated');
  assert.equal(severe.rafs.size, 0, 'severe fallback stops after its first draw');
  assert.equal(severe.attrs.has('data-lp-arc-canvas'), false, 'severe draw keeps the static SVG visible');
  assert.equal(severe.canvas.width, 0, 'severe draw releases the visible backing buffer');
  assert.ok(severe.offscreens.every(bitmap => bitmap.width === 0 && bitmap.height === 0), 'severe draw releases all bitmaps');
  severe.notifyAll();
  assert.equal(severe.rafs.size, 0, 'observers cannot restart after a severe draw');
  severe.unmount();

  const healthy = mount(0.5, path);
  for (let i = 0; i < 60; i++) healthy.tick();
  assert.ok(healthy.draws > 6 && healthy.attrs.has('data-lp-arc-canvas'), 'cheap fallback keeps animating');
  healthy.stage(false);
  assert.equal(healthy.rafs.size, 0, 'off-stage pauses scheduling');
  assert.ok(healthy.offscreens.every(bitmap => bitmap.width === 0), 'off-stage releases bitmap allocations');
  healthy.idle(60000);
  healthy.stage(true);
  for (let i = 0; i < 10; i++) healthy.tick();
  assert.equal(healthy.rafs.size, 1, 'returning from a long pause resumes one healthy loop');
  assert.ok(healthy.attrs.has('data-lp-arc-canvas'));
  assert.equal(healthy.handedOver, path === 'worker', 'the canvas is drawn on the thread this path is about');
  healthy.unmount();
  assert.ok(healthy.workers.every(worker => worker.terminated), 'unmount ends the worker');
  assert.equal(healthy.rafs.size, 0);
  assert.equal(healthy.canvas.width, 0, 'unmount releases visible backing buffer');
  assert.ok(healthy.offscreens.every(bitmap => bitmap.width === 0), 'unmount releases every bitmap allocation');
}
console.log('PASS: on the main thread, in the worker, and when the worker cannot draw, the real effect degrades repeated expensive or one severe draw, restores SVG, frees buffers, rejects observer restarts, survives breakpoint restart, and resumes healthy animation after long idle.');
