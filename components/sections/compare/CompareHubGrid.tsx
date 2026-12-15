import { COMPARE_EXAMPLE, COMPARE_HUB } from "@/components/sections/compare/compare-copy";
import { compareGroups, compareName, comparePath } from "@/components/sections/compare/compare-data";
import { VxArrow } from "@/components/sections/verticals/VxRelated";
import { VxHead } from "@/components/sections/verticals/VxHead";
import { vxNoWidow } from "@/components/sections/verticals/vx-text";

/** The example and the directory use the same card grid. Only the guides are links. */
export function CompareHubGrid() {
  const groups = compareGroups();
  return (
    <section id="main-content" tabIndex={-1} className="vx-sec vx-hub vx-hub-head" aria-labelledby="cmp-title">
      <div className="vx-col">
        <VxHead as="h1" id="cmp-title" eyebrow={COMPARE_HUB.eyebrow} title={COMPARE_HUB.h1} lede={COMPARE_HUB.lede} />
        <div className="vx-hub__groups">
          <div>
            <h2 className="vx-hub__group">{COMPARE_EXAMPLE.title}</h2>
            <ol className="vx-hub-grid">
              {COMPARE_EXAMPLE.steps.map((step) => (
                <li key={step.name}>
                  <div className="vx-hubcard">
                    <h3 className="vx-hubcard__name lp-display">{step.name}</h3>
                    <p className="vx-hubcard__line">{vxNoWidow(step.line)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          {groups.map((g, gi) => (
            <div key={g.group} role="group" aria-labelledby={`cmp-g${gi}`}>
              <h2 id={`cmp-g${gi}`} className="vx-hub__group">
                {g.group}
              </h2>
              <ul className="vx-hub-grid">
                {g.items.map((c) => (
                  <li key={c.slug}>
                    <a className="vx-hubcard" href={comparePath(c)}>
                      <span className="vx-hubcard__name lp-display">
                        <span className="vx-hubcard__title">{vxNoWidow(compareName(c), 20)}</span>
                      </span>
                      <VxArrow className="vx-hubcard__arrow" />
                      <span className="vx-hubcard__line">{vxNoWidow(c.line)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
