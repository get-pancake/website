import type { Metadata, Viewport } from "next";

import { LpBento } from "@/components/sections/landing-v3/LpBento";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpMarquee } from "@/components/sections/landing-v3/LpMarquee";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { Included } from "@/components/sections/pricing/Included";
import { PlanStack } from "@/components/sections/pricing/PlanStack";
import { SelfServeBilling } from "@/components/sections/pricing/SelfServeBilling";
import { serializeJsonLd } from "@/lib/json-ld";
import { ENGINEERING_SERVICE, OFFER, OFFER_META, PRICING_PATH, WAREHOUSE_PLANS } from "@/lib/offer";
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

/** The site's own buttons (foundation.css `.lp-btn` and its twins): the same height, corners,
    type and hover as everywhere else. Same demo route and analytics id as before. */
const TONE = { standard: "outline", growth: "solid", enterprise: "tinted" } as const;
type Tone = (typeof TONE)[keyof typeof TONE];

function PricingLink({ label, subject, tone }: { label: string; subject: string; tone: Tone }) {
  return (
    <LpFxLink
      href={OFFER.cta.href}
      className={tone === "solid" ? "pr-action" : `pr-action lp-btn--${tone}`}
      data-analytics-id="call_pricing_page"
      aria-label={`${label} for ${subject}`}
    >
      {label}
    </LpFxLink>
  );
}

/** What sets a plan apart from the two others; what they share is under the three (Included.tsx). */
function PlanTerms({ items, label }: { items: readonly string[]; label: string }) {
  return (
    <ul role="list" aria-label={label}>
      {items.map((item) => (
        <li key={item}>
          {/* The site's own checklist mark (public/lp/lp-p-check.svg), cropped to its ink. */}
          <svg width="15" height="15" viewBox="5 4.75 15.25 15.25" aria-hidden="true">
            <path
              d="M19.6719 6.74023C15.8888 10.172 13.5285 14.1231 12.4111 19.2148L10.502 19.3604C9.39587 16.5018 7.48463 14.777 5.58496 13.9102L6.41504 12.0898C8.15295 12.8828 9.84968 14.2371 11.1436 16.2334C12.5306 11.9122 14.8998 8.36986 18.3281 5.25977L19.6719 6.74023Z"
              fill="currentColor"
            />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}

/* The seven customer cards are on the homepage: here, one figure, one quote and one film in a row. */
const SAID = ["kpiA", "quoteA", "videoLg"] as const;

export default function PricingPage() {
  return (
    <main className="lp lp-pricing-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(pageJsonLd) }} />
      <LpFitVars />
      <LpNav />
      <div className="pr-offer" id="main-content" tabIndex={-1}>
        <section className="pr-plans" aria-labelledby="pr-title">
          <header className="pr-header">
            <h1 id="pr-title" className="lp-title-section">
              {OFFER.title}
            </h1>
            <p>{OFFER.lede}</p>
          </header>
          <div className="pr-grid">
            {WAREHOUSE_PLANS.map((plan) => (
              <article key={plan.name} className="pr-plan" data-plan={plan.style} aria-labelledby={`pr-${plan.style}`}>
                <PlanStack plan={plan.style} />
                <h2 id={`pr-${plan.style}`}>{plan.name}</h2>
                <p className="pr-description">{plan.description}</p>
                <p className="pr-rate">
                  <strong>{plan.price}</strong> {plan.unit}
                </p>
                <p className="pr-less">{plan.note}</p>
                <PricingLink label={plan.action} subject={plan.name} tone={TONE[plan.style]} />
                <PlanTerms items={plan.details} label={`${plan.name} terms`} />
              </article>
            ))}
          </div>
        </section>
        <Included />
        <LpMarquee labelled later />
        <section className="pr-engineer" aria-labelledby="pr-engineer-title">
          {/* agents, on top of the warehouse */}
          <div className="pr-crew" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small still */}
            <img src="/lp-scheme/piece/floor-yellow.webp" alt="" width={240} height={240} loading="lazy" decoding="async" />
            {[0, 1, 2].map((i) => (
              // eslint-disable-next-line @next/next/no-img-element -- a small still
              <img key={i} src="/lp-scheme/piece/robot.webp" alt="" width={104} height={104} loading="lazy" decoding="async" />
            ))}
          </div>
          <div>
            <p className="pr-label">{ENGINEERING_SERVICE.label}</p>
            <h2 id="pr-engineer-title">{ENGINEERING_SERVICE.name}</h2>
            <p className="pr-description">{ENGINEERING_SERVICE.description}</p>
          </div>
          <PricingLink label={ENGINEERING_SERVICE.action} subject={ENGINEERING_SERVICE.name} tone="outline" />
        </section>
      </div>
      <section className="pr-rows" aria-labelledby="pr-questions-title">
        <h2 id="pr-questions-title" className="lp-title-section pr-rows__title">
          Pricing questions
        </h2>
        {OFFER.questions.map((question) => (
          <div key={question.label} className="pr-row">
            <h3>{question.label}</h3>
            <p>{question.body}</p>
          </div>
        ))}
      </section>
      <LpBento slots={SAID} />
      <SelfServeBilling />
      {/* The site's closing card, as on every page without closing words of its own */}
      <LpCta />
      <LpFooter />
    </main>
  );
}
