import type { Viewport } from "next";
import Link from "next/link";

import { CompareFaq, CompareHero, CompareTable, type CompareQuestion, type PancakeCell } from "@/components/sections/compare/CompareBlocks";
import { COMPARE_HUB, COMPARE_META, COMPARE_TOOL } from "@/components/sections/compare/compare-copy";
import {
  COMPARE_PATH,
  compareEntry,
  compareName,
  comparePath,
  compareSiblings,
} from "@/components/sections/compare/compare-data";
import { LpAnimFreeze } from "@/components/sections/landing-v3/LpAnimFreeze";
import { LpBento } from "@/components/sections/landing-v3/LpBento";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpMarquee } from "@/components/sections/landing-v3/LpMarquee";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { vxNoWidow } from "@/components/sections/verticals/vx-text";
import { BlockHead, Rows } from "@/components/sections/warehouse/Rows";
import { PRODUCT_PATH } from "@/components/sections/warehouse/product/words";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import "@/app/_styles/landing-v3.css";
import "@/app/_styles/verticals.css";
import "@/app/_styles/guide-claude.css";
import "./comparison.css";

// Two different dates, kept apart on purpose:
// - PAGE_MODIFIED: when Pancake's side of these pages last changed (JSON-LD dateModified).
//   2026-12-24: the pages take the blocks of Build vs. buy, and Pancake's side says the warehouse only,
//   in the words of pancake-side.ts. The facts about the other tools did not change.
// - FACTS_REVIEWED: when the competitor facts (features, prices) were last checked.
//   Shown under Sources. Move it only after re-checking every competitor's public pages.
//   REMINDER: re-check by 2027-01-05 (90 days), then move this date again.
// A page written after that review carries its own date in its config (`factsReviewed`), so it never claims
// a review it did not get. Drop a page's own date once a full review moves the constant past it.
//
// The pages argue for Pancake (founder, 2026-11-17: "la comparaison doit donner envie de préférer
// pancake"): a row or a question where Pancake has no answer stays off the page.
const PAGE_MODIFIED = "2026-12-24";
const FACTS_REVIEWED = "October 7, 2026";

/** Status-bar zone matches the landing cream (the Dynamic Island fix every main.lp page carries). */
export const comparisonViewport: Viewport = { themeColor: "#fbf6f1" };

export type GtmComparisonConfig = {
  slug: string;
  competitor: string;
  title: string;
  /** the sentence under the title, the same as the page's description */
  lede: string;
  /** three cards (pancake-side.ts `fitsOf`), Pancake's last */
  fits: readonly { title: string; body: string }[];
  /** `tool`: read on the tool's own pages, listed in `sources`. `pancake`: from pancake-side.ts */
  rows: readonly { feature: string; tool: string; pancake: PancakeCell }[];
  faqs: readonly CompareQuestion[];
  /** what to read next, before the product page */
  related: readonly { href: string; label: string }[];
  sources: readonly { href: string; label: string }[];
  /** The date under Sources ("November 10, 2026"), for a page checked after FACTS_REVIEWED. */
  factsReviewed?: string;
};

/** Every page has its place on /compare: one that is missing there fails the build (the pages are static). */
function hubEntry({ slug, competitor }: GtmComparisonConfig) {
  const entry = compareEntry(slug);
  if (entry?.competitor !== competitor) throw new Error(`/${slug}: add "${competitor}" to components/sections/compare/compare-data.ts, so /compare lists it.`);
  return entry;
}

export function GtmComparisonPage({ config }: { config: GtmComparisonConfig }) {
  const { slug, competitor, title, lede, fits, rows, faqs, related, sources } = config;
  const name = compareName(hubEntry(config));
  // the other pages of this page's group, minus the ones its own "Keep reading" line already links
  const more = compareSiblings(slug)
    .map((c) => ({ href: comparePath(c), label: compareName(c) }))
    .filter(({ href }) => !related.some((link) => link.href === href));
  return (
    <main className="lp lp-vx lp-wide lp-guide lp-cmp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd(config, name)) }} />
      {/* --lp-fit for the CTA slivers (iOS cqw-in-trig workaround) */}
      <LpFitVars />
      {/* frees the logo band's GPU layers off-screen (iPhone OOM guard) */}
      <LpAnimFreeze />
      <LpNav />
      <CompareHero name={name} title={title} lede={lede} />
      <LpMarquee labelled />

      <section className="vx-sec" aria-labelledby="cmp-fits-title">
        <div className="vx-col">
          <BlockHead id="cmp-fits-title" title={COMPARE_TOOL.fits} />
          <ul className="cmp-fits">
            {fits.map((card) => (
              <li key={card.title} className="gd-card">
                <h3 className="gd-card__title lp-display">{card.title}</h3>
                <p className="cmp-fits__body">{vxNoWidow(card.body)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CompareTable
        title={COMPARE_TOOL.table(competitor)}
        others={[competitor]}
        rows={rows.map(({ feature, tool, pancake }) => ({ feature, others: [tool], pancake }))}
      />
      <Rows rows={COMPARE_TOOL.rows} />
      <LpBento slots={["quoteA", "kpiB", "kpiA"]} />

      <CompareFaq title={COMPARE_TOOL.faq} items={faqs}>
        <div className="cmp-links">
          <p>
            Keep reading: <Links to={[...related, { href: PRODUCT_PATH, label: "How Pancake works" }]} />
          </p>
          <p>
            More comparisons: <Links to={[...more, { href: COMPARE_PATH, label: COMPARE_HUB.name }]} />
          </p>
          <p>
            Sources: <Links to={sources} />. Reviewed {config.factsReviewed ?? FACTS_REVIEWED}.
          </p>
        </div>
      </CompareFaq>

      <LpCta
        title={COMPARE_TOOL.closing.title}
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
function jsonLd({ slug, competitor, lede, faqs }: GtmComparisonConfig, name: string) {
  const url = `${SITE_ORIGIN}/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        name,
        url,
        description: lede,
        inLanguage: "en-US",
        dateModified: PAGE_MODIFIED,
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
        mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
}
