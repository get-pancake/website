import { LpBento } from "@/components/sections/landing-v3/LpBento";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpMarquee } from "@/components/sections/landing-v3/LpMarquee";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { DEMO_PAGE_PATH } from "@/lib/booking";

import { CaseScene } from "../Case";
import { Reads } from "../Source";
import { jobOf } from "../use-cases";
import { Board, Team } from "./Board";
import { Chat } from "./Chat";
import { USE_CASES_PATH, nextTo, type UseCasePage as Page } from "./data";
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

/**
 * One use case: what you get, on the scene it has on the homepage, and what your agent reads for it. Then
 * how it goes on one account, an agent to try, what the rest of the team does with it, what customers say, and
 * what to read next.
 */
export function UseCasePage({ page }: { page: Page }) {
  const { id, title, reads, label } = jobOf(page.slug);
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
          <p className="uc-lede">{page.lede}</p>
          <Reads of={reads} className="hs-from" first>
            Your agent reads
          </Reads>
          <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_hero">
            Book a demo
          </LpFxLink>
        </div>
        <div className="uc-hero__pic">
          <CaseScene id={id} label={label} first />
        </div>
      </section>
      <LpMarquee labelled between />
      <Board page={page} />
      <Chat title={page.chat.title} own={page.chat.own} asks={[...page.chat.asks, ...page.chat.more, ...page.roles]} />
      <Team roles={page.roles} />
      <LpBento slots={page.proof} />
      <section className="uc-more" aria-labelledby="uc-more-title">
        <h2 id="uc-more-title" className="lp-title-section">
          More use cases
        </h2>
        <Tiles pages={nextTo(page)} short />
        <a className="uc-all" href={USE_CASES_PATH}>
          All use cases
          <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
            <path d="M2 7h10M8 3l4 4-4 4" />
          </svg>
        </a>
      </section>
    </Shell>
  );
}
