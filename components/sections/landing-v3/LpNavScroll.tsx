"use client";

import { useEffect } from "react";

/** The click id the LeadJourney tracker appends to every same-site link. */
const DECORATION_PARAMS = ["lj_click_id"];

/** The query string without the tracker's decoration, for "same page?" checks. */
function undecoratedSearch(params: URLSearchParams): string {
  const clean = new URLSearchParams(params);
  for (const key of DECORATION_PARAMS) clean.delete(key);
  clean.sort();
  return clean.toString();
}

/**
 * Sticky-nav scroll state (founder 2026-09-01: "comme Linear.app, une barre
 * en haut qui reste en permanence"). The bar itself is position:sticky in
 * nav.css — this only stamps .is-scrolled once the page leaves the very top,
 * flipping the bar from the artboard's transparent band to the opaque cream
 * chrome. An IntersectionObserver on the page's top 8 px says when (since
 * 2026-11-13; a scroll listener read window.scrollY each frame before).
 *
 * Same-page hash links (2026-10-07, code fallback for the LeadJourney link
 * setting): the tracker rewrites every same-site href to
 * /?lj_click_id=…#how-it-works, so Product, How it works, About and any
 * in-page anchor became a full reload (a second pageview in every analytics
 * tool) instead of a scroll. One click listener on window, mounted on every
 * page that carries the nav: a plain left click on a link to this pathname
 * (with no query of its own, or this page's, ignoring the tracker's param)
 * with a hash whose target exists → smooth scroll there (scroll-margin
 * respected), the clean URL in the address bar (replaceState: this page's
 * query, without the link's click id), a synthetic
 * hashchange for listeners that rely on it (the /guides/claude tabs), and on
 * a keyboard activation focus moves to the target like a native fragment
 * jump. Window + bubble phase on purpose: it runs LAST, so a link another
 * script already handled (the /for prompt rows → VxDemoPlayer, which bails
 * on defaultPrevented) is left alone; the phone sheet's onClick has closed
 * the sheet by then, and the scroll still waits a frame. The tracker still
 * decorates the hrefs, so copied links keep the click id until the
 * LeadJourney setting limits decoration to the app.
 *
 * 2026-10-13 (the bug check's M2 and M1). A link with no query of its own is
 * a same-page link whatever this page's query is: on /?utm_source=… or
 * /?gclid=… "Product" reloaded the whole page (a second pageview, the
 * campaign gone from the address bar). It now scrolls in place and the
 * address keeps the page's query. One exception, kept on purpose: in the
 * agents view (?audience=agents) the steps section is hidden, so a link to
 * it still loads the humans view, the only one that has it (a click that
 * did nothing was worse than a reload). And the scroll is announced
 * before it starts (`lp:arrive`, the target as detail): the homepage's
 * animated cards read a fast scroll as a visitor flying past and showed
 * their finished picture; told where the page will land, they play once it
 * is there (lp-play-once.ts, which listens; nothing else does).
 */
/** = lp-play-once.ts ARRIVE_EVENT (not imported: this component is on every page) */
const ARRIVE_EVENT = "lp:arrive";
export function LpNavScroll() {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".lp-nav");
    if (!nav) return;
    // The page's top 8 px, watched: once they have scrolled out of view the page has left its top
    // (scrollY > 8). Until 2026-11-13 each scroll read window.scrollY in a frame callback, a read
    // that can make the browser lay the whole page out in the middle of the frame; an observer
    // gets the answer from the frame's own layout.
    const top = document.createElement("div");
    top.setAttribute("aria-hidden", "true");
    top.style.cssText = "position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none;visibility:hidden";
    document.body.appendChild(top);
    const io = new IntersectionObserver((entries) => {
      // a jump can bring two reports in one go: the last one is where the page is now
      nav.classList.toggle("is-scrolled", !entries[entries.length - 1].isIntersecting);
    });
    io.observe(top);
    return () => {
      io.disconnect();
      top.remove();
    };
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      const here = new URL(window.location.href);
      if (url.origin !== here.origin || url.pathname !== here.pathname) return;
      // its own query, if it has one, must be this page's: another query is another page
      const query = undecoratedSearch(url.searchParams);
      if (query && query !== undecoratedSearch(here.searchParams)) return;
      let id = "";
      try {
        id = decodeURIComponent(url.hash.slice(1));
      } catch {
        return;
      }
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      // No box: this view hides the section (the homepage's agents view has no
      // steps). Let the browser follow the link to the view that shows it.
      if (target.getClientRects().length === 0) return;

      e.preventDefault();
      const oldURL = window.location.href;
      const clean = `${here.pathname}${here.search}#${url.hash.slice(1)}`;
      // Keep Next's own history state: the App Router stores its tree there.
      window.history.replaceState(window.history.state, "", clean);
      if (window.location.href !== oldURL) {
        window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL, newURL: window.location.href }));
      }
      const keyboard = e.detail === 0;
      if (!reduceMotion.matches) window.dispatchEvent(new CustomEvent(ARRIVE_EVENT, { detail: target }));
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
        if (!keyboard) return;
        if (!target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
          target.setAttribute("data-lp-hash-target", "");
          target.addEventListener(
            "blur",
            () => {
              target.removeAttribute("tabindex");
              target.removeAttribute("data-lp-hash-target");
            },
            { once: true },
          );
        }
        target.focus({ preventScroll: true });
      });
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  return null;
}
