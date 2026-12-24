"use client";

/* eslint-disable @next/next/no-img-element -- stills drawn at their own size from the scene */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpHeroInstall } from "@/components/sections/landing-v3/LpHeroInstall";
import { DEMO_PAGE_PATH } from "@/lib/booking";

import { TAGS } from "../Base";
import { HOLDS, shows, stopOn, zoomOf } from "../base/tour";
import { inWindow } from "../base/view";
import { CompanyMark, SourceMark } from "../Source";
import stills from "../stills.json";
import { useScene } from "../useScene";
import { PRODUCT_LINE, PRODUCT_TITLE } from "./words";

/**
 * The product, on the homepage's own warehouse: the words go by on the left, and the picture beside them
 * goes to the part they are about (base/tour.js). What goes in, what the warehouse makes of it, who works
 * from it, and what comes out. One job runs through the last three steps, over all the customers: the
 * reader sees one story and not four features.
 *
 * On a phone and a tablet the picture opens the page and stays the whole one; each step has its still.
 */

/** as wide as high: the stills are drawn in it too, so the live scene takes over without a jump */
const ASPECT = 10 / 9;

const STEPS: readonly { title: string; line: string; tone: string; card?: ReactNode }[] = [
  {
    title: "Your tools and the market come in",
    line: "Connect HubSpot, Gong, PostHog, Stripe and the rest of your tools. Pancake adds job posts, funding, job changes and company news from 50+ data providers.",
    tone: "var(--lp-yellow-10)",
  },
  {
    title: "Every account gets one history",
    line: "Pancake works out who is who. Each record goes to one company and one person, and stays up to date. You write no sync and no matching rules.",
    tone: "var(--lp-pink-10)",
    card: (
      <div className="pr-card">
        <p className="pr-card__head">
          <CompanyMark name="Replit" />
          Replit
          <small>Example data</small>
        </p>
        <ul className="pr-facts">
          <li>
            <SourceMark from="hubspot" />
            Customer
          </li>
          <li>
            <SourceMark from="posthog" />
            14 people active
          </li>
          <li>
            <SourceMark from="stripe" />
            Team plan
          </li>
          <li>
            <SourceMark from="funding" />
            Raised a Series D
          </li>
        </ul>
      </div>
    ),
  },
  {
    title: "Your agents work from it",
    line: "Claude, ChatGPT and Codex read every account through one connector. They follow your rules: who fits, who to skip and how you sell.",
    tone: "var(--lp-blue-10)",
    card: (
      <div className="pr-talk">
        <p className="pr-talk__ask">Who should I call this week?</p>
        <p className="pr-talk__says">
          <b>18 of your 1,930 customers.</b> Replit comes first.
        </p>
      </div>
    ),
  },
  {
    title: "The work lands where your team is",
    line: "A task in HubSpot, a message in Slack, a row in your own app. The same job runs again on your schedule.",
    tone: "var(--lp-green-10)",
    card: (
      <ul className="pr-done">
        <li>
          <SourceMark from="hubspot" />
          <span>
            <b>18 tasks added</b>
            <small>One for each account owner</small>
          </span>
        </li>
        <li>
          <SourceMark from="slack" />
          <span>
            <b>18 customers to call</b>
            <small>Posted in #sales, with the reasons</small>
          </span>
        </li>
      </ul>
    ),
  },
];

/** the tags of a step, where its still has them; the live scene holds them from there */
const Tags = ({ step }: { step: number }) =>
  TAGS.map(({ id, label, out, things }) => {
    const [x, y] = inWindow(HOLDS[id], stopOn(step, ASPECT));
    return (
      <div key={id} className="hs-base__tag pr-tag" data-tag={id} data-out={out ? "" : undefined} style={{ "--x": `${(x * 100).toFixed(3)}cqw`, "--y": `${(y * 100).toFixed(3)}cqh`, visibility: shows(step, id) ? "visible" : "hidden" } as CSSProperties}>
        {label ? <strong>{label}</strong> : null}
        {things}
      </div>
    );
  });

const near = (step: number) => ({ "--zoom": zoomOf(stopOn(step, ASPECT), ASPECT).toFixed(3) }) as CSSProperties;

const Still = ({ step, first }: { step: number; first?: boolean }) => (
  <img className="hs-still" src={`/lp-scheme/still/tour-${step}.webp`} srcSet={`/lp-scheme/still/tour-${step}-small.webp 800w, /lp-scheme/still/tour-${step}.webp 1520w`} sizes="(max-width: 1024px) 100vw, 760px" alt="" decoding="async" {...(first ? { fetchPriority: "high" } : { loading: "lazy" })} />
);

/** the picture, live. `step` and `time` are for the captures */
export function TourScene({ step = 0, time, children }: { step?: number; time?: number; children?: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  useScene(stage, "tour", async (el, options) => (await import("../base/base")).createBase(el, { ...options, time: time ?? stills["tour-0"].at, tour: true }), time);
  return (
    <div className="hs-scene pr-pic" ref={stage} data-step={step} style={near(step)} role="img" aria-label="The warehouse. Your tools and 50+ data providers go in on one side. Your AI agents, your CRM and your own apps work from it on the other.">
      <span className="hs-face" aria-hidden="true" />
      <Still step={step} first />
      <Tags step={step} />
      {children}
    </div>
  );
}

export function Tour() {
  const words = useRef<HTMLElement>(null);
  // the live scene goes to a step by itself. Until it is there, and where there is none, its still does
  const [still, setStill] = useState(0);
  // the step is the one whose words are on the middle line of the screen. Under 1025 the picture is the
  // whole one, and it scrolls away
  useEffect(() => {
    const parts = Array.from(words.current!.querySelectorAll<HTMLElement>("[data-part]"));
    const pic = words.current!.querySelector<HTMLElement>(".pr-stage .pr-pic")!;
    const wide = window.matchMedia("(min-width: 1025px)");
    let now = 0;
    const go = () => {
      const step = wide.matches ? now : 0;
      pic.dataset.step = String(step);
      if (!pic.hasAttribute("data-live")) setStill(step);
    };
    const live = new MutationObserver(go);
    live.observe(pic, { attributeFilter: ["data-live"] });
    const seen = (entries: IntersectionObserverEntry[]) => {
      for (const { isIntersecting, target } of entries) if (isIntersecting) now = parts.indexOf(target as HTMLElement);
      go();
    };
    // the middle line, in px: it is set again when the window changes size
    let line: IntersectionObserver | undefined;
    const watch = () => {
      line?.disconnect();
      const half = `-${Math.floor(document.documentElement.clientHeight / 2)}px`;
      line = new IntersectionObserver(seen, { rootMargin: `${half} 0px` });
      for (const part of parts) line.observe(part);
    };
    watch();
    window.addEventListener("resize", watch);
    wide.addEventListener("change", go);
    return () => {
      live.disconnect();
      line?.disconnect();
      window.removeEventListener("resize", watch);
      wide.removeEventListener("change", go);
    };
  }, []);
  return (
    <section className="pr-tour" ref={words} id="main-content" tabIndex={-1} aria-labelledby="pr-title">
      <div className="pr-open" data-part="">
        <h1 id="pr-title" className="lp-title-section">
          {PRODUCT_TITLE}
        </h1>
        <p className="uc-lede">{PRODUCT_LINE}</p>
        <div className="pr-open__row">
          <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_hero">
            Book a demo
          </LpFxLink>
          <LpHeroInstall />
        </div>
      </div>
      <div className="pr-stage">
        <TourScene step={still}>
          {STEPS.map(({ title, card }, i) =>
            card ? (
              <div key={title} className="pr-over" data-for={i + 1} aria-hidden="true">
                {card}
              </div>
            ) : null,
          )}
        </TourScene>
      </div>
      {STEPS.map(({ title, line, tone, card }, i) => (
        <article key={title} className="pr-step" data-part="" style={{ "--tone": tone } as CSSProperties}>
          <h2>
            <span aria-hidden="true">{i + 1}</span>
            {title}
          </h2>
          <p>{line}</p>
          <div className="pr-step__pic">
            <div className="hs-scene pr-pic" data-step={i + 1} style={near(i + 1)} aria-hidden="true">
              <Still step={i + 1} />
              <Tags step={i + 1} />
            </div>
            {card}
          </div>
        </article>
      ))}
    </section>
  );
}
