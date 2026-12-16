import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpPancakes } from "@/components/sections/landing-v3/LpPancakes";
import { LpRainbowGL } from "@/components/sections/landing-v3/LpRainbowGL";
import { OFFER } from "@/lib/offer";

/**
 * Landing v3 — Pricing, the last block before the footer (the artboard is Figma node 4257:5083,
 * 1654×890, bg #000). The grouped rainbow art (lp-pancakes-pricing.svg, 1654×1039) paints the
 * cream top area + wave over the black section; its spill below the section is black-on-black
 * against the footer, so the section clips it safely.
 *
 * 2026-12-15: the GTM warehouse on a monthly quote. One heading, one sentence, one button and the
 * way to /pricing, centred over the wave (it was a price, a checklist and a second plan). The
 * words are lib/offer.ts's, the same as /pricing's.
 *
 * `sky` (the homepage): the section above ends in the blue sky, so this one opens on the sky's
 * cream hill. The closing card that carried the hill said the same thing one block earlier.
 */

/** No JS: no canvas will ever draw the rainbow and nothing sets [data-lp-gl-off],
 *  so the static rings are shown (anim.css hides them until a script decides).
 *  One class more specific than that rule. 2026-10-13. */
const NOSCRIPT_CSS = "<style>.lp-price .lp-price-art .lp-anim-box{visibility:visible}</style>";

export function LpPricing({ sky = false }: { sky?: boolean } = {}) {
  return (
    <section id="pricing" className={`lp-price${sky ? " lp-price--sky" : ""}`} aria-labelledby="lp-price-title">
      {sky ? <span aria-hidden="true" className="lp-price-hill" /> : null}
      <div className="lp-price-frame">
        <h2 id="lp-price-title" className="lp-title-section lp-price-title">
          {OFFER.titleLines[0]}{" "}
          <br />
          {OFFER.titleLines[1]}
        </h2>
        <p className="lp-price-lede">{OFFER.lede}</p>
        <div className="lp-price-ctas">
          <LpFxLink
            href={OFFER.cta.href}
            size="lg"
            className="lp-price-cta lp-btn--demo"
            data-analytics-id="call_pricing_card"
          >
            {OFFER.cta.label}
          </LpFxLink>
        </div>
        {/* a text link, not a pill: Book a demo stays the block's one button */}
        <p className="lp-price-more">
          <a className="lp-textlink" href={OFFER.details.href}>
            {OFFER.details.label}
            <span aria-hidden="true"> →</span>
          </a>
        </p>
      </div>
      {/* Animated pancakes group: 1654×1039 canvas where the old composite img
          sat (top -0.66px, centered); the 2622×1039 container's left offset
          within it is -272px (see anim.css .lp-anim-box--pricing). */}
      {/* NOTE: no opaque backing may live in this canvas — the art overlaps
          the footer by design (arcs sweep over its black), so anything
          opaque here covers the footer's logo (learned 2026-09-01: a black
          "floor" div blanked the Pancake logo). The wrapper's cream disc
          (pricing.css, 2026-10-13) stays above the section's bottom edge
          and under the rings' ink. */}
      <div className="lp-price-art" aria-hidden="true">
        <div className="lp-anim-canvas lp-anim-canvas--pricing">
          <LpPancakes variant="pricing" />
        </div>
        {/* desktop rotation on one WebGL canvas (LpRainbowGL.tsx); the DOM
            rings above stay as the static fallback */}
        <LpRainbowGL variant="pricing" />
        <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} />
      </div>
    </section>
  );
}
