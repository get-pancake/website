import Link from "next/link";

import { COMPARE_HUB } from "@/components/sections/compare/compare-copy";
import { HeroArt } from "@/components/sections/guide-claude/GuidePage";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { vxNoWidow } from "@/components/sections/verticals/vx-text";
import { BlockHead } from "@/components/sections/warehouse/Rows";
import { DEMO_PAGE_PATH } from "@/lib/booking";

/**
 * What Build vs. buy (ComparePage.tsx) and the page of each tool (VersusPage.tsx) have in common: the top, the
 * table and the questions. The styles are comparison/comparison.css (.lp-cmp).
 */

/** the address of the table on the page of each tool, since the first one. Build vs. buy has its own. */
const TABLE_ID = "vvp-compare";

/** The page's name over its title, one sentence, two buttons and the site's own scene. A title in several sentences gives each one its line. */
export function CompareHero({ name, title, lede, tableId = TABLE_ID }: { name: string; title: string | readonly string[]; lede: string; tableId?: string }) {
  return (
    <section id="main-content" tabIndex={-1} className="vx-hero gd-hero gd-hero--art" aria-labelledby="cmp-title">
      <div className="vx-col">
        <div className="gd-hero__text">
          <h1 id="cmp-title" className="vx-hero__h1">
            <span className="vx-badge vx-badge--hero" data-tone="brand">
              {name}
            </span>
            <span className="vx-sr">: </span>
            <span className="vx-hero__title">{typeof title === "string" ? title : title.map((sentence) => <span key={sentence}>{sentence} </span>)}</span>
          </h1>
          <p className="vx-hero__lede">{vxNoWidow(lede)}</p>
          <div className="lp-hero-btns vx-hero__btns cmp-btns">
            <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_compare_hero">
              {COMPARE_HUB.demo}
            </LpFxLink>
            <LpFxLink href={`#${tableId}`} className="lp-btn--tinted lp-btn--demo">
              {COMPARE_HUB.table}
            </LpFxLink>
          </div>
        </div>
        <HeroArt still="base" />
      </div>
    </section>
  );
}

/** Pancake's side of a row, with a link where one helps (the price). */
export type PancakeCell = { text: string; link?: { href: string; label: string } };
export type CompareRow = { feature: string; others: readonly string[]; pancake: PancakeCell };

/** Pancake's column is the last one. On phones a row's name goes over its values, which stay side by side. */
export function CompareTable({ title, others, rows, id = TABLE_ID }: { title: string; others: readonly string[]; rows: readonly CompareRow[]; id?: string }) {
  return (
    <section id={id} className="vx-sec cmp-table-sec" aria-labelledby="cmp-table-title">
      <div className="vx-col">
        <BlockHead id="cmp-table-title" title={title} />
        <div className="cmp-table-wrap" data-others={others.length}>
          <table className="cmp-table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="vx-sr">What you need</span>
                </th>
                {[...others, "Pancake"].map((name) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row">{row.feature}</th>
                  {row.others.map((text, i) => (
                    <td key={others[i]}>{text}</td>
                  ))}
                  <td>
                    {row.pancake.text}
                    {row.pancake.link ? (
                      <>
                        {" "}
                        <Link className="lp-textlink" href={row.pancake.link.href}>
                          {row.pancake.link.label}
                        </Link>
                      </>
                    ) : null}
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

export type CompareQuestion = { q: string; a: string };

/** `children`: what goes under the questions */
export function CompareFaq({ title, items, children }: { title: string; items: readonly CompareQuestion[]; children?: React.ReactNode }) {
  return (
    <section className="vx-sec vx-faq-sec" aria-labelledby="cmp-faq-title">
      <div className="vx-col">
        <BlockHead id="cmp-faq-title" title={title} />
        <div className="vx-faq">
          {items.map(({ q, a }) => (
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
        {children}
      </div>
    </section>
  );
}
