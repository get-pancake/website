import { COMPARE_PATH } from "@/components/sections/compare/compare-data";
import { FxPillLink } from "@/components/sections/landing/FxPill";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { pricingClose as c } from "@/lib/copy";

/**
 * /pricing — the closing band: the page's CTA again (same analytics id as the
 * card), and the way to the comparison pages. The page used to end on its last
 * answer. 2026-12-01 (founders): new customers start with a demo, so the band
 * closes on Book a demo alone; it named the trial and paired Start free (on the
 * level picked in the card) with Talk to sales until then.
 * Copy: `pricingClose` in lib/copy.ts.
 */
export function PricingClose() {
  return (
    <section className="lv2s lv2s--brand lv2-close" aria-labelledby="lv2-close-title">
      <div className="lv2-container lv2-close-row">
        <div className="lv2-close-copy">
          <h2 id="lv2-close-title" className="lv2-section-title">
            {c.title}
          </h2>
          <p className="lv2-section-lede">{c.body}</p>
        </div>
        <div className="lv2-close-actions">
          <div className="lv2-button-group">
            <FxPillLink href={DEMO_PAGE_PATH} data-analytics-id="call_pricing_page">
              Book a demo
            </FxPillLink>
          </div>
          <p className="lv2-close-more">
            <a href={COMPARE_PATH}>
              {c.compare}
              <span aria-hidden="true"> →</span>
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
