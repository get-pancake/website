import type { Metadata, Viewport } from "next";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { groupsOfUseCases, USE_CASE_PAGES, USE_CASES_PATH, hrefOf, titleOf } from "@/components/sections/warehouse/use-cases/data";
import { Tiles } from "@/components/sections/warehouse/use-cases/Tiles";
import { Shell } from "@/components/sections/warehouse/use-cases/UseCasePage";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "@/components/sections/warehouse/scheme.css";
import "@/components/sections/warehouse/use-cases/pages.css";

/** /use-cases: the nine use cases, by the way a company sells. */
const URL = `${SITE_ORIGIN}${USE_CASES_PATH}`;
const HEADING = "Nine jobs to hand to your agent";
const LEDE = "Each one starts when something happens at an account, and ends in the tools your team already uses.";
const TITLE = "Use cases | Pancake";
const DESCRIPTION = `${HEADING}. ${LEDE}`;

export const viewport: Viewport = { themeColor: "#fbf6f1" };
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  ...social({ path: USE_CASES_PATH, title: TITLE, description: DESCRIPTION }),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": URL,
  url: URL,
  name: HEADING,
  description: DESCRIPTION,
  inLanguage: "en-US",
  isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: USE_CASE_PAGES.map((page, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: titleOf(page),
      url: `${SITE_ORIGIN}${hrefOf(page)}`,
    })),
  },
};

export default function UseCasesHub() {
  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <section className="uc-top" id="main-content" tabIndex={-1}>
        <h1 className="lp-title-section">{HEADING}</h1>
        <p className="uc-lede">{LEDE}</p>
        <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_hero">
          Book a demo
        </LpFxLink>
      </section>
      {groupsOfUseCases().map(({ id, name, line, pages }) => (
        <section key={id} className="uc-group" aria-labelledby={`uc-group-${id}`}>
          <h2 id={`uc-group-${id}`}>{name}</h2>
          <p>{line}</p>
          <Tiles pages={pages} />
        </section>
      ))}
    </Shell>
  );
}
