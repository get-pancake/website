import type { Metadata, Viewport } from "next";

import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { SelfServeBilling } from "@/components/sections/pricing/SelfServeBilling";
import { serializeJsonLd } from "@/lib/json-ld";
import { OFFER, OFFER_META, PRICING_PATH } from "@/lib/offer";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "./pricing.css";

/**
 * /pricing — one offer, the GTM warehouse on a monthly quote (2026-12-15): the homepage's pricing
 * block as the page's opening, then what the quote covers, in three rows. The credit plan's figures
 * are for the workspaces already on it, in the closed block at the end (SelfServeBilling). Words:
 * lib/offer.ts. public/pricing.md says the same for agents.
 */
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

/* The page, about the homepage's #software entity (same @id, not a second
   product). No offers: a quote has no price to state, and zero would be one. */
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

/** "up-to-date" never breaks at its hyphens. */
const whole = (text: string) =>
  text.split(/(\w+-to-\w+)/).map((part, i) =>
    i % 2 ? (
      <span key={part} className="pr-whole">
        {part}
      </span>
    ) : (
      part
    ),
  );

export default function PricingPage() {
  return (
    // No id here: the skip link's #main-content target is the first section past the nav, so
    // the next Tab reaches the page's content instead of the logo.
    <main className="lp lp-pricing-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(pageJsonLd) }} />
      <LpFitVars />
      <LpNav />
      <LpCta
        id="main-content"
        level="h1"
        title={
          <>
            {OFFER.titleLines[0]}{" "}
            <br />
            {OFFER.titleLines[1]}
          </>
        }
        body={OFFER.lede}
        note={null}
        buttons={
          <LpFxLink href={OFFER.cta.href} className="lp-btn--demo" data-analytics-id="call_pricing_page">
            {OFFER.cta.label}
          </LpFxLink>
        }
      />
      <section className="pr-rows" aria-label="What your quote covers">
        {OFFER.rows.map((row) => (
          <div key={row.label} className="pr-row">
            <h2>{row.label}</h2>
            <p>{whole(row.body)}</p>
          </div>
        ))}
      </section>
      <SelfServeBilling />
      <LpFooter />
    </main>
  );
}
