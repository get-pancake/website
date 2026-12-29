import type { Metadata, Viewport } from "next";

import { LpAnimFreeze } from "@/components/sections/landing-v3/LpAnimFreeze";
import { LpBanner } from "@/components/sections/landing-v3/LpBanner";
import { LpBento } from "@/components/sections/landing-v3/LpBento";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFilm } from "@/components/sections/landing-v3/LpFilm";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpHero } from "@/components/sections/landing-v3/LpHero";
import { LpKitchen } from "@/components/sections/landing-v3/LpKitchen";
import { LpMarquee } from "@/components/sections/landing-v3/LpMarquee";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { LpTabTitle } from "@/components/sections/landing-v3/LpTabTitle";
import { LpWave } from "@/components/sections/landing-v3/LpWave";
import { VISION_BOTTLE } from "@/components/sections/landing-v3/lp-vision-data";
import { Base } from "@/components/sections/warehouse/Base";
import { USE_CASES_PATH } from "@/components/sections/warehouse/use-cases/data";
import { UseCases } from "@/components/sections/warehouse/UseCases";
import { Why } from "@/components/sections/warehouse/Why";
import { SITE_DESCRIPTION } from "@/lib/copy";
import { serializeJsonLd } from "@/lib/json-ld";
import { CLOSING, OFFER } from "@/lib/offer";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { HOME_TITLE, social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "@/components/sections/warehouse/scheme.css";
import "@/components/sections/warehouse/use-cases.css";
import "@/components/sections/warehouse/why.css";

/**
 * The homepage: the hero, the customers, the testimonials and the offer are the designer's
 * (landing-v3, replicated from the Figma artboard); the warehouse, the use cases and the reasons
 * are drawn in 3D and in layers (components/sections/warehouse).
 */

// Page-level metadata mirrors the hero (unchanged copy vs v2);
// the root layout still carries the org-wide defaults.

/* NOTE: iOS Safari ignores themeColor for the Dynamic-Island band — the band
   is painted with the BODY's background (body:has(main.lp) in foundation.css,
   device-tested 2026-09-01). viewport-fit=cover is a portrait no-op there too
   (env(safe-area-inset-top) stays 0 in the browser) — don't re-add it. */
export const viewport: Viewport = { themeColor: "#fbf6f1" };

export const metadata: Metadata = {
  /* <title> is for Google: the name, then what it is (2026-12-16), then the name and the H1 (2026-12-17,
     the founder's new H1 with "Switch them too"). With "Pancake" alone, from 2026-09-01, Google wrote a
     title of its own, "Pancake AI".
     The TAB still reads "Pancake" and nothing else, the founder's decision of 2026-08-31 and
     2026-09-01 ("just Pancake next to the favicon"): LpTabTitle shortens it at the visitor's
     first move. Keep both.
     Description = the hero's H2 (founder, 2026-09-02), one sentence in one place: SITE_DESCRIPTION
     in lib/copy.ts, shared by the hero lede, this metadata, the JSON-LD below and the root layout.
     Change it only with the founder. The og/twitter blocks come from lib/social-meta.ts. */
  title: HOME_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_ORIGIN },
  ...social({ path: "", title: HOME_TITLE, description: SITE_DESCRIPTION }),
};

// SoftwareApplication JSON-LD — homepage only (Organization is in root layout).
// featureList (2026-10-07, audit 6.3): what Pancake does, in facts an assistant
// can quote.
// Pricing mixes per-credit, monthly and custom rates. See the plan terms on /pricing.
const softwareApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_ORIGIN}/#software`,
  name: "Pancake",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: SITE_ORIGIN,
  description: SITE_DESCRIPTION,
  featureList: [
    "One live GTM warehouse for your tools and 50+ data providers, with one history per account",
    "Every record matched to one company and one person",
    "An account priority from fit, product activity and signals, with its reasons",
    "Plays that start when a signal fires or run on your schedule",
    "A shared Brain with your ICP, business rules and definitions",
    "Contact exports to your CRM",
    "MCP server for Claude, Claude Code, ChatGPT and Codex",
  ],
  // @id ties this node to the root layout's Organization; name + url stay
  // inline so the node still validates for parsers that don't resolve @id.
  publisher: {
    "@type": "Organization",
    "@id": `${SITE_ORIGIN}/#organization`,
    name: "Pancake",
    url: SITE_ORIGIN,
  },
};

// The warehouse homepage (2026-12-16): one picture of what Pancake does (the data comes in, is put
// together in layers, and feeds your agents, your CRM and your apps), a film, five use cases on cards that go
// over one another, the bottle (what we believe), the five reasons to have a warehouse, then the
// kitchen, what customers say and the offer.
// Static: no searchParams prop. Off this page, their files kept: the window under the hero
// (LpVisionCurtain), the 1-2-3 (LpVisionSteps) and the four features (LpVision).
export default function Home() {
  return (
    <main className="lp lp-home">
      {/* SoftwareApplication JSON-LD — homepage only */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(softwareApplicationJsonLd) }}
      />
      {/* The tab reads "Pancake" (LpTabTitle.tsx) */}
      <LpTabTitle name="Pancake" />
      {/* Serves every section's art canvas — the --lp-fit scale var (LpFitVars.tsx) */}
      <LpFitVars />
      {/* Frees off-screen sections' animation GPU surfaces (LpAnimFreeze.tsx) */}
      <LpAnimFreeze />
      <LpNav />
      {/* the hero: the headline, the line under it, the button and the agents Pancake works with */}
      <LpHero />
      {/* the warehouse as a small base that runs by itself, and right under it, on the same screen,
          the customers (scheme.css counts on the two being next to each other) */}
      <Base />
      <LpMarquee labelled between />
      {/* the film: the whole story in one minute, before the use cases one by one */}
      <LpFilm />
      <UseCases all={USE_CASES_PATH} />
      {/* what we believe, on either side of a bottle's neck: a lot goes in, a drop comes out. The
          clouds answer it. It opens the sky */}
      <LpBanner id="manifesto" left={VISION_BOTTLE.left} right={VISION_BOTTLE.right} />
      {/* the sky: why a warehouse, a kitchen that runs by itself against one without it, and what
          customers say: it ends behind their first cards */}
      <Why sky />
      <LpKitchen sky />
      <LpBento sky />
      {/* the card with a rainbow on each side: what the price covers, how you pay, the demo and the
          plans. Then the rainbow upside down, over the footer */}
      <LpCta
        id="pricing"
        title={CLOSING.homeTitle}
        body={OFFER.lede}
        note={null}
        buttons={
          <>
            <LpFxLink href={OFFER.cta.href} className="lp-btn--demo" data-analytics-id="call_pricing_card">
              {OFFER.cta.label}
            </LpFxLink>
            <LpFxLink href={OFFER.details.href} className="lp-btn--tinted lp-btn--fit">
              {OFFER.details.label}
            </LpFxLink>
          </>
        }
      />
      <LpWave />
      <LpFooter />
    </main>
  );
}
