"use client";

import { useEffect } from "react";

/** What a person does first on a page, and a crawler never does. */
const FIRST_MOVES = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"] as const;

/**
 * Shortens the browser tab to the name at the visitor's first move.
 *
 * Two decisions meet in one <title>: the tab reads "Pancake" and nothing else (2026-08-31,
 * 2026-09-01), and Google reads the name and what it is (2026-12-16). Google reads the title the page is
 * served with, so that one is the full line (app/page.tsx).
 */
export function LpTabTitle({ name }: { name: string }) {
  useEffect(() => {
    const stop = () => FIRST_MOVES.forEach((type) => window.removeEventListener(type, shorten));
    const shorten = () => {
      document.title = name;
      stop();
    };
    FIRST_MOVES.forEach((type) => window.addEventListener(type, shorten, { passive: true }));
    return stop;
  }, [name]);
  return null;
}
