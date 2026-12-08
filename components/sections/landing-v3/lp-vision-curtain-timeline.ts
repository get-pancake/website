// No "use client" on purpose: a plain module, reached only through LpVisionCurtain's import()
// (lp-play-once loads it with GSAP, out of the page's first bundle).
import { gsap } from "@/lib/gsap";

import { HIDDEN_CLIP, measureGlyphs, STEP } from "./lp-demo-pancake-timeline";
import { registerTxtPlugin } from "./lp-gsap-txt";
import { DB_HERO_STORY, DB_PEOPLE_STORY, DB_SIGNALS_STORY } from "./lp-vision-tables";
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
 * The window under the vision homepage's hero (LpVisionCurtain.tsx, 2026-11-11, reworked
 * 2026-11-12): Claude on the left, Pancake's tables on the right. The tables LIVE, asked or not,
 * and everything they do happens IN BULK; the window moves over them like a camera. The founder:
 * "on fait un peu du ligne à ligne alors que ce qu'on veut c'est plus de dynamisme", "il faut
 * qu'on retrouve un côté plus autonome et dynamique où la base vit seule", "I don't want to see
 * line by line actions, more bulk stuff, and the mono selection of cells makes think it's a
 * gsheet", "it switches from tables, scroll right, sometimes unzoom to show much more cells, not
 * reproduce a human scrolling an excel".
 * Since 2026-12-08 it is the first of the window's three use cases (its tabs: the TAM, the
 * signups, the target accounts): this is the TAM's take. The other two are lp-vision-case-
 * timeline.ts; the moves the three share are lp-vision-take-kit.ts.
 *
 * THE TAKE (lp-play-once drives its first play, LpVisionCurtain the ones after; the copy is
 * VISION_CASES' first (lp-vision-data.ts), the rows DB_HERO, DB_PEOPLE and DB_SIGNALS, what
 * changes when DB_HERO_STORY and the two others):
 *   0     a new chat in Claude's window, the companies table
 *   0.3   CUT to the signals table: a batch of six signals comes in on top, the count ticks
 *   1.5   CUT back to companies: the batch lands on six accounts at once (their signals, their fit
 *         recomputed), and the whole table re-sorts in one move. Meanwhile the first line is
 *         typed, a standing order (since 2026-12-08; it was a question, which accounts to work):
 *         "Keep my TAM fresh with new signals every day, and send the hot accounts to HubSpot."
 *   4.7   Claude's call. The camera PULLS BACK (thousands of cells), the accounts with a signal
 *         are picked all at once, the others go, the kept ones come together; the camera comes
 *         back in and Claude's frame closes around them while the count says 86. Then the order
 *         is set: a workflow sends them to HubSpot every day, live
 *   9.7   three duplicates merge at once
 *   10.9  CUT to the people table: three people change jobs in one batch and go to the top; the
 *         first is the VP Sales who bought from you at Notion, now at Ramp
 *   13.0  CUT back to companies: Ramp and Brex come into the view, the table re-sorts. Claude says
 *         it unasked; told "Yes. And launch a HeyReach sequence for everyone I owe a follow-up.",
 *         it opens the Plays' column, writes the five Plays at once (Ramp's, then a follow-up
 *         for each of the four, fitted to its last touch) and they go live together (out of the
 *         camera's sight, the four's last touch says the follow-up went out)
 *   21.1  CUT to signals: three more signals, one a new signup at Linear; Claude flags it
 *   22.6  CUT back to companies: two accounts rescored, the table re-sorts, Linear's Play written
 *   25.2  the camera PANS RIGHT to the CRM's columns: Ramp's new VP Sales replies, and the people
 *         the Plays reached go to HubSpot, the CRM the first line named, at once as seven new
 *         contacts (an export adds records and never changes one already there); then back
 * and a beat on the finished picture. No cell is ever selected on its own: Claude's ring goes
 * round groups (the 86, the duplicates, the top five, a column).
 *
 * THEN THE WINDOW GOES ON: after a rest on the finished picture, the next use case's take, and
 * round again, for as long as the card is on screen (LpVisionCurtain.tsx; until 2026-12-08 this
 * take played again by itself after a new chat).
 *
 * The contract of the page's timelines (lp-step-timelines.ts, the dive's stories): the server
 * markup is the END picture; every piece is looked up and measured BEFORE anything is written (a
 * missing piece throws there and the server's picture stands); frame 0 is a block of gsap.set;
 * the take holds tweens only, an instant change being a 1 ms tween (`step`), so it can be seeked
 * both ways (QA: window.__lpVision.curtain). States that are colours or presence (a lit row, a
 * ring, a flash, the view bar's filter, the tab in front, a line of the conversation that has
 * arrived, the column that is still shut) are attributes the take flips (flagOn / flagOff,
 * lp-vision-take-kit.ts) and vision.css reads. What moves is tweened here: a row's own transform
 * and opacity (the grid's lines are its cells' borders, they go with it), a pane's, a lens's (the
 * camera: scale and x), the Plays column's opening (--open-play). No ease overshoots (power1 to
 * power3).
 *
 * Nothing here depends on how wide Claude's column is or where its conversation is scrolled: the
 * visitor resizes the two with the handle and scrolls the conversation while the take plays. So
 * a line arrives by being let into the flow (data-in) and the component scrolls to it; the lengths
 * measured are the typed glyphs (against their own line), a row's height and, when the camera
 * pans, how much of the table is on show at that moment.
 */

type Pane = "companies" | "people" | "signals";
const PANES: Pane[] = ["companies", "people", "signals"];
type Moment = 0 | 1 | 2 | 3;

export function buildVisionCurtain(card: HTMLElement): BuiltCurtain {
  const { $, $$ } = finder(card, "vision-curtain");
  const { cellOf, numOf, landOf } = cellsOf($);
  const S = DB_HERO_STORY;
  const SAYS = S.status;

  /* ── the pieces ── */
  // Pancake's side: its layer, the three panes and their lenses, the tabs
  const dbLayer = $(".lp-vcut__db");
  const panes = Object.fromEntries(PANES.map((name) => [name, $(`.lp-vcut__pane[data-pane="${name}"]`)])) as Record<Pane, HTMLElement>;
  const lenses = Object.fromEntries(PANES.map((name) => [name, $(".lp-vcut__lens", panes[name])])) as Record<Pane, HTMLElement>;
  const tabEls = Object.fromEntries(PANES.map((name) => [name, $(`.lp-vcut__tabs [data-tab="${name}"]`)])) as Record<Pane, HTMLElement>;
  const signalsTabCount = $("small", tabEls.signals);
  const signalsCount = $(".lp-vcut__scount", panes.signals);
  // the companies table, its view bar, its frame
  const db = $(".lp-db", panes.companies);
  const C = tableOf(db, $);
  const filterBar = $(".lp-vcut__filter", panes.companies);
  const countSome = $('.lp-vcut__count [data-when="some"]', panes.companies);
  const countEl = $(".lp-vcut__count", panes.companies);
  const statusLine = $(".lp-vcut__status");
  const statusText = $(".lp-vcut__status-t");
  // the people and the signals tables
  const P = tableOf($(".lp-db", panes.people), $);
  const G = tableOf($(".lp-db", panes.signals), $);

  /* the companies' rows: what each holds at each moment. A row that changes is in S.rows; the
     others keep what their cells print (a fit, a signal or NULL) */
  const keyOf = (tr: Row) => tr.dataset.row ?? "";
  const changing = S.rows as Record<string, { fit: readonly number[]; signal: readonly (string | null)[] }>;
  const staticFit = new Map(C.body.map((tr) => [keyOf(tr), Number(cellOf(tr, "fit").textContent) || 0]));
  const staticSignal = new Map(
    C.body.map((tr) => {
      const td = cellOf(tr, "signal");
      return [keyOf(tr), td.querySelector(".lp-db__null") && !td.hasAttribute("data-land") ? null : (td.textContent ?? "").trim()];
    }),
  );
  const fitAt = (tr: Row, m: Moment) => changing[keyOf(tr)]?.fit[m] ?? staticFit.get(keyOf(tr)) ?? 0;
  const signalAt = (tr: Row, m: Moment) => (keyOf(tr) in changing ? changing[keyOf(tr)].signal[m] : staticSignal.get(keyOf(tr)) ?? null);
  const dups = S.pairs.map(([, dup]) => C.row(dup));
  /** the rows on show at a moment, top to bottom: ranked by fit (ties keep the markup's order) */
  const rank = (rows: Row[], m: Moment) => [...rows].sort((a, b) => fitAt(b, m) - fitAt(a, m) || C.slot(a) - C.slot(b));
  const O = {
    start: rank(C.body, 0),
    batch1: rank(C.body, 1),
    view: rank(C.body.filter((tr) => signalAt(tr, 1) !== null), 1),
    dedup: rank(C.body.filter((tr) => signalAt(tr, 1) !== null && !dups.includes(tr)), 1),
    moves: rank(C.body.filter((tr) => signalAt(tr, 2) !== null && !dups.includes(tr)), 2),
    end: rank(C.body.filter((tr) => signalAt(tr, 3) !== null && !dups.includes(tr)), 3),
  };
  if (O.end.some((tr, k) => C.slot(tr) !== k)) throw new Error("vision-curtain: the rows the take ends on come first, in their final order");
  const hero = C.row(S.hero);
  const runs = S.runs.map((key) => C.row(key));
  if (runs.some((tr, k) => O.moves[k] !== tr)) throw new Error("vision-curtain: the five Plays go to the top five");
  const plays = runs.map((tr) => landOf(cellOf(tr, "next_best_play")));
  const drafted = landOf(cellOf(C.row(S.drafted), "next_best_play"));
  /** the cells a batch changes: a signal (NULL that lands, or one replaced) and a fit */
  const batchAt = (m: 1 | 2 | 3) =>
    C.body.filter((tr) => keyOf(tr) in changing && (changing[keyOf(tr)].fit[m] !== changing[keyOf(tr)].fit[m - 1] || changing[keyOf(tr)].signal[m] !== changing[keyOf(tr)].signal[m - 1]));
  /** the five's last touch (Pancake's own record): the four follow-ups' when the Plays go live, the
   *  hero's (its reply) at the end */
  const touches = Object.entries(S.touch).map(([key, [before, after]]) => ({ key, td: cellOf(C.row(key), "last_touch"), before, after }));
  /** the contacts the CRM has at the five, before → after the end */
  const crm = Object.entries(S.crm.rows).map(([key, [before, after]]) => ({ td: cellOf(C.row(key), S.crm.col), before, after }));
  // the people who move, and the signals' batches
  const PS = DB_PEOPLE_STORY;
  const movers = Object.entries(PS.movers).map(([key, was]) => {
    const tr = P.row(key);
    return { tr, was, now: (cellOf(tr, "company").textContent ?? "").trim() };
  });
  const pHero = P.row(PS.hero);
  const pBefore = PS.before.map((key) => P.row(key));
  const sBatches = DB_SIGNALS_STORY.batches.map((keys) => keys.map((key) => G.row(key)));
  const sNew = sBatches.flat();
  const sOld = G.body.filter((tr) => !sNew.includes(tr));
  // Claude's side
  const claude = claudeOf($, $$);
  const { greet, phs, caret, send } = claude;
  const bubbles = { ask1: claude.lineEl("ask1"), ask2: claude.lineEl("ask2") };
  const tools = { filter: claude.tool("filter"), hubspot: claude.tool("hubspot"), ping: claude.tool("ping"), run: claude.tool("run"), signup: claude.tool("signup") };
  const says = { say1: claude.say("say1"), say2: claude.say("say2"), say3: claude.say("say3"), say4: claude.say("say4"), say5: claude.say("say5") };
  const typed = { ask1: claude.typedOf("ask1"), ask2: claude.typedOf("ask2") };

  /* ── the geometry, read on the untouched END layout ── */
  const glyphs = { ask1: measureGlyphs(typed.ask1), ask2: measureGlyphs(typed.ask2) };
  /** the last column the camera pans to (the CRM's contacts are the one before it), and that one */
  const touchTh = C.col("last_touch");
  const crmTh = C.col(S.crm.col);

  registerTxtPlugin();
  registerFlagPlugins();

  /* ── frame 0: a new chat in Claude's window, the companies table before anything ── */
  const set = gsap.set;
  const flag = (el: Element, name: Flag) => set(el, { flagOn: name });
  // the panes: the companies table in front, its lens at rest
  for (const name of PANES) {
    // (opacity only, kept visible: a hidden pane is painted from nothing on the frame a cut shows
    // it, a 300 ms frame on a slow phone; a transparent one on its own layer is ready)
    set(panes[name], { opacity: name === "companies" ? 1 : 0, visibility: "visible", x: 0 });
    set(lenses[name], { scale: 1, x: 0, force3D: false });
    set(tabEls[name], { [name === "companies" ? "flagOn" : "flagOff"]: "data-on" });
  }
  // companies: every row, ranked by its first fit, with its first signal
  O.start.forEach((tr, k) => {
    set(tr, { autoAlpha: 1, y: yAt(C, tr, k) });
    set(numOf(tr), { txt: String(k + 1) });
    C.pos.set(tr, k);
  });
  for (const tr of C.body) {
    const key = keyOf(tr);
    if (!(key in changing)) continue;
    set(cellOf(tr, "fit"), { txt: String(changing[key].fit[0]) });
    const td = cellOf(tr, "signal");
    if (td.hasAttribute("data-land")) {
      set($(".lp-db__was", td), { opacity: 0.72 });
      set($(".lp-db__now", td), { opacity: 0 });
    } else {
      set(td, { txt: changing[key].signal[0] ?? "" });
    }
  }
  set(countSome, { txt: S.count[0] });
  set(statusText, { txt: SAYS.idle });
  // (the server's picture has the filter on: off, until it is asked for)
  set(filterBar, { flagOff: "data-filter" });
  // the Plays' column is shut, its Plays not written; the columns a narrow window folds away when
  // it opens are there (vision.css reads --keep-narrow only on a narrow window)
  flag(db, "data-shut-play");
  flag(db, "data-keep-narrow");
  set(db, { "--open-play": 0, "--keep-narrow": 1 });
  for (const land of [...plays, drafted]) {
    set(land.was, { opacity: 0.72 });
    set(land.now, { opacity: 0 });
  }
  plays.forEach((land) => flag(land.td, "data-nostate"));
  // the five before the Plays: their last touch, the contacts the CRM has there
  for (const { td, before } of [...touches, ...crm]) set(td, { txt: before });
  flag(hero, "data-unlit");
  // people: the three who move are where their old date ranks them, with their old company
  pBefore.forEach((tr, k) => {
    set(tr, { y: yAt(P, tr, k) });
    set(numOf(tr), { txt: String(k + 1) });
    P.pos.set(tr, k);
  });
  for (const { tr, was } of movers) {
    set(cellOf(tr, "company"), { txt: was.company });
    set(cellOf(tr, "moved"), { txt: was.moved });
    const w = landOf(cellOf(tr, "was_at"));
    set(w.was, { opacity: 0.72 });
    set(w.now, { opacity: 0 });
  }
  flag(pHero, "data-unlit");
  // signals: only the old ones, from the top; the batches are still to come
  set(sNew, { autoAlpha: 0 });
  sOld.forEach((tr, k) => {
    set(tr, { autoAlpha: 1, y: yAt(G, tr, k) });
    set(numOf(tr), { txt: String(k + 1) });
    G.pos.set(tr, k);
  });
  let signals = DB_SIGNALS_STORY.count;
  set([signalsTabCount, signalsCount], { txt: fmt(signals) });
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
  // the take is in charge: a line of the conversation is in the flow once it has arrived
  // (data-in), and the stylesheet's stand-in for this frame goes (data-pre, vision.css)
  card.setAttribute("data-take", "");
  card.setAttribute("data-open", "");

  /* ── the moves (lp-vision-take-kit.ts), and the two this take alone makes ── */
  const tl = gsap.timeline({ paused: true });
  const { step, on, off, pulse, arrive, type, sendAt, stream, back, status, landAt, swap, settle, cutTo, camera } = createMoves(tl, {
    caret,
    send,
    phs,
    statusLine,
    statusText,
    panes,
    tabs: tabEls,
    order: PANES,
    shown: "companies",
    lens: lenses.companies,
    numOf,
  });
  /** a batch lands on the companies table at moment `m`: every signal it brings at once, then
      every fit it changes at once (each counts to its new number) */
  const companiesBatch = (m: 1 | 2 | 3, t: number) => {
    const rows = batchAt(m);
    for (const tr of rows) {
      const key = keyOf(tr);
      const sig = changing[key].signal;
      if (sig[m] !== sig[m - 1]) {
        const td = cellOf(tr, "signal");
        if (td.hasAttribute("data-land") && sig[m - 1] === null) landAt(landOf(td), t);
        else swap(td, sig[m] ?? "", t);
      }
      const fit = changing[key].fit;
      if (fit[m] !== fit[m - 1]) {
        const td = cellOf(tr, "fit");
        for (let k = 1; k <= 6; k++) step(td, { txt: String(Math.round(fit[m - 1] + ((fit[m] - fit[m - 1]) * k) / 6)) }, t + THINK + ((k - 1) * COUNT) / 5);
        pulse(td, "data-flash", t + THINK, COUNT + FLASH);
      }
    }
    const th = C.col("signal");
    if (th) pulse(th, "data-lit", t, 0.9);
    return t + THINK + COUNT + 0.1;
  };
  /** a batch of signals comes in on top of the signals table: the rows below move down together */
  const signalsBatch = (k: number, t: number) => {
    const fresh = sBatches[k];
    const order = [...sBatches.slice(0, k + 1).reverse().flat(), ...sOld];
    settle(G, order, t, 0.45, "power3.out", fresh);
    for (const tr of fresh) {
      step(tr, { y: yAt(G, tr, order.indexOf(tr)) }, t);
      tl.to(tr, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, t + 0.15);
      pulse(tr, "data-flash", t + 0.15, FLASH);
    }
    signals += fresh.length;
    for (let s = 1; s <= 4; s++) step([signalsTabCount, signalsCount], { txt: fmt(signals - fresh.length + Math.round((fresh.length * s) / 4)) }, t + 0.1 + s * 0.06);
    return t + 0.55;
  };

  /* ── the take ── */
  // the data at work before anything is asked: a batch of signals comes in...
  let t = cutTo("signals", CUT_1);
  status(SAYS.batch1, t);
  t = signalsBatch(0, t);
  // ...and lands on six accounts at once; the whole table re-sorts in one move
  t = cutTo("companies", t + 0.45);
  const landed1 = companiesBatch(1, t);
  status(SAYS.rescore1, t + THINK);
  settle(C, O.batch1, landed1);

  // asked, a standing order: keep the TAM fresh, send the hot accounts to HubSpot. The camera
  // pulls back on the whole table, the accounts that have a signal are picked all at once, the
  // others go, the kept ones come together, the camera comes back in and Claude's frame closes
  // around them; then the order is set (a workflow to HubSpot, on the schedule asked: live)
  const typed1 = type(typed.ask1, glyphs.ask1, phs[0], START);
  const sent1 = sendAt(typed.ask1, bubbles.ask1, typed1 + TYPED_HOLD);
  tl.to(greet, { autoAlpha: 0, y: -8, duration: 0.2, ease: "power2.in" }, sent1);
  const call1 = Math.max(sent1 + CALL, landed1 + SORT + 0.1);
  arrive(tools.filter.el, call1);
  const f = call1 + MOVE;
  camera({ scale: PULL }, f);
  O.view.forEach((tr) => on(tr, "data-pick", f + CAMERA * 0.8));
  const fF = f + CAMERA + 0.35;
  on(filterBar, "data-filter", fF);
  tl.to(O.batch1.filter((tr) => !O.view.includes(tr)), { autoAlpha: 0, duration: 0.25, ease: "power1.in" }, fF);
  settle(C, O.view, fF + 0.15, 0.5, "power3.out");
  camera({ scale: 1 }, fF + 0.6);
  const filtered = fF + 0.6 + CAMERA;
  on(panes.companies, "data-ring", filtered - 0.1);
  O.view.forEach((tr) => off(tr, "data-pick", filtered + 0.15));
  back(tools.filter, filtered);
  on(countEl, "data-lit", filtered);
  const set1 = filtered + 0.35;
  arrive(tools.hubspot.el, set1);
  back(tools.hubspot, set1 + 0.5);
  const said1 = stream(says.say1, set1 + 0.7);
  off(panes.companies, "data-ring", said1 + 0.5);
  off(countEl, "data-lit", said1 + 0.5);

  // the data goes on: the duplicates merge, all three at once (Claude's ring takes the pairs, each
  // duplicate goes into its twin, what stood under comes up)
  const pair = said1 + 0.75;
  for (const [keep, dup] of S.pairs.map(([a, b]) => [C.row(a), C.row(b)])) {
    on(keep, "data-rt", pair);
    on(dup, "data-rb", pair);
    for (const tr of [keep, dup]) on(tr, "data-rl", pair);
    tl.to(dup, { y: yAt(C, dup, O.dedup.indexOf(keep)), duration: 0.42, ease: "power2.inOut", force3D: false }, pair + 0.4);
    C.pos.set(dup, O.dedup.indexOf(keep));
    tl.to(dup, { autoAlpha: 0, duration: 0.22, ease: "power1.in" }, pair + 0.55);
    // (the ring closes on the one row left)
    on(keep, "data-rb", pair + 0.7);
    for (const name of ["data-rt", "data-rb", "data-rl"] as const) off(keep, name, pair + 0.9);
    for (const name of ["data-rb", "data-rl"] as const) off(dup, name, pair + 0.82);
    pulse(keep, "data-flash", pair + 0.7, FLASH);
  }
  status(SAYS.merge, pair);
  settle(C, O.dedup, pair + 0.4, 0.5, "power3.out");
  step(countSome, { txt: S.count[1] }, pair + 0.6);

  // CUT to the people: three people change jobs in one batch and go to the top. The first one
  // bought from you at Notion: now at Ramp. (Meanwhile their companies' signals come in: the
  // signals table, out of sight, takes them)
  const people = cutTo("people", pair + 1.2);
  status(SAYS.moves, people);
  for (const { tr, now } of movers) {
    swap(cellOf(tr, "company"), now, people);
    landAt(landOf(cellOf(tr, "was_at")), people + 0.05);
    swap(cellOf(tr, "moved"), "today", people + 0.05);
  }
  const pSorted = settle(P, P.body, people + 0.45, SORT, "power2.inOut");
  off(pHero, "data-unlit", pSorted);
  signalsBatch(1, people);
  const ping = pSorted - 0.2;
  arrive(tools.ping.el, ping);

  // CUT back to companies: Ramp and Brex have a signal now, Dust a new one; rescored at once,
  // the two come into the view and the table re-sorts in one move
  const back2 = cutTo("companies", pSorted + 0.55);
  const landed2 = companiesBatch(2, back2);
  status(SAYS.rescore2, back2 + THINK);
  const entering = O.moves.filter((tr) => !O.dedup.includes(tr));
  for (const tr of entering) {
    step(tr, { y: yAt(C, tr, O.moves.indexOf(tr)) }, landed2);
    tl.to(tr, { autoAlpha: 1, duration: 0.35, ease: "power1.out" }, landed2 + 0.15);
    pulse(tr, "data-flash", landed2 + 0.15, FLASH);
  }
  const sorted2 = settle(C, O.moves, landed2, SORT, "power2.inOut", entering);
  step(countSome, { txt: S.count[2] }, landed2 + 0.2);
  off(hero, "data-unlit", sorted2);
  const said2 = stream(says.say2, sorted2 - 0.3);

  // "Yes. And launch a HeyReach sequence for everyone I owe a follow-up." The Plays' column opens,
  // Claude's ring takes the five rows, their five Plays are written at once and go live together
  const typed2 = type(typed.ask2, glyphs.ask2, phs[1], said2 + 0.6);
  const sent2 = sendAt(typed.ask2, bubbles.ask2, typed2 + TYPED_HOLD);
  arrive(tools.run.el, sent2 + CALL);
  const o = sent2 + CALL + MOVE;
  on(runs[0], "data-rt", o);
  on(runs[runs.length - 1], "data-rb", o);
  runs.forEach((tr) => on(tr, "data-rl", o));
  // The column opens under a short dip of the table: its width (and, on a narrow window, the deal's
  // and the signal's folding away) changes in one frame, so the table is laid out once. Tweened,
  // the widths had the whole table laid out again every frame for half a second (a slow phone
  // dropped to 20 frames a second there)
  const OPEN = o + DIP;
  tl.to(lenses.companies, { opacity: 0.3, duration: DIP, ease: "power1.in" }, o);
  off(db, "data-shut-play", OPEN);
  on(db, "data-wr-play", OPEN);
  step(db, { "--open-play": 1, "--keep-narrow": 0 }, OPEN);
  off(db, "data-keep-narrow", OPEN + STEP);
  tl.to(lenses.companies, { opacity: 1, duration: 0.3, ease: "power1.out" }, OPEN + STEP * 2);
  const playTh = C.col("next_best_play");
  if (playTh) pulse(playTh, "data-lit", o, 1.3);
  plays.forEach((land) => landAt(land, o + 0.45));
  const live = o + 1.0;
  // live: each Play's state shows, inside the flash its writing started (a second flash on the
  // same cell would overlap that one, and a seek back would land on the wrong side of it)
  plays.forEach((land) => off(land.td, "data-nostate", live));
  status(SAYS.plays, live);
  // the follow-ups go out: the four's last touch says so (out of the camera's sight, which pans
  // to it at the end)
  for (const { key, td, after } of touches) if (key !== S.hero) step(td, { txt: after }, live);
  back(tools.run, live);
  off(db, "data-wr-play", live + 0.35);
  off(runs[0], "data-rt", live + 0.45);
  off(runs[runs.length - 1], "data-rb", live + 0.45);
  runs.forEach((tr) => off(tr, "data-rl", live + 0.45));
  const said3 = stream(says.say3, live + 0.3);

  // CUT to signals: three more come in, one a new signup at Linear; Claude flags it
  const sig2 = cutTo("signals", said3 + 0.5);
  status(SAYS.batch2, sig2);
  const sLanded = signalsBatch(2, sig2);
  arrive(tools.signup.el, sLanded);
  // CUT back to companies: two accounts rescored at once, the table re-sorts, Linear's Play is
  // written (not run: Claude points it out)
  const back3 = cutTo("companies", sLanded + 0.5);
  const landed3 = companiesBatch(3, back3);
  status(SAYS.rescore3, back3 + THINK);
  const sorted3 = settle(C, O.end, landed3);
  landAt(drafted, sorted3 + 0.05);
  const said4 = stream(says.say4, sorted3 - 0.2);

  // the CRM gets what the Plays brought: the camera pans right to its columns, Ramp's new VP Sales
  // replies, and the people the Plays reached go to the CRM at once as new contacts (an export
  // adds records and never changes one already there: Ramp's deal stays as it was); and back
  const pan = said4 + 0.5;
  camera(
    {
      x: () => {
        const r = card.getBoundingClientRect();
        const d = dbLayer.getBoundingClientRect();
        const visible = r.right - Math.max(r.left, d.left);
        // (read as the table stands when the pan sets off: the Plays' column is open then, it
        // was not in the first frame the build measured)
        const touchRight = touchTh ? touchTh.offsetLeft + touchTh.offsetWidth : 0;
        return -Math.max(0, touchRight - visible + 12);
      },
    },
    pan,
  );
  const panOut = tl.recent() as gsap.core.Tween;
  const toCrm = pan + CAMERA + 0.1;
  for (const { key, td, after } of touches) if (key === S.hero) swap(td, after, toCrm);
  for (const { td, after } of crm) swap(td, after, toCrm);
  if (crmTh) pulse(crmTh, "data-lit", toCrm, 0.9);
  status(SAYS.crm, toCrm);
  const said5 = stream(says.say5, toCrm + 0.3);
  camera({ x: 0 }, Math.max(said5 + 0.6, toCrm + 1.6));
  const panBack = tl.recent() as gsap.core.Tween;
  // How far the camera pans depends on how much of the table shows, and the split moves after
  // the take is built (the window's switch once it is scrolled onto, which eases for 0.9 s; the
  // visitor's hand): the build's end pass would keep the split of that moment. So each time the
  // take sets off from its start, the pan forgets its reach and measures it again when it first
  // plays (the lens is back at x 0 then; the way back starts from where the pan went). A seek
  // runs no callback and keeps the last measure, which is how a seek is meant to behave
  tl.eventCallback("onStart", () => {
    panOut.invalidate();
    panBack.invalidate();
  });
  // (a beat on the finished picture before the take is over)
  step(card, {}, Math.max(said5 + 0.6, toCrm + 1.6) + CAMERA + END_HOLD);

  return {
    tl,
    cue: 0,
    cleanup() {
      // the server's picture: none of the take's attributes, and its own back (the view bar's
      // filter is on in it, the companies tab is the one in front)
      for (const name of FLAGS) card.querySelectorAll(`[${name}]:not(.lp-db__box)`).forEach((node) => node.removeAttribute(name));
      card.removeAttribute("data-take");
      filterBar.setAttribute("data-filter", "");
      tabEls.companies.setAttribute("data-on", "");
    },
  };
}
