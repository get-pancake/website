"use client";

import { useEffect, useRef, type ReactNode } from "react";

import type { BaseScene } from "./base/base";
import { createCase } from "./cases";
import { CO, type Company } from "./data";

/**
 * A use case as a small scene of the base's world (cases/). The tags are text of the page: the
 * scene holds them over the thing they talk about.
 */

/** marks of companies that do not exist, for the news that would be a fact about a real one */
const mark = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">${body}</svg>`)}`;
const MADE_UP = [
  mark('<path d="M24 5a19 19 0 1 0 19 19H24z" fill="#037d48"/>'),
  mark('<circle cx="17" cy="24" r="13" fill="#e33a6a"/><circle cx="32" cy="24" r="11" fill="#2c002a"/>'),
  mark('<rect x="6" y="8" width="36" height="8" rx="4" fill="#4660e7"/><rect x="6" y="20" width="26" height="8" rx="4" fill="#4660e7"/><rect x="6" y="32" width="16" height="8" rx="4" fill="#4660e7"/>'),
  mark('<path d="M24 4l10 10-10 10L14 14zM34 24l10 10-10 10-10-10zM14 24l10 10-10 10L4 34z" fill="#8d43fd"/>'),
  mark('<path d="M6 42V24a18 18 0 0 1 36 0v18H31V24a7 7 0 0 0-14 0v18z" fill="#f38f43"/>'),
  mark('<path d="M24 4l5.5 14.5L44 24l-14.5 5.5L24 44l-5.5-14.5L4 24l14.5-5.5z" fill="#d43900"/>'),
  mark('<path d="M5 24a19 19 0 0 1 38 0zM5 28h38a19 19 0 0 1-38 0z" fill="#6a8fff"/>'),
];

export function Tag({ id, co, icon, small, children }: { id: string; co?: Company; icon?: string; small?: "yes" | "no" | "say"; children: ReactNode }) {
  return (
    <div className="hs-note" data-tag={id} data-small={small}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the company's own mark */}
      {co ? <img src={CO[co]} alt={co} /> : icon ? <img src={icon} alt="" /> : null}
      <span>{children}</span>
    </div>
  );
}

/** what happened there, then what they answered: the visitor's own example data */
const SIGNALS: readonly [Company, string][] = [
  ["Framer", "New signup"],
  ["Figma", "Back on your pricing page"],
  ["Notion", "Came to your webinar"],
  ["Supabase", "3 people on your docs"],
  ["Webflow", "Opened your proposal"],
  ["Miro", "Liked your post"],
  ["Linear", "Asked about pricing"],
];
const REPLIES = ["Yes, tell me more", "Good timing. Tuesday?", "Happy to talk", "Sure, this week?", "Let's do it", "Yes, send me a time", "Good timing, yes"];

/** who is ready for more: three customers, then the next three; why, and what it becomes */
const GROW: readonly (readonly Company[])[] = [["Notion", "Linear", "Figma"], ["Loom", "Miro", "Framer"]];
const WHY = [
  ["Out of seats", "+12 seats"],
  ["New team joined", "+20 seats"],
  ["Usage doubled", "Bigger plan"],
];
/** nine floors, three each: a customer never grows twice for the same reason */
const FLOORS = Array.from({ length: 9 }, (_, n) => ({ who: n % 3, why: WHY[((n % 3) + Math.floor(n / 3)) % 3] }));
/** who goes quiet, then comes back */
const QUIET: readonly [Company, string][] = [
  ["Airtable", "Logins down by half"],
  ["Webflow", "Seats left empty"],
  ["Supabase", "Stopped using the API"],
];

/** what is new, and where */
const NEWS: readonly { co?: Company; icon?: string; line: string }[] = [
  { icon: MADE_UP[1], line: "New VP Sales" },
  { icon: "/integrations/canva.svg", line: "On your pricing page" },
  { co: "Webflow", line: "Liked your post" },
  { icon: MADE_UP[3], line: "Hiring 4 reps" },
  { co: "Miro", line: "Signed up" },
  { icon: MADE_UP[5], line: "New office in Paris" },
];

const TAGS: Record<string, ReactNode> = {
  icp: (
    <>
      {["SaaS, 50 to 1,000 people", "SaaS, 80 to 600 people", "SaaS, 100 to 400 people"].map((line, i) => (
        <Tag key={line} id={`icp-${i}`}>
          <b>Your ICP</b> {line}
        </Tag>
      ))}
      <Tag id="icp-yes" small="yes">
        Signed
      </Tag>
      <Tag id="icp-no" small="no">
        No reply
      </Tag>
    </>
  ),
  sequences: (
    <>
      {SIGNALS.map(([co, line], i) => (
        <Tag key={co} id={`seq-signal-${i}`} co={co}>
          {line}
        </Tag>
      ))}
      {REPLIES.map((line, i) => (
        <Tag key={line} id={`seq-reply-${i}`} small="yes">
          {line}
        </Tag>
      ))}
    </>
  ),
  upsell: (
    <>
      {GROW.flatMap((three, round) =>
        FLOORS.map(({ who, why }, n) => (
          <Tag key={`${round}-${n}`} id={`up-full-${round}-${n}`} co={three[who]}>
            {why[0]}
          </Tag>
        )),
      )}
      {FLOORS.map(({ why }, n) => (
        <Tag key={n} id={`up-more-${n}`} small="yes">
          {why[1]}
        </Tag>
      ))}
    </>
  ),
  churn: (
    <>
      {QUIET.map(([co, line], i) => (
        <Tag key={co} id={`churn-${i}`} co={co}>
          {line}
        </Tag>
      ))}
      <Tag id="churn-back" small="yes">
        Back on track
      </Tag>
    </>
  ),
  apps: (
    <Tag id="apps-ask" small="say">
      I need a call list
    </Tag>
  ),
  tam: NEWS.map(({ line, ...who }, i) => (
    <Tag key={line} id={`tam-${i}`} {...who}>
      {line}
    </Tag>
  )),
};

/** the moment each one shows when it does not move */
const STILL: Record<string, number> = { icp: 10.4, sequences: 11.65, upsell: 26.9, churn: 3.05, tam: 2.9, apps: 7.15 };
/** and where it starts when it moves, if that is another one */
const START: Record<string, number> = { upsell: 10.4 };

export function CaseScene({ id, time, label }: { id: string; time?: number; label: string }) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let scene: BaseScene | null = null;
    let gone = false;
    const onResize = () => scene?.resize();
    const open = async () => {
      const font = getComputedStyle(el.querySelector(".hs-base__face")!).fontFamily;
      await document.fonts.load(`600 64px ${font}`, "ICP");
      if (gone) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const made = await createCase(id, el, { logos: CO, marks: MADE_UP, font, still, time: time ?? (still ? STILL[id] : (START[id] ?? STILL[id])) ?? 0 });
      if (gone) return made.dispose();
      scene = made;
      const all = ((window as unknown as { __cases?: Record<string, BaseScene> }).__cases ??= {}); // for the captures
      all[id] = made;
      window.addEventListener("resize", onResize);
    };
    // it is built a little before it comes on the screen
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        open();
      },
      { rootMargin: "700px 0px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      window.removeEventListener("resize", onResize);
      scene?.dispose();
    };
  }, [id, time]);
  return (
    <div className="hs-scene" data-scene={id} ref={stage} role="img" aria-label={label}>
      <span className="hs-base__face" aria-hidden="true" />
      {TAGS[id]}
    </div>
  );
}
