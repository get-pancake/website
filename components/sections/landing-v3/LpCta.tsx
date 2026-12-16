import { Fragment, type ReactNode } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpPancakes } from "@/components/sections/landing-v3/LpPancakes";
import { LpRainbowGL } from "@/components/sections/landing-v3/LpRainbowGL";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { CLOSING } from "@/lib/offer";

/**
 * Landing v3 — Section 7: CTA "Try Pancake now" (Figma node 4389:4492).
 * Cream 1296px card with two animated rainbow slivers hugging the card edges
 * behind a centered 464px text column. Each sliver div sits exactly where the
 * old pre-clipped composite <img> did (left 560×432 @ card x0 / right 529×432
 * @ right:0 == x767 at the 1296 width); inside, the 1478×2622 rotated group
 * container sits at the group's card offset: right (0, -1019), left
 * (-918, -1019) — sliver-relative. The card's overflow clip crops the rest.
 *
 * Optional `title` / `body` (the /for pages, spec §2.9): omitted, the card
 * renders the site's closing words (CLOSING, lib/offer.ts: no price, since
 * 2026-12-15 the offer is a quote). A vertical passes its own one-line title
 * (≤464px at 48px).
 *
 * Optional `buttons` / `note` (/guides/claude, 2026-10-06): a page may swap
 * the CTA pair for its own buttons and add one small line under them; its
 * body may be one sentence instead of two lines.
 *
 * 2026-12-01 (founders): new customers start with a demo, so the card's one
 * button is Book a demo and the default title no longer says "Try Pancake
 * now" (it was the Figma's).
 *
 * Optional `level` / `id` (/pricing, 2026-12-15): the card opens the page there, so its title is
 * the page's h1 and the section is the skip link's target.
 */

/* One span per sentence, the text and its spaces unchanged. On phones each is
   an inline-block (cta.css, the ≤767 block): a line too long for the card
   breaks between two sentences, not one word before the end of the first
   ("…It builds the / Play." at 402). */
const sentences = (line: string) =>
  (line.match(/\S.*?(?:[.!?](?=\s|$)|$)/g) ?? [line]).map((sentence, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      <span className="lp-cta__s">{sentence}</span>
    </Fragment>
  ));

/* No JS: no canvas will ever draw the two rainbows and nothing sets
   [data-lp-gl-off], so the static rings are shown (anim.css hides them until a
   script decides). One class more specific than that rule. 2026-10-13. */
const NOSCRIPT_CSS = "<style>.lp-cta__card .lp-cta__art .lp-anim-box{visibility:visible}</style>";

export function LpCta({
  title = CLOSING.title,
  body = CLOSING.body,
  buttons,
  note,
  setup,
  sky = false,
  level: Heading = "h2",
  id,
}: {
  title?: ReactNode;
  body?: readonly [string, string] | string;
  buttons?: ReactNode;
  /** the line under the buttons. Left out: the demo request line. `null`: no line at all (the
      demo page says how a request is handled). */
  note?: string | null;
  /** one row under the buttons */
  setup?: ReactNode;
  /** homepage only (V2 4911:739 "Transition from previous section", owner blue-band): the
      blue sky of the deep dive ending on a cream hill, two clouds around the card, and the
      card's r24. Off (the default), every other surface renders exactly as before. */
  sky?: boolean;
  /** the title's rank in the page: "h1" where the card is the page's opening */
  level?: "h1" | "h2";
  id?: string;
} = {}) {
  const card = (
    <div className="lp-cta__card">
      <div aria-hidden="true" className="lp-cta__art lp-cta__art--left">
        <div className="lp-anim-canvas lp-anim-canvas--cta-left">
          <LpPancakes variant="ctaLeft" />
        </div>
        {/* desktop rotation on one WebGL canvas per sliver (LpRainbowGL) */}
        <LpRainbowGL variant="ctaLeft" />
      </div>
      <div aria-hidden="true" className="lp-cta__art lp-cta__art--right">
        <div className="lp-anim-canvas lp-anim-canvas--cta-right">
          <LpPancakes variant="ctaRight" />
        </div>
        <LpRainbowGL variant="ctaRight" />
        {/* inside an art wrapper: out of the card's flex flow */}
        <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} />
      </div>
      <div className="lp-cta__content">
        <div className="lp-cta__text">
          <Heading className="lp-title-card lp-cta__title">{title}</Heading>
          <p className="lp-cta__body">
            {typeof body === "string" ? (
              sentences(body)
            ) : (
              <>
                {sentences(body[0])}
                <br />
                {sentences(body[1])}
              </>
            )}
          </p>
        </div>
        {buttons ? (
          <div className="lp-cta__btns">{buttons}</div>
        ) : (
          <div className="lp-cta__btns">
            {/* A same-tab link to /demo (François, 2026-09-16; it opened the
                Calendly sheet before), keeping the call_final id. 2026-12-01
                (founders): the card's one button, as in the hero; Start free
                is gone for now. */}
            <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_final">
              Book a demo
            </LpFxLink>
          </div>
        )}
        {setup}
        {note === null ? null : note ? <p className="lp-cta__note">{note}</p> : <p className="lp-cta__note">Tell us about your team. We review demo requests before sharing a booking link.</p>}
      </div>
    </div>
  );
  if (!sky) {
    return (
      <section id={id} tabIndex={id ? -1 : undefined} className="lp-cta">
        {card}
      </section>
    );
  }
  /* DOM order = paint order: cloud B sits behind the card's right edge, cloud A over its
     top-left corner (Figma 4939:3972 / 4939:3456). Phones show A only, over the card's
     top-right corner (mobile artboard 5061:702). Both drift on scroll (LpSkyParallax,
     mounted by LpDive, finds them by class; sky.css holds their depths). */
  return (
    <section className="lp-cta lp-cta--sky">
      <div className="lp-cta__frame">
        <span aria-hidden="true" className="lp-sky-cloud lp-sky-cloud--b" />
        {card}
        <span aria-hidden="true" className="lp-sky-cloud lp-sky-cloud--a" />
      </div>
    </section>
  );
}
