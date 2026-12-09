// No "use client" on purpose: a plain module, reached only through LpVisionCurtain's import()
// (with GSAP, out of the page's first bundle).
import { gsap } from "@/lib/gsap";

import { clipTo, HIDDEN_CLIP, STEP, type Glyph } from "./lp-demo-pancake-timeline";

/**
 * What the window's takes share (LpVisionCurtain.tsx, 2026-12-08): the window shows one use case
 * at a time (its tabs under the card: the TAM, the signups, the target accounts), and each case
 * has its take. The TAM's is lp-vision-curtain-timeline.ts, the other two are one take on their
 * own data (lp-vision-case-timeline.ts). All three are made of the same moves: the pace, the
 * attributes they flip, the composer's typing, a line of Claude's answer, a cut between two
 * tables, the camera, a re-sort, a value that lands.
 * The contract is the one lp-vision-curtain-timeline.ts's header sets out: the server markup is the
 * END picture, every piece is looked up and measured before anything is written, frame 0 is a
 * block of gsap.set, the take holds tweens only (an instant change is a 1 ms tween), so it can be
 * seeked both ways.
 */

type Timeline = gsap.core.Timeline;
/** what a take's builder returns: its timeline, and what undoes what it wrote */
export type BuiltCurtain = { tl: Timeline; cleanup: () => void; cue: number };

/* the take, seconds */
/** the first move, before anything is asked */
export const CUT_1 = 0.3;
/** the first line is typed while the table is still at it */
export const START = 1.5;
/** one glyph every 30 ms, a held beat before it is sent */
export const DT = 0.03;
export const TYPED_HOLD = 0.32;
/** from a line sent to its tool call, and from the call to the table's move */
export const CALL = 0.3;
export const MOVE = 0.15;
/** one word of Claude's answer every 45 ms */
export const WORD = 0.045;
/** how long a cell stays flashed once its value is in */
export const FLASH = 0.55;
/** a cut between two tables (the one in front goes, then the next comes in), a re-sort, the
    camera's moves */
export const CUT_OUT = 0.14;
export const CUT = 0.3;
export const SORT = 0.6;
export const CAMERA = 0.65;
/** how far the camera pulls back (the lens's scale) */
export const PULL = 0.55;
/** the table's dip while a column opens (it is laid out once, under it) */
export const DIP = 0.14;
/** from a batch landed to the scores recomputed, and how long the scores count */
export const THINK = 0.35;
export const COUNT = 0.3;
/** the finished picture, before the take is over */
export const END_HOLD = 1.2;

/** the attributes the takes flip (vision.css reads them); cleared when a take is torn down */
export const FLAGS = [
  "data-in",
  "data-unlit",
  "data-flash",
  "data-lit",
  "data-nostate",
  "data-filter",
  "data-rt",
  "data-rb",
  "data-rl",
  "data-keep-narrow",
  "data-shut-play",
  "data-wr-play",
  "data-pick",
  "data-ring",
  "data-on",
] as const;
export type Flag = (typeof FLAGS)[number];

/* Seek-safe attribute flips, as lp-gsap-txt's text swap: `flagOn` has the attribute at/after its
   position and not before, `flagOff` the reverse. Explicit both ways, so a seek in either
   direction (and gsap.context's revert, which renders at ratio 0) lands on the right state
   whatever order the tweens were first rendered in. */
let flagsRegistered = false;
export function registerFlagPlugins() {
  if (flagsRegistered) return;
  flagsRegistered = true;
  const plugin = (name: "flagOn" | "flagOff") => ({
    name,
    init(this: { t: Element; a: string }, target: Element, value: unknown) {
      this.t = target;
      this.a = String(value);
    },
    render(ratio: number, data: { t: Element; a: string }) {
      const has = name === "flagOn" ? ratio >= 1 : ratio < 1;
      if (has) data.t.setAttribute(data.a, "");
      else data.t.removeAttribute(data.a);
    },
  });
  gsap.registerPlugin(plugin("flagOn"), plugin("flagOff"), typePlugin);
}

/* The composer's typing as one seek-safe tween: its ratio is how much of the line is typed. A
   plugin, not an onUpdate: a seek (the driver's progress(1, true), a pause at a time) suppresses
   callbacks, a plugin renders on every render. Ratio 0 shows nothing and puts the caret at the
   composer's start; any later ratio shows the glyphs typed by then, the caret after the last.
   What is typed wraps, as it does in the app's composer, and the composer grows a line for each
   line typed: MORE, on the composer's column, is how far down the caret has gone (the composer
   and the conversation's view above it both read it: vision.css). Until 2026-12-08 the line did
   not wrap, and a line longer than the composer ran out of its right edge, the caret with it. */
export const MORE = "--vc-more";
type TypeData = { el: HTMLElement; marks: Glyph[]; col: HTMLElement; top: number; x: (v: number) => void; y: (v: number) => void };
const typePlugin = {
  name: "typeLine",
  init(this: TypeData, target: HTMLElement, value: { marks: Glyph[]; caret: HTMLElement; col: HTMLElement }) {
    this.el = target;
    this.marks = value.marks;
    this.col = value.col;
    this.top = value.marks.length ? value.marks[0].top : 0;
    this.x = gsap.quickSetter(value.caret, "x", "px") as (v: number) => void;
    this.y = gsap.quickSetter(value.caret, "y", "px") as (v: number) => void;
  },
  render(ratio: number, d: TypeData) {
    const n = d.marks.length;
    const k = Math.min(n - 1, Math.floor(ratio * n - 1 + 1e-6));
    const g = k < 0 ? null : d.marks[k];
    d.el.style.clipPath = g ? clipTo(g) : HIDDEN_CLIP;
    d.x(g ? g.right + 1 : 0);
    d.y(g ? g.top : 0);
    // (written only when it changes: the column is laid out again)
    const more = `${g ? Math.round(g.top - d.top) : 0}px`;
    if (d.col.style.getPropertyValue(MORE) !== more) d.col.style.setProperty(MORE, more);
  },
};

export const fmt = (n: number) => n.toLocaleString("en-US");

export type Row = HTMLTableRowElement;
export type Line = { el: HTMLElement; words: HTMLElement[] };
export type Tool = { el: HTMLElement; doing: HTMLElement | null; done: HTMLElement; num: HTMLElement | null; to: number };
export type Land = { td: HTMLTableCellElement; was: HTMLElement; now: HTMLElement; th: HTMLElement | undefined };
export type Find = <T extends Element = HTMLElement>(sel: string, root?: ParentNode) => T;

/** the way to a take's pieces: `$` throws when one is missing (the server's picture then stands) */
export function finder(root: ParentNode, who: string) {
  const $: Find = <T extends Element = HTMLElement>(sel: string, r: ParentNode = root): T => {
    const el = r.querySelector<T>(sel);
    if (!el) throw new Error(`${who}: ${sel} missing`);
    return el;
  };
  const $$ = <T extends Element = HTMLElement>(sel: string, r: ParentNode = root) => Array.from(r.querySelectorAll<T>(sel));
  return { $, $$ };
}

/** a table of the window: its rows in the markup's order, where each stands untouched, a row's
    height, and the way to its rows and cells */
export function tableOf(root: HTMLElement, $: Find) {
  const body = Array.from(root.querySelectorAll<Row>("tbody tr"));
  if (body.length < 4) throw new Error("vision-curtain: a table to work");
  const slotOf = new Map(body.map((tr, k) => [tr, k]));
  const head = $<Row>("thead tr", root);
  return {
    root,
    body,
    head,
    slot: (tr: Row) => slotOf.get(tr) ?? 0,
    row: (key: string) => {
      const tr = body.find((r) => r.dataset.row === key);
      if (!tr) throw new Error(`vision-curtain: row ${key} missing`);
      return tr;
    },
    /** a row's height, its line included (the stylesheet's 34 px if the table has no layout yet) */
    H: body[1].offsetHeight || 34,
    col: (name: string) => head.querySelector<HTMLElement>(`th[data-col="${name}"]`),
    /** where each row stands as the builder has left it, in the order it builds the take (a
        re-sort tweens only the rows whose place changes: a tween that moves nothing still costs
        its build) */
    pos: new Map<Row, number>(),
  };
}
export type Table = ReturnType<typeof tableOf>;

/** where a row stands, as the `k`th of an order */
export const yAt = (T: Table, tr: Row, k: number) => (k - T.slot(tr)) * T.H;

/** a row's cells: one by its column, its number, a value that lands (NULL, then the value) */
export function cellsOf($: Find) {
  const cellOf = (tr: Row, col: string) => $<HTMLTableCellElement>(`td[data-col="${col}"]`, tr);
  const numOf = (tr: Row) => $<HTMLTableCellElement>("td.lp-db__n", tr);
  const landOf = (td: HTMLTableCellElement, th?: HTMLElement | null): Land => ({ td, was: $(".lp-db__was", td), now: $(".lp-db__now", td), th: th ?? undefined });
  return { cellOf, numOf, landOf };
}

/** Claude's side of the window: the lines of the conversation (by the name the take knows them
    by), what is typed in the composer, its placeholders, its caret and its button */
export function claudeOf($: Find, $$: <T extends Element = HTMLElement>(sel: string, r?: ParentNode) => T[]) {
  const lineEl = (id: string) => $(`.lp-vcut__thread > [data-line="${id}"]`);
  const say = (id: string): Line => {
    const el = lineEl(id);
    return { el, words: $$(".lp-vcut__w", el) };
  };
  const tool = (id: string): Tool => {
    const el = lineEl(id);
    const num = el.querySelector<HTMLElement>(".lp-vcut__tool-done b");
    return { el, doing: el.querySelector<HTMLElement>(".lp-vcut__tool-doing"), done: $(".lp-vcut__tool-done", el), num, to: num ? Number(num.dataset.to) || 0 : 0 };
  };
  return {
    view: $(".lp-vcut__view"),
    greet: $(".lp-vcut__greet"),
    lineEl,
    say,
    tool,
    typedOf: (id: string) => $(`.lp-vcut__typed[data-line="${id}"]`),
    phs: [$('.lp-vcut__ph[data-n="1"]'), $('.lp-vcut__ph[data-n="2"]')] as const,
    caret: $(".lp-vcut__caret"),
    send: $(".lp-vcut__send"),
  };
}

export type MovePieces = {
  caret: HTMLElement;
  send: HTMLElement;
  /** the composer's placeholders: a new chat's, then the reply's */
  phs: readonly [HTMLElement, HTMLElement];
  /** the table's status line, and its words */
  statusLine: HTMLElement;
  statusText: HTMLElement;
  /** the panes and their tabs, by name; `order` is the tabs' (a cut comes from the side of its
      tab); `shown` is the pane in front on the take's first frame */
  panes: Record<string, HTMLElement>;
  tabs: Record<string, HTMLElement>;
  order: readonly string[];
  shown: string;
  /** what the camera moves: the main table's lens */
  lens: HTMLElement;
  numOf: (tr: Row) => HTMLTableCellElement;
};

/** The moves every take is made of, on its timeline. */
export function createMoves(tl: Timeline, p: MovePieces) {
  const { caret, send, phs } = p;
  /** the composer's column: the composer, and the conversation's view above it (MORE is set there) */
  const col = caret.closest<HTMLElement>(".lp-vcut__col");
  if (!col) throw new Error("vision-curtain: .lp-vcut__col missing");
  // frame 0: the composer one line high, whatever a take before this one left
  gsap.set(col, { [MORE]: "0px" });
  const step = (targets: gsap.TweenTarget, vars: gsap.TweenVars, t: number) => tl.to(targets, { ...vars, duration: STEP, ease: "none" }, t);
  const on = (el: Element, name: Flag, t: number) => step(el, { flagOn: name }, t);
  const off = (el: Element, name: Flag, t: number) => step(el, { flagOff: name }, t);
  /** an attribute held for a while */
  const pulse = (el: Element, name: Flag, t: number, hold: number) => {
    on(el, name, t);
    off(el, name, t + hold);
  };
  /* Claude's side */
  /** a line of the conversation arrives: it is let into the flow, then comes up */
  const arrive = (el: HTMLElement, t: number) => {
    on(el, "data-in", t);
    tl.to(el, { autoAlpha: 1, y: 0, duration: 0.28, ease: "power3.out" }, t + STEP);
  };
  /** what is typed in the composer: the text shows glyph by glyph, the caret follows, and the
      composer grows a line for each line typed */
  const type = (el: HTMLElement, marks: Glyph[], placeholder: HTMLElement, t0: number) => {
    step(placeholder, { autoAlpha: 0 }, t0 - STEP);
    step(caret, { opacity: 1, x: 0, y: 0 }, t0 - 0.25);
    tl.to(send, { opacity: 1, duration: 0.2, ease: "power2.out" }, t0);
    // One tween for the whole line (it was two steps a glyph: ~180 tweens to build for two lines).
    // It starts a DT before the first glyph (nothing typed) and ends on the last glyph, so any
    // time, seeked either way, shows the glyphs typed by then and the caret after the last one.
    const n = marks.length;
    if (n) tl.to(el, { typeLine: { marks, caret, col }, duration: n * DT, ease: "none" }, t0 - DT);
    const done = t0 + Math.max(n - 1, 0) * DT;
    step(el, { clipPath: "none" }, done + 0.08);
    return done;
  };
  /** sent: the button is pressed, the composer empties (one line high again), the bubble arrives */
  const sendAt = (el: HTMLElement, bubble: HTMLElement, press: number) => {
    tl.to(send, { keyframes: [{ scale: 0.86, duration: 0.08, ease: "power2.out" }, { scale: 1, duration: 0.22, ease: "power2.out" }] }, press);
    const t = press + 0.1;
    step(caret, { opacity: 0 }, t);
    step(el, { clipPath: HIDDEN_CLIP }, t);
    step(col, { [MORE]: "0px" }, t);
    tl.to(send, { opacity: 0.45, duration: 0.2, ease: "power1.out" }, t);
    arrive(bubble, t);
    tl.to(phs[1], { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, t + 0.45);
    return t;
  };
  /** a line of Claude's answer, a word at a time */
  const stream = (line: Line, t: number) => {
    on(line.el, "data-in", t);
    step(line.el, { autoAlpha: 1 }, t + STEP);
    line.words.forEach((w, k) => tl.to(w, { opacity: 1, duration: 0.16, ease: "power1.out" }, t + STEP + k * WORD));
    return t + Math.max(line.words.length - 1, 0) * WORD + 0.16;
  };
  /** a tool call is back: what it was doing gives way to what came back (a count ticks up) */
  const back = (it: Tool, t: number) => {
    if (!it.doing) return;
    tl.to(it.doing, { autoAlpha: 0, duration: 0.1, ease: "power1.in" }, t);
    tl.to(it.done, { autoAlpha: 1, duration: 0.25, ease: "power1.out" }, t + 0.06);
    const num = it.num;
    if (num) for (let k = 1; k <= 6; k++) step(num, { txt: fmt(Math.round((it.to * k) / 6)) }, t + 0.06 + (k - 1) * 0.05);
  };
  /* Pancake's side */
  /** the status line says what the data did */
  const status = (text: string, t: number) => {
    step(p.statusText, { txt: text }, t);
    pulse(p.statusLine, "data-lit", t, 0.7);
  };
  /** a value lands: NULL gives way to it, the cell flashes */
  const landAt = (land: Land, t: number) => {
    tl.to(land.was, { opacity: 0, duration: 0.16, ease: "power1.in" }, t);
    tl.to(land.now, { opacity: 1, duration: 0.3, ease: "power1.out" }, t + 0.1);
    pulse(land.td, "data-flash", t + 0.1, FLASH);
  };
  /** a value is replaced: the new one, the cell flashes */
  const swap = (td: HTMLElement, text: string, t: number) => {
    step(td, { txt: text }, t + 0.1);
    pulse(td, "data-flash", t + 0.1, FLASH);
  };
  /** the rows of `order` go to their places in it, all in one move, and take its numbers (the
      rows in `except` take their numbers, and are moved by the caller) */
  const settle = (T: Table, order: Row[], t: number, duration = SORT, ease = "power2.inOut", except: Row[] = []) => {
    order.forEach((tr, k) => {
      if (T.pos.get(tr) === k) return; // already there, its number with it
      if (!except.includes(tr)) tl.to(tr, { y: yAt(T, tr, k), duration, ease, force3D: false }, t);
      step(p.numOf(tr), { txt: String(k + 1) }, t + duration * 0.4);
      T.pos.set(tr, k);
    });
    return t + duration;
  };
  /** The camera cuts to another table: its tab comes to the front; the pane in front goes, THEN
      the new one comes in, from the side of its tab. Never both at once: two tables crossing
      each other half faded read as a smear (founder: "sur les mouvements latéraux, c'est pas
      net"). The layer clips at the handle's line (vision.css), so nothing slides onto Claude's
      side */
  let shown = p.shown;
  const cutTo = (name: string, t: number) => {
    const from = shown;
    if (from === name) return t;
    const dir = p.order.indexOf(name) > p.order.indexOf(from) ? 1 : -1;
    off(p.tabs[from], "data-on", t);
    on(p.tabs[name], "data-on", t);
    tl.to(p.panes[from], { opacity: 0, duration: CUT_OUT, ease: "power1.in" }, t);
    step(p.panes[from], { x: 0 }, t + CUT_OUT);
    step(p.panes[name], { x: 18 * dir }, t + CUT_OUT - STEP);
    tl.to(p.panes[name], { opacity: 1, x: 0, duration: CUT, ease: "power2.out" }, t + CUT_OUT);
    shown = name;
    return t + CUT_OUT + CUT;
  };
  /** the camera on the main table: pulled back (scale) or panned (x) */
  const camera = (vars: gsap.TweenVars, t: number) => tl.to(p.lens, { ...vars, duration: CAMERA, ease: "power2.inOut", force3D: false }, t);
  return { step, on, off, pulse, arrive, type, sendAt, stream, back, status, landAt, swap, settle, cutTo, camera };
}
