"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

/**
 * A list on /demo's card, in place of a native <select> (Tristan, 2026-12-03:
 * PayFit's demo form, a field with a chevron that opens its list right under
 * it). The ARIA 1.2 select-only combobox (WAI-ARIA APG): the focus stays on the
 * field while the arrow keys, Home and End move through the list; Enter, Space
 * or Tab picks; Escape closes; letters jump to the option they start; a click
 * outside closes.
 *
 * The answer's words are never inside what is clicked: the field and each
 * option are empty buttons named by aria-labelledby, and the words lie over
 * them in aria-hidden spans that let every click through, because Meta's and
 * LinkedIn's tags record the text of a clicked button (docs/analytics-v2.md).
 * For the same reason, ids hold numbers, never an answer.
 */

/** About one option's height, to choose between opening down and up. */
const OPTION_PX = 44;
/** Letters typed within this window make one search ("ma" → "Marketing…"). */
const TYPE_AHEAD_MS = 500;

/** The first option, after `from` and wrapping, that starts with `query`; a repeated letter cycles. */
function findByText(options: readonly string[], query: string, from: number): number {
  const order = options.map((_, i) => (from + i) % options.length);
  const starts = (prefix: string) => order.find((i) => options[i]!.toLowerCase().startsWith(prefix));
  const text = query.toLowerCase();
  const repeated = text.split("").every((ch) => ch === text[0]);
  return starts(text) ?? (repeated ? starts(text.charAt(0)) : undefined) ?? -1;
}

export function DemoSelect<T extends string>({
  id,
  label,
  placeholder,
  options,
  value,
  onChange,
  invalid,
  describedBy,
  fieldRef,
}: {
  /** the field's id; the label, the value, the list and its options take it as a prefix */
  id: string;
  label: string;
  placeholder: string;
  options: readonly T[];
  value: T | "";
  onChange: (value: T) => void;
  invalid?: boolean;
  describedBy?: string;
  /** the field itself, so the form can move the focus to it */
  fieldRef?: (field: HTMLButtonElement | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldEl = useRef<HTMLButtonElement | null>(null);
  const typed = useRef({ text: "", at: 0 });

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const chosen = value ? options.indexOf(value) : -1;

  // A click anywhere else closes the list: Safari never focuses a clicked
  // button, so a blur cannot be counted on.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function show(index = Math.max(chosen, 0)) {
    const box = fieldEl.current?.getBoundingClientRect();
    if (box) {
      const need = options.length * OPTION_PX + 16;
      const below = window.innerHeight - box.bottom;
      setUp(below < need && box.top > below);
    }
    setActive(index);
    setOpen(true);
    fieldEl.current?.focus();
  }

  function pick(index: number) {
    const option = options[index];
    if (option !== undefined && option !== value) onChange(option);
    setOpen(false);
    fieldEl.current?.focus();
  }

  /** Letters move to the option they start, and open the list. */
  function typeAhead(key: string) {
    const now = performance.now();
    const text = now - typed.current.at < TYPE_AHEAD_MS ? typed.current.text + key : key;
    typed.current = { text, at: now };
    // after the option shown, so the same letter again moves to the next one
    const index = findByText(options, text, (open ? active : chosen) + 1);
    if (index < 0) return;
    if (open) setActive(index);
    else show(index);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { key, altKey, ctrlKey, metaKey } = event;
    const last = options.length - 1;
    const typing = performance.now() - typed.current.at < TYPE_AHEAD_MS;
    if (key.length === 1 && !ctrlKey && !metaKey && !altKey && (key !== " " || typing)) {
      event.preventDefault();
      typeAhead(key);
      return;
    }
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) show();
      else if (key === "Home") show(0);
      else if (key === "End") show(last);
      else return;
      event.preventDefault();
      return;
    }
    switch (key) {
      case "ArrowDown":
      case "ArrowUp":
        if (altKey && key === "ArrowUp") pick(active);
        else setActive((i) => Math.min(Math.max(i + (key === "ArrowDown" ? 1 : -1), 0), last));
        break;
      case "Home":
      case "PageUp":
        setActive(0);
        break;
      case "End":
      case "PageDown":
        setActive(last);
        break;
      case "Enter":
      case " ":
        pick(active);
        break;
      case "Escape":
        event.stopPropagation();
        setOpen(false);
        break;
      case "Tab":
        // picks, and lets the focus move on (APG)
        pick(active);
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <div ref={rootRef} className="demo-form__field request-select">
      <label id={`${id}-label`} htmlFor={id} className="demo-form__label">
        {label}
      </label>
      <div className="request-select__box">
        <div className="request-select__control">
          <button
            ref={(el) => {
              fieldEl.current = el;
              fieldRef?.(el);
            }}
            id={id}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listId}
            aria-labelledby={`${id}-label ${id}-value`}
            aria-activedescendant={open ? optionId(active) : undefined}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className="request-select__field"
            onClick={() => (open ? setOpen(false) : show())}
            onKeyDown={onKeyDown}
            // a button clicks itself when Space comes up: the key was handled on the way down
            onKeyUp={(event) => event.key === " " && event.preventDefault()}
            onBlur={(event) => {
              if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
            }}
          />
          <span
            id={`${id}-value`}
            className="request-select__value"
            data-placeholder={value ? undefined : ""}
            aria-hidden="true"
          >
            {value || placeholder}
          </span>
        </div>
        <div
          id={listId}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="request-select__list"
          data-up={up || undefined}
          hidden={!open}
          // the focus stays on the field while an option is clicked
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((option, index) => (
            <div key={option} role="presentation" className="request-select__item">
              <button
                id={optionId(index)}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={index === chosen}
                aria-labelledby={`${optionId(index)}-name`}
                className="request-select__option"
                data-active={(open && index === active) || undefined}
                onMouseMove={() => index !== active && setActive(index)}
                onClick={() => pick(index)}
              />
              <span id={`${optionId(index)}-name`} className="request-select__name" aria-hidden="true">
                {option}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
