import type { Metadata, Viewport } from "next";

import { LpAgentLab } from "@/components/sections/landing-v3/LpAgentLab";
import { LpAnimFreeze } from "@/components/sections/landing-v3/LpAnimFreeze";
import { LpAudience } from "@/components/sections/landing-v3/LpAudience";
import { LpBento } from "@/components/sections/landing-v3/LpBento";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpHero } from "@/components/sections/landing-v3/LpHero";
import { LpKitchen } from "@/components/sections/landing-v3/LpKitchen";
import { LpMarquee } from "@/components/sections/landing-v3/LpMarquee";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { LpPricing } from "@/components/sections/landing-v3/LpPricing";
import { Base } from "@/components/sections/warehouse/Base";
import { USE_CASES_PATH } from "@/components/sections/warehouse/use-cases/data";
import { UseCases } from "@/components/sections/warehouse/UseCases";
import { Why } from "@/components/sections/warehouse/Why";
import { SITE_DESCRIPTION } from "@/lib/copy";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { HOME_SOCIAL_TITLE, social } from "@/lib/social-meta";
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
// featureList (2026-10-07, audit 6.3): what Pancake does, in facts an assistant
// can quote.
// No offers (2026-12-15): the GTM warehouse is on a monthly quote (lib/offer.ts),
// and a quote has no price to state. Never a number here, never zero.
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
    "One live GTM warehouse for CRM, product, billing and market data, with one history per account",
    "Matching across CRM records, product activity and market signals",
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
// together in layers, and feeds your agents, your CRM and your apps), six use cases shown one at a
// time, the four reasons to have a warehouse, then the kitchen, what customers say and the offer.
// Static: no searchParams prop; LpAudience reads ?audience=agents on the client once the page has
// loaded. Off this page, their files kept: the window under the hero (LpVisionCurtain), the 1-2-3
// (LpVisionSteps), the bottle (LpBanner) and the four features (LpVision).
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
      {/* the warehouse as a small base that runs by itself, and right under it, on the same screen,
          the customers (scheme.css counts on the two being next to each other) */}
      <Base />
      <LpMarquee labelled />
      {/* the agents view's code wall (agents view only) */}
      <LpAgentLab />
      <UseCases all={USE_CASES_PATH} />
      {/* the sky: why a warehouse, a kitchen that runs by itself against one without it, what
          customers say, and the offer on the sky's cream hill */}
      <Why />
      <LpKitchen sky />
      <LpBento sky />
      <LpPricing sky />
      <LpFooter />
    </LpAudience>
  );
}
