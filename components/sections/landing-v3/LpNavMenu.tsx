"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from "react";

import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNavUseCasesRows, type UseCaseMenu } from "@/components/sections/landing-v3/LpNavUseCases";
import { PRODUCT_PATH } from "@/components/sections/warehouse/product/words";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { PRICING_PATH } from "@/lib/offer";

/** One page in a nav menu (LpNav's RESOURCES_MENU). */
export type LpNavItem = {
  /** ≤ 3 words. The desktop panels and the phone sheet both show it alone. */
  label: string;
  href: string;
};

/**
 * Mobile nav menu — burger + plum sheet behind the ≤767px bar (Figma mobile
 * artboard 4389:8182 draws only the closed bar: logo left, three-line burger
 * right — 23.88w, 2px strokes, 6.65px apart, right edge 28.44 from the frame).
 * The open state is not designed in Figma, so it follows the kit + the v2
 * contract (LandingNavMenu): full-screen inverted-plum sheet, cream links,
 * left-justified, Escape closes, focus trapped, body scroll locked via
 * body.menu-open (same :has(main.lp) scoping as the modal lock).
 * The bar's "Get started" pill moves in here on mobile and keeps its
 * allow-listed app_nav id; "Talk to sales" is a same-tab link to /demo, like
 * the bar's pill (François, 2026-09-16), and keeps its call_nav id.
 * 2026-10-07: the sheet carries the desktop bar's entries: Product, Use cases
 * (it was Industries until 2026-12-16), Pricing, Resources (LpNav's own menus,
 * the same props, so both stay in step). Product is one link since 2026-10-13,
 * like the bar's.
 * 2026-11-03 (founder, on the plum sheet: "bad drawer - check mobbin or get
 * something beautiful and best practice from top company"): redrawn after the
 * phone menus of the top SaaS sites (read at 402 wide the same day: Claude,
 * Stripe and Vercel share one shape). The sheet is the page's own
 * cream; its head is the bar (the logo where the bar has it, the close mark
 * on the burger's spot, compact or not); the entries are reading-size rows
 * between hairlines; Use cases and Resources are rows that fold open on
 * their pages (a <details>, click only like the bar's menus); the hero's
 * button sits at the sheet's foot.
 */
export function LpNavMenu({ resources, useCases }: { resources: LpNavItem[]; useCases: UseCaseMenu }) {
  const [open, setOpen] = useState(false);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    document.body.classList.remove("menu-open");
    // the sheet opens folded next time
    sheetRef.current?.querySelectorAll("details").forEach((fold) => (fold.open = false));
    openBtnRef.current?.focus({ preventScroll: true });
  }, []);

  const show = useCallback(() => {
    setOpen(true);
    document.body.classList.add("menu-open");
  }, []);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    // Escape + Tab trap — aria-modal promises containment, so keyboard focus
    // must wrap inside the sheet (same pattern as LpModals).
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const sheet = sheetRef.current;
      if (!sheet) return;
      const items = Array.from(
        sheet.querySelectorAll<HTMLElement>("button, a[href], summary"),
      ).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0]!,
        last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    // Rotating past the breakpoint hides the button that manages the sheet —
    // close rather than strand a full-screen overlay with no visible owner.
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => {
      if (mq.matches) close();
    };
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open, close]);

  // iOS Safari scrolls the page behind a fixed sheet when the sheet has nothing to scroll (or is
  // already at that end): body.menu-open's overflow: hidden does not stop touch scrolling there
  // (measured in the iOS simulator 2026-11-03: two swipes on the open menu moved the page 240 px,
  // and closing it showed another part of the page). While the sheet is open, a swipe it cannot
  // take itself is stopped; when its list is taller than the screen (Resources open on a short
  // phone) it still scrolls its own content. Two fingers (pinch-zoom) are left alone.
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    let lastY = 0;
    const onStart = (e: TouchEvent) => {
      if (e.touches.length === 1) lastY = e.touches[0]!.clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length !== 1 || !e.cancelable) return;
      const y = e.touches[0]!.clientY;
      const dy = y - lastY; // > 0: the finger moves down, the content would move up past the top
      lastY = y;
      const room = sheet.scrollHeight - sheet.clientHeight;
      const atTop = sheet.scrollTop <= 0;
      const atEnd = sheet.scrollTop >= room - 1;
      if (room <= 1 || (dy > 0 && atTop) || (dy < 0 && atEnd)) e.preventDefault();
    };
    sheet.addEventListener("touchstart", onStart, { passive: true });
    sheet.addEventListener("touchmove", onMove, { passive: false });
    return () => {
      sheet.removeEventListener("touchstart", onStart);
      sheet.removeEventListener("touchmove", onMove);
    };
  }, [open]);

  // Unmount with the menu open (client-side navigation) must not strand the
  // next route scroll-locked — same belt-and-braces as LpModals.
  useEffect(() => () => document.body.classList.remove("menu-open"), []);

  // Desktop disclosures: Use cases, Resources (LpNav renders them
  // on the server; this client island drives them). One controller per
  // .lp-nav-dd entry (wireDisclosure below), and one open at a time: an
  // entry that opens closes the others.
  useEffect(() => {
    const entries = Array.from(document.querySelectorAll<HTMLElement>(".lp-nav .lp-nav-dd"));
    const wired: Disclosure[] = [];
    const closeOthers = (self: Disclosure) => {
      for (const d of wired) if (d !== self) d.close();
    };
    for (const entry of entries) {
      const d = wireDisclosure(entry, closeOthers);
      if (d) wired.push(d);
    }
    return () => {
      for (const d of wired) d.destroy();
    };
  }, []);

  return (
    <>
      <button
        ref={openBtnRef}
        type="button"
        className="lp-nav-menu-btn"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="lp-nav-menu"
        onClick={show}
      >
        {/* Figma-exact burger: three 2px plum lines, 23.88 wide, 6.65 apart */}
        <svg
          width="23.88"
          height="15.3"
          viewBox="0 0 23.88 15.3"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M0 1h23.88M0 7.65h23.88M0 14.3h23.88"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>
      <div
        ref={sheetRef}
        id="lp-nav-menu"
        className={`lp-nav-menu${open ? " is-open" : ""}`}
        hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        {/* the bar, mirrored: the logo where the bar has it, the close mark on the burger's spot */}
        <div className="lp-nav-menu-head">
          <a className="lp-nav-menu-logo" href="/" aria-label="Pancake home" onClick={close}>
            <img alt="" src="/lp/lp-nav-logo.svg" width={114.956} height={56} />
          </a>
          <button
            ref={closeBtnRef}
            type="button"
            className="lp-nav-menu-close"
            aria-label="Close menu"
            onClick={close}
          >
            {/* the burger's own 2px plum strokes, crossed */}
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
              <path d="M3 3l12 12M15 3 3 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {/* Same entries, labels and hrefs as the desktop bar (LpNav): one source of nav truth. */}
        <nav aria-label="Menu" className="lp-nav-menu-list">
          <ul>
            <li>
              <a className="lp-nav-menu-row" href={PRODUCT_PATH} onClick={close}>
                Product
              </a>
            </li>
            {/* the bar's Use cases ▾, folded: a tap opens the nine pages and the one that lists them */}
            <LpNavMenuFold label="Use cases">
              <LpNavUseCasesRows menu={useCases} onPick={close} />
            </LpNavMenuFold>
            <li>
              <a className="lp-nav-menu-row" href={PRICING_PATH} onClick={close}>
                Pricing
              </a>
            </li>
            {/* the bar's Resources ▾, folded: a tap opens Blog, Compare, Support under it */}
            <LpNavMenuFold label="Resources">
              <ul className="lp-nav-menu-sub">
                {resources.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} onClick={close}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </LpNavMenuFold>
            {/* 2026-10-07 to 2026-12-14 a "Sign in" row closed this list; the
                founder took every sign-in flow off the site (LpNav). */}
          </ul>
        </nav>
        {/* the hero's button, in the hero's skin, at the foot. 2026-12-01
            (founders): Book a demo alone, Start free is gone for now. */}
        <div className="lp-nav-menu-ctas">
          {/* Same tab: /demo is part of the site. close() unlocks the body
              scroll before the navigation, as for the links above. */}
          <LpFxLink
            href={DEMO_PAGE_PATH}
            className="lp-btn--demo lp-nav-menu-call"
            data-analytics-id="call_nav"
            onClick={close}
          >
            Book a demo
          </LpFxLink>
        </div>
      </div>
    </>
  );
}

/** What a row opens may lie under the button at the sheet's foot, when the list above it is long
 *  (Resources once Use cases is open): it scrolls into view, as little as it takes. */
function showOpened(event: SyntheticEvent<HTMLDetailsElement>) {
  const fold = event.currentTarget;
  if (!fold.open) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  fold.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
}

/** A row of the sheet that folds open on its pages. */
function LpNavMenuFold({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li>
      <details className="lp-nav-menu-acc" onToggle={showOpened}>
        <summary className="lp-nav-menu-row">
          {label}
          {/* the bar's caret (LpNav .lp-nav-dd__caret), drawn at the row's size */}
          <svg className="lp-nav-menu-caret" viewBox="0 0 10 10" width="14" height="14" aria-hidden="true" focusable="false">
            <path d="M2 3.75 5 6.75l3-3" />
          </svg>
        </summary>
        {children}
      </details>
    </li>
  );
}

type Disclosure = { close: () => void; destroy: () => void };

/**
 * One desktop ▾ entry (.lp-nav-dd: the button, the panel). State lives on the
 * entry as data-open, then data-closing for the 200ms fade — nav.css keys the
 * panel, the caret, the bar's overflow and the links row's lift on those.
 * Click only since 2026-10-13 (founder: "Pas de hover"): a pointer passing
 * over the bar opens nothing; mouse, touch and keyboard share one path.
 * - the button opens / closes it (click, tap, Enter, Space);
 * - Escape closes it and returns focus from the panel to the button (WCAG
 *   1.4.13); ArrowUp / ArrowDown / Home / End walk the panel links;
 * - focus moving out of the entry, or a press outside it, closes it;
 * - a link in it to a part of this same page closes it too: the page stays, and scrolls there;
 * - another entry opening closes it (one open at a time, 2026-10-07);
 * - closing moves focus out of the panel first and makes the fading panel
 *   inert, so Tab during the fade lands on the next entry, never on <body>.
 */
function wireDisclosure(entry: HTMLElement, closeOthers: (self: Disclosure) => void): Disclosure | null {
  const trigger = entry.querySelector<HTMLButtonElement>("button.lp-nav-dd__trigger");
  const panel = entry.querySelector<HTMLElement>(".lp-nav-dd__panel");
  const nav = entry.closest<HTMLElement>(".lp-nav");
  if (!trigger || !panel || !nav) return null;

  const FADE = 200; // = the panel's transform / visibility transition

  let state: "closed" | "open" | "closing" = "closed";
  let fadeTimer = 0;

  // The Use cases card takes the page's width, never the bar's: once the page has scrolled the bar is
  // a 904px pill, and a card cut to it ran its names over each other (2026-12-24). 100vw would count a
  // classic scrollbar. The compact card sizes to its content and ignores it.
  // Every card's max-height counts from where the bar actually sits:
  // /guides/claude's promo bar pushes it down, and a fixed 100vh − 124px ran
  // the card's foot off the screen.
  const measure = () => {
    entry.style.setProperty("--lp-page-w", `${document.documentElement.clientWidth}px`);
    entry.style.setProperty("--lp-nav-top", `${Math.round(nav.getBoundingClientRect().top)}px`);
  };
  // The links on screen: a narrow bar hides the Use cases picture, and a hidden link takes no focus.
  const links = () => Array.from(panel.querySelectorAll<HTMLAnchorElement>("a[href]")).filter((a) => a.getClientRects().length > 0);

  const open = () => {
    if (state === "open") return;
    closeOthers(self);
    window.clearTimeout(fadeTimer);
    measure();
    state = "open";
    panel.removeAttribute("inert");
    delete entry.dataset.closing;
    entry.dataset.open = "";
    trigger.setAttribute("aria-expanded", "true");
    window.addEventListener("resize", measure);
  };

  const close = () => {
    if (state !== "open") return;
    state = "closing";
    // Focus first, inert second: inert on a focused subtree drops focus to <body>.
    if (panel.contains(document.activeElement)) trigger.focus({ preventScroll: true });
    panel.setAttribute("inert", "");
    delete entry.dataset.open;
    entry.dataset.closing = "";
    trigger.setAttribute("aria-expanded", "false");
    window.removeEventListener("resize", measure);
    fadeTimer = window.setTimeout(() => {
      state = "closed";
      delete entry.dataset.closing;
      panel.removeAttribute("inert");
    }, FADE);
  };

  const onTrigger = () => {
    if (state === "open") close();
    else open();
  };

  const onKey = (e: KeyboardEvent) => {
    if (state !== "open") return;
    if (e.key === "Escape") {
      close();
      return;
    }
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !entry.contains(active)) return;
    const list = links();
    const at = list.indexOf(active as HTMLAnchorElement);
    let next = -1;
    if (e.key === "ArrowDown") next = at < 0 ? 0 : (at + 1) % list.length;
    else if (e.key === "ArrowUp") next = at < 0 ? list.length - 1 : (at - 1 + list.length) % list.length;
    else if (e.key === "Home" && at >= 0) next = 0;
    else if (e.key === "End" && at >= 0) next = list.length - 1;
    if (next < 0 || !list[next]) return;
    e.preventDefault();
    list[next]!.focus();
  };

  // Focus moving to another element closes it. Focus going nowhere does not:
  // a press on the card's padding or a category heading blurs the button
  // without leaving the entry (a press outside closes through onPointerDown).
  const onFocusOut = (e: FocusEvent) => {
    const to = e.relatedTarget;
    if (to instanceof Node && !entry.contains(to)) close();
  };
  const onPointerDown = (e: PointerEvent) => {
    if (state === "open" && e.target instanceof Node && !entry.contains(e.target)) close();
  };
  // LpNavScroll.tsx scrolls to a part of this page: the visitor stays, so the panel gets out of the
  // way. A link to another page leaves it open until that page comes, and a click that opens a new
  // tab leaves everything as it is.
  const onPick = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (link?.hash && link.origin === window.location.origin && link.pathname === window.location.pathname) close();
  };
  // Back/forward cache: the page comes back as it was left, possibly with
  // the panel open.
  const onPageShow = (e: PageTransitionEvent) => {
    if (e.persisted) close();
  };

  entry.addEventListener("focusout", onFocusOut);
  trigger.addEventListener("click", onTrigger);
  panel.addEventListener("click", onPick);
  document.addEventListener("keydown", onKey);
  document.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("pageshow", onPageShow);

  const self: Disclosure = {
    close,
    destroy: () => {
      window.clearTimeout(fadeTimer);
      entry.removeEventListener("focusout", onFocusOut);
      trigger.removeEventListener("click", onTrigger);
      panel.removeEventListener("click", onPick);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("resize", measure);
      delete entry.dataset.open;
      delete entry.dataset.closing;
      panel.removeAttribute("inert");
      trigger.setAttribute("aria-expanded", "false");
    },
  };
  return self;
}
