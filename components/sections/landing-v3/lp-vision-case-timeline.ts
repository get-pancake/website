// No "use client" on purpose: a plain module, reached only through LpVisionCurtain's import()
// (with GSAP, out of the page's first bundle).
import { gsap } from "@/lib/gsap";

import { HIDDEN_CLIP, measureGlyphs, STEP } from "./lp-demo-pancake-timeline";
import { registerTxtPlugin } from "./lp-gsap-txt";
import { DB_ACCOUNTS_STORY, DB_SIGNUPS_STORY, type CaseStory } from "./lp-vision-tables";
import {
  CALL,
  CAMERA,
  claudeOf,
  cellsOf,
  COUNT,
  createMoves,
  CUT_1,
  DIP,
  END_HOLD,
  finder,
  FLAGS,
  FLASH,
  fmt,
  MOVE,
  PULL,
  registerFlagPlugins,
  SORT,
  START,
  tableOf,
  THINK,
  TYPED_HOLD,
  yAt,
  type BuiltCurtain,
  type Flag,
  type Row,
} from "./lp-vision-take-kit";

/**
 * The take of the window's second and third use cases (LpVisionCurtain.tsx, 2026-12-08): the
 * signups and the target accounts (lp-vision-data.ts VISION_CASES; their tables and what changes
 * in them, lp-vision-tables.ts DB_SIGNUPS_STORY and DB_ACCOUNTS_STORY). The TAM's take
 * (lp-vision-curtain-timeline.ts) is the model: the same moves (lp-vision-take-kit.ts), the same
 * contract (the server markup is the END picture, every piece is looked up and measured before
 * anything is written, frame 0 is a block of gsap.set, the take holds tweens only), the same
 * story in fewer beats:
 *   0.3   the data at work before anything is asked. A feed (the signups): a batch of signups
 *         comes in at the top, the counts tick, and Pancake fills in what it knows of each (the
 *         company, the role, the score). Else (the accounts): a batch of signals lands on several
 *         rows at once, their scores count up, the table re-sorts in one move
 *   1.5   the team's own question is typed. Claude's call: the camera PULLS BACK, the rows that
 *         score enough are picked all at once, the others go, the kept ones come together (by
 *         their score: a feed's sort turns to it), the camera comes back in, Claude's frame
 *         closes around them and it says how many
 *         then, if the story has pairs, the duplicates merge, all at once
 *         CUT to the second table: a batch comes in on top; Claude's call says what it brought
 *         CUT back: the batch rescores the rows it is about, the one that stops you comes into
 *         the view and the table re-sorts. Claude says it unasked; told to act, it opens the
 *         Plays' column, writes a Play for every row of the view at once, and they go live
 *         together
 *         the camera PANS RIGHT to the CRM's column: every one of them updated at once, Claude
 *         says what came back; then back
 * and a beat on the finished picture. No cell is ever selected on its own: Claude's ring goes
 * round groups (the view, the pairs, the rows it runs Plays on, a column).
 *
 * What it reads of the markup (LpVisionCurtain's CaseView): the main table's pane and the second
 * table's (`.lp-vcut__pane[data-pane]`), their lenses, the bar's tabs, the main pane's view bar
 * (its filter, its sort chip, whose column's `data-before` is the one the view is sorted by
 * before Claude's filter, its two counts), the status line, and Claude's side as the TAM's take reads it.
 * Every value the story gives is checked against the cell's own at the end (a story out of step
 * with its table throws, and the server's picture stands).
 */

type Val = string | number | null;
type Moment = 0 | 1 | 2;

export function buildVisionCase(card: HTMLElement, S: CaseStory): BuiltCurtain {
  const { $, $$ } = finder(card, "vision-case");
  const { cellOf, numOf, landOf } = cellsOf($);
  const SAYS = S.status;
  const PANES = [S.main, S.side];

  /* ── the pieces ── */
  const panes: Record<string, HTMLElement> = Object.fromEntries(PANES.map((name) => [name, $(`.lp-vcut__pane[data-pane="${name}"]`)]));
  const lenses: Record<string, HTMLElement> = Object.fromEntries(PANES.map((name) => [name, $(".lp-vcut__lens", panes[name])]));
  const tabEls: Record<string, HTMLElement> = Object.fromEntries(S.order.map((name) => [name, $(`.lp-vcut__tabs [data-tab="${name}"]`)]));
  const dbLayer = $(".lp-vcut__db");
  const main = panes[S.main];
  const db = $(".lp-db", main);
  const C = tableOf(db, $);
  const filterBar = $(".lp-vcut__filter", main);
  const countEl = $(".lp-vcut__count", main);
  const countSome = $('[data-when="some"]', countEl);
  const countAll = $('[data-when="all"]', countEl);
  const sortCol = $(".lp-vcut__chip[data-sort] b", main);
  const mainTabCount = $("small", tabEls[S.main]);
  const statusLine = $(".lp-vcut__status");
  const statusText = $(".lp-vcut__status-t");
  const G = tableOf($(".lp-db", panes[S.side]), $);
  const sideTabCount = $("small", tabEls[S.side]);
  const sideCount = $(".lp-vcut__scount", panes[S.side]);

  /* the main table's rows: what each holds at each moment. A cell the story changes holds the
     story's values; the others keep what they print (a score, or NULL) */
  const keyOf = (tr: Row) => tr.dataset.row ?? "";
  /** where a cell's value is written: a value that lands in its own span, a tag in its tag */
  const textEl = (td: HTMLElement) => td.querySelector<HTMLElement>(".lp-db__now, .lp-db__tag") ?? td;
  const read = (td: HTMLElement) => (textEl(td).textContent ?? "").trim();
  const printsNull = (td: HTMLElement) => !td.hasAttribute("data-land") && td.querySelector(".lp-db__null") !== null;
  const changes = S.rows;
  const valueAt = (tr: Row, col: string, m: Moment): Val => {
    const own = changes[keyOf(tr)]?.[col];
    if (own) return own[m];
    const td = cellOf(tr, col);
    return printsNull(td) ? null : read(td);
  };
  const scoreAt = (tr: Row, m: Moment) => {
    const v = valueAt(tr, S.score, m);
    return v === null ? null : Number(v);
  };
  // the story against the table: every row it names is there, every cell it changes ends on what
  // the cell prints, a cell that is NULL at first is one that lands, and nothing goes back to NULL
  for (const [key, cols] of Object.entries(changes)) {
    const tr = C.row(key);
    for (const [col, v] of Object.entries(cols)) {
      const td = cellOf(tr, col);
      const lands = td.hasAttribute("data-land");
      const firstValue = v.findIndex((x) => x !== null);
      if (v[2] === null || String(v[2]) !== read(td)) throw new Error(`vision-case: ${key}.${col} ends on its cell's value`);
      if (v.slice(firstValue).some((x) => x === null)) throw new Error(`vision-case: ${key}.${col} never goes back to NULL`);
      if (lands !== (v[0] === null)) throw new Error(`vision-case: ${key}.${col} is NULL at first exactly when its cell lands`);
    }
  }

  /* the orders the main table takes, top to bottom. Ranked by the score (ties keep the markup's
     order), but a feed by when the rows came in, until Claude's filter */
  const dups = S.pairs.map(([, dup]) => C.row(dup));
  const rank = (rows: Row[], m: Moment) => [...rows].sort((a, b) => (scoreAt(b, m) ?? -1) - (scoreAt(a, m) ?? -1) || C.slot(a) - C.slot(b));
  const kept = (tr: Row, m: Moment) => (scoreAt(tr, m) ?? -Infinity) >= S.keep;
  const feed = S.feed ? { order: S.feed.order.map((key) => C.row(key)), batch: S.feed.batch.map((key) => C.row(key)), total: S.feed.total } : null;
  if (feed && (feed.order.length !== C.body.length || feed.batch.some((tr, k) => feed.order[k] !== tr))) {
    throw new Error("vision-case: a feed has every row, its batch on top");
  }
  const O = {
    m0: feed ? feed.order.filter((tr) => !feed.batch.includes(tr)) : rank(C.body, 0),
    m1: feed ? feed.order : rank(C.body, 1),
    view: rank(
      C.body.filter((tr) => kept(tr, 1)),
      1,
    ),
    dedup: rank(
      C.body.filter((tr) => kept(tr, 1) && !dups.includes(tr)),
      1,
    ),
    end: rank(
      C.body.filter((tr) => kept(tr, 2) && !dups.includes(tr)),
      2,
    ),
  };
  if (O.end.some((tr, k) => C.slot(tr) !== k)) throw new Error("vision-case: the rows the take ends on come first, in their final order");
  for (const [keep, dup] of S.pairs) {
    const at = O.view.indexOf(C.row(keep));
    if (at < 0 || O.view[at + 1] !== C.row(dup)) throw new Error("vision-case: a pair stands together in the view");
  }
  const hero = C.row(S.hero);
  // the Plays run on every row of the view the take ends on
  const runs = O.end;
  const resultColumn = S.main === "accounts" ? "saved_view" : "next_best_play";
  const plays = runs.map((tr) => landOf(cellOf(tr, resultColumn)));
  const crm = Object.entries(S.crm.rows).map(([key, [before, after]]) => {
    const td = cellOf(C.row(key), S.crm.col);
    if (read(td) !== after || (before === null) !== td.hasAttribute("data-land")) throw new Error(`vision-case: ${key}'s CRM cell`);
    return { td, before, after };
  });
  /** the cells a moment changes */
  const changesAt = (m: 1 | 2) =>
    C.body.flatMap((tr) =>
      Object.entries(changes[keyOf(tr)] ?? {})
        .filter(([, v]) => v[m] !== v[m - 1])
        .map(([col, v]) => ({ tr, col, from: v[m - 1], to: v[m] })),
    );
  // the second table: its batch on top in the markup, the newest first
  const sNew = S.sideBatch.map((key) => G.row(key));
  if (sNew.some((tr, k) => G.slot(tr) !== k)) throw new Error("vision-case: the second table's batch comes first");
  const sOld = G.body.filter((tr) => !sNew.includes(tr));
  // the view bar: the count of every row (a feed's ticks up), the sort before Claude's filter
  const allTemplate = (countAll.textContent ?? "").trim();
  const allText = (n: number) => allTemplate.replace(/[\d,]+/, fmt(n));
  const sortEnd = (sortCol.textContent ?? "").trim();
  const sortBefore = sortCol.dataset.before;
  // Claude's side
  const claude = claudeOf($, $$);
  const { greet, phs, caret, send } = claude;
  const bubbles = { ask1: claude.lineEl("ask1"), ask2: claude.lineEl("ask2") };
  const tools = { filter: claude.tool("filter"), ping: claude.tool("ping"), run: claude.tool("run") };
  const says = { say1: claude.say("say1"), say2: claude.say("say2"), say3: claude.say("say3"), say4: claude.say("say4") };
  const typed = { ask1: claude.typedOf("ask1"), ask2: claude.typedOf("ask2") };

  /* ── the geometry, read on the untouched END layout ── */
  const glyphs = { ask1: measureGlyphs(typed.ask1), ask2: measureGlyphs(typed.ask2) };
  const crmTh = C.col(S.crm.col);

  registerTxtPlugin();
  registerFlagPlugins();

  /* ── frame 0: a new chat in Claude's window, the main table before anything ── */
  const set = gsap.set;
  const flag = (el: Element, name: Flag) => set(el, { flagOn: name });
  for (const name of PANES) {
    // (opacity only, kept visible: a cut is the compositor's work, as in the TAM's take)
    set(panes[name], { opacity: name === S.main ? 1 : 0, visibility: "visible", x: 0 });
    set(lenses[name], { scale: 1, x: 0, force3D: false });
  }
  for (const name of S.order) set(tabEls[name], { [name === S.main ? "flagOn" : "flagOff"]: "data-on" });
  // the main table: the rows there before anything, in their order (a feed's batch still to come)
  if (feed) set(feed.batch, { autoAlpha: 0 });
  O.m0.forEach((tr, k) => {
    set(tr, { autoAlpha: 1, y: yAt(C, tr, k) });
    set(numOf(tr), { txt: String(k + 1) });
    C.pos.set(tr, k);
  });
  for (const tr of C.body) {
    for (const [col, v] of Object.entries(changes[keyOf(tr)] ?? {})) {
      const td = cellOf(tr, col);
      const first = v.find((x) => x !== null);
      if (td.hasAttribute("data-land")) {
        const land = landOf(td);
        set(land.was, { opacity: 0.72 });
        set(land.now, { opacity: 0 });
        // (what it lands is its first value: a later one is written over it)
        if (first !== undefined && first !== null && String(first) !== read(td)) set(land.now, { txt: String(first) });
      } else if (String(v[0]) !== read(td)) {
        set(textEl(td), { txt: String(v[0]) });
      }
    }
  }
  if (feed) set(mainTabCount, { txt: fmt(feed.total[0]) });
  if (feed) set(countAll, { txt: allText(feed.total[0]) });
  if (sortBefore) set(sortCol, { txt: sortBefore });
  set(countSome, { txt: S.count[0] });
  set(statusText, { txt: SAYS.idle });
  // (the server's picture has the filter on: off, until it is asked for)
  set(filterBar, { flagOff: "data-filter" });
  // the Plays' column is shut, its Plays not written; the columns a narrow window folds away when
  // it opens are there (vision.css)
  flag(db, "data-shut-play");
  flag(db, "data-keep-narrow");
  set(db, { "--open-play": 0, "--keep-narrow": 1 });
  for (const land of plays) {
    set(land.was, { opacity: 0.72 });
    set(land.now, { opacity: 0 });
    flag(land.td, "data-nostate");
  }
  // what the CRM says before the take runs the Plays
  for (const { td, before } of crm) {
    if (before === null) {
      const land = landOf(td);
      set(land.was, { opacity: 0.72 });
      set(land.now, { opacity: 0 });
    } else {
      set(textEl(td), { txt: before });
    }
  }
  flag(hero, "data-unlit");
  // the second table: only the rows before its batch, from the top
  set(sNew, { autoAlpha: 0 });
  sOld.forEach((tr, k) => {
    set(tr, { autoAlpha: 1, y: yAt(G, tr, k) });
    set(numOf(tr), { txt: String(k + 1) });
    G.pos.set(tr, k);
  });
  set([sideTabCount, sideCount], { txt: fmt(S.sideCount[0]) });
  // Claude's side
  set(greet, { autoAlpha: 1, y: 0 });
  for (const el of [...Object.values(bubbles), ...Object.values(tools).map((it) => it.el)]) set(el, { autoAlpha: 0, y: 8 });
  for (const it of Object.values(tools)) {
    if (!it.doing) continue;
    set(it.doing, { autoAlpha: 1 });
    set(it.done, { autoAlpha: 0 });
    if (it.num) set(it.num, { txt: "0" });
  }
  for (const line of Object.values(says)) {
    set(line.el, { autoAlpha: 0 });
    set(line.words, { opacity: 0 });
  }
  set(phs[0], { autoAlpha: 1 });
  set(phs[1], { autoAlpha: 0 });
  set(Object.values(typed), { clipPath: HIDDEN_CLIP });
  set(caret, { opacity: 1, x: 0, y: 0 });
  set(send, { opacity: 0.45, scale: 1 });
  card.setAttribute("data-take", "");
  card.setAttribute("data-open", "");

  /* ── the moves ── */
  const tl = gsap.timeline({ paused: true });
  const { step, on, off, pulse, arrive, type, sendAt, stream, back, status, landAt, swap, settle, cutTo, camera } = createMoves(tl, {
    caret,
    send,
    phs,
    statusLine,
    statusText,
    panes,
    tabs: tabEls,
    order: S.order,
    shown: S.main,
    lens: lenses[S.main],
    numOf,
  });
  /** a value replaced inside its cell (a tag's, a landed one's): the cell flashes */
  const swapIn = (td: HTMLElement, text: string, t: number) => {
    const el = textEl(td);
    if (el === td) return swap(td, text, t);
    step(el, { txt: text }, t + 0.1);
    pulse(td, "data-flash", t + 0.1, FLASH);
  };
  /** what a moment changes on the main table, all at once from `t`: the values that land or are
      replaced, the columns' names lit; then the scores, each counting to its new number */
  const apply = (m: 1 | 2, t: number) => {
    const lit = new Set<string>();
    for (const { tr, col, from, to } of changesAt(m)) {
      const td = cellOf(tr, col);
      lit.add(col);
      if (col === S.score) {
        if (from === null) {
          landAt(landOf(td), t + THINK);
          continue;
        }
        const el = textEl(td);
        const a = Number(from);
        const b = Number(to);
        for (let k = 1; k <= 6; k++) step(el, { txt: String(Math.round(a + ((b - a) * k) / 6)) }, t + THINK + ((k - 1) * COUNT) / 5);
        pulse(td, "data-flash", t + THINK, COUNT + FLASH);
      } else if (from === null) {
        landAt(landOf(td), t);
      } else {
        swapIn(td, String(to), t);
      }
    }
    lit.forEach((col) => {
      const th = C.col(col);
      if (th) pulse(th, "data-lit", col === S.score ? t + THINK : t, 0.9);
    });
    return t + THINK + COUNT + 0.1;
  };

  /* ── the take ── */
  // the data at work before anything is asked
  const t1 = CUT_1;
  status(SAYS.batch, t1);
  let landed1: number;
  let sorted1: number;
  if (feed) {
    // a batch of rows comes in at the top, the counts tick; then Pancake fills in what it knows
    settle(C, O.m1, t1, 0.45, "power3.out", feed.batch);
    for (const tr of feed.batch) {
      step(tr, { y: yAt(C, tr, O.m1.indexOf(tr)) }, t1);
      tl.to(tr, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, t1 + 0.15);
      pulse(tr, "data-flash", t1 + 0.15, FLASH);
    }
    const [a, b] = feed.total;
    for (let s = 1; s <= 4; s++) {
      const n = a + Math.round(((b - a) * s) / 4);
      step(mainTabCount, { txt: fmt(n) }, t1 + 0.1 + s * 0.06);
      step(countAll, { txt: allText(n) }, t1 + 0.1 + s * 0.06);
    }
    const filled = t1 + 0.55;
    landed1 = apply(1, filled);
    status(SAYS.rescore1, filled + THINK);
    sorted1 = landed1;
  } else {
    // the batch lands on rows that are there, their scores count up, the table re-sorts at once
    landed1 = apply(1, t1);
    status(SAYS.rescore1, t1 + THINK);
    sorted1 = settle(C, O.m1, landed1);
  }

  // asked: the team's own question. The camera pulls back on the table, the rows that score
  // enough are picked all at once, the others go, the kept ones come together, the camera comes
  // back in and Claude's frame closes around them
  const typed1 = type(typed.ask1, glyphs.ask1, phs[0], START);
  const sent1 = sendAt(typed.ask1, bubbles.ask1, typed1 + TYPED_HOLD);
  tl.to(greet, { autoAlpha: 0, y: -8, duration: 0.2, ease: "power2.in" }, sent1);
  const call1 = Math.max(sent1 + CALL, sorted1 + 0.1);
  arrive(tools.filter.el, call1);
  const f = call1 + MOVE;
  camera({ scale: PULL }, f);
  O.view.forEach((tr) => on(tr, "data-pick", f + CAMERA * 0.8));
  const fF = f + CAMERA + 0.35;
  on(filterBar, "data-filter", fF);
  // (a feed's view was sorted by when the rows came in: Claude's filter sorts it by the score)
  if (sortBefore) step(sortCol, { txt: sortEnd }, fF);
  tl.to(
    O.m1.filter((tr) => !O.view.includes(tr)),
    { autoAlpha: 0, duration: 0.25, ease: "power1.in" },
    fF,
  );
  settle(C, O.view, fF + 0.15, 0.5, "power3.out");
  camera({ scale: 1 }, fF + 0.6);
  const filtered = fF + 0.6 + CAMERA;
  on(main, "data-ring", filtered - 0.1);
  O.view.forEach((tr) => off(tr, "data-pick", filtered + 0.15));
  back(tools.filter, filtered);
  on(countEl, "data-lit", filtered);
  const said1 = stream(says.say1, filtered + 0.2);
  off(main, "data-ring", said1 + 0.5);
  off(countEl, "data-lit", said1 + 0.5);

  // the data goes on: the duplicates merge, all at once (Claude's ring takes the pairs, each
  // duplicate goes into its twin, what stood under comes up)
  let next = said1 + 0.6;
  if (S.pairs.length) {
    const pair = said1 + 0.75;
    for (const [keep, dup] of S.pairs.map(([a, b]) => [C.row(a), C.row(b)])) {
      on(keep, "data-rt", pair);
      on(dup, "data-rb", pair);
      for (const tr of [keep, dup]) on(tr, "data-rl", pair);
      tl.to(dup, { y: yAt(C, dup, O.dedup.indexOf(keep)), duration: 0.42, ease: "power2.inOut", force3D: false }, pair + 0.4);
      C.pos.set(dup, O.dedup.indexOf(keep));
      tl.to(dup, { autoAlpha: 0, duration: 0.22, ease: "power1.in" }, pair + 0.55);
      on(keep, "data-rb", pair + 0.7);
      for (const name of ["data-rt", "data-rb", "data-rl"] as const) off(keep, name, pair + 0.9);
      for (const name of ["data-rb", "data-rl"] as const) off(dup, name, pair + 0.82);
      pulse(keep, "data-flash", pair + 0.7, FLASH);
    }
    if (SAYS.merge) status(SAYS.merge, pair);
    settle(C, O.dedup, pair + 0.4, 0.5, "power3.out");
    step(countSome, { txt: S.count[1] }, pair + 0.6);
    next = pair + 1.2;
  }

  // CUT to the second table: its batch comes in on top, the rows under move down together, the
  // counts tick; Claude's call says what it brought
  const side = cutTo(S.side, next);
  status(SAYS.side, side);
  const sideOrder = [...sNew, ...sOld];
  settle(G, sideOrder, side, 0.45, "power3.out", sNew);
  for (const tr of sNew) {
    step(tr, { y: yAt(G, tr, sideOrder.indexOf(tr)) }, side);
    tl.to(tr, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, side + 0.15);
    pulse(tr, "data-flash", side + 0.15, FLASH);
  }
  const [s0, s1] = S.sideCount;
  for (let s = 1; s <= 4; s++) step([sideTabCount, sideCount], { txt: fmt(s0 + Math.round(((s1 - s0) * s) / 4)) }, side + 0.1 + s * 0.06);
  const sLanded = side + 0.55;
  arrive(tools.ping.el, sLanded);

  // CUT back to the main table: the batch rescores the rows it is about, the one that stops you
  // comes into the view, the table re-sorts in one move; Claude names it
  const back2 = cutTo(S.main, sLanded + 0.8);
  const landed2 = apply(2, back2);
  status(SAYS.rescore2, back2 + THINK);
  const entering = O.end.filter((tr) => !O.dedup.includes(tr));
  for (const tr of entering) {
    step(tr, { y: yAt(C, tr, O.end.indexOf(tr)) }, landed2);
    tl.to(tr, { autoAlpha: 1, duration: 0.35, ease: "power1.out" }, landed2 + 0.15);
    pulse(tr, "data-flash", landed2 + 0.15, FLASH);
  }
  const sorted2 = settle(C, O.end, landed2, SORT, "power2.inOut", entering);
  step(countSome, { txt: S.count[2] }, landed2 + 0.2);
  off(hero, "data-unlit", sorted2);
  const said2 = stream(says.say2, sorted2 - 0.3);

  // told to act: the Plays' column opens, Claude's ring takes the rows of the view, their Plays
  // are written at once and go live together. The column opens under a short dip of the table:
  // its width changes in one frame, so the table is laid out once (lp-vision-curtain-timeline.ts)
  const typed2 = type(typed.ask2, glyphs.ask2, phs[1], said2 + 0.6);
  const sent2 = sendAt(typed.ask2, bubbles.ask2, typed2 + TYPED_HOLD);
  arrive(tools.run.el, sent2 + CALL);
  const o = sent2 + CALL + MOVE;
  const first = runs[0];
  const last = runs[runs.length - 1];
  on(first, "data-rt", o);
  on(last, "data-rb", o);
  runs.forEach((tr) => on(tr, "data-rl", o));
  const OPEN = o + DIP;
  tl.to(lenses[S.main], { opacity: 0.3, duration: DIP, ease: "power1.in" }, o);
  off(db, "data-shut-play", OPEN);
  on(db, "data-wr-play", OPEN);
  step(db, { "--open-play": 1, "--keep-narrow": 0 }, OPEN);
  off(db, "data-keep-narrow", OPEN + STEP);
  tl.to(lenses[S.main], { opacity: 1, duration: 0.3, ease: "power1.out" }, OPEN + STEP * 2);
  const playTh = C.col(resultColumn);
  if (playTh) pulse(playTh, "data-lit", o, 1.3);
  plays.forEach((land) => landAt(land, o + 0.45));
  const live = o + 1.0;
  plays.forEach((land) => off(land.td, "data-nostate", live));
  status(SAYS.plays, live);
  back(tools.run, live);
  off(db, "data-wr-play", live + 0.35);
  off(first, "data-rt", live + 0.45);
  off(last, "data-rb", live + 0.45);
  runs.forEach((tr) => off(tr, "data-rl", live + 0.45));
  const said3 = stream(says.say3, live + 0.3);

  // the CRM gets what the Plays brought: the camera pans right to its column, the new records
  // land on every row of the view at once (an export adds records and never changes one already
  // there), Claude says what came back; and back
  const pan = said3 + 0.5;
  camera(
    {
      x: () => {
        const r = card.getBoundingClientRect();
        const d = dbLayer.getBoundingClientRect();
        const visible = r.right - Math.max(r.left, d.left);
        // (read as the table stands when the pan sets off: the Plays' column is open then)
        const right = crmTh ? crmTh.offsetLeft + crmTh.offsetWidth : 0;
        return -Math.max(0, right - visible + 12);
      },
    },
    pan,
  );
  const panOut = tl.recent() as gsap.core.Tween;
  const toCrm = pan + CAMERA + 0.1;
  for (const { td, before, after } of crm) {
    if (before === null) landAt(landOf(td), toCrm);
    else swapIn(td, after, toCrm);
  }
  if (crmTh) pulse(crmTh, "data-lit", toCrm, 0.9);
  status(SAYS.crm, toCrm);
  const said4 = stream(says.say4, toCrm + 0.3);
  const home = Math.max(said4 + 0.6, toCrm + 1.6);
  camera({ x: 0 }, home);
  const panBack = tl.recent() as gsap.core.Tween;
  // how far the camera pans depends on the split at that moment: measured again each time the
  // take sets off from its start (lp-vision-curtain-timeline.ts)
  tl.eventCallback("onStart", () => {
    panOut.invalidate();
    panBack.invalidate();
  });
  // (a beat on the finished picture before the take is over)
  step(card, {}, home + CAMERA + END_HOLD);

  return {
    tl,
    cue: 0,
    cleanup() {
      // the server's picture: none of the take's attributes, and its own back
      for (const name of FLAGS) card.querySelectorAll(`[${name}]:not(.lp-db__box)`).forEach((node) => node.removeAttribute(name));
      card.removeAttribute("data-take");
      filterBar.setAttribute("data-filter", "");
      tabEls[S.main].setAttribute("data-on", "");
    },
  };
}

/** the two takes, by use case (LpVisionCurtain.tsx loads this module with GSAP) */
export const CASE_TAKES = {
  signups: (card: HTMLElement) => buildVisionCase(card, DB_SIGNUPS_STORY),
  accounts: (card: HTMLElement) => buildVisionCase(card, DB_ACCOUNTS_STORY),
};
