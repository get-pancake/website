"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { DEMO_DETAILS, type DemoDetailKey, type DemoDetails } from "@/lib/demo-qualification";
import { REQUEST } from "./demo-copy";

const c = REQUEST.details;
const KEYS = Object.keys(DEMO_DETAILS) as DemoDetailKey[];

/**
 * The optional questions under "You're booked" (DemoRequestFlow): CRM, outbound
 * tool, volume and timing, so the host comes prepared. They were part of the
 * form until 2026-12-02; now they can only add to a booked call, never stand in
 * its way. POST /api/demo-request/details adds them to the request, with the
 * token the calendar came with (lib/demo-details-token.ts).
 */
export function DemoDetailsForm({
  id,
  email,
  token,
  onSent,
}: {
  id: string;
  email: string;
  token: string;
  onSent: () => void;
}) {
  const [details, setDetails] = useState<DemoDetails>({});
  const [state, setState] = useState<"open" | "sending" | "sent">("open");
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const sentRef = useRef<HTMLParagraphElement>(null);
  // The button that had the focus is gone: the thank-you line takes it.
  useEffect(() => {
    if (state === "sent") sentRef.current?.focus({ preventScroll: true });
  }, [state]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (inFlight.current) return;
    if (!KEYS.some((key) => details[key])) {
      setError(c.empty);
      return;
    }
    inFlight.current = true;
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/demo-request/details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: id, email, detailsToken: token, ...details }),
        signal: AbortSignal.timeout(20_000),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (result?.ok !== true) {
        setError(result?.error || REQUEST.errors.failed);
        setState("open");
        return;
      }
      setState("sent");
      onSent();
    } catch {
      setError(REQUEST.errors.failed);
      setState("open");
    } finally {
      inFlight.current = false;
    }
  }

  if (state === "sent")
    return (
      <p ref={sentRef} tabIndex={-1}>
        {c.sent}
      </p>
    );
  return (
    <form className="request-details" onSubmit={submit}>
      <h3 className="request-details__title">{c.title}</h3>
      <p className="request-muted">{c.lede}</p>
      <fieldset className="demo-form__group request-details__fields" disabled={state === "sending"}>
        {KEYS.map((key) => (
          <div key={key} className="demo-form__field">
            <label className="demo-form__label" htmlFor={`request-${key}`}>
              {c.labels[key]}
            </label>
            <div className="demo-form__select-wrap">
              <select
                id={`request-${key}`}
                name={key}
                className="demo-form__input demo-form__select"
                value={details[key] ?? ""}
                onChange={(e) => {
                  setError("");
                  setDetails((current) => ({ ...current, [key]: e.target.value }));
                }}
              >
                <option value="">{c.choose}</option>
                {DEMO_DETAILS[key].map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </fieldset>
      <p className="request-error" role="alert">
        {error}
      </p>
      <button type="submit" className="lp-btn lp-btn--outline" disabled={state === "sending"}>
        {state === "sending" ? REQUEST.email.sending : c.submit}
      </button>
    </form>
  );
}
