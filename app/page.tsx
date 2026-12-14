import type { Metadata, Viewport } from "next";

import { LpAgentLab } from "@/components/sections/landing-v3/LpAgentLab";
import { LpAnimFreeze } from "@/components/sections/landing-v3/LpAnimFreeze";
import { LpAudience } from "@/components/sections/landing-v3/LpAudience";
import { LpBanner } from "@/components/sections/landing-v3/LpBanner";
import { LpBento } from "@/components/sections/landing-v3/LpBento";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpHero } from "@/components/sections/landing-v3/LpHero";
import { LpHeroInstall } from "@/components/sections/landing-v3/LpHeroInstall";
import { LpKitchen } from "@/components/sections/landing-v3/LpKitchen";
import { LpMarquee } from "@/components/sections/landing-v3/LpMarquee";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { LpPricing } from "@/components/sections/landing-v3/LpPricing";
import { LpVisionFeatures } from "@/components/sections/landing-v3/LpVision";
import { LpVisionCurtain } from "@/components/sections/landing-v3/LpVisionCurtain";
import { LpVisionSteps } from "@/components/sections/landing-v3/LpVisionSteps";
import { VISION_BOTTLE, VISION_CLOSE, VISION_PLANS } from "@/components/sections/landing-v3/lp-vision-data";
import { pricingV2, SITE_DESCRIPTION } from "@/lib/copy";
import { serializeJsonLd } from "@/lib/json-ld";
import { BASE_LEVEL, CREDIT_LEVELS, TOP_LEVEL, formatCredits } from "@/lib/pricing";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { HOME_SOCIAL_TITLE, social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";

/**
 * Landing v3 — 1:1 replication of the Figma "Pancake-Design" desktop artboard
 * (node 4197-9774, frame "hero" 4257:4893). Static phase: layout, type, color
 * and art match the artboard exactly; the Figma motion pass lands separately.
 */

// Page-level metadata mirrors the hero (unchanged copy vs v2);
// the root layout still carries the org-wide defaults.

/* NOTE: iOS Safari ignores themeColor for the Dynamic-Island band — the band
   is painted with the BODY's background (body:has(main.lp) in foundation.css,
   device-tested 2026-09-01). viewport-fit=cover is a portrait no-op there too
   (env(safe-area-inset-top) stays 0 in the browser) — don't re-add it. */
export const viewport: Viewport = { themeColor: "#fbf6f1" };

export const metadata: Metadata = {
  /* Tab title is EXACTLY "Pancake" — founder decision, twice (2026-08-31
     "just Pancake next to the favicon"; 2026-09-01 "arrête de remettre qqch
     après Pancake"). NON-NEGOTIABLE — never append a descriptor here again.
     Description = this landing's hero H2 (its SERP line from 2026-08-18 to
     2026-08-31), restored 2026-09-02 on the founder's word ("on a eu des H2
     différents avant sur cette landing page, il faut le remettre") after a
     revert had swapped in the July v1 copy ("AI coworker in Slack, $49/
     month" — wrong positioning, wrong price). Known trade-off: with a
     one-word <title>, Google may build its own title from other signals
     (it showed "Pancake's AI" once); the og/twitter titles carry the full
     "Pancake — <the hero H1>" (HOME_SOCIAL_TITLE; the launch H1 since
     2026-10-13) and the WebSite JSON-LD (root layout) carries the site
     name + "Pancake AI".
     2026-09-30: AI SEO retired from the product (pancake-cmo PR #1037), so
     only the third clause changed: "grow your AI search visibility" became
     "reach out in your voice". The sentence now lives once, as
     SITE_DESCRIPTION in lib/copy.ts, shared by the hero lede, this metadata,
     the JSON-LD below and the root layout. Change it only with the founder.
     2026-10-07: the og/twitter blocks come from lib/social-meta.ts (adds
     twitter:site, og:locale and the image alt on both cards, audit 8.1); the
     og/twitter title is the same "Pancake — …" line, now HOME_SOCIAL_TITLE,
     which the root layout's fallback uses too (audit 6.13). */
  title: "Pancake",
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_ORIGIN },
  ...social({ path: "", title: HOME_SOCIAL_TITLE, description: SITE_DESCRIPTION }),
};

// SoftwareApplication JSON-LD — homepage only (Organization is in root layout).
// featureList (2026-10-07, audit 6.3): what one plan does, in facts an assistant
// can quote. No sending-account count: one account is in the plan and each
// extra one is a paid licence (lib/pricing.ts), which /pricing explains.
// offers (2026-10-13, the credit plan): the range of the five levels of
// monthly credits, from lib/pricing.ts; /pricing lists each one.
const softwareApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_ORIGIN}/#software`,
  name: "Pancake",
  alternateName: "Pancake AI",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: SITE_ORIGIN,
  description: SITE_DESCRIPTION,
  featureList: [
    "A revenue data warehouse for startups, with one history per account",
    "Matching across CRM records, product activity and market signals",
    "An account priority from fit, product activity and signals, with its reasons",
    "Plays that start when a signal fires or run on your schedule",
    "A shared Brain with your ICP, business rules and definitions",
    "Contact exports to your CRM",
    "MCP server for Claude, Claude Code, ChatGPT and Codex",
  ],
  offers: {
    "@type": "AggregateOffer",
    url: `${SITE_ORIGIN}/pricing`,
    description: `One plan per workspace, billed monthly, from ${formatCredits(BASE_LEVEL.credits)} to ${formatCredits(TOP_LEVEL.credits)} credits a month.`,
    lowPrice: String(BASE_LEVEL.dollars),
    highPrice: String(TOP_LEVEL.dollars),
    offerCount: CREDIT_LEVELS.length,
    priceCurrency: pricingV2.currency,
    availability: "https://schema.org/InStock",
  },
  // @id ties this node to the root layout's Organization; name + url stay
  // inline so the node still validates for parsers that don't resolve @id.
  publisher: {
    "@type": "Organization",
    "@id": `${SITE_ORIGIN}/#organization`,
    name: "Pancake",
    url: SITE_ORIGIN,
  },
};

// The vision homepage (2026-11-09): Pancake as the revenue data warehouse, in the designer's
// forms since 2026-11-11 (founder: the current page's graphic pieces back, "ca ne change pas le
// contenu mais la forme"). Static since 2026-10-07: no searchParams prop; LpAudience reads
// ?audience=agents on the client once the page has loaded.
// Recomposed the same day after the landing page meeting: one 1-2-3 in place of the four table
// rows and the three steps, and the bottle, the testimonials and the pricing back on the page.
// Off this page, their files kept: the demo film, the infra bricks, the three step pictures of
// the page before (LpSteps).
export default function Home() {
  return (
    <LpAudience>
      {/* SoftwareApplication JSON-LD — homepage only */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(softwareApplicationJsonLd) }}
      />
      {/* Serves every section's art canvas — the --lp-fit scale var (LpFitVars.tsx) */}
      <LpFitVars />
      {/* Frees off-screen sections' animation GPU surfaces (LpAnimFreeze.tsx) */}
      <LpAnimFreeze />
      {/* Every section is a DIRECT <section> child of main.lp: the agents view hides all of them
          but the hero and the lab (audience.css). */}
      <LpNav />
      {/* the designer's hero: the rainbow, the headline left, the lede and the buttons right */}
      <LpHero />
      {/* in the demo film's slot: Claude's window beside Pancake's table, a curtain between them */}
      <LpVisionCurtain />
      {/* the customers, on cream, as on the page before */}
      <LpMarquee labelled />
      {/* the statement, then the 1-2-3: connect your sources, connect the dots with market
          signals, find who to contact and when (the designer's step cards, three new pictures) */}
      <LpVisionSteps />
      {/* after the 1-2-3, on cream: Pancake as a kitchen that runs by itself, and the same kitchen
          without it (the 2026-11-11 meeting's "machinery" picture, built by Guillaume). The
          founder moved it from under the testimonials to under the logos on 2026-11-12 ("je
          trouve que c'est assez bas"), then the same day to here: "put the kitchen after the
          1-2-3 finally" */}
      <LpKitchen />
      {/* the agents view's code wall (agents view only) */}
      <LpAgentLab />
      {/* the bottle, with the page's own two lines; it opens the sky */}
      <LpBanner left={VISION_BOTTLE.left} right={VISION_BOTTLE.right} />
      {/* the sky: what your agent can do with Pancake (the deep dive, four features), what
          customers got, then the close on its cream hill (sky.css) */}
      <LpVisionFeatures />
      <LpBento sky />
      {/* note={null}: no demo request line in this card (founder, 2026-11-12) */}
      <LpCta sky title={VISION_CLOSE.title} body={VISION_CLOSE.body} setup={<LpHeroInstall place="cta" />} note={null} />
      <LpPricing checklist={VISION_PLANS.starter} full={VISION_PLANS.full} />
      <LpFooter />
    </LpAudience>
  );
}
