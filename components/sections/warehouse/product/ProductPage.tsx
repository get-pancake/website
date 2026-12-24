/* eslint-disable @next/next/no-img-element -- the tools' own marks */
import type { ReactNode } from "react";

import { ClaudeMark, CodexMark, GrokBotMark, MuseMark } from "@/components/sections/landing-v3/LpAgentMarks";
import { LpBento } from "@/components/sections/landing-v3/LpBento";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpMarquee } from "@/components/sections/landing-v3/LpMarquee";
import { DEMO_CALL, DEMO_PAGE_PATH } from "@/lib/booking";

import { MARKS, type MarkId } from "../data";
import { SourceMark } from "../Source";
import { Reveal } from "../use-cases/Reveal";
import { Shell } from "../use-cases/UseCasePage";
import { Tour } from "./Tour";

/**
 * /product: what Pancake is, what goes in, what comes out, what comes with it, and how to start. The tour
 * tells the first three on the warehouse itself; the rest is what a team asks next.
 */

const logos = (ids: readonly MarkId[]) => ids.map((id) => <img key={id} src={MARKS[id].src} alt={MARKS[id].name} width={36} height={36} loading="lazy" decoding="async" />);

/** each with a real example of it: marks and words on one quiet ground, with no box on it */
const PARTS: readonly { title: string; line: string; art: ReactNode }[] = [
  {
    title: "Market data",
    line: "Job posts, funding, job changes and company news, with no contract to sign for each source.",
    art: (
      <div className="pr-marks">
        {logos(["crunchbase", "indeed", "g2", "similarweb"])}
        <b>50+</b>
      </div>
    ),
  },
  {
    title: "Who is who",
    line: "The same person in HubSpot, PostHog and Stripe is one person in your warehouse.",
    art: (
      <div className="pr-match">
        <ul className="pr-lines">
          <li>
            <SourceMark from="hubspot" />
            VP Sales
          </li>
          <li>
            <SourceMark from="posthog" />
            user_48213
          </li>
          <li>
            <SourceMark from="stripe" />
            Billing contact
          </li>
        </ul>
        <span className="pr-match__pipe" />
        <b>1 person</b>
      </div>
    ),
  },
  {
    title: "Your GTM Brain",
    line: "Say once who fits, who to skip and how you sell. Every answer follows it.",
    art: (
      <ul className="pr-lines pr-rules">
        <li data-ok="">B2B, 50 to 1,000 people</li>
        <li data-ok="">Has a sales team</li>
        <li>Already in a deal with us</li>
      </ul>
    ),
  },
  {
    title: "Plays",
    line: "Give your agent a job in plain words. It repeats it on your schedule, and you can pause it.",
    art: (
      <ol className="pr-lines">
        <li>
          <b>When</b> a customer gets a new CRO
        </li>
        <li>
          <b>Find</b> who uses you the most
        </li>
        <li>
          <b>Do</b> a HubSpot task for the owner
        </li>
      </ol>
    ),
  },
  {
    title: "One connector for every agent",
    line: "Claude, ChatGPT, Codex and any agent that supports MCP get 130+ tools to work with.",
    art: (
      <div className="pr-marks">
        {[ClaudeMark, CodexMark, GrokBotMark, MuseMark].map((Mark, i) => (
          <Mark key={i} />
        ))}
      </div>
    ),
  },
  {
    title: "Your cloud or ours",
    line: "Pancake hosts the warehouse, or runs it inside the one your team already has.",
    art: (
      <ul className="pr-lines">
        <li>
          <b>Ours</b> Pancake
        </li>
        <li>
          <b>Yours</b> BigQuery, Snowflake, Supabase
        </li>
      </ul>
    ),
  },
];

const START = [
  { title: "Book a demo", line: `${DEMO_CALL.minutes} minutes with François, our co-founder. You pick the first job for your agent.` },
  { title: "Connect your tools", line: "Sign in to HubSpot, Gong, Stripe and the others. Pancake builds the warehouse." },
  { title: "Give your agent the job", line: "Say it in plain words, and pick when it runs again." },
] as const;

export function ProductPage() {
  return (
    <Shell>
      <Tour />
      <LpMarquee labelled later />
      <section className="pr-parts" aria-labelledby="pr-parts-title">
        <h2 id="pr-parts-title" className="lp-title-section">
          What comes with Pancake
        </h2>
        <ul>
          {PARTS.map(({ title, line, art }) => (
            <li key={title}>
              <div className="pr-art" aria-hidden="true">
                {art}
              </div>
              <h3>{title}</h3>
              <p>{line}</p>
            </li>
          ))}
        </ul>
        <p className="pr-note">Example data.</p>
      </section>
      <section className="pr-start" aria-labelledby="pr-start-title">
        <h2 id="pr-start-title" className="lp-title-section">
          Start with one job
        </h2>
        <Reveal className="pr-start__line">
          <span className="uc-pipe" aria-hidden="true" />
          <ol>
            {START.map(({ title, line }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{line}</p>
              </li>
            ))}
          </ol>
        </Reveal>
        <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_product_start">
          Book a demo
        </LpFxLink>
      </section>
      <LpBento slots={["kpiA", "quoteA", "videoLg"]} />
    </Shell>
  );
}
