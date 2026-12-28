"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { DEMO_PAGE_PATH } from "@/lib/booking";

import { Answer } from "./Answer";
import { answerTo, readsOf, type Ask } from "./asks";

/** how long it reads before it answers: the time to see where it looks */
const READS = 900;
/** the jobs to pick, the first lines of the page */
const PICKS = 4;

/**
 * An agent to try, on examples. Four jobs that only this page has, over everyone you have and several tools: the
 * first one is done when it opens, and the three others are under the answer, each on a small button. What is said
 * is the whole line. The visitor can type too: `asks` has
 * the four, then what only a typed line finds, then the lines of the team. Every answer is written (data.ts, asks.ts):
 * nothing is sent, and what is typed never leaves the page.
 */
export function Chat({ title, own, asks }: { title: string; own: string; asks: readonly Ask[] }) {
  const [said, setSaid] = useState<readonly Ask[]>([asks[0]]);
  const [reading, setReading] = useState(false);
  const [words, setWords] = useState("");
  /** the last one of the jobs that was picked: what comes after it is offered first */
  const [at, setAt] = useState(0);
  const thread = useRef<HTMLDivElement>(null);
  const picks = useRef<HTMLUListElement>(null);
  const wait = useRef(0);
  const field = useId();
  const left = [1, 2, 3].map((step) => (at + step) % PICKS);
  useEffect(() => () => window.clearTimeout(wait.current), []);
  // the last thing said goes to the top of the window: its answer is read from its start. On a small screen
  // the window is as high as the answer: it is the page that goes back up, unless what was said is still in view
  useEffect(() => {
    if (said.length === 1) return;
    const box = thread.current!;
    const turn = box.lastElementChild as HTMLElement;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (getComputedStyle(box).overflowY !== "visible") box.scrollTo({ top: turn.offsetTop, behavior });
    else if (turn.getBoundingClientRect().top < parseFloat(getComputedStyle(turn).scrollMarginTop)) turn.scrollIntoView({ block: "start", behavior });
    picks.current!.scrollLeft = 0;
  }, [said]);

  /** `typed`: what somebody typed stays as they typed it, whichever line its answer comes from */
  const ask = (one: Ask, typed?: string) => {
    window.clearTimeout(wait.current);
    // from here on the answers go by in the window, where it is one: it keeps the height it has
    const box = thread.current!;
    if (getComputedStyle(box).overflowY !== "visible") box.parentElement!.style.height ||= `${box.parentElement!.offsetHeight}px`;
    if (asks.indexOf(one) >= 0 && asks.indexOf(one) < PICKS) setAt(asks.indexOf(one));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reads = !calm && readsOf(one).length > 0;
    setSaid((all) => [...all, typed ? { ...one, q: typed } : one]);
    setReading(reads);
    if (reads) wait.current = window.setTimeout(() => setReading(false), READS);
  };
  /** the same, and the answer has the focus */
  const pick = (one: Ask) => {
    ask(one);
    thread.current!.focus({ preventScroll: true });
  };
  const send = (event: FormEvent) => {
    event.preventDefault();
    const typed = words.trim();
    if (typed) ask(answerTo(typed, asks), typed);
    setWords("");
    // the keyboard of a phone hides the answer
    if (window.matchMedia("(pointer: coarse)").matches) thread.current!.focus({ preventScroll: true });
  };

  return (
    <section className="uc-chat" id="try" aria-labelledby="uc-chat-title">
      <div className="uc-sky">
        <h2 id="uc-chat-title" className="lp-title-section">
          {title}
        </h2>
        <p className="uc-lede">Try it on an example.</p>
        <div className="uc-window">
          <div className="uc-thread" ref={thread} role="log" aria-label="What you say, and what your agent answers" tabIndex={0}>
            {said.map((one, i) => (
              <div key={i} className="uc-turn">
                <p className="uc-said">{one.q}</p>
                <Answer of={one} busy={reading && i === said.length - 1} />
              </div>
            ))}
          </div>
          <ul className="uc-picks" ref={picks}>
            {left.map((n) => (
              <li key={asks[n].q}>
                <button type="button" onClick={() => pick(asks[n])}>
                  {asks[n].short}
                </button>
              </li>
            ))}
          </ul>
          <form className="uc-type" onSubmit={send}>
            <label className="lp-sr-only" htmlFor={field}>
              Your message
            </label>
            <input id={field} value={words} onChange={(event) => setWords(event.target.value)} placeholder="Or type your own" autoComplete="off" enterKeyHint="send" maxLength={160} />
            <button type="submit" aria-label="Send">
              <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
                <path d="M10 16.5v-13M4.5 9L10 3.5 15.5 9" />
              </svg>
            </button>
          </form>
        </div>
        <div className="uc-own">
          <p>Now try it on {own}.</p>
          <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_use_case_example">
            Book a demo
          </LpFxLink>
        </div>
      </div>
    </section>
  );
}
