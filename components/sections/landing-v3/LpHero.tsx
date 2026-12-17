import { LpHeroInstall } from "./LpHeroInstall";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpProductHunt } from "@/components/sections/landing-v3/LpProductHunt";
import { LpYcBadge } from "@/components/sections/landing-v3/LpYcBadge";
import { LpViewportVar } from "@/components/sections/landing-v3/LpViewportVar";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { SITE_DESCRIPTION_LINES } from "@/lib/copy";

// The homepage's hero: the headline, the line under it, then one row, the button and the agents Pancake
// works with. It has no picture of its own since 2026-12-16: the picture of the first screen is the
// warehouse, right under it (warehouse/Base.tsx). Its "For agents" view (?audience=agents, one blue
// page) went the same day, so this is the one hero, and an old link to that view opens the homepage.
//
// Everything is CSS (hero.css, "The homepage's hero"); on desktop the words follow the window's height so
// that the warehouse keeps about 40 % of the first screen. `lp-hero--home` scopes it: /agents (AgHero)
// uses the unscoped hero classes, with their own geometry.
export function LpHero() {
  return (
    <section id="main-content" tabIndex={-1} className="lp-hero lp-hero--home" aria-labelledby="lp-hero-title">
      <LpViewportVar />
      <div className="lp-hero-inner">
        <div className="lp-hero-title lp-display">
          {/* out of flow, above the H1: "Backed by Y Combinator" */}
          <LpYcBadge placement="hero" />
          <h1 id="lp-hero-title">
            The revenue <br className="lp-hero-br-phone" />data warehouse <br />for agents
          </h1>
        </div>
        <div className="lp-hero-col">
          {/* The H2 = the site's description (SITE_DESCRIPTION, lib/copy.ts): what Pancake
              does with a team's data and what its agent becomes. Two lines on desktop,
              broken after "data,"; tablets and phones wrap it (hero.css). */}
          <p className="lp-hero-lede">
            {SITE_DESCRIPTION_LINES[0]} <br className="lp-hero-br-desk" />
            {SITE_DESCRIPTION_LINES[1]}
          </p>
          <div className="lp-hero-btns">
            {/* A same-tab link to /demo (François, 2026-09-16; it opened the
                Calendly sheet before), keeping the allow-listed call_hero id.
                2026-12-01 (founders): new customers start with a demo, so it
                is the hero's one button, in the primary skin; Start free is
                gone for now. */}
            <LpFxLink
              href={DEMO_PAGE_PATH}
              className="lp-btn--demo lp-hero-call"
              data-analytics-id="call_hero"
            >
              Book a demo
            </LpFxLink>
          </div>
          {/* beside the button, on one line at every width (2026-12-16): "Works
              with" and the agents' marks as tiles; the setup line's card on a press */}
          <LpHeroInstall />
          {/* #1 Product of the Week on Product Hunt: in the button row from 1025 to 1279
              (the nav carries it from 1280), out of flow under the column on tablets */}
          <LpProductHunt />
        </div>
      </div>
    </section>
  );
}
