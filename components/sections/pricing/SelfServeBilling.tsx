"use client";

import { useEffect, useRef, useState } from "react";

import { SUPPORT_PATH } from "@/lib/contact";
import { SELF_SERVE } from "@/lib/offer";
import { CREDIT_LEVELS, EXTRA_SENDER_DOLLARS, PHONE_CREDITS, WORK_EMAIL_CREDITS, formatCredits, formatDollars } from "@/lib/pricing";

/**
 * /pricing#self-serve: the billing details of the credit plan, for the workspaces already on it
 * (2026-12-15). These rates belong only to legacy research plans, so nobody else sees them: the block
 * shows on that address alone (pricing.css), the one the Terms (§4), the text version of this page and
 * our emails give, and it stays out of search snippets (data-nosnippet, which search engines read on a
 * section, not on <details>). Figures: lib/pricing.ts. Words: SELF_SERVE, lib/offer.ts.
 *
 * That address opens the block and puts the focus on it, on arrival and on a change of hash (a
 * fragment never reaches the server). Without a script, `:target` shows it, closed.
 */
export function SelfServeBilling() {
  const block = useRef<HTMLDetailsElement>(null);
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    const follow = () => {
      if (window.location.hash === `#${SELF_SERVE.anchor}`) setAsked(true);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);

  // once it is on the page
  useEffect(() => {
    const details = block.current;
    if (!asked || !details) return;
    details.open = true;
    details.querySelector("summary")?.focus({ preventScroll: true });
    details.scrollIntoView({ block: "start" });
  }, [asked]);

  return (
    <section className="pr-billing" aria-label="Billing details for legacy research plans" data-nosnippet="" data-asked={asked ? "" : undefined}>
      <details ref={block} id={SELF_SERVE.anchor}>
        <summary>
          <span>{SELF_SERVE.summary}</span>
          <span className="pr-billing__icon" aria-hidden="true" />
        </summary>
        <div className="pr-billing__body">
          <p>{SELF_SERVE.intro}</p>
          <table>
            <thead>
              <tr>
                <th scope="col">{SELF_SERVE.columns.credits}</th>
                <th scope="col">{SELF_SERVE.columns.price}</th>
              </tr>
            </thead>
            <tbody>
              {CREDIT_LEVELS.map((level) => (
                <tr key={level.key}>
                  <th scope="row">{formatCredits(level.credits)}</th>
                  <td>{formatDollars(level.dollars)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            One sender is included. Each extra sender costs {formatDollars(EXTRA_SENDER_DOLLARS)} a month. A work email
            uses {WORK_EMAIL_CREDITS} credits and a phone number uses {PHONE_CREDITS}. You only spend lookup credits when
            Pancake finds the contact detail.
          </p>
          <p>
            Your plan renews each month. You can carry over up to one month’s worth of unused credits. Searches pause when
            you run out. If you cancel, you keep your access and credits until the end of the month you paid for.
          </p>
          <p>
            Check Settings&nbsp;→&nbsp;Billing in your workspace for your current plan or{" "}
            <a className="lp-textlink" href={SUPPORT_PATH}>
              contact support
            </a>
            .
          </p>
        </div>
      </details>
    </section>
  );
}
