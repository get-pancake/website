import type { Metadata } from "next";

import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { COMPARE_PATH } from "@/components/sections/compare/compare-data";
import { VxHead } from "@/components/sections/verticals/VxHead";
import { VxArrow } from "@/components/sections/verticals/VxArrow";
import { PRODUCT_PATH } from "@/components/sections/warehouse/product/words";
import { USE_CASES_PATH } from "@/components/sections/warehouse/use-cases/data";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { SUPPORT_PATH } from "@/lib/contact";
import "@/app/_styles/landing-v3.css";
import "@/app/_styles/verticals-hub.css";

/**
 * 404 (2026-10-07): the sitewide nav and footer around a section head and
 * cards (verticals-hub.css), so a dead link still leads somewhere. It used to be a bare
 * system-ui box with the homepage's title, no link and a skip link to
 * nothing. Five ways back in, then the CTA pair (founder 2026-09-03: "Start
 * free" then "Book a demo"). Next adds the noindex itself.
 * Six cards fill two rows of three: the pages of the menu and the support page
 * (2026-12-16: Use cases; 2026-12-21: Build vs. buy; 2026-12-23: Product).
 */

export const metadata: Metadata = {
  title: "Page not found · Pancake",
};

const WAYS_BACK = [
  { name: "Home", href: "/", line: "The revenue data warehouse for agents." },
  { name: "Product", href: PRODUCT_PATH, line: "What goes in, what comes out, how to start." },
  { name: "Pricing", href: "/pricing", line: "Compare the GTM warehouse plans." },
  { name: "Use cases", href: USE_CASES_PATH, line: "Nine jobs to hand to your agent." },
  { name: "Build vs. buy", href: COMPARE_PATH, line: "Pancake, connectors or your own database." },
  { name: "Support", href: SUPPORT_PATH, line: "Questions about your account, billing or a connection." },
] as const;

export default function NotFound() {
  return (
    <main className="lp lp-vx lp-vx-hub">
      <LpNav />
      {/* the skip link's #main-content target, past the nav */}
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
