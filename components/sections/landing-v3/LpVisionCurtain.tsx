"use client";

import {
  Fragment,
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import { ClaudeMark, PancakeMark } from "./LpClaudeScene";
import { DbTable, DbTableIcon } from "./LpVisionDb";
import { lpClaudeSerif } from "./lp-claude-font";
import { mountPlayOnce } from "./lp-play-once";
import { VISION_CASES, VISION_CURTAIN, type VisionCase, type VisionCaseId } from "./lp-vision-data";
import { VISION_CASE_TABLES, type CaseTables } from "./lp-vision-tables";
import type { BuiltCurtain } from "./lp-vision-take-kit";

/**
 * The window under the hero (2026-11-11), in the demo film's slot (the .lp-video section and
 * card: the same place, width and first-screen peek, video.css + hero.css). The founder: "un
 * espece de petit rideau qu'on peut deglisser a droite a gauche qui montre Claude d'un cote et
 * l'infra de l'autre", to show that Claude runs on Pancake; and, his last word on the sides:
 * "Claude sur la gauche finalement et Pancake sur la droite".
 *
 * The picture is a known one (Mobbin: Canva's sheet, its AI panel docked on the left of the grid
 * it works on; Remote's report builder, an assistant's steps beside the table it fills).
 *
 * Two layers on one card:
 *   under   Claude's window, drawn as the page's Claude scene draws it (LpClaudeScene: the
 *           greeting, the composer with its Pancake connector, the bubble, one white card per
 *           tool call, the serif answer). Its conversation is a real one to the hand: it scrolls
 *           (founder: "je dois pouvoir scroll up Claude, comme une réelle app"), it follows its
 *           last line while you have not scrolled up, and a round arrow brings you back to it
 *           (Mobbin: Searchable's assistant panel, the arrow over its composer).
 *   over    Pancake's tables (LpVisionDb's real table), a whole window as wide as the card, and
 *           it SLIDES: --cut is where its left edge stands.
 * THE HANDLE between them resizes the two, as a split view's does (founder: "le bouton rideau
 * doit élargir Claude, pas révéler [une autre vue]"): pulled right, Claude's column is as wide as
 * what the table leaves (its conversation stays a centred column, as the app's does on a wide
 * window); pulled left, the table takes the card and shows every column. At rest the two share
 * the card about half and half; on a desktop, once the visitor has scrolled onto the window, the
 * split eases so that Claude takes about 60 % (founder: "c'est pas au hover la bascule, plutôt
 * quand je scroll sur cette partie", then, after two thirds for the table, "on va faire 60-40
 * plutôt que 33-66, on augmente la partie Claude"). Once the visitor has moved the handle, the
 * split is theirs.
 * On a phone the two stack in the same order: Claude on top, the table a sheet under it (no
 * handle there: 358 px is too narrow to share).
 *
 * THREE USE CASES (2026-12-08; the founders, 2026-12-07: buyers ask what Pancake lets them do,
 * "ça pourrait être 3 tabs … en fonction des 3 use case", the TAM first). The window shows one at
 * a time, each a tab under the card (pills drawn as the demo window's, demo.css): your TAM, your
 * signups, your target accounts (lp-vision-data.ts VISION_CASES; their tables, lp-vision-tables.ts
 * VISION_CASE_TABLES). The card is the tabs' panel; a case is the two layers above, in its own
 * data, mounted afresh each time it comes in (CaseView, keyed): a take always starts on the
 * server's END markup of its case, as the page's takes do.
 * What plays (lp-vision-curtain-timeline.ts, the TAM's take; lp-vision-case-timeline.ts, the two
 * others'). The tables LIVE, asked or not (founder: "il faut qu'on retrouve un côté plus autonome
 * et dynamique où la base vit seule"): data lands in them, the scores are recomputed and the rows
 * go to their new rank, duplicates merge.
 * Claude steps in twice: asked the team's own question, it narrows the view; then, when the data
 * brings the row that stops you and Claude says so unasked, it is told to act, the Plays go live,
 * and the camera pans to the team's CRM, updated.
 * THE FIRST TAKE is lp-play-once's, as every card's: prepared ahead, played when the card's top
 * crosses 60 % of the window, the picture on fly-by. THEN THE WINDOW GOES ON (this card's one
 * exception to "nothing loops"): the finished picture rests, what shows of the case fades, the
 * next case comes in and its take plays, and round again; the active tab's fill is the take's
 * progress. It waits while the card is off screen (less than a fifth of it on show), while the
 * visitor has scrolled up the conversation, holds the handle or has the keyboard on the tabs. A
 * press on a tab goes to its case at once (on the tab on show: its take again). The Pause after
 * the tabs is the keyboard's (WCAG 2.2.2: the window moves on by itself), revealed on focus: it
 * stops the take where it is (the first take, lp-play-once's, on its finished picture), and a tab
 * pressed while paused shows its case's finished picture.
 * The table's pieces are known ones (Mobbin: Twenty's companies grid, Filter and Sort over the
 * rows, a count, a bar under them; folk's "you're about to merge 2 people", two rows that become
 * one; n8n's data table, a column added; Snowflake's lists, the sort in the view's bar).
 * The server markup is the END picture of the first case; from the first paint the stylesheet
 * shows the take's first frame instead where a take can play (data-pre, vision.css: the card's
 * top peeks over the first screen's fold, so nothing changes there when the code arrives).
 * Without script the TAM's END stands; under reduced motion each tab shows its case's END.
 *
 * --cut is var(--cut-user, var(--vc-rest)): the handle writes --cut-user and from then on the
 * split is the visitor's (the takes play on).
 * Copy: lp-vision-data.ts VISION_CURTAIN and VISION_CASES; rows: lp-vision-tables.ts.
 */

/** how far a drag or a key may take the handle, % of the card: it stays on the card */
const MIN = 3;
const MAX = 97;
/** where it rests on a desktop, for the slider's first value (vision.css --vc-rest: about half) */
const REST = 52;
/** a page opened with the card's top above this share of the window has it in front of the
    visitor already: it rests on its END (lp-play-once `seenAbove`) */
const SEEN_ABOVE = 0.45;
/** the visitor is scrolling onto the window once its top passes this share of the window: Claude
    takes about 60 % of the card (vision.css data-wide). Before the take plays (its top past
    60 %): the split moves while Claude's window is still a new chat, so no line of the
    conversation re-wraps while it moves */
const WIDE_AT = 0.75;
/** the conversation follows its last line in this long (ms) */
const FOLLOW_MS = 380;
/** this close to its end (px), the conversation is on its last line */
const AT_END = 16;
/** a scroll this soon after a wheel, a touch, a press or a key is the visitor's (ms) */
const HAND_MS = 2500;
/** the finished picture's rest before the next use case (s) */
const LOOP_REST = 3.5;
/** the share of the card that has to be on screen for the window to go on */
const ON_SCREEN = 0.2;
/** a turn to another use case: what shows of the one on show fades for this long (ms; vision.css
    lp-vcut-out is 0.26 s), then the next comes in */
const TURN_MS = 280;
/** held by the visitor (reading up the conversation, the handle in hand, the keyboard on the
    tabs), the next use case waits and looks again this much later (s) */
const RETRY = 1;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The takes measure what they type: they are built once the faces are in (the serif is fetched
    when its first line renders), or after 2 s without them. */
const fontsIn = () =>
  Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((resolve) => window.setTimeout(resolve, 2000))]);

type Gsap = typeof import("@/lib/gsap").gsap;
type Runtime = { gsap: Gsap; takes: Record<VisionCaseId, (card: HTMLElement) => BuiltCurtain> };
let runtime: Promise<Runtime> | undefined;
/** GSAP and the three takes, out of the page's first bundle: fetched once, for the first take
    (lp-play-once) and the ones after it */
const loadRuntime = (): Promise<Runtime> =>
  (runtime ??= Promise.all([import("@/lib/gsap"), import("./lp-vision-curtain-timeline"), import("./lp-vision-case-timeline"), fontsIn()]).then(
    ([{ gsap }, { buildVisionCurtain }, { CASE_TAKES }]) => ({ gsap, takes: { tam: buildVisionCurtain, ...CASE_TAKES } }),
    (err: unknown) => {
      runtime = undefined;
      throw err;
    },
  ));

const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));

/** what the tabs and their Pause ask of the window (LpVisionCurtain's controller) */
type Controller = { go: (i: number) => void; pause: (on: boolean) => void; mounted: () => void };

/** a line Claude streams: one span a word */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="lp-vcut__w">{word}</span>
        </Fragment>
      ))}
    </>
  );
}

function ArrowUp() {
  return (
    <svg viewBox="0 0 13.9744 13.9744" aria-hidden="true" focusable="false">
      <path d="M6.9878 12.2276V1.74672M11.7915 6.55043L6.9878 1.74672L2.18408 6.55043" />
    </svg>
  );
}

/** the app's Stop, in the send button's place while Claude works (data-busy): a square */
function StopSquare() {
  return (
    <svg className="lp-vcut__stop" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="4.5" y="4.5" width="7" height="7" rx="1.25" />
    </svg>
  );
}

/** the filter's mark: three lines, each shorter than the one above */
function FilterIcon() {
  return (
    <svg className="lp-vcut__ficon" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M1.5 3h9M3.25 6h5.5M5 9h2" />
    </svg>
  );
}

/** the sort's mark: one arrow down, one up */
function SortIcon() {
  return (
    <svg className="lp-vcut__ficon" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M3.75 2.25v7.5M1.75 7.75l2 2 2-2M8.25 9.75v-7.5M6.25 4.25l2-2 2 2" />
    </svg>
  );
}

function Plus() {
  return (
    <svg viewBox="0 0 17.4681 17.4681" aria-hidden="true" focusable="false">
      <path d="M3.05368 8.73358H14.4079M8.7308 3.05646V14.4107" />
    </svg>
  );
}

type CaseViewProps = {
  uc: VisionCase;
  tables: CaseTables;
  /** a case that comes in after the first: what changes from one case to the next fades in
      (vision.css data-fresh) */
  fresh: boolean;
  view: RefObject<HTMLDivElement | null>;
  scroller: RefObject<HTMLDivElement | null>;
  thread: RefObject<HTMLDivElement | null>;
  toLatest: MutableRefObject<() => void>;
};

/** One use case's two layers, as its take ends: Claude's window with the whole conversation, and
    Pancake's tables. Mounted afresh each time the case comes in (its key), so a take always
    starts on the server's END markup. */
const CaseView = memo(function CaseView({ uc, tables, fresh, view, scroller, thread, toLatest }: CaseViewProps) {
  const C = VISION_CURTAIN;
  const { main, more } = tables;
  const fade = fresh ? "" : undefined;
  return (
    <>
      {/* under: Claude's window */}
      <div className="lp-vcut__claude" aria-hidden="true" data-fresh={fade}>
        <div className="lp-vcut__col">
          {/* the window's bar: Claude's mark alone (founder 2026-11-11: "put right wordmarks or
              just logos here"; the name typed beside it was neither) */}
          <p className="lp-vcut__chead">
            <ClaudeMark id="spark" className="lp-vcut__spark" />
          </p>
          <div ref={view} className="lp-vcut__view">
            {/* a new chat's greeting: the take's first picture of Claude, gone once it is asked */}
            <p className="lp-vcut__greet">
              <ClaudeMark id="spark" className="lp-vcut__greet-spark" />
              {C.greeting}
            </p>
            <div ref={scroller} className="lp-vcut__scroll">
              <div ref={thread} className="lp-vcut__thread">
                {uc.thread.map((line) =>
                  "ask" in line ? (
                    <p key={line.id} className="lp-vcut__bubble" data-line={line.id}>
                      {line.ask}
                    </p>
                  ) : "say" in line ? (
                    <p key={line.id} className="lp-vcut__say" data-line={line.id}>
                      <Words text={line.say} />
                    </p>
                  ) : (
                    <p key={line.id} className="lp-vcut__tool" data-line={line.id} data-run={line.run ? "" : undefined}>
                      <PancakeMark className="lp-vcut__tool-mark" />
                      <span className="lp-vcut__tool-t">
                        {line.tool}
                        {line.name ? <i>{line.name}</i> : null}
                      </span>
                      <span className="lp-vcut__tool-r">
                        {line.doing ? <span className="lp-vcut__tool-doing">{line.doing}</span> : null}
                        <span className="lp-vcut__tool-done">
                          {line.count !== undefined ? (
                            <>
                              <b data-to={line.count}>{line.count.toLocaleString("en-US")}</b>{" "}
                            </>
                          ) : null}
                          {line.done}
                        </span>
                      </span>
                    </p>
                  ),
                )}
                {/* Claude's mark under its last line, as the app keeps it under its latest
                    answer: the standing order runs on (the composer's button is Stop) */}
                <p className="lp-vcut__end" data-line="end">
                  <ClaudeMark id="spark" className="lp-vcut__end-spark" />
                </p>
              </div>
            </div>
            {/* back to the last line, once the visitor has scrolled up. Not a tab stop: the
                window is a picture to assistive tech (the case's description tells it) */}
            <button type="button" className="lp-vcut__latest" tabIndex={-1} onClick={() => toLatest.current()}>
              <svg viewBox="0 0 13.9744 13.9744" focusable="false">
                <path d="M6.9878 1.74672V12.2276M2.18408 7.42389L6.9878 12.2276L11.7915 7.42389" />
              </svg>
            </button>
          </div>
          {/* the composer, docked: its placeholder, what is typed in it, its controls */}
          <div className="lp-vcut__bar">
            <p className="lp-vcut__ph" data-n="1">
              {C.placeholder}
            </p>
            <p className="lp-vcut__ph" data-n="2">
              {C.reply}
            </p>
            {uc.thread.map((line) =>
              "ask" in line ? (
                <p key={line.id} className="lp-vcut__typed" data-line={line.id}>
                  {line.ask}
                </p>
              ) : null,
            )}
            <span className="lp-vcut__caret" />
            <p className="lp-vcut__ctrls">
              <span className="lp-vcut__plus">
                <Plus />
              </span>
              <span className="lp-vcut__conn">
                <PancakeMark className="lp-vcut__conn-mark" />
                {C.connector}
              </span>
              <span className="lp-vcut__model">{C.model}</span>
              {/* the send button; Stop while Claude carries out the standing order (data-busy: the
                  END picture has it, the take sets it once the order is sent) */}
              <span className="lp-vcut__send" data-busy="">
                <ArrowUp />
                <StopSquare />
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* over: Pancake's tables; they slide with the handle. One tab a table: the take switches
          between them as a camera would, pulls back to show many more cells and pans to the
          columns past the edge. The END is the main table, as the take leaves it */}
      <div className="lp-vcut__db" aria-hidden="true" data-fresh={fade}>
        <div className="lp-vcut__dbar">
          {/* Pancake's mark alone, as Claude's is */}
          <p className="lp-vcut__brand">
            <PancakeMark className="lp-vcut__pk" />
          </p>
          <ul className="lp-vcut__tabs">
            {tables.tabs.map((tab) => (
              <li key={tab.name} data-tab={tab.name} data-on={tab.name === main.name ? "" : undefined}>
                <DbTableIcon />
                {tab.name}
                <small>{tab.rows}</small>
              </li>
            ))}
          </ul>
        </div>
        {/* the panes, together: what fades when the window turns to another case */}
        <div className="lp-vcut__stage">
          <div className="lp-vcut__pane" data-pane={main.name} data-main="">
            {/* the view bar. The filter is a button until Claude sets it (data-filter: the END
                has it, the take flips it), then what was set; the sort chip says what the table
                is sorted by (a feed by when the rows came in until Claude's filter: data-before);
                the count says how many rows the view holds. Both states of a piece are in the
                markup, one over the other */}
            <p className="lp-vcut__filter" data-filter="">
              <span className="lp-vcut__fset">
                <span className="lp-vcut__fidle">
                  <FilterIcon />
                  {uc.filter.idle}
                </span>
                <span className="lp-vcut__chip">
                  <FilterIcon />
                  <b>{uc.filter.column}</b>
                  <i>{uc.filter.test}</i>
                  <em>{uc.filter.value}</em>
                </span>
              </span>
              <span className="lp-vcut__chip" data-sort="">
                <SortIcon />
                <b data-before={uc.sort.before?.column}>{uc.sort.column}</b>
                <i>{uc.sort.dir}</i>
              </span>
              <span className="lp-vcut__count">
                <span data-when="all">{uc.filter.all}</span>
                <span data-when="some">{uc.filter.some[2]}</span>
              </span>
            </p>
            {/* the lens: what the camera moves (it pulls back, it pans) */}
            <div className="lp-vcut__lens">
              <DbTable table={main} bar={false} tone="yellow" />
            </div>
            {/* the frame around the rows Claude keeps when it filters (founder: "je lierais un
                peu les 86 en montrant que ça les entoure et les filtre dans la database"): the
                take shows it (data-ring on the pane) */}
            <span className="lp-vcut__ring" />
          </div>
          {more.map((table) => {
            const sort = uc.sorts[table.name];
            return (
              <div key={table.name} className="lp-vcut__pane" data-pane={table.name}>
                <p className="lp-vcut__filter">
                  {sort ? (
                    <span className="lp-vcut__chip" data-sort="">
                      <SortIcon />
                      <b>{sort.column}</b>
                      <i>{sort.dir}</i>
                    </span>
                  ) : null}
                  <span className="lp-vcut__count">
                    <span>
                      <span className="lp-vcut__scount">{tables.tabs.find((tab) => tab.name === table.name)?.rows}</span> rows
                    </span>
                  </span>
                </p>
                <div className="lp-vcut__lens">
                  <DbTable table={table} bar={false} tone="yellow" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
});

export function LpVisionCurtain() {
  const C = VISION_CURTAIN;
  const card = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  /** the tabs (the take's progress is written on them: --p), and the row they sit in with Pause */
  const pills = useRef<HTMLDivElement>(null);
  const pillsRow = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  /** back to the conversation's last line (the round arrow) */
  const toLatest = useRef<() => void>(() => {});
  /** a drag under way: how far from the handle's centre it was grabbed (px) */
  const grab = useRef<number | null>(null);
  const ctl = useRef<Controller | null>(null);
  /** the tab that is selected (at once, on a press), and the case on show with its mount (after
      the turn's fade) */
  const [sel, setSel] = useState(0);
  const [shown, setShown] = useState({ index: 0, key: 0 });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = card.current;
    const row = pillsRow.current;
    const fills = pills.current;
    if (!el) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seen = el.getBoundingClientRect().top < window.innerHeight * SEEN_ABOVE;
    // already in front of the visitor: the END, at once. Else the stylesheet's stand-in for the
    // take's first frame holds (data-pre) until the builder has set that frame and lifts it
    if (motion.matches || seen) el.setAttribute("data-open", "");

    /* ── the use cases: the first take is lp-play-once's, the ones after it this controller's ── */
    type Timeline = BuiltCurtain["tl"];
    type Delay = ReturnType<Gsap["delayedCall"]>;
    const c = {
      /** the first take's driver while it is in charge (lp-play-once: its unmount), and its
          timeline once built */
      first: null as (() => void) | null,
      firstTl: undefined as Timeline | undefined,
      rt: undefined as Runtime | undefined,
      /** a take of this controller's, and the gsap.context its first frame was set in */
      take: undefined as { built: BuiltCurtain; ctx: ReturnType<Gsap["context"]> } | undefined,
      /** the finished picture's rest before the next case, or a wait while the visitor holds */
      rest: undefined as Delay | undefined,
      /** a turn under way: the fade before the case `target` comes in */
      turn: 0,
      target: 0,
      /** the case on show, and its mount */
      index: 0,
      key: 0,
      paused: false,
      /** less than a fifth of the card on screen */
      held: true,
      /** the keyboard on the tabs or their Pause */
      focusHold: false,
      reduced: motion.matches,
      gone: false,
    };
    const stopped = () => c.held || c.paused;
    const probe = window as unknown as { __lpVision?: Record<string, unknown> };
    const dev = process.env.NODE_ENV !== "production";

    /** what plays stops, and what it wrote goes (the case's markup is about to be replaced) */
    const teardown = () => {
      c.rest?.kill();
      c.rest = undefined;
      if (c.first) {
        const unmount = c.first;
        c.first = null;
        c.firstTl = undefined;
        unmount();
      }
      if (c.take) {
        const { built, ctx } = c.take;
        c.take = undefined;
        ctx.kill();
        built.cleanup();
        delete probe.__lpVision?.case;
      }
    };
    /** the take is over: its finished picture rests, then the next case */
    const rest = () => {
      if (c.gone || c.reduced || c.rest || c.turn || !c.rt) return;
      c.rest = c.rt.gsap.delayedCall(LOOP_REST, advance);
      c.rest.paused(stopped());
    };
    const advance = () => {
      c.rest = undefined;
      if (c.gone || c.reduced) return;
      // the visitor is reading up the conversation, has the handle in hand or the keyboard on the
      // tabs: it waits for them
      const up = el.querySelector(".lp-vcut__view")?.hasAttribute("data-up");
      if (c.focusHold || up || el.hasAttribute("data-drag")) {
        c.rest = c.rt?.gsap.delayedCall(RETRY, advance);
        c.rest?.paused(stopped());
        return;
      }
      go((c.index + 1) % VISION_CASES.length);
    };
    /** the case asked last comes in: a new mount of its markup (the layout effect on its key
        starts its take) */
    const swap = () => {
      c.turn = 0;
      teardown();
      // (the stylesheet's stand-in is the first paint's alone)
      el.setAttribute("data-open", "");
      c.index = c.target;
      c.key += 1;
      setShown({ index: c.index, key: c.key });
    };
    /** To a use case: its tab at once; what shows of the case on show fades, then the case comes
        in and its take plays. Asked again during the fade, the turn goes to the case asked last. */
    const go = (i: number) => {
      if (c.gone) return;
      c.rest?.kill();
      c.rest = undefined;
      c.target = i;
      setSel(i);
      if (c.turn) return;
      if (c.reduced || c.paused) return swap();
      el.setAttribute("data-turn", "");
      c.turn = window.setTimeout(swap, TURN_MS);
    };
    /** the case that came in: its take, from its first frame, on the markup React has just put in */
    const start = () => {
      const key = c.key;
      const id = VISION_CASES[c.index].id;
      const run = (rt: Runtime) => {
        c.rt = rt;
        if (c.gone || key !== c.key || c.reduced || c.paused || c.take || c.first) return;
        const ctx = rt.gsap.context(() => {}, el);
        let built: BuiltCurtain | undefined;
        let failure: unknown;
        // (caught inside: gsap.context does not restore itself when its function throws)
        ctx.add(() => {
          try {
            built = rt.takes[id](el);
          } catch (err) {
            failure = err ?? new Error("vision-curtain: the take failed");
          }
        });
        if (!built) {
          // never a broken window: what was set goes, the case's END picture stands, and the
          // window goes on after its rest
          ctx.revert();
          el.removeAttribute("data-take");
          if (dev) console.error(failure);
          return rest();
        }
        c.take = { built, ctx };
        built.tl.eventCallback("onComplete", rest);
        probe.__lpVision = { ...probe.__lpVision, case: built.tl };
        if (stopped()) built.tl.pause(0);
        else built.tl.play(0);
        fill();
      };
      if (c.rt) run(c.rt);
      else
        loadRuntime().then(run, (err: unknown) => {
          if (dev) console.error(err);
        });
    };
    /** what runs, runs only while the card is on show and the visitor has not paused it */
    const sync = () => {
      const hold = stopped();
      c.rest?.paused(hold);
      const tl = c.take?.built.tl;
      if (tl && tl.progress() < 1) tl.paused(hold);
      fill();
    };

    /* the active tab's fill: the take's progress, read each frame while the card is on show */
    let frame = 0;
    let written = "";
    const progress = () => {
      if (c.turn) return 0;
      if (c.take) return c.take.built.tl.progress();
      if (c.first) {
        const state = el.dataset.lpAnim;
        if (state === "playing") return c.firstTl?.progress() ?? 0;
        if (state === "armed" || state === "cued") return 0;
        return state || el.hasAttribute("data-open") ? 1 : 0;
      }
      return 1;
    };
    const tick = () => {
      frame = 0;
      const p = progress().toFixed(3);
      if (p !== written) {
        written = p;
        fills?.style.setProperty("--p", p);
      }
      if (!c.held && !c.gone && !c.reduced) frame = requestAnimationFrame(tick);
    };
    const fill = () => {
      if (!frame && !c.reduced && !c.gone) frame = requestAnimationFrame(tick);
    };

    // the first take: lp-play-once's (prepared ahead, played at the focus line, the picture on
    // fly-by); the controller takes over once it is done
    c.first = mountPlayOnce({
      host: el,
      stage: el,
      designWidth: 1136,
      load: () =>
        loadRuntime().then((rt) => {
          c.rt = rt;
          return {
            gsap: rt.gsap,
            build: (stage: HTMLElement) => {
              const built = rt.takes[VISION_CASES[0].id](stage);
              c.firstTl = built.tl;
              return built;
            },
          };
        }),
      restIsEnd: true,
      qa: { registry: "__lpVision", key: "curtain" },
      seenAbove: SEEN_ABOVE,
      // its build is the page's heaviest: after the visitor's first input, in an idle moment
      afterInput: true,
    });
    // (played, or shown at once to a visitor who arrived on it: the window goes on from there)
    const onState = new MutationObserver(() => {
      if (c.first && el.dataset.lpAnim === "done") rest();
    });
    onState.observe(el, { attributes: true, attributeFilter: ["data-lp-anim"] });
    const onScreen = new IntersectionObserver(
      (entries) => {
        c.held = entries[entries.length - 1].intersectionRatio < ON_SCREEN;
        sync();
      },
      { threshold: [0, ON_SCREEN] },
    );
    onScreen.observe(el);
    // keyboard focus on the tabs or their Pause holds the next case (what is focused must not
    // change under the visitor's hand); a press does not
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      let visible = false;
      try {
        visible = !!target?.matches(":focus-visible");
      } catch {
        visible = false;
      }
      c.focusHold = visible;
    };
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (!next || !row?.contains(next)) c.focusHold = false;
    };
    row?.addEventListener("focusin", onFocusIn);
    row?.addEventListener("focusout", onFocusOut);
    const onMotion = () => {
      c.reduced = motion.matches;
      if (c.reduced) {
        c.rest?.kill();
        c.rest = undefined;
        // the first take's driver puts it on its finished picture itself; a take of the
        // controller's, or a turn under way, ends on its case's finished picture at once
        if (c.turn) {
          window.clearTimeout(c.turn);
          swap();
        } else if (c.take) {
          c.target = c.index;
          swap();
        }
        cancelAnimationFrame(frame);
        frame = 0;
        written = "";
        fills?.style.removeProperty("--p");
        return;
      }
      // lifted: the window goes on from the picture on show
      if (!c.first || el.dataset.lpAnim === "done" || el.dataset.lpAnim === "still") rest();
      fill();
    };
    motion.addEventListener("change", onMotion);

    ctl.current = {
      go,
      pause: (on) => {
        c.paused = on;
        setPaused(on);
        if (on) {
          // the first take is lp-play-once's: it stops on its finished picture
          if (c.first && el.dataset.lpAnim !== "done") {
            c.target = c.index;
            return swap();
          }
        } else if (!c.first && !c.take && !c.rest && !c.turn) {
          // Play with nothing under way (stopped on a finished picture): the case on show plays
          return go(c.index);
        }
        sync();
      },
      mounted: () => {
        el.removeAttribute("data-turn");
        if (!c.reduced && !c.paused) start();
        else fill();
      },
    };
    // QA: the window's state, a case on demand, and a way to end what is under way at once
    probe.__lpVision = {
      ...probe.__lpVision,
      cases: {
        go,
        skip: () => {
          if (c.rest) {
            c.rest.kill();
            advance();
          } else if (c.take) c.take.built.tl.progress(1);
          else c.firstTl?.progress(1);
        },
        state: () => ({
          index: c.index,
          target: c.target,
          key: c.key,
          first: !!c.first,
          anim: el.dataset.lpAnim,
          paused: c.paused,
          held: c.held,
          focusHold: c.focusHold,
          reduced: c.reduced,
          resting: !!c.rest,
          turning: !!c.turn,
          at: Math.round((c.take?.built.tl.time() ?? c.firstTl?.time() ?? 0) * 100) / 100,
          progress: Math.round(progress() * 1000) / 1000,
        }),
      },
    };
    fill();

    // Scrolled onto: the split eases from half to about 60 % for Claude, once (founder: "c'est
    // pas au hover la bascule, plutôt quand je scroll sur cette partie"). Not under reduced motion:
    // there the window keeps its half, the end picture whole
    let settle = 0;
    let instant = 0;
    const wide = new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1].isIntersecting) return;
        wide.disconnect();
        // already on show with its finished picture (a page opened on it): at once, no slide
        if (seen) {
          el.setAttribute("data-instant", "");
          instant = requestAnimationFrame(() => {
            instant = requestAnimationFrame(() => el.removeAttribute("data-instant"));
          });
        }
        el.setAttribute("data-wide", "");
        // (the slider says where it went once it is there)
        settle = window.setTimeout(() => {
          const h = handle.current;
          if (!h) return;
          const box = el.getBoundingClientRect();
          const at = h.getBoundingClientRect();
          if (box.width) h.setAttribute("aria-valuenow", String(Math.round(((at.left + at.width / 2 - box.left) / box.width) * 100)));
        }, 1000);
      },
      { rootMargin: `0px 0px -${Math.round((1 - WIDE_AT) * 100)}% 0px` },
    );
    if (!motion.matches) wide.observe(el);
    return () => {
      c.gone = true;
      window.clearTimeout(c.turn);
      teardown();
      onState.disconnect();
      onScreen.disconnect();
      motion.removeEventListener("change", onMotion);
      row?.removeEventListener("focusin", onFocusIn);
      row?.removeEventListener("focusout", onFocusOut);
      cancelAnimationFrame(frame);
      fills?.style.removeProperty("--p");
      delete probe.__lpVision?.cases;
      ctl.current = null;
      wide.disconnect();
      window.clearTimeout(settle);
      cancelAnimationFrame(instant);
      el.removeAttribute("data-open");
      el.removeAttribute("data-wide");
      el.removeAttribute("data-instant");
      el.removeAttribute("data-user");
      el.removeAttribute("data-turn");
      el.style.removeProperty("--cut-user");
    };
  }, []);

  // a case has come in (not the first: lp-play-once has that one): its take
  useIsoLayoutEffect(() => {
    if (shown.key > 0) ctl.current?.mounted();
  }, [shown.key]);

  /* The conversation scrolls, as the app's does. While the visitor is on its last line it follows
     what arrives (each new line, the take's or a resize's); once they have scrolled up it stays
     where they left it (data-up on the view: the round arrow shows, and the window waits before
     it turns to the next case). Only the visitor's hand puts it up: a scroll that comes within
     HAND_MS of a wheel, a touch, a press or a key is theirs; any other is the layout's (a line in
     or out) or this code's own. Each case's conversation is its own: set up again when one comes
     in. */
  useEffect(() => {
    const box = view.current;
    const sc = scroller.current;
    const lines = thread.current;
    if (!box || !sc || !lines) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onLast = true;
    let frame = 0;
    let handAt = -Infinity;
    const end = () => Math.max(0, sc.scrollHeight - sc.clientHeight);
    const halt = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const follow = (eased: boolean) => {
      halt();
      const from = sc.scrollTop;
      if (!eased || still.matches || Math.abs(end() - from) < 2) {
        sc.scrollTop = end();
        return;
      }
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / FOLLOW_MS);
        // (the end is read each frame: more may have arrived)
        sc.scrollTop = from + (end() - from) * (1 - (1 - p) ** 3);
        frame = p < 1 ? requestAnimationFrame(tick) : 0;
      };
      frame = requestAnimationFrame(tick);
    };
    const mark = (last: boolean) => {
      onLast = last;
      box.toggleAttribute("data-up", !last);
    };
    const sized = new ResizeObserver(() => {
      if (onLast) follow(true);
    });
    sized.observe(lines);
    sized.observe(sc);
    const onScroll = () => {
      const last = end() - sc.scrollTop < AT_END;
      if (performance.now() - handAt < HAND_MS) {
        if (!last) halt();
        return mark(last);
      }
      if (last) mark(true);
      else if (onLast && !frame) follow(false);
    };
    /** the visitor takes the scroll: nothing of ours moves it under their hand */
    const onHand = () => {
      handAt = performance.now();
    };
    const hands = ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"] as const;
    sc.addEventListener("scroll", onScroll, { passive: true });
    for (const type of hands) sc.addEventListener(type, onHand, { passive: true });
    toLatest.current = () => {
      mark(true);
      follow(true);
    };
    follow(false);
    return () => {
      halt();
      sized.disconnect();
      sc.removeEventListener("scroll", onScroll);
      for (const type of hands) sc.removeEventListener(type, onHand);
      box.removeAttribute("data-up");
      toLatest.current = () => {};
    };
  }, [shown.key]);

  /** where the handle stands now, % of the card */
  const where = () => {
    const el = card.current;
    const h = handle.current;
    if (!el || !h) return REST;
    const box = el.getBoundingClientRect();
    const at = h.getBoundingClientRect();
    return box.width ? ((at.left + at.width / 2 - box.left) / box.width) * 100 : REST;
  };
  const place = (value: number) => {
    // (from now on the split is the visitor's: it eases quickly when moved with the keys)
    card.current?.setAttribute("data-user", "");
    card.current?.style.setProperty("--cut-user", `${value}%`);
    handle.current?.setAttribute("aria-valuenow", String(Math.round(value)));
  };
  const moveTo = (clientX: number) => {
    const el = card.current;
    if (!el || grab.current === null) return;
    const box = el.getBoundingClientRect();
    if (box.width) place(clamp(((clientX - grab.current - box.left) / box.width) * 100));
  };
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if (event.pointerType === "mouse") event.preventDefault(); // no text selection, no image drag
    const at = event.currentTarget.getBoundingClientRect();
    grab.current = event.clientX - (at.left + at.width / 2);
    event.currentTarget.setPointerCapture(event.pointerId);
    // focused by the hand: no focus ring round the grip (founder 2026-11-12, of the ring a drag
    // left: "Enleve ce truc qui entoure"). The keys bring it back, for the visitor who tabs to it
    event.currentTarget.setAttribute("data-hand", "");
    event.currentTarget.focus({ preventScroll: true });
    // (the split follows the hand at once: no easing while it is dragged, vision.css)
    card.current?.setAttribute("data-drag", "");
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => moveTo(event.clientX);
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    grab.current = null;
    card.current?.removeAttribute("data-drag");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    event.currentTarget.removeAttribute("data-hand");
    const by = event.shiftKey ? 10 : 4;
    const to =
      event.key === "ArrowLeft"
        ? where() - by
        : event.key === "ArrowRight"
          ? where() + by
          : event.key === "Home"
            ? MIN
            : event.key === "End"
              ? MAX
              : null;
    if (to === null) return;
    event.preventDefault();
    place(clamp(to));
  };

  /** the tabs: a press goes to its case; the arrows, Home and End move along them and go */
  const pick = (i: number) => ctl.current?.go(i);
  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const n = VISION_CASES.length;
    const to =
      event.key === "ArrowRight"
        ? (sel + 1) % n
        : event.key === "ArrowLeft"
          ? (sel - 1 + n) % n
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? n - 1
              : null;
    if (to === null) return;
    event.preventDefault();
    pick(to);
    tabRefs.current[to]?.focus();
  };

  const uc = VISION_CASES[shown.index];
  return (
    <section id="examples" className="lp-video lp-vcut" data-grow-done="" aria-label={C.name}>
      <div
        ref={card}
        id="lp-vcut-panel"
        role="tabpanel"
        aria-labelledby={`lp-vcut-tab-${shown.index}`}
        className={`lp-video__card lp-vcut__card ${lpClaudeSerif.variable}`}
        data-pre=""
      >
        {/* the case on show, as words: the window is a picture to assistive tech */}
        <p className="lp-sr-only">{uc.label}</p>
        <CaseView
          key={`${uc.id}-${shown.key}`}
          uc={uc}
          tables={VISION_CASE_TABLES[uc.id]}
          fresh={shown.key > 0}
          view={view}
          scroller={scroller}
          thread={thread}
          toLatest={toLatest}
        />
        <div
          ref={handle}
          className="lp-vcut__handle"
          role="slider"
          tabIndex={0}
          aria-label={C.handle}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={REST}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          onBlur={(event) => event.currentTarget.removeAttribute("data-hand")}
        >
          <span className="lp-vcut__grip" aria-hidden="true">
            <svg viewBox="0 0 20 20" focusable="false">
              <path d="M8 6l-4 4 4 4M12 6l4 4-4 4" />
            </svg>
          </span>
        </div>
      </div>

      {/* the use cases, a tab each, under the window (the demo window's pills, demo.css): the
          active one's fill is its take's progress */}
      <div className="lp-vcut__pills-row">
        <div ref={pillsRow} className="lp-vcut__pills-in">
          <div ref={pills} className="lp-vcut__pills" role="tablist" aria-label={C.tabs} onKeyDown={onTabKey}>
            {VISION_CASES.map((it, i) => (
              <button
                key={it.id}
                ref={(node) => {
                  tabRefs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`lp-vcut-tab-${i}`}
                className="lp-vcut__pill"
                aria-controls="lp-vcut-panel"
                // (the pill's two words are laid out apart, and the space between them goes
                // with the layout: the name says them whole; a phone shows the second alone)
                aria-label={`${C.your} ${it.pill}`}
                aria-describedby={`lp-vcut-sum-${i}`}
                aria-selected={i === sel}
                tabIndex={i === sel ? 0 : -1}
                onClick={() => pick(i)}
              >
                <i className="lp-vcut__fill" aria-hidden="true" />
                <span className="lp-vcut__pill-l">
                  <span className="lp-vcut__pill-y">{C.your} </span>
                  <span className="lp-vcut__pill-n">{it.pill}</span>
                </span>
              </button>
            ))}
          </div>
          {/* each case in words, read with its tab: the window comes before the tabs, so from a
              tab the keyboard goes on to the Pause and never back through the window's own */}
          {VISION_CASES.map((it, i) => (
            <span key={it.id} id={`lp-vcut-sum-${i}`} hidden>
              {it.label}
            </span>
          ))}
          {/* the keyboard's Pause (WCAG 2.2.2: the window moves on by itself for more than 5 s),
              revealed on focus or while it holds the window paused (the demo window's recipe) */}
          <span className="lp-vcut__ctrl">
            <button
              type="button"
              className="lp-vcut__ctrl-btn"
              aria-pressed={paused}
              aria-label={C.pause}
              data-ico={paused ? "play" : "pause"}
              onClick={() => ctl.current?.pause(!paused)}
            />
          </span>
        </div>
      </div>
    </section>
  );
}
