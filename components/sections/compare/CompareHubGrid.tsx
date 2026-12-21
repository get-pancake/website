import { COMPARE_TOOLS } from "@/components/sections/compare/compare-copy";
import { compareGroups, comparePath } from "@/components/sections/compare/compare-data";
import { BlockHead } from "@/components/sections/warehouse/Rows";

/** /compare: a link to each comparison page. What each one says is on the page itself. */
export function CompareHubGrid() {
  return (
    <section className="vx-sec" aria-labelledby="cmp-tools-title">
      <div className="vx-col">
        <BlockHead id="cmp-tools-title" title={COMPARE_TOOLS.h2} />
        <ul className="cmp-tools">
          {compareGroups().flatMap(({ items }) =>
            items.map((tool) => (
              <li key={tool.slug}>
                <a href={comparePath(tool)}>
                  {tool.competitor}
                  <span className="vx-sr"> and Pancake</span>
                </a>
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
