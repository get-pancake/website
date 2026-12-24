import type { CSSProperties } from "react";

import { TOPS } from "../pieces/top";
import { SourceMark, type SourceId } from "../Source";
import "./house.css";

const FLOORS = ["yellow", "pink", "purple", "green"];
/** what lies on the top one, a mark on each block: the tools of the sentence over it (Board.tsx) */
const INSIDE: readonly SourceId[] = ["hubspot", "gong", "posthog", "stripe"];

/** The warehouse in small, its floors one over the other */
export function House() {
  return (
    <div className="uc-house" aria-hidden="true">
      {FLOORS.map((colour, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- a small still
        <img key={colour} src={`/lp-scheme/piece/floor-${colour}.webp`} alt="" width={240} height={240} loading="lazy" decoding="async" style={{ "--from-top": i } as CSSProperties} />
      ))}
      {INSIDE.map((from, i) => (
        <span key={from} style={{ "--x": TOPS[i][0], "--y": TOPS[i][1] } as CSSProperties}>
          <SourceMark from={from} named />
        </span>
      ))}
    </div>
  );
}
