"use client";

import { useEffect, useId, useRef, useState } from "react";

import { GuideCopyButton } from "@/components/sections/guide-claude/GuideCopyButton";

import { ClaudeMark, CodexMark, GrokBotMark, MuseMark } from "./LpAgentMarks";
import { SETUP_LINE } from "./LpSetupLine";

/**
 * The hero's install row (founder 2026-10-30, sending a screen recording of an infrastructure
 * homepage whose hero has "or install directly with" and its agents' marks under the buttons:
 * "On peut tenter un truc comme ca dans le h1 ???"). Under Start free / Talk to sales: "or
 * install in" and the Claude and Codex marks. Pointing at it (or pressing it) lays a card over
 * the buttons: "Paste in Claude Code or Codex", the copy button the final CTA's setup pill uses
 * (its own Copied state), and the line itself, the guide's install.md line (SETUP_LINE), so the
 * visitor sees what they paste. The For agents view keeps the designer's install box
 * (LpAgentStart); this is the shortcut in the human view.
 *
 * From 1280 wide only (setup.css): the row takes the slot under the buttons that Product Hunt's
 * badge leaves for the nav there, out of flow, so the first screen's measured layout does not
 * move; under 1280 the badge keeps that slot.
 *
 * SINCE 2026-11-11 (the founder, sending the same reference's hero again: the toggle goes, the
 * install row takes its part of the column, "bien visible sans exacerber et en restant dans la
 * logique de notre design"): the row is in flow under the buttons at every width, its words in
 * the text ink, and each agent's mark stands on a square tile in the tint of the second button
 * (Talk to sales), the marks in the ink. The card still lays itself over the buttons.
 *
 * A disclosure: the card opens on hover (CSS), and on a press of the row (data-open, for touch
 * and keyboard), and closes on Escape (focus back on the row), on a press outside or when focus
 * leaves it. Closed, the card is visibility: hidden, so its copy button is out of the tab order.
 * The copy pushes no analytics event (track={false}).
 *
 * SINCE 2026-11-16 the homepage's closing card carries the same row (`place="cta"`), in place of
 * the outlined "Copy the setup line" pill it had since 2026-10-21: the founder had called an
 * outlined install pill ugly in the hero (2026-11-11), and the page showed the same action in two
 * looks. There the row is centred and its card opens centred over the card's buttons (setup.css).
 *
 * SINCE 2026-12-14 (the founder: "mets les agents les plus connus avec le works with (grok bot,
 * muse etc) enfin ceux que les best in class companies mettent", then "j enleverai les openclaw
 * hermes hein on est plutot a une aire grokbot muse quoi"): Claude, Codex, Grok Bot and Muse.
 * Muse (Meta) has no "add MCP server" setting: it builds a custom connector from the server's
 * address when asked in chat, and Muse Code reads MCP servers from its settings; Pancake's
 * sign-in had not been tried there on that day. Cursor stays out until it can connect
 * (LpAgentStart). The card says "your agent" since it is more than two.
 */
export function LpHeroInstall({ place = "hero" }: { place?: "hero" | "cta" } = {}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cardId = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className={place === "cta" ? "lp-hero-install lp-hero-install--cta" : "lp-hero-install"}
      data-open={open ? "" : undefined}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="lp-hero-install__row"
        aria-expanded={open}
        aria-controls={cardId}
        aria-label="Install Pancake in Claude Code, Codex, Grok Bot or Muse"
        onClick={() => setOpen((o) => !o)}
      >
        <span>Works with</span>
        <span className="lp-hero-install__marks" aria-hidden="true">
          <span className="lp-hero-install__mark">
            <ClaudeMark />
          </span>
          <span className="lp-hero-install__mark">
            <CodexMark />
          </span>
          <span className="lp-hero-install__mark">
            <GrokBotMark />
          </span>
          <span className="lp-hero-install__mark">
            <MuseMark />
          </span>
        </span>
      </button>
      <div id={cardId} className="lp-hero-install__card" role="group" aria-label="Install Pancake in your agent">
        <div className="lp-hero-install__head">
          <p className="lp-hero-install__title">Paste in your agent</p>
          <GuideCopyButton
            text={SETUP_LINE}
            blockId={`home-${place}-install`}
            label="Copy"
            ariaLabel="Copy the one-line setup for your agent"
            track={false}
          />
        </div>
        <p className="lp-hero-install__line">{SETUP_LINE}</p>
      </div>
    </div>
  );
}
