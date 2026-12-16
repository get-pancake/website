import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpPancakes } from "@/components/sections/landing-v3/LpPancakes";
import { LpRainbowGL } from "@/components/sections/landing-v3/LpRainbowGL";
import { LP_STEPS, LpSteps } from "@/components/sections/landing-v3/LpSteps";
import { S2_ROWS } from "@/components/sections/landing-v3/lp-step-data";
import { DEMO_LABEL, DEMO_URL, OFFER } from "../lib/offer";
import { SITE_ORIGIN } from "../lib/origins.mjs";

// Brain sells outreach only (founder call, 2026-09-11). The homepage mock lists
// Content and AI search agents, so those two rows become outreach ones (same
// faces).
const BRAIN_S2_ROWS = S2_ROWS.map((row) =>
  row.name === "Content" ? { ...row, name: "Follow-ups", count: "31 sent" }
  : row.name === "AI search" ? { ...row, name: "Meetings", count: "6 booked" }
  : row,
);

const BRAIN_STEPS = LP_STEPS.map((step) =>
  step.num === "02"
    ? { ...step, body: "Pancake reaches out to the people ready to buy, in your voice.", s2Rows: BRAIN_S2_ROWS }
    : step,
);

/** The main website's pricing section (its LpPricing.tsx, 2026-12-15): one
    sentence, one button, the way to /pricing. No price: it is a quote. */
function BrainPricing() {
  return (
    <section id="pricing" className="lp-price" aria-labelledby="pricing-title">
      <div className="lp-price-frame">
        <h2 id="pricing-title" className="lp-title-section lp-price-title">
          {OFFER.titleLines[0]}{" "}
          <br />
          {OFFER.titleLines[1]}
        </h2>
        <p className="lp-price-lede">{OFFER.lede}</p>
        <div className="lp-price-ctas">
          <LpFxLink href={DEMO_URL} size="lg" className="lp-price-cta lp-btn--demo">
            {DEMO_LABEL}
          </LpFxLink>
        </div>
        <p className="lp-price-more">
          <a className="lp-textlink" href={OFFER.details.href}>
            {OFFER.details.label}
            <span aria-hidden="true"> →</span>
          </a>
        </p>
      </div>
      <div className="lp-price-art" aria-hidden="true">
        <div className="lp-anim-canvas lp-anim-canvas--pricing">
          <LpPancakes variant="pricing" />
        </div>
        <LpRainbowGL variant="pricing" />
      </div>
    </section>
  );
}

function BrainFooter() {
  return (
    <footer className="lp-foot">
      <div className="lp-foot-frame">
        <div className="lp-foot-brand">
          <img
            className="lp-foot-logo"
            src="/lp/lp-footer-logo.svg"
            alt="Pancake"
            width={239.672}
            height={116.755}
          />
          <p className="lp-foot-lines">
            2026 Pancake
            <br />
            San Francisco, CA
          </p>
          <p className="lp-foot-legal">
            <a href={`${SITE_ORIGIN}/privacy`}>Privacy</a>
            {" • "}
            <a href={`${SITE_ORIGIN}/terms`}>Terms</a>
          </p>
        </div>
        <p className="lp-foot-line">
          {"2026 Pancake · San Francisco, CA · "}
          <a href={`${SITE_ORIGIN}/privacy`}>Privacy</a>
          {" · "}
          <a href={`${SITE_ORIGIN}/terms`}>Terms</a>
        </p>
      </div>
    </footer>
  );
}

export function BrainSections() {
  return (
    <>
      <LpSteps steps={BRAIN_STEPS} />
      <BrainPricing />
      <BrainFooter />
    </>
  );
}
