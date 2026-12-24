import { forwardRef, type CSSProperties, type ReactNode } from "react";

import { ClaudeMark, CodexMark, GrokBotMark } from "@/components/sections/landing-v3/LpAgentMarks";
import { TOY_ART } from "@/components/sections/landing-v3/lp-toy-art";

/**
 * The five pictures of the clouds, one a reason (Why.tsx). The same account is in all of them, and the
 * same five colours are its five kinds of data.
 *
 * Each one is a set of the toy studio (components/sections/landing-v3/toys/studio/scene-why.js, drawn as
 * flat layers by scripts/toy-art.mjs), with the page's own type over it. `data-m` names the parts that
 * move (play.ts). In each, plain words say what a thing is, and the dark tag says what comes out.
 */
type Point = readonly [number, number];
type SetName = "truth" | "story" | "builds" | "dots" | "agents";
type Box = { src: string; x: number; y: number; w: number; h: number };

/** the picture's own px */
const u = (n: number) => `calc(${Math.round(n * 100) / 100} * var(--u))`;
const at = ([x, y]: Point): CSSProperties => ({ left: u(x), top: u(y) });

/** one layer of a set. With `window`, it moves inside its own box: it is drawn from the left, or comes up */
function Art({ set, name, moves = false, window = false }: { set: SetName; name: string; moves?: boolean; window?: boolean }) {
  const { src, x, y, w, h } = (TOY_ART[set].layers as Record<string, Box>)[name];
  const box = { ...at([x, y]), width: u(w), height: u(h) };
  const art = (
    // eslint-disable-next-line @next/next/no-img-element -- a drawing of the set, at its own size
    <img className={window ? undefined : "hs-art"} data-m={window ? `${name}-in` : moves ? name : undefined} src={src} alt="" width={w} height={h} loading="lazy" decoding="async" draggable={false} style={window ? undefined : box} />
  );
  return window ? (
    <span className="hs-art hs-window" data-m={name} style={box}>
      {art}
    </span>
  ) : (
    art
  );
}
/** how far the words that are centred on a point may go to the right: on a small picture they are wider */
const room = ([x]: Point, limit = 738) => ({ "--room": u(limit - x) }) as CSSProperties;
/** words next to a thing. `side`: the side of them that is on the point */
function Word({ point, side = "left", limit, m, children }: { point: Point; side?: "left" | "right" | "top" | "bottom"; limit?: number; m?: string; children: ReactNode }) {
  return (
    <span className="hs-word" data-side={side} style={{ ...at(point), ...room(point, limit) }}>
      <span data-m={m}>{children}</span>
    </span>
  );
}
/** what comes out */
function Result({ point, side, children }: { point: Point; side: "top" | "left" | "right"; children: ReactNode }) {
  return (
    <span className="hs-word hs-word--result" data-side={side} style={{ ...at(point), ...room(point) }}>
      <span data-m="result">{children}</span>
    </span>
  );
}

function Truth() {
  const { anchors } = TOY_ART.truth;
  const { under } = anchors;
  return (
    <>
      {["CRM data", "Product usage", "Conversations", "Enrichment", "Buying signals"].map((word, k) => {
        const [x, y] = anchors[`field${k as 0 | 1 | 2 | 3 | 4}`];
        return (
          <Word key={word} point={[x - 12, y + 6]} side="right">
            {word}
          </Word>
        );
      })}
      {[0, 1, 2, 3, 4].map((k) => (
        <Art key={k} set="truth" name={`road${k}`} window />
      ))}
      <Art set="truth" name="plate" />
      {[0, 1, 2].map((k) => (
        <Art key={k} set="truth" name={`part${k}`} moves />
      ))}
      <Art set="truth" name="dark" />
      <Art set="truth" name="account" moves />
      {[3, 4].map((k) => (
        <Art key={k} set="truth" name={`part${k}`} moves />
      ))}
      <Result point={[under[0], under[1] + 26]} side="top">
        One unified view
      </Result>
    </>
  );
}

/** what happens at each stop. The words are under the lower stops and over the higher ones */
const TOUCHES = ["Saw your ad", "Came to your event", "Liked your post", "Got your email", "Changed company"];
function Story() {
  const { anchors } = TOY_ART.story;
  const last = anchors.under4;
  const all = [0, 1, 2, 3, 4] as const;
  return (
    <>
      <Art set="story" name="road" />
      {all.map((k) => (
        <Art key={k} set="story" name={`leg${k}`} window />
      ))}
      <Art set="story" name="plate" />
      {all.map((k) => {
        const low = k === 0 || k === 2;
        const [x, y] = anchors[`${low ? "under" : "over"}${k}` as keyof typeof anchors];
        return (
          <span key={k}>
            <Art set="story" name={`on${k}`} moves />
            <Word point={[x, low ? y + 8 : y - 8]} side={low ? "top" : "bottom"} limit={k === 3 ? 590 : undefined} m={`word${k}`}>
              {TOUCHES[k]}
            </Word>
          </span>
        );
      })}
      <Art set="story" name="who" moves />
      <Result point={[last[0], last[1] + 34]} side="top">
        Same person
      </Result>
    </>
  );
}

function Builds() {
  const { anchors } = TOY_ART.builds;
  const lefts: readonly Point[] = [anchors.left0, anchors.left1, anchors.left2];
  return (
    <>
      {["Claude finds a phone number", "Codex reads it", "Grok Bot too"].map((word, k) => (
        <span key={word} className="hs-step">
          <Art set="builds" name={`step${k}`} window={k > 0} />
          <Word point={[lefts[k][0] + 22, lefts[k][1] - 2]} m={`word${k}`}>
            {word}
          </Word>
          <Art set="builds" name={`thing${k}`} moves />
        </span>
      ))}
      <Art set="builds" name="account" moves />
      <Result point={[anchors.right0[0] - 14, anchors.right0[1] - 2]} side="right">
        Paid once
      </Result>
    </>
  );
}

function Dots() {
  const { anchors } = TOY_ART.dots;
  const edges: readonly Point[] = [anchors.edge0, anchors.edge1, anchors.edge2];
  const words: readonly ReactNode[] = [
    <>
      Visited our
      <br />
      pricing page
    </>,
    <>
      Hired your
      <br />
      old champion
    </>,
    <>
      Lost
      <br />
      opportunity
    </>,
  ];
  return (
    <>
      <Art set="dots" name="pad" />
      <Art set="dots" name="dark" />
      <Art set="dots" name="account" moves />
      {[0, 1, 2].map((k) => (
        <span key={k}>
          <Art set="dots" name={`line${k}`} moves />
          <Art set="dots" name={`sheet${k}`} />
          <Art set="dots" name={`found${k}`} moves />
          <Art set="dots" name={`match${k}`} moves />
          <Art set="dots" name={`dot${k}`} moves />
          <Word point={[edges[k][0] - 18, edges[k][1]]} side="right">
            {words[k]}
          </Word>
        </span>
      ))}
      <Result point={[anchors.account[0] - 14, anchors.account[1]]} side="right">
        1 account <br />
        matches all three
      </Result>
    </>
  );
}

const AGENTS: readonly [name: string, Mark: () => ReactNode][] = [
  ["Claude", ClaudeMark],
  ["Codex", CodexMark],
  ["Grok Bot", GrokBotMark],
];
function Agents() {
  const { anchors } = TOY_ART.agents;
  const { under } = anchors;
  return (
    <>
      <Art set="agents" name="ribbons" window />
      <Art set="agents" name="plate" />
      <Art set="agents" name="rings" moves />
      <Art set="agents" name="agents" />
      {AGENTS.map(([name, Mark], k) => (
        <Word key={name} point={[anchors[`agent${k as 0 | 1 | 2}`][0] + 26, anchors[`agent${k as 0 | 1 | 2}`][1]]}>
          <span className="hs-word__mark" aria-hidden="true">
            <Mark />
          </span>
          {name}
        </Word>
      ))}
      <Result point={[under[0], under[1] + 26]} side="top">
        The same context
      </Result>
    </>
  );
}

/** each picture, and what it shows for somebody who cannot see it */
const PICTURES: Record<string, { Set: () => ReactNode; label: string }> = {
  truth: { Set: Truth, label: "Five kinds of data come in from five sources and make one complete ring around an account." },
  story: {
    Set: Story,
    label: "One person walks along a road, from an ad to an event, a post and an email, and ends at a new company. Every stop stays on the road behind them.",
  },
  builds: { Set: Builds, label: "Three steps, one on the other: Claude finds a phone number, Codex reads it, and Grok Bot too. It is paid once." },
  dots: {
    Set: Dots,
    label:
      "Three lists of accounts, one over the other: lost opportunities, companies that hired an old champion, visits to the pricing page. A line goes through the one account that is in the three.",
  },
  agents: { Set: Agents, label: "The complete ring of an account goes out to three agents, and each of them has the same ring." },
};
export const Picture = forwardRef<HTMLDivElement, { id: string }>(function Picture({ id }, ref) {
  const { Set, label } = PICTURES[id];
  return (
    <div ref={ref} className="hs-pic" data-set={id} role="img" aria-label={label}>
      <div>
        <Set />
      </div>
    </div>
  );
});
