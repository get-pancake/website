"use client";

import { useState, type ReactNode } from "react";

/**
 * One column of the footer. From 768 up: its title over its links, as before. On a phone
 * (2026-12-16): a row between two hairlines that folds open on a tap, so the footer holds in
 * one screen. Both titles are in the markup and footer.css shows the one that fits: a heading
 * stays a heading on a computer, and the row is a real button. The links are there once, and
 * without a script the rows stay open.
 */
export function LpFootGroup({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const headId = `lp-foot-h-${id}`;
  const foldId = `lp-foot-fold-${id}`;
  return (
    /* labelled groups (2026-10-07), like the phone sheet's: a screen
       reader hears which column a link belongs to */
    <div className="lp-foot-col" data-col={id} role="group" aria-labelledby={headId}>
      <p className="lp-foot-head" id={headId}>
        {title}
      </p>
      <button
        type="button"
        className="lp-foot-row"
        aria-expanded={open}
        aria-controls={foldId}
        onClick={() => setOpen((was) => !was)}
      >
        {title}
        <span className="lp-foot-plus" aria-hidden="true" />
      </button>
      <div className="lp-foot-fold" id={foldId}>
        <div className="lp-foot-links">{children}</div>
      </div>
    </div>
  );
}
