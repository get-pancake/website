import type { Metadata, Viewport } from "next";

import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { SelfServeBilling } from "@/components/sections/pricing/SelfServeBilling";
import { serializeJsonLd } from "@/lib/json-ld";
import { OFFER, OFFER_META, PRICING_PATH, WAREHOUSE_PLANS } from "@/lib/offer";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "./pricing.css";

const URL = `${SITE_ORIGIN}${PRICING_PATH}`;

/* Status-bar zone matches the lp cream behind LpNav (as on every lp page). */
export const viewport: Viewport = { themeColor: "#fbf6f1" };

/* The self canonical matters — without it the page inherited the homepage
   canonical from the root layout and Google treated /pricing as a duplicate
   of `/` (fixed 2026-09-24). The text/markdown alternate (2026-10-07) points
   agents at public/pricing.md, the same facts without 50 KB of HTML. */
export const metadata: Metadata = {
  title: OFFER_META.title,
  description: OFFER_META.description,
  alternates: {
    canonical: URL,
    types: { "text/markdown": `${SITE_ORIGIN}/pricing.md` },
  },
  ...social({ path: PRICING_PATH, title: OFFER_META.title, description: OFFER_META.description }),
};

const pageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": URL,
  url: URL,
  name: OFFER.title,
  description: OFFER_META.description,
  about: {
    "@type": "SoftwareApplication",
    "@id": `${SITE_ORIGIN}/#software`,
    name: "Pancake",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: SITE_ORIGIN,
  },
};

/** A growing stack in the landing page's rainbow palette. */
const layers = ["var(--lp-orange-20)", "var(--lp-pink-30)", "var(--lp-purple-30)", "var(--lp-blue-30)"];

function PlanStack({ count }: { count: number }) {
  return (
    <svg width="48" height="44" viewBox="0 0 48 44" aria-hidden="true">
      <g transform="rotate(-12 24 22)">
        {layers.slice(0, count).map((color, index) => (
          <ellipse
            key={color}
            cx="24"
            cy={22 + (count - 1) * 4 - index * 8}
            rx="21"
            ry="8"
            fill={color}
            stroke="var(--lp-text)"
            strokeWidth="1.5"
          />
        ))}
      </g>
    </svg>
  );
}

export default function PricingPage() {
  return (
    <main className="lp lp-pricing-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(pageJsonLd) }} />
      <LpFitVars />
      <LpNav />
      <section className="pr-plans" id="main-content" tabIndex={-1} aria-labelledby="pr-title">
        <header className="pr-header">
          <h1 className="lp-title-section" id="pr-title">
            {OFFER.title}
          </h1>
          <p>{OFFER.access}</p>
          <p>{OFFER.parity}</p>
        </header>
        <div className="pr-grid">
          {WAREHOUSE_PLANS.map((plan, index) => (
            <article
              className="pr-plan"
              key={plan.name}
              aria-labelledby={`pr-plan-${index}`}
              data-featured={"featured" in plan || undefined}
            >
              <h2 id={`pr-plan-${index}`}>
                {plan.name}
                <PlanStack count={index + 1} />
              </h2>
              <p className="pr-rate">
                <strong>{plan.price}</strong> {plan.unit}
              </p>
              <p className="pr-description">
                <span>{plan.audience}</span>
                {plan.description}
              </p>
              <ul>
                {plan.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <LpFxLink
                href={OFFER.cta.href}
                className={"featured" in plan ? "lp-btn--tinted" : "lp-btn--demo"}
                data-analytics-id="call_pricing_page"
                aria-label={`${plan.action} for ${plan.name}`}
              >
                {plan.action}
              </LpFxLink>
            </article>
          ))}
        </div>
      </section>
      <section className="pr-rows" aria-label="Pricing questions">
        {OFFER.questions.map((question) => (
          <div key={question.label} className="pr-row">
            <h2>{question.label}</h2>
            <p>{question.body}</p>
          </div>
        ))}
      </section>
      <SelfServeBilling />
      <LpFooter />
    </main>
  );
}
