import { CompareFaq, CompareHero, CompareTable } from "@/components/sections/compare/CompareBlocks";
import { CompareHubGrid } from "@/components/sections/compare/CompareHubGrid";
import { OneWarehouse } from "@/components/sections/compare/OneWarehouse";
import { COMPARE_CLOSING, COMPARE_CONNECTORS, COMPARE_FAQ, COMPARE_HUB, COMPARE_ROWS, COMPARE_TABLE } from "@/components/sections/compare/compare-copy";
import { compareJsonLd } from "@/components/sections/compare/compare-jsonld";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { BlockHead, Rows } from "@/components/sections/warehouse/Rows";
import { serializeJsonLd } from "@/lib/json-ld";

/** the address its links have had since it was published */
const TABLE_ID = "side-by-side";

/**
 * Build vs. buy: Claude with one connector per tool, a database of your own, the three side by side, the
 * questions, then the list of tools. The top, the table and the questions are those of the page of each tool
 * (CompareBlocks.tsx), the other blocks are warehouse/Rows.tsx.
 */
export function ComparePage() {
  return (
    <main className="lp lp-vx lp-wide lp-guide lp-cmp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(compareJsonLd()) }} />
      {/* --lp-fit for the CTA slivers (iOS cqw-in-trig workaround) */}
      <LpFitVars />
      <LpNav />
      <CompareHero name={COMPARE_HUB.name} title={COMPARE_HUB.h1} lede={COMPARE_HUB.lede} tableId={TABLE_ID} />
      <section className="vx-sec" aria-labelledby="cmp-connectors-title">
        <div className="vx-col">
          <BlockHead id="cmp-connectors-title" title={COMPARE_CONNECTORS.h2} line={COMPARE_CONNECTORS.line} />
          <OneWarehouse ai="Claude" />
        </div>
      </section>
      <Rows rows={COMPARE_ROWS} />
      <CompareTable id={TABLE_ID} title={COMPARE_TABLE.h2} others={COMPARE_TABLE.others} rows={COMPARE_TABLE.rows} />
      <CompareFaq title={COMPARE_FAQ.h2} items={COMPARE_FAQ.items} />
      <CompareHubGrid />
      <LpCta title={COMPARE_CLOSING.title} body={COMPARE_CLOSING.body} />
      <LpFooter />
    </main>
  );
}
