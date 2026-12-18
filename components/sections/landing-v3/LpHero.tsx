import { LpHeroInstall } from "./LpHeroInstall";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpProductHunt } from "@/components/sections/landing-v3/LpProductHunt";
import { LpYcBadge } from "@/components/sections/landing-v3/LpYcBadge";
import { LpViewportVar } from "@/components/sections/landing-v3/LpViewportVar";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { SITE_DESCRIPTION_LINES } from "@/lib/copy";

// a figure stays on the line of its word ("50+ data"), where a phone wraps the line under the H1
const whole = (line: string) => line.replace(/(\d\+) /g, "$1\u00a0");

// The homepage's hero: the headline, the line under it, then one row, the button and the agents Pancake
// works with. It has no picture of its own since 2026-12-16: the picture of the first screen is the
// warehouse, right under it (warehouse/Base.tsx). Its "For agents" view (?audience=agents, one blue
// page) went the same day, so this is the one hero, and an old link to that view opens the homepage.
//
// Everything is CSS (hero.css, "The homepage's hero"); on desktop the H1 holds one line and the line under
// it two, with free room above them, and the warehouse comes right after (2026-12-17, after Exa and Attio).
// `lp-hero--home` scopes it: /agents (AgHero) uses the unscoped hero classes, with their own geometry.
export function LpHero() {
  return (
    <section id="main-content" tabIndex={-1} className="lp-hero lp-hero--home" aria-labelledby="lp-hero-title">
      <LpViewportVar />
      <div className="lp-hero-inner">
        <div className="lp-hero-title lp-display">
          {/* out of flow, above the H1: "Backed by Y Combinator" */}
          <LpYcBadge placement="hero" />
          {/* the founder's words (2026-12-17). One line on desktop, two on a tablet ("The simplest way
              to turn / your data into revenue"), three on a phone ("The simplest way / to turn your
              data / into revenue") */}
          <h1 id="lp-hero-title">
            The simplest way <br className="lp-hero-br-phone" />to turn <br className="lp-hero-br-tablet" />your data{" "}
            <br className="lp-hero-br-phone" />into revenue
          </h1>
        </div>
        <div className="lp-hero-col">
          {/* The H2 = the site's description (SITE_DESCRIPTION, lib/copy.ts): what Pancake is and
              what it gets a team's AI agents to do. Two lines on desktop, broken after "built in";
              tablets and phones wrap it (hero.css). */}
          <p className="lp-hero-lede">
            {whole(SITE_DESCRIPTION_LINES[0])} <br className="lp-hero-br-wide" />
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
