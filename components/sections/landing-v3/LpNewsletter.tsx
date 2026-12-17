"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import "@/app/_styles/landing-v3/newsletter.css";

/**
 * The footer's email field (2026-12-16): a short label and one bar, the button set inside its
 * right end. It opens the footer on a computer and sits under the folding rows on a phone
 * (LpFooter.tsx has one for each). A subscriber becomes a Loops contact whose source is
 * "Pancake footer"; NEXT_PUBLIC_LOOPS_NEWS_LIST_ID, optional, also puts them on that mailing
 * list. Development and previews show the same field and send nothing: they say so once someone
 * subscribes.
 */
const FORM_URL = "https://app.loops.so/api/newsletter-form/cmo1z83gc0c0n0iyg9elkt0yc";
const LIST_ID = process.env.NEXT_PUBLIC_LOOPS_NEWS_LIST_ID?.trim();
const PREVIEW =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";

type Status = "idle" | "sending" | "success" | "limited" | "error" | "preview";

const messages: Record<Status, string> = {
  idle: "",
  sending: "Subscribing…",
  success: "Thanks for subscribing!",
  limited: "Too many attempts. Please try again in a few minutes.",
  error: "We couldn’t save your email. Please try again.",
  preview: "This is a preview: nothing was sent.",
};

export function LpNewsletter() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const disabled = status === "sending" || status === "success";

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || !input.current) return;

    const email = input.current.value.trim();
    if (!email || !input.current.reportValidity()) return;
    if (PREVIEW) return setStatus("preview");
    // a bot filled the trap: it hears yes, and nothing is sent
    if (new FormData(event.currentTarget).get("website")) return setStatus("success");
    setStatus("sending");

    const body = new URLSearchParams({ email, source: "Pancake footer" });
    if (LIST_ID) body.set("mailingLists", LIST_ID);
    try {
      const response = await fetch(FORM_URL, {
        method: "POST",
        body,
        signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(10000) : undefined,
      });
      if (response.status === 429) {
        setStatus("limited");
      } else if (response.ok && (await response.json())?.success === true) {
        if (input.current) input.current.value = "";
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="lp-news" aria-label="Email updates" onSubmit={subscribe}>
      <label htmlFor={id} className="lp-news-label">
        Subscribe for updates
      </label>
      <div className="lp-news-bar">
        <input
          ref={input}
          id={id}
          type="email"
          autoComplete="email"
          aria-describedby={id + "-status"}
          placeholder="Email address"
          maxLength={254}
          required
          disabled={disabled}
        />
        <button className="lp-btn lp-btn--tinted" type="submit" disabled={disabled}>
          Subscribe
        </button>
      </div>
      {/* never a real field: bots fill it, humans never see it */}
      <div className="lp-sr-only" aria-hidden="true">
        <label>
          Leave empty
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <p id={id + "-status"} className="lp-news-status" role="status">
        {messages[status]}
      </p>
    </form>
  );
}
