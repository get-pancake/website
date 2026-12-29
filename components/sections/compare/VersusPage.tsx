import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { IconType } from "react-icons";
import { LuCheck } from "react-icons/lu";

import { CompareFaq, CompareHero, CompareTable, type CompareQuestion, type PancakeCell } from "@/components/sections/compare/CompareBlocks";
import { COMPARE_HUB, COMPARE_META, COMPARE_TOOL } from "@/components/sections/compare/compare-copy";
import { COMPARE_PATH, compareEntry, compareName, comparePath, compareSiblings } from "@/components/sections/compare/compare-data";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { BlockHead, Rows, type Row } from "@/components/sections/warehouse/Rows";
import { SOURCES, SourceMark, type SourceId } from "@/components/sections/warehouse/Source";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "@/app/_styles/verticals.css";
import "@/app/_styles/guide-claude.css";
import "@/components/sections/comparison/comparison.css";
import "./one-warehouse.css";
import "./versus.css";

/**
 * One tool beside Pancake: one question and what each one answers it with, three reasons, the table, the
 * questions, the sources. The top, the table and the questions are those of Build vs. buy (CompareBlocks.tsx),
 * what is the same on every page is in compare-copy.ts and versus-copy.ts.
 *
 * What is said of the other tool comes from its own pages, listed under the questions, and stays true. The
 * pages argue for Pancake (founder, 2026-11-17: "la comparaison doit donner envie de préférer pancake"): a
 * row or a question where Pancake has no answer stays off the page.
 */

/** When the pages last changed (JSON-LD). */
const MODIFIED = "2026-12-25";
/** When every tool's own pages were last read, prices included. Move it only after reading them all again: by 2027-03-24. */
const FACTS_REVIEWED = "December 24, 2026";

/** One thing an answer rests on, and where it is read: a tool, or a part of the other product by its own name. */
export type Part = { fact: string } & ({ from: SourceId } | { by: string; icon: IconType });
/** `line`: where it starts. `status`: the same word after each part. */
type Answer = { line?: string; status?: string; result: string };

export type VersusConfig = {
  slug: string;
  /** the tool, as Build vs. buy lists it */
  competitor: string;
  /** what is compared, when it is one product of the tool ("Clay Audiences") */
  product?: string;
  title: string;
  description: string;
  /** what the tool does, then what Pancake does */
  h1: readonly [string, string];
  lede: string;
  question: {
    h2: string;
    line: string;
    asks: string;
    question: string;
    /** what Pancake reads */
    parts: readonly Part[];
    /** `parts`: what the tool has instead. Left out: the same */
    theirs: Answer & { parts?: readonly Part[] };
    ours: Answer;
  };
  reasons: readonly Pick<Row, "title" | "line" | "picture">[];
  rows: readonly { feature: string; theirs: string; pancake: PancakeCell }[];
  faq: readonly CompareQuestion[];
  /** the tool's own pages, where its facts are from */
  sources: readonly { href: string; label: string }[];
  /** the day this tool's own pages were read, when it is not FACTS_REVIEWED */
  reviewed?: string;
  /** JSON-LD dateModified, when the page is newer than MODIFIED */
  modified?: string;
  /** related articles, linked under the questions */
  related?: readonly { href: string; label: string }[];
};

/** Status-bar zone matches the landing cream (the Dynamic Island fix every main.lp page carries). */
export const versusViewport: Viewport = { themeColor: "#fbf6f1" };

/** The share card is the site's (lib/social-meta.ts), as on every comparison page. */
export const versusMetadata = ({ slug, title, description }: VersusConfig): Metadata => ({
  title,
  description,
  alternates: { canonical: `${SITE_ORIGIN}/${slug}` },
  ...social({ path: `/${slug}`, title, description }),
});

const GROUNDS = ["yellow", "pink", "blue"] as const;

export function VersusPage({ config }: { config: VersusConfig }) {
  const { slug, competitor, product = competitor, h1, lede, question, reasons, rows, faq, sources, related } = config;
  const reviewed = config.reviewed ?? FACTS_REVIEWED;
  const entry = compareEntry(slug);
  // the pages are static, so this fails the build
  if (entry?.competitor !== competitor) throw new Error(`/${slug}: add "${competitor}" to components/sections/compare/compare-data.ts, so /compare lists it.`);
  const name = compareName(entry);
  const { parts, theirs, ours } = question;
  return (
    <main className="lp lp-vx lp-wide lp-guide lp-cmp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd(config, name)) }} />
      {/* --lp-fit for the CTA slivers (iOS cqw-in-trig workaround) */}
      <LpFitVars />
      <LpNav />
      <CompareHero name={name} title={h1} lede={lede} />

      <section className="vx-sec" aria-labelledby="cmp-question-title">
        <div className="vx-col">
          <BlockHead id="cmp-question-title" title={question.h2} line={question.line} />
          <figure className="ow">
            <div className="ow-panel">
              <p className="ow-ask">
                <span>{question.asks}</span>
                <q>{question.question}</q>
              </p>
              <div className="ow-sides vs-sides">
                <Side name={product} parts={parts} {...theirs} />
                <Side name="Pancake" parts={parts} {...ours} ours />
              </div>
            </div>
          </figure>
        </div>
      </section>

      <Rows rows={reasons.map((reason, i) => ({ id: `cmp-reason-${i + 1}`, ground: GROUNDS[i % GROUNDS.length], ...reason }))} />
      <CompareTable
        title={COMPARE_TOOL.table}
        others={[product]}
        rows={rows.map(({ feature, theirs: text, pancake }) => ({ feature, others: [text], pancake }))}
      />
      <CompareFaq title={COMPARE_TOOL.faq(competitor)} items={faq}>
        <div className="cmp-links">
          <p>
            More comparisons:{" "}
            <Links to={[...compareSiblings(slug).map((c) => ({ href: comparePath(c), label: compareName(c) })), { href: COMPARE_PATH, label: COMPARE_HUB.name }]} />
          </p>
          {related?.length ? (
            <p>
              Related reading: <Links to={related} />
            </p>
          ) : null}
          <p>
            Sources: <Links to={sources} />. Reviewed {reviewed.replaceAll(" ", "\u00a0")}.
          </p>
        </div>
      </CompareFaq>

      <LpCta
        title={COMPARE_TOOL.closing.title(competitor)}
        body={COMPARE_TOOL.closing.body}
        buttons={
          <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_compare_final">
            {COMPARE_HUB.demo}
          </LpFxLink>
        }
      />
      <LpFooter />
    </main>
  );
}

function Side({ name, line, parts, status, result, ours }: Answer & { name: string; parts: readonly Part[]; ours?: boolean }) {
  return (
    <div className="ow-side vs-side" data-warehouse={ours ? "" : undefined}>
      <h3 className="lp-display">{name}</h3>
      {line ? <p className="vs-line">{line}</p> : null}
      <ul>
        {parts.map((part) => (
          <li key={part.fact}>
            {"from" in part ? (
              <SourceMark from={part.from} named />
            ) : (
              <span className="hs-mark">
                <part.icon aria-hidden focusable="false" />
              </span>
            )}
            <span className="vs-fact">
              {part.fact}
              <small>{"from" in part ? SOURCES[part.from].name : part.by}</small>
            </span>
            {status ? (
              <span className="vs-status">
                {ours ? <LuCheck size={16} aria-hidden /> : null}
                {status}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="ow-result">{result}</p>
    </div>
  );
}

function Links({ to }: { to: readonly { href: string; label: string }[] }) {
  return to.map(({ href, label }, i) => (
    <span key={href}>
      {i > 0 ? ", " : ""}
      {href.startsWith("/") ? (
        <Link href={href}>{label}</Link>
      ) : (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      )}
    </span>
  ));
}

/** One @graph: WebPage + BreadcrumbList (Pancake > Build vs. buy > this page) + FAQPage. Organization and
    WebSite come from the root layout; the WebSite reference keeps name + url for parsers that don't resolve @id. */
function jsonLd({ slug, competitor, description, faq, modified }: VersusConfig, name: string) {
  const url = `${SITE_ORIGIN}/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        name,
        url,
        description,
        inLanguage: "en-US",
        dateModified: modified ?? MODIFIED,
        isPartOf: { "@type": "WebSite", "@id": `${SITE_ORIGIN}/#website`, name: "Pancake", url: SITE_ORIGIN },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        author: { "@type": "Person", name: "François de Fitte" },
        about: [
          { "@type": "Thing", name: competitor },
          { "@type": "Thing", name: "Pancake" },
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: COMPARE_META.crumbs.home, item: SITE_ORIGIN },
          { "@type": "ListItem", position: 2, name: COMPARE_META.crumbs.page, item: `${SITE_ORIGIN}${COMPARE_PATH}` },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        isPartOf: { "@id": `${url}#webpage` },
        mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
}
