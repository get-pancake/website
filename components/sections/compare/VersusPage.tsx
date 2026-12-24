import Link from "next/link";
import { LuCheck } from "react-icons/lu";

import { COMPARE_LINKS } from "@/components/sections/compare/compare-copy";
import { COMPARE_PATH, compareName, comparePath, compareSiblings } from "@/components/sections/compare/compare-data";
import { comparisonJsonLd, hubEntry, type ComparisonRow } from "@/components/sections/comparison/GtmComparisonPage";
import { HeroArt } from "@/components/sections/guide-claude/GuidePage";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { vxNoWidow } from "@/components/sections/verticals/vx-text";
import { BlockHead, Rows, type Row } from "@/components/sections/warehouse/Rows";
import { SOURCES, SourceMark, type SourceId } from "@/components/sections/warehouse/Source";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { serializeJsonLd } from "@/lib/json-ld";
import "@/app/_styles/landing-v3.css";
import "@/app/_styles/verticals.css";
import "@/app/_styles/guide-claude.css";
import "@/app/_styles/search-landing.css";
import "@/components/sections/comparison/comparison.css";
import "@/app/compare/compare.css";
import "./one-warehouse.css";
import "./versus.css";

/**
 * One tool beside Pancake, with the blocks of Build vs. buy (ComparePage.tsx): what each one is for, one
 * question that takes several tools, three reasons, the table, the questions, the sources. What is said of
 * the other tool comes from its own site, on the date under the sources.
 */
export type VersusConfig = {
  slug: string;
  /** the tool, as /compare lists it */
  competitor: string;
  /** what is compared, when it is one product of the tool ("Clay Audiences") */
  product: string;
  h1: string;
  lede: string;
  description: string;
  modified: string;
  question: {
    h2: string;
    line: string;
    asks: string;
    question: string;
    /** each part of the question, and the tool that has the answer */
    parts: readonly { fact: string; from: SourceId }[];
    theirs: { status: string; result: string };
    ours: { status: string; result: string };
  };
  reasons: readonly Row[];
  table: { h2: string; rows: readonly ComparisonRow[] };
  faq: { h2: string; items: readonly { q: string; a: string }[] };
  sources: readonly { href: string; label: string }[];
  factsReviewed: string;
  closing: { title: string; body: string };
};

export function VersusPage({ config }: { config: VersusConfig }) {
  const { slug, competitor, product, h1, lede, description, modified, question, reasons, table, faq, sources, factsReviewed, closing } = config;
  const entry = hubEntry({ slug, competitor, heroLede: h1 });
  const more = compareSiblings(slug);
  return (
    <main className="lp lp-vx lp-wide lp-guide lp-search lp-cmp lp-vx-compare">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(comparisonJsonLd({ slug, competitor, description, modified, faqs: faq.items })) }}
      />
      <LpFitVars />
      <LpNav />
      <section id="main-content" tabIndex={-1} className="vx-hero gd-hero gd-hero--art" aria-labelledby="cmp-title">
        <div className="vx-col">
          <div className="gd-hero__text">
            <h1 id="cmp-title" className="vx-hero__h1">
              <span className="vx-badge vx-badge--hero" data-tone="brand">
                {compareName(entry)}
              </span>
              <span className="vx-sr">: </span>
              <span className="vx-hero__title">{h1}</span>
            </h1>
            <p className="vx-hero__lede">{vxNoWidow(lede)}</p>
            <div className="lp-hero-btns vx-hero__btns sl-hero__btns">
              <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_compare_hero">
                Book a demo
              </LpFxLink>
              <LpFxLink href="#vvp-compare" className="lp-btn--tinted lp-btn--demo">
                Side by side
              </LpFxLink>
            </div>
          </div>
          <HeroArt still="base" />
        </div>
      </section>

      <section className="vx-sec" aria-labelledby="cmp-question-title">
        <div className="vx-col">
          <BlockHead id="cmp-question-title" title={question.h2} line={question.line} />
          <figure className="ow">
            <div className="ow-panel">
              <p className="ow-ask">
                <span>{question.asks}</span>
                <q>{question.question}</q>
              </p>
              <div className="ow-sides">
                <Side name={product} parts={question.parts} {...question.theirs} />
                <Side name="Pancake" parts={question.parts} {...question.ours} ours />
              </div>
            </div>
          </figure>
        </div>
      </section>

      <Rows rows={reasons} />

      {/* the id keeps the old links to the table (#vvp-compare) working */}
      <section id="vvp-compare" className="vx-sec cmp-table-sec" aria-labelledby="cmp-table-title">
        <div className="vx-col">
          <BlockHead id="cmp-table-title" title={table.h2} />
          <div className="cmp-table-wrap">
            <table className="cmp-table cmp-table--three">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="vx-sr">What you compare</span>
                  </th>
                  <th scope="col">{product}</th>
                  <th scope="col">Pancake</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map(({ feature, competitor: theirs, pancake }) => (
                  <tr key={feature}>
                    <th scope="row">{feature}</th>
                    <td data-label={product}>{theirs.text}</td>
                    <td data-label="Pancake">
                      <span className="cmp-mark">
                        {pancake.link ? null : <LuCheck size={18} aria-hidden className="cmp-mark__icon cmp-mark__icon--yes" />}
                        <span className="cmp-mark__text">
                          {pancake.text}
                          {pancake.link ? (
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

      <section className="vx-sec vx-faq-sec" aria-labelledby="cmp-faq-title">
        <div className="vx-col">
          <BlockHead id="cmp-faq-title" title={faq.h2} />
          <div className="vx-faq">
            {faq.items.map(({ q, a }) => (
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
          <div className="cmp-links vs-links">
            <p>
              {COMPARE_LINKS.more} include{" "}
              {more.map((c) => (
                <span key={c.slug}>
                  <Link href={comparePath(c)}>{compareName(c)}</Link>,{" "}
                </span>
              ))}
              or <Link href={COMPARE_PATH}>{COMPARE_LINKS.moreAll}</Link>.
            </p>
            <p>
              Sources:{" "}
              {sources.map((source, i) => (
                <span key={source.href}>
                  {i > 0 ? ", " : ""}
                  <a href={source.href} target="_blank" rel="noopener noreferrer">
                    {source.label}
                  </a>
                </span>
              ))}
              . Reviewed {factsReviewed}.
            </p>
          </div>
        </div>
      </section>

      <LpCta title={closing.title} body={closing.body} />
      <LpFooter />
    </main>
  );
}

function Side({ name, parts, status, result, ours }: { name: string; parts: VersusConfig["question"]["parts"]; status: string; result: string; ours?: boolean }) {
  return (
    <div className="ow-side vs-side" data-warehouse={ours ? "" : undefined}>
      <h3 className="lp-display">{name}</h3>
      <ul>
        {parts.map(({ fact, from }) => (
          <li key={from}>
            <SourceMark from={from} named />
            <span className="vs-fact">
              {fact}
              <small>{SOURCES[from].name}</small>
            </span>
            <span className="vs-status">
              {ours ? <LuCheck size={16} aria-hidden /> : null}
              {status}
            </span>
          </li>
        ))}
      </ul>
      <p className="ow-result">{result}</p>
    </div>
  );
}
