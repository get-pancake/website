import { LpPancakes } from "@/components/sections/landing-v3/LpPancakes";
import { LpRainbowGL } from "@/components/sections/landing-v3/LpRainbowGL";

/** No JS: no canvas will ever draw the rainbow, so the static rings are shown (anim.css hides them
 *  until a script decides). One class more specific than that rule, as in LpCta. */
const NOSCRIPT_CSS = "<style>.lp-wave .lp-anim-canvas .lp-anim-box{visibility:visible}</style>";

/**
 * The rainbow, upside down, between the last card of a page and the footer: the page's cream above
 * it, the footer's black under it (footer.css). The hero's rings turn in it, slowly, on one canvas
 * (LpRainbowGL). The page needs LpFitVars, which gives the drawing its scale.
 *
 * It goes right after an LpCta and right before the LpFooter: the card keeps the room above it.
 */
export function LpWave() {
  return (
    <div aria-hidden="true" className="lp-wave">
      <div className="lp-anim-canvas lp-anim-canvas--wave">
        <LpPancakes variant="wave" />
      </div>
      <LpRainbowGL variant="wave" />
      <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} />
    </div>
  );
}
