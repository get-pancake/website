"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";

import { AiSalesCall } from "@/components/sections/demo/AiSalesCall";
import { DemoCalendar } from "@/components/sections/demo/DemoCalendar";
import { DemoDetailsForm } from "@/components/sections/demo/DemoDetailsForm";
import { DemoTrustBand } from "@/components/sections/demo/DemoTrustBand";
import { ERRORS, JUICY, REQUEST as c } from "@/components/sections/demo/demo-copy";
import {
  AI_SALES_ENABLED,
  DEMO_REQUEST_TOOL_REPLY,
  demoRequestContext,
  demoRequestKnown,
} from "@/lib/ai-sales";
import { pushAcquisitionEvent, type DemoStepId } from "@/lib/analytics/data-layer";
import {
  DEMO_CHOICES,
  DEMO_EMAIL_MAX,
  DEMO_HONEYPOT,
  demoContextLine,
  demoRoute,
  type DemoChoiceKey,
  type DemoQualification,
  type DemoResponse,
} from "@/lib/demo-qualification";
import { isPersonalEmail } from "@/lib/personal-email";

/**
 * /demo. One card, one question at a time (2026-12-02, Tristan; docs/demo-policy.md):
 *   goal ──▶ role ──▶ size ──▶ work email ──POST /api/demo-request──▶
 *     book   → the call's calendar, in the card ──Calendly's message──▶ booked, with optional questions
 *     review → "Request received": the team's queue emails a booking link
 * The first three are one click each and move on by themselves. The API decides
 * the route (lib/demo-qualification.ts demoRoute); the email step only uses it to
 * say what comes next. It replaces the eleven-field form whose every request
 * waited for a review.
 *
 * Juicy, the ElevenLabs voice agent (AiSalesCall), opens from every state. It
 * answers questions; the page tells it where the visitor is, that sign-up is
 * closed and that nothing is booked on the call (lib/ai-sales.ts).
 *
 * Analytics: `demo_step` (lib/analytics/data-layer.ts), once per step and page
 * load, to see where visitors stop. Step names only, never an answer. That is
 * also why an option's words lie over its button and not inside it: the ad tags
 * record the text of the button that was clicked (docs/analytics-v2.md).
 */

const STEPS = ["goal", "role", "size", "email"] as const;
const TITLE_ID = "request-title";
/** A click this soon after the card changed was meant for what was there (= AiSalesCall's). */
const SWAP_GUARD_MS = 400;

type Draft = Record<DemoChoiceKey | "email", string>;
type View =
  | { kind: "form"; step: number }
  | { kind: "calendar" | "booked" | "review"; id: string; answers: DemoQualification };

const EMPTY: Draft = { goal: "", role: "", size: "", email: "" };

export default function DemoRequestFlow() {
  const [view, setView] = useState<View>({ kind: "form", step: 0 });
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [talking, setTalking] = useState(false);
  useEffect(() => setReady(true), []);

  const submissionId = useRef("");
  const inFlight = useRef(false);
  const cardRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const sentSteps = useRef(new Set<DemoStepId>());
  const reached = useCallback((id: DemoStepId) => {
    if (sentSteps.current.has(id)) return;
    sentSteps.current.add(id);
    pushAcquisitionEvent("demo_step", { step_id: id });
  }, []);

  // Each new step takes the focus (not the first paint): the email field, or
  // the heading. The calendar is taller than a laptop's first screen, so its
  // card scrolls to the top; a shorter state that starts above the screen comes
  // back into view.
  const screen = view.kind === "form" ? STEPS[view.step]! : view.kind;
  const shown = useRef(screen);
  const changedAt = useRef(0);
  useEffect(() => {
    if (shown.current === screen) return;
    shown.current = screen;
    changedAt.current = performance.now();
    (screen === "email" ? emailRef.current : titleRef.current)?.focus({ preventScroll: true });
    const card = cardRef.current;
    if (!card) return;
    const box = card.getBoundingClientRect();
    if (box.top < 0 || (screen === "calendar" && box.bottom > window.innerHeight)) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
    }
  }, [screen]);

  /**
   * The second click of a double-click lands on the next question, or on a link
   * under it: ignored. The voice call's dialog is a portal with its own guard.
   */
  function ignoreStray(event: ReactMouseEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.target as Node)) return;
    if (event.detail > 1 || performance.now() - changedAt.current < SWAP_GUARD_MS) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  /** A changed answer is a new request. */
  function answer(key: keyof Draft, value: string) {
    if (draft[key] === value) return;
    submissionId.current = "";
    setError("");
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function choose(step: number, key: DemoChoiceKey, value: string) {
    answer(key, value);
    const next = STEPS[step + 1];
    if (!next || next === "goal") return;
    reached(next);
    setView({ kind: "form", step: step + 1 });
  }

  function restart() {
    submissionId.current = "";
    setDraft(EMPTY);
    setError("");
    setView({ kind: "form", step: 0 });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return;
    const form = e.currentTarget;
    const email = draft.email.trim().toLowerCase();
    if (isPersonalEmail(email)) {
      setError(ERRORS.emailPersonal);
      emailRef.current?.focus();
      return;
    }
    inFlight.current = true;
    setPending(true);
    setError("");
    if (!submissionId.current) submissionId.current = crypto.randomUUID();
    const id = submissionId.current;
    try {
      const response = await fetch("/api/demo-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          email,
          submissionId: id,
          [DEMO_HONEYPOT]: new FormData(form).get(DEMO_HONEYPOT) ?? "",
        }),
        signal: AbortSignal.timeout(25_000),
      });
      const result = (await response.json().catch(() => null)) as DemoResponse | null;
      if (!result?.ok) {
        setError(result?.error || c.errors.failed);
        return;
      }
      const kind = result.route === "book" ? "calendar" : "review";
      reached(kind);
      setView({ kind, id, answers: { ...(draft as DemoQualification), email } });
    } catch (err) {
      setError(err instanceof Error && err.name === "TimeoutError" ? c.errors.timeout : c.errors.failed);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  const onBooked = useCallback(() => {
    reached("booked");
    setView((current) => (current.kind === "calendar" ? { ...current, kind: "booked" } : current));
  }, [reached]);
  const onDetails = useCallback(() => reached("details"), [reached]);

  function title(text: string) {
    return (
      <h2 ref={titleRef} tabIndex={-1} id={TITLE_ID} className="lp-display">
        {text}
      </h2>
    );
  }

  function talkToJuicy(className: string) {
    return (
      <button
        type="button"
        data-ai-sales-trigger=""
        disabled={!ready}
        className={className}
        onClick={() => setTalking(true)}
      >
        {JUICY.talk}
      </button>
    );
  }

  /** The small print: Juicy as a link, then the privacy policy. */
  function fine() {
    return (
      <p className="request-fine">
        {AI_SALES_ENABLED && (
          <>
            {JUICY.linkBefore}
            {talkToJuicy("preview-link")}
            {JUICY.linkAfter}
          </>
        )}
        <a href="/privacy">Privacy policy</a>
      </p>
    );
  }

  function back(step: number) {
    return (
      <button type="button" className="preview-link" onClick={() => setView({ kind: "form", step: step - 1 })}>
        ← {c.back}
      </button>
    );
  }

  function formStep(step: number) {
    const key = STEPS[step]!;
    const progress = (
      <div className="request-progress">
        <span className="request-eyebrow">{c.eyebrow}</span>
        <span className="lp-sr-only">{c.progress(step + 1, STEPS.length)}</span>
        <span className="demo-form__progress-bar" aria-hidden="true">
          {STEPS.map((name, i) => (
            <span key={name} className="demo-form__progress-seg" data-filled={i <= step ? "" : undefined} />
          ))}
        </span>
      </div>
    );

    if (key !== "email") {
      return (
        <div className="request-step">
          {progress}
          {title(c.questions[key])}
          {step === 0 && <p className="request-muted">{c.lede}</p>}
          <div className="request-options" role="group" aria-labelledby={TITLE_ID}>
            {DEMO_CHOICES[key].map((option, i) => (
              <div key={option} className="request-choice">
                <button
                  type="button"
                  className="request-option"
                  aria-labelledby={`request-choice-${i}`}
                  aria-pressed={draft[key] === option}
                  disabled={!ready}
                  onClick={() => choose(step, key, option)}
                />
                <span id={`request-choice-${i}`} className="request-choice__name" aria-hidden="true">
                  {option}
                </span>
              </div>
            ))}
          </div>
          {step > 0 ? (
            <>
              <div className="request-actions">{back(step)}</div>
              {fine()}
            </>
          ) : (
            <>
              {AI_SALES_ENABLED && (
                <div className="request-actions">{talkToJuicy("lp-btn lp-btn--outline")}</div>
              )}
              <p className="request-fine">
                {AI_SALES_ENABLED && `${JUICY.note} `}
                <a href="/privacy">Privacy policy</a>
              </p>
            </>
          )}
        </div>
      );
    }

    const next = c.email[demoRoute(draft as DemoQualification)];
    return (
      <form className="request-step" onSubmit={submit}>
        {/* never a real field: bots fill it, humans never see it */}
        <div className="lp-sr-only" aria-hidden="true">
          <label>
            Leave empty
            <input name={DEMO_HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        {progress}
        {title(next.title)}
        <p id="request-email-note" className="request-muted">
          {next.lede}
        </p>
        <fieldset className="demo-form__group request-email" disabled={pending}>
          <div className="demo-form__field">
            <label className="demo-form__label" htmlFor="request-email">
              {c.email.label}
            </label>
            <input
              ref={emailRef}
              id="request-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={DEMO_EMAIL_MAX}
              placeholder={c.email.placeholder}
              className="demo-form__input"
              value={draft.email}
              onChange={(e) => answer("email", e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby="request-email-note request-email-error"
            />
          </div>
          <p id="request-email-error" className="request-error" role="alert">
            {error}
          </p>
          <div className="request-actions">
            {back(step)}
            <button type="submit" className="lp-btn lp-btn--primary" disabled={!ready || pending}>
              {pending ? c.email.sending : `${next.submit} →`}
            </button>
          </div>
        </fieldset>
        {fine()}
      </form>
    );
  }

  return (
    <main id="main-content" className="lp lp-demo request-preview">
      <header className="request-nav">
        <a href="/" aria-label="Pancake home">
          <img src="/lp/lp-nav-logo.svg" alt="Pancake" width={115} height={56} />
        </a>
        <span>Let’s build your GTM factory.</span>
      </header>
      <section className="request-layout" data-view={view.kind}>
        <div className="request-brand-left">
          <div className="request-brand-pitch">
            <p className="request-brand-eyebrow">Now in early access</p>
            <h1 className="lp-display request-brand-title">Create your GTM factory</h1>
            <h2 className="request-brand-lede">
              Give your agent the brain, the data and the tools to run your go-to-market
            </h2>
          </div>
          <DemoTrustBand />
        </div>
        <section ref={cardRef} className="request-card" aria-labelledby={TITLE_ID} onClickCapture={ignoreStray}>
          {talking && (
            <AiSalesCall
              known={demoRequestKnown(draft.email)}
              sent={false}
              returnsTo={view.kind === "form" || view.kind === "calendar" ? view.kind : "request"}
              context={demoRequestContext(view.kind)}
              onFormAnswers={async () => ({
                ok: false,
                field: "team_size",
                message: DEMO_REQUEST_TOOL_REPLY.form,
              })}
              onSlot={() => ({ ok: false, message: DEMO_REQUEST_TOOL_REPLY.slot })}
              onClose={() => setTalking(false)}
            />
          )}
          {view.kind === "form" ? (
            formStep(view.step)
          ) : view.kind === "calendar" ? (
            <>
              {title(c.calendar.title)}
              <p className="request-muted">{c.calendar.lede}</p>
              <DemoCalendar email={view.answers.email} context={demoContextLine(view.answers)} onBooked={onBooked} />
              {fine()}
            </>
          ) : view.kind === "booked" ? (
            <div className="request-success">
              <span className="request-badge">{c.booked.badge}</span>
              {title(c.booked.title)}
              <p>{c.booked.body}</p>
              <DemoDetailsForm id={view.id} email={view.answers.email} onSent={onDetails} />
              {fine()}
            </div>
          ) : (
            <div className="request-success">
              <span className="request-badge">{c.review.badge}</span>
              {title(c.review.title)}
              <p>
                {c.review.bodyBefore}
                <strong>{view.answers.email}</strong>
                {c.review.bodyAfter}
              </p>
              <p>{c.review.note}</p>
              {AI_SALES_ENABLED && (
                <>
                  <div className="request-actions">{talkToJuicy("lp-btn lp-btn--primary")}</div>
                  <p className="request-fine">{JUICY.noteSent}</p>
                </>
              )}
              <button type="button" className="preview-link" onClick={restart}>
                {c.review.again}
              </button>
            </div>
          )}
        </section>
      </section>
      <footer className="request-footer">
        <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a>
      </footer>
    </main>
  );
}
