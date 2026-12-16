import type { Metadata } from "next";

import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { PLAYS_PATH } from "@/components/sections/plays/plays-copy";
import { VxHead } from "@/components/sections/verticals/VxHead";
import { VxArrow } from "@/components/sections/verticals/VxRelated";
import { USE_CASES_PATH } from "@/components/sections/warehouse/use-cases/data";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { SUPPORT_PATH } from "@/lib/contact";
import "@/app/_styles/landing-v3.css";
import "@/app/_styles/verticals-hub.css";

/**
 * 404 (2026-10-07): the sitewide nav and footer around the /for hub's head
 * and cards, so a dead link still leads somewhere. It used to be a bare
 * system-ui box with the homepage's title, no link and a skip link to
 * nothing. Five ways back in, then the CTA pair (founder 2026-09-03: "Start
 * free" then "Book a demo"). Next adds the noindex itself.
 * 2026-10-07 (founder: "inspire-toi de la compet pour rendre accessible les
 * pages que t'as créées"): a sixth way, Example Plays (/plays), next to
 * Industries, the page its examples come from. Its line is the second half of
 * the /plays lede (the first, "It builds the Play.", needs the H1 above it).
 * Six cards fill two rows of three.
 * 2026-12-16: Use cases took the place of Industries, as in the menu.
 */

export const metadata: Metadata = {
  title: "Page not found · Pancake",
};

const WAYS_BACK = [
  { name: "Home", href: "/", line: "The revenue data warehouse for agents." },
  { name: "Pricing", href: "/pricing", line: "A monthly quote for your GTM warehouse." },
  { name: "Use cases", href: USE_CASES_PATH, line: "Nine jobs to hand to your agent." },
  { name: "Example Plays", href: PLAYS_PATH, line: "Start from an example, or write your own." },
  { name: "Blog", href: "/blog", line: "Guides and comparisons for GTM teams." },
  { name: "Support", href: SUPPORT_PATH, line: "Questions about your account, billing or a connection." },
] as const;

export default function NotFound() {
  return (
    <main className="lp lp-vx lp-vx-hub">
      <LpNav />
      {/* the skip link's #main-content target, past the nav (as on /for) */}
      <section
        id="main-content"
        tabIndex={-1}
        className="vx-sec vx-hub vx-hub-head"
        aria-labelledby="nf-title"
        style={{ paddingBottom: "var(--vx-rhythm)" }}
      >
        <div className="vx-col">
          <VxHead
            as="h1"
            id="nf-title"
            eyebrow="Page not found"
            title="This page doesn’t exist."
            lede="Try one of these instead."
          />
          <div className="vx-hub__groups">
            <ul className="vx-hub-grid">
              {WAYS_BACK.map((way) => (
                <li key={way.href}>
                  <a className="vx-hubcard" href={way.href}>
                    <span className="vx-hubcard__name lp-display">
                      <span className="vx-hubcard__title">{way.name}</span>
                    </span>
                    <VxArrow className="vx-hubcard__arrow" />
                    <span className="vx-hubcard__line">{way.line}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lp-hero-btns" style={{ marginTop: "var(--vx-head-gap)" }}>
            {/* 2026-12-01 (founders): Book a demo alone, Start free is gone for now */}
            <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_404">
              Book a demo
            </LpFxLink>
          </div>
        </div>
      </section>
      <LpFooter />
    </main>
  );
}
