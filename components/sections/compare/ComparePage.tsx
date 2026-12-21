import Link from "next/link";
import { LuCheck } from "react-icons/lu";

import { CompareHubGrid } from "@/components/sections/compare/CompareHubGrid";
import { OneWarehouse } from "@/components/sections/compare/OneWarehouse";
import { COMPARE_CLOSING, COMPARE_CONNECTORS, COMPARE_FAQ, COMPARE_HUB, COMPARE_ROWS, COMPARE_TABLE } from "@/components/sections/compare/compare-copy";
import { compareJsonLd } from "@/components/sections/compare/compare-jsonld";
import { HeroArt } from "@/components/sections/guide-claude/GuidePage";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { vxNoWidow } from "@/components/sections/verticals/vx-text";
import { BlockHead, Rows } from "@/components/sections/warehouse/Rows";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { serializeJsonLd } from "@/lib/json-ld";

/**
 * Build vs. buy: Claude with one connector per tool, a database of your own, the three side by side, the
 * questions, then the list of tools. The blocks are warehouse/Rows.tsx, the table and the hero those of
 * the comparison pages (.lp-cmp, GtmComparisonPage.tsx).
 */
export function ComparePage() {
  return (
    <main className="lp lp-vx lp-wide lp-guide lp-search lp-cmp lp-vx-compare">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(compareJsonLd()) }} />
      {/* --lp-fit for the CTA slivers (iOS cqw-in-trig workaround) */}
      <LpFitVars />
      <LpNav />
      <section id="main-content" tabIndex={-1} className="vx-hero gd-hero gd-hero--art" aria-labelledby="cmp-title">
        <div className="vx-col">
          <div className="gd-hero__text">
            <h1 id="cmp-title" className="vx-hero__h1">
              <span className="vx-badge vx-badge--hero" data-tone="brand">
                {COMPARE_HUB.name}
              </span>
              <span className="vx-sr">: </span>
              <span className="vx-hero__title">{COMPARE_HUB.h1}</span>
            </h1>
            <p className="vx-hero__lede">{vxNoWidow(COMPARE_HUB.lede)}</p>
            <div className="lp-hero-btns vx-hero__btns sl-hero__btns">
              <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_compare_hero">
                {COMPARE_HUB.demo}
              </LpFxLink>
              <LpFxLink href="#side-by-side" className="lp-btn--tinted lp-btn--demo">
                {COMPARE_HUB.table}
              </LpFxLink>
            </div>
          </div>
          <HeroArt still="base" />
        </div>
      </section>

      <section className="vx-sec" aria-labelledby="cmp-connectors-title">
        <div className="vx-col">
          <BlockHead id="cmp-connectors-title" title={COMPARE_CONNECTORS.h2} line={COMPARE_CONNECTORS.line} />
          <OneWarehouse ai="Claude" />
        </div>
      </section>
      <Rows rows={COMPARE_ROWS} />
      <Table />
      <Faq />
      <CompareHubGrid />
      <LpCta title={COMPARE_CLOSING.title} body={COMPARE_CLOSING.body} />
      <LpFooter />
    </main>
  );
}

function Table() {
  const { h2, columns, rows } = COMPARE_TABLE;
  return (
    <section id="side-by-side" className="vx-sec cmp-table-sec" aria-labelledby="cmp-table-title">
      <div className="vx-col">
        <BlockHead id="cmp-table-title" title={h2} />
        <div className="cmp-table-wrap">
          <table className="cmp-table cmp-table--three">
            <thead>
              <tr>
                <th scope="col">
                  <span className="vx-sr">What you need</span>
                </th>
                {columns.map((name) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ feature, cells: [connectors, own, pancake] }) => (
                <tr key={feature}>
                  <th scope="row">{feature}</th>
                  <td data-label={columns[0]}>{connectors}</td>
                  <td data-label={columns[1]}>{own}</td>
                  <td data-label={columns[2]}>
                    <span className="cmp-mark">
                      {"link" in pancake ? null : <LuCheck size={18} aria-hidden className="cmp-mark__icon cmp-mark__icon--yes" />}
                      <span className="cmp-mark__text">
                        {pancake.text}
                        {"link" in pancake && pancake.link ? (
                          <>
                            {" "}
                            <Link className="lp-textlink" href={pancake.link.href}>
                              {pancake.link.label}
                            </Link>
                          </>
                        ) : null}
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="vx-sec vx-faq-sec" aria-labelledby="cmp-faq-title">
      <div className="vx-col">
        <BlockHead id="cmp-faq-title" title={COMPARE_FAQ.h2} />
        <div className="vx-faq">
          {COMPARE_FAQ.items.map(({ q, a }) => (
            <details key={q} className="vx-qa">
              <summary>
                <span className="vx-qa__q">{vxNoWidow(q, 16)}</span>
                <svg className="vx-qa__icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
                  <path d="M10 3.5v13M3.5 10h13" />
                </svg>
              </summary>
              <p className="vx-qa__a">{vxNoWidow(a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
