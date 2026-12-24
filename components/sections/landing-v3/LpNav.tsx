import type { ReactNode } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNavMenu, type LpNavItem } from "@/components/sections/landing-v3/LpNavMenu";
import { LpNavScroll } from "@/components/sections/landing-v3/LpNavScroll";
import { LpNavUseCases } from "@/components/sections/landing-v3/LpNavUseCases";
import { LpProductHunt } from "@/components/sections/landing-v3/LpProductHunt";
import { menuOfUseCases } from "@/components/sections/warehouse/use-cases/data";
import { PRODUCT_PATH } from "@/components/sections/warehouse/product/words";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { PRICING_PATH } from "@/lib/offer";

/**
 * Landing v3 — Nav (Figma node 4257:4894, 1654×120; V2 4911:347 for the CTA
 * pair, 2026-10-09).
 * Logo left edge 179px, links dead-center, dark CTA right-anchored at the
 * same 179px margin (= the 1296 content grid's side margin at 1654).
 * Link targets are provisional (not specified in Figma) — flagged in the PR.
 * 2026-10-07: "Pricing" (/pricing) replaces the artboard's "Company" (/#why,
 * the 10x banner, not a company page; About lives in the footer). Returning
 * customers had no way in but "Start free", so "Sign in" joined the bar; its
 * signin_nav id stays out of the acquisition allow-list (no app_cta_clicked).
 * CTA pair, Figma V2 4911:347 (designer red note, 2026-10-09: "Sign in
 * instead of Book a demo"): [Sign in, tinted 73×38] 8 [Start free, dark
 * 110×38], the primary last, right edge on the 179px margin. "Book a demo"
 * (call_nav) left the bar for that pill: it stays in the hero, the final CTA
 * and the phone sheet. Production labels win over V2's ("Start free", not
 * "Get started free"; founder 2026-09-03: "button keep same sizes").
 * ≤767px (Figma mobile node 4389:8182): logo + Start free + burger — the
 * links, Sign in and Book a demo live in LpNavMenu's sheet.
 * SINCE 2026-12-14 (founder): no Sign in anywhere on the site; returning
 * customers open the app at its own address.
 *
 * Menus (founder 2026-10-07, "inspire-toi de la compet pour rendre accessible
 * les pages que t'as créées"): the bar reads Product · Use cases ▾ ·
 * Pricing · Resources ▾. Since 2026-12-16 the use cases stand where the
 * industries were, on every page: USE_CASES_MENU (warehouse/use-cases/data.ts)
 * and RESOURCES_MENU are the one source, and the phone sheet gets both as
 * props. The /for pages stay online, out of the menu. No changelog (founder 2026-10-08: a dated feed needs an
 * entry every release) and so no release bar above the nav either; a
 * launch-day bar can come back here.
 * 2026-10-13 (founder: "Enleve les sous elements au hover de la navbar
 * Product, ils servent a rien", "Pas de hover + click sur les autres!"):
 * Product is a plain link again, to the product's own page since 2026-12-23
 * (it went to the homepage's picture before); the Claude guide is linked from
 * the footer. Use cases and Resources open on a click, never on hover.
 *
 * Every ▾ entry is the same disclosure (LpNavDisclosure, born as "Industries",
 * founder 2026-09-22, "do like Origami"): one button, the label and its
 * caret, that discloses a panel. Server-rendered, so every menu link is in
 * the HTML of every page that carries the nav (crawlable); each entry's main
 * page is a row of its panel ("All use cases", "Blog"). The panel is a
 * disclosure (not a menu): LpNavMenu's effect — the nav's client island —
 * opens it on the button (click / tap / Enter / Space) and closes it on the
 * button again, Escape, focus moving out, a press outside, or the other
 * entry opening (one open at a time); data-open / data-closing on .lp-nav-dd
 * drive nav.css. Closed = visibility:hidden, so its links are out of the Tab
 * order: Tab goes Product → Use cases → Pricing → Resources. Mouse and
 * touch behave the same.
 */
export function LpNav() {
  return (
    <header className="lp-nav">
      <a className="lp-nav-logo" href="/" aria-label="Pancake home">
        <img alt="" src="/lp/lp-nav-logo.svg" width={114.956} height={56} />
      </a>
      <nav className="lp-nav-links" aria-label="Primary">
        <a href={PRODUCT_PATH}>Product</a>
        <LpNavDisclosure name="use-cases" label="Use cases" panelClassName="lp-nav-uc__panel" cardClassName="lp-nav-uc__card">
          <LpNavUseCases menu={USE_CASES_MENU} />
        </LpNavDisclosure>
        <a href={PRICING_PATH}>Pricing</a>
        <LpNavDisclosure name="resources" label="Resources" className="lp-nav-dd--menu">
          <LpNavMenuList items={RESOURCES_MENU} />
        </LpNavDisclosure>
      </nav>
      <div className="lp-nav-ctas">
        {/* #1 Product of the Week, where V1 had its badge: first on the right (≥1280 only) */}
        <LpProductHunt placement="nav" />
        {/* 2026-12-01 (founders): new customers start with a demo, so the
            bar's primary is Book a demo, not Start free. 2026-12-14 (founder):
            "enlève les flows de sign in except les flows agentiques via le
            works with": the Sign in pill that stood before it is gone, here,
            in the phone sheet and in the footer. Agents still get in through
            the hero's "Works with" row. */}
        <LpFxLink
          href={DEMO_PAGE_PATH}
          size="sm"
          className="lp-btn--demo"
          data-analytics-id="call_nav"
        >
          Book a demo
        </LpFxLink>
      </div>
      <LpNavMenu resources={RESOURCES_MENU} useCases={USE_CASES_MENU} />
      <LpNavScroll />
    </header>
  );
}

const USE_CASES_MENU = menuOfUseCases();

/**
 * The compact menu (2026-10-07). Labels ≤ 3 words (landing voice). Titles
 * only since 2026-10-13 (founder: "not sure there is a need for title +
 * subtitle here each time"): each row carried a one-line description under
 * its label until then.
 */
const RESOURCES_MENU: LpNavItem[] = [
  { label: "Blog", href: "/blog" },
  { label: "Research", href: "/research" },
  { label: "Build vs. buy", href: "/compare" },
  { label: "Support", href: "/support" },
];

/**
 * One ▾ entry: the button (label + caret) that owns the panel (aria-expanded,
 * driven by LpNavMenu's effect), and the panel. `name` keys the panel id.
 */
function LpNavDisclosure({
  name,
  label,
  className,
  panelClassName,
  cardClassName,
  children,
}: {
  name: string;
  label: string;
  className?: string;
  panelClassName?: string;
  cardClassName?: string;
  children: ReactNode;
}) {
  const panelId = `lp-nav-${name}-panel`;
  const cx = (base: string, extra?: string) => (extra ? `${base} ${extra}` : base);
  return (
    <div className={cx("lp-nav-dd", className)}>
      <button type="button" className="lp-nav-dd__trigger" aria-expanded="false" aria-controls={panelId}>
        {label}
        <svg className="lp-nav-dd__caret" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false">
          <path d="M2 3.75 5 6.75l3-3" />
        </svg>
      </button>
      <div className={cx("lp-nav-dd__panel", panelClassName)} id={panelId}>
        <div className={cx("lp-nav-dd__card", cardClassName)}>{children}</div>
      </div>
    </div>
  );
}

/** A compact menu: one row per page, its label alone. */
function LpNavMenuList({ items }: { items: LpNavItem[] }) {
  return (
    <ul className="lp-nav-dd__list">
      {items.map((item) => (
        <li key={item.href}>
          <a className="lp-nav-dd__item" href={item.href}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
