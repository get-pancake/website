import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { DEMO_PAGE_PATH } from "@/lib/booking";

import { Board, Story } from "./Board";
import { USE_CASES_PATH, groupsOfUseCases, type UseCasePage as Page } from "./data";
import { PageScene } from "./PageScene";
import { Tiles } from "./Tiles";

/** The frame of the hub and of the nine pages: the bar, the closing card, the footer */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="lp uc">
      <LpFitVars />
      <LpNav />
      {children}
      <LpCta />
      <LpFooter />
    </main>
  );
}

/** One use case: what it is, how it goes, one account up close, then the others of its group */
export function UseCasePage({ page }: { page: Page }) {
  const { slug, scene, people, title, lede, label } = page;
  const group = groupsOfUseCases().find(({ id }) => id === page.group)!;
  return (
    <Shell>
      <section className="uc-hero" id="main-content" tabIndex={-1}>
        <div className="uc-hero__text">
          <a className="uc-back" href={USE_CASES_PATH}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
              <path d="M12 7H2M6 3L2 7l4 4" />
            </svg>
            All use cases
          </a>
          <h1 className="lp-title-section">{title}</h1>
          <p>{lede}</p>
          <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_hero">
            Book a demo
          </LpFxLink>
        </div>
        <div className="uc-hero__pic">
          <PageScene page={{ slug, scene, people }} label={label} first />
        </div>
      </section>
      <Board page={page} />
      <Story page={page} />
      <section className="uc-more" aria-labelledby="uc-more-title">
        <h2 id="uc-more-title" className="lp-title-section">
          More <span>{group.name.toLowerCase()}</span> use cases
        </h2>
        <Tiles pages={group.pages.filter((other) => other.slug !== slug)} all />
      </section>
    </Shell>
  );
}
