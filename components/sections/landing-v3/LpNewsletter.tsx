"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import "@/app/_styles/landing-v3/newsletter.css";

const FORM_URL = "https://app.loops.so/api/newsletter-form/cmo1z83gc0c0n0iyg9elkt0yc";
const LIST_ID = process.env.NEXT_PUBLIC_LOOPS_NEWS_LIST_ID?.trim();
const PREVIEW =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";

type Status = "idle" | "sending" | "success" | "limited" | "error";

const messages: Record<Status, string> = {
  idle: "",
  sending: "Subscribing…",
  success: "Thanks for subscribing!",
  limited: "Too many attempts. Please try again in a few minutes.",
  error: "We couldn’t save your email. Please try again.",
};

export function LpNewsletter() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  if (!LIST_ID && !PREVIEW) return null;

  const disabled = PREVIEW || status === "sending" || status === "success";

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || !LIST_ID || !input.current) return;

    const email = input.current.value.trim();
    if (!email || !input.current.reportValidity()) return;
    setStatus("sending");

    try {
      const response = await fetch(FORM_URL, {
        method: "POST",
        body: new URLSearchParams({ email, source: "Pancake footer", mailingLists: LIST_ID }),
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
    <form className="lp-news" aria-label="Pancake newsletter" onSubmit={subscribe}>
      <label htmlFor={id} className="lp-news-copy">
        Get Pancake product news and hear when self-serve opens.
      </label>
      <div className="lp-news-fields">
        <input
          ref={input}
          id={id}
          type="email"
          autoComplete="email"
          aria-label="Email address"
          aria-describedby={id + "-status"}
          placeholder="Email address"
          maxLength={254}
          required
          disabled={disabled}
        />
        <button className="lp-btn lp-btn--tinted" type="submit" disabled={disabled}>
          Subscribe
        </button>
        <p id={id + "-status"} className="lp-news-status" role="status">
          {PREVIEW ? "Preview only. Subscriptions are disabled." : messages[status]}
        </p>
      </div>
    </form>
  );
}
