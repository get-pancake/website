/**
 * The motion of the five pictures of the clouds (Pictures.tsx). The markup is the last moment of each
 * picture: what a visitor who asked for less motion sees, and what stays at the end. A track says where
 * a part is before that, and at which second. A part fades, slides or is drawn into place, then it
 * stops: nothing bounces or loops, and only opacity and transforms move.
 */
import { TOY_ART } from "@/components/sections/landing-v3/lp-toy-art";

/** `o` opacity; `x` and `y` in the picture's own px; `w` and `h` in parts of its own size; `long` how much
    of its height it has; `even`: at an even pace up to the next one */
type State = { o?: number; x?: number; y?: number; w?: number; h?: number; long?: number; even?: boolean };
type Track = readonly (readonly [second: number, state: State])[];
type Tracks = Record<string, Track>;

const HERE: State = {};
const fades = (at: number, time = 0.4): Track => [[at, { o: 0 }], [at + time, HERE]];
const rises = (at: number, y = 10): Track => [[at, { o: 0, y }], [at + 0.45, HERE]];
/** what is drawn from the left: its window comes in from there, and the drawing stays where it is */
const drawn = (name: string, at: number, time: number): Tracks => ({
  [name]: [[at, { w: -1 }], [at + time, HERE]],
  [`${name}-in`]: [[at, { w: 1 }], [at + time, HERE]],
});

/** the pace of what is drawn, and how long it takes to be that far (0 to 1) */
const PACE = [0.45, 0, 0.3, 1] as const;
function reached(far: number) {
  const [x1, y1, x2, y2] = PACE;
  const on = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  let [from, to] = [0, 1];
  for (let i = 0; i < 24; i++) {
    const s = (from + to) / 2;
    if (on(y1, y2, s) < far) from = s;
    else to = s;
  }
  return on(x1, x2, to);
}
/** the one who walks: along the legs of the road, each as it is drawn */
const walks = (starts: readonly number[], time: number): Track => {
  const { paths, anchors } = TOY_ART.story;
  const [x1, y1] = anchors.stop4;
  return starts.flatMap((start, k) => {
    const way = paths[`leg${k}` as keyof typeof paths] as readonly (readonly [number, number])[];
    const [from, to] = [way[0][0], way[way.length - 1][0]];
    return way.map(([x, y]) => [start + time * reached((x - from) / (to - from)), { x: x - x1, y: y - y1, even: true }] as const);
  });
};

/** a step of the third picture, in px */
const { left0, left1 } = TOY_ART.builds.anchors;
const STEP = left0[1] - left1[1];
const each = <T,>(n: number, make: (k: number) => T) => Array.from({ length: n }, (_, k) => make(k));

const REELS: Record<string, { time: number; tracks: Tracks }> = {
  // one source after the other comes in and makes its part of the ring; with the five, the lights go on
  truth: {
    time: 4.5,
    tracks: Object.assign(
      {
        account: fades(3.6),
        result: rises(4),
      },
      ...each(5, (k) => ({
        ...drawn(`road${k}`, 0.4 + k * 0.6, 0.6),
        [`part${k}`]: fades(0.9 + k * 0.6, 0.35),
      })),
    ),
  },
  // somebody goes down the road: each touch is there when they are, and stays behind them
  story: {
    time: 5.6,
    tracks: Object.assign(
      {
        who: walks([0.3, 1.3, 2.3, 3.3, 4.3], 0.7),
        result: rises(5.1),
      },
      ...each(5, (k) => ({
        ...drawn(`leg${k}`, 0.3 + k, 0.7),
        [`on${k}`]: fades(0.7 + k, 0.3),
        [`word${k}`]: fades(0.9 + k, 0.3),
      })),
    ),
  },
  // a piece of work comes out of the one before, and lifts the account
  builds: {
    time: 4,
    tracks: {
      step1: [[0.7, { o: 0 }], [0.85, HERE]],
      "step1-in": [[0.7, { y: STEP }], [1.4, HERE]],
      thing1: rises(1.3),
      word1: fades(1.3),
      step2: [[2, { o: 0 }], [2.15, HERE]],
      "step2-in": [[2, { y: STEP }], [2.7, HERE]],
      thing2: rises(2.6),
      word2: fades(2.6),
      account: [[0.7, { y: 2 * STEP }], [1.4, { y: STEP }], [2, { y: STEP }], [2.7, HERE]],
      result: rises(3.3),
    },
  },
  // each source finds its accounts, then the line goes through the one they all have
  dots: {
    time: 5,
    tracks: Object.assign(
      {
        account: fades(3.85),
        result: rises(4.2),
      },
      ...each(3, (k) => {
        const turn = 2 - k; // from the top down
        const finds = 0.4 + turn * 0.6;
        const links = 2.35 + turn * 0.5;
        return {
          [`found${k}`]: fades(finds),
          [`match${k}`]: fades(finds),
          [`dot${k}`]: fades(links, 0.2),
          [`line${k}`]: [[links + 0.1, { long: 0 }], [links + 0.5, HERE]] as Track,
        };
      }),
    ),
  },
  // the same five colours reach the three agents together
  agents: {
    time: 3.7,
    tracks: {
      ...drawn("ribbons", 0.6, 1.8),
      rings: fades(2.3),
      result: rises(3.2),
    },
  },
};

/** a part comes to rest; what is drawn goes at a pace the eye can follow */
const EASE = "cubic-bezier(0.22, 0.8, 0.26, 1)";
const DRAW = `cubic-bezier(${PACE.join(", ")})`;
function frames(track: Track, time: number): Keyframe[] {
  const all = [...track];
  if (all[0][0] > 0) all.unshift([0, all[0][1]]);
  const last = all[all.length - 1];
  if (last[0] < time) all.push([time, last[1]]);
  const fade = all.some(([, { o }]) => o !== undefined);
  const move = all.some(([, { x, y, w, h }]) => x || y || w || h);
  const grow = all.some(([, { long }]) => long !== undefined);
  const easing = all.some(([, { w }]) => w) ? DRAW : EASE;
  const px = (n = 0) => `${((100 * n) / TOY_ART.truth.size[0]).toFixed(3)}cqw`;
  return all.map(([at, { o = 1, x, y, w, h, long = 1, even }]) => ({
    offset: at / time,
    easing: even ? "linear" : easing,
    ...(fade && { opacity: o }),
    ...(move && { translate: `${w ? `${100 * w}%` : px(x)} ${h ? `${100 * h}%` : px(y)}` }),
    ...(grow && { scale: `1 ${long}` }),
  }));
}

export type Reel = ReturnType<typeof play>;
/** The picture `id`, held on its first moment; `over` is called at its last one. Nothing moves for a
    visitor who asked for less motion */
export function play(picture: HTMLElement, id: string, over?: () => void) {
  const { time, tracks } = REELS[id];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const parts = calm
    ? []
    : Object.entries(tracks).flatMap(([name, track]) => {
        const part = picture.querySelector<HTMLElement>(`[data-m="${name}"]`);
        if (!part) return [];
        const motion = part.animate(frames(track, time), { duration: time * 1000, fill: "both" });
        motion.pause();
        return [motion];
      });
  if (over) parts[0]?.addEventListener("finish", over); // they are all as long
  const live = () => parts.filter(({ playState }) => playState !== "finished" && playState !== "idle");
  return {
    run: () => live().forEach((part) => part.play()),
    pause: () => live().forEach((part) => part.pause()),
    drop: () => parts.forEach((part) => part.cancel()),
  };
}
