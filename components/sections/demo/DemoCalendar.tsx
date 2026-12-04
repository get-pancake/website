"use client";

import { useEffect, useRef, useState } from "react";

import {
  CALENDLY_MIN_PAGE_HEIGHT,
  CALENDLY_ORIGIN,
  CALENDLY_TWO_COLUMN_MIN,
  calendlyPageHeight,
  demoCallEmbedUrl,
  isCalendlyEventScheduled,
} from "@/lib/booking";
import { BOOKING, REQUEST } from "./demo-copy";

/**
 * The demo call's calendar inside /demo's card, once /api/demo-request
 * answers `book` (DemoRequestFlow): an Inline embed prefilled with the email
 * and the answers line (lib/booking.ts demoCallEmbedUrl). Nothing from Calendly
 * loads before that answer. `onBooked` fires once, on Calendly's own
 * event_scheduled message; messages are trusted only from Calendly's origin AND
 * this frame. Height and blocked-frame handling are WgBookDemo's.
 */

/** Calendly's first page_height report comes once its app has started: long enough for a slow phone. */
const FRAME_STUCK_MS = 6000;

export function DemoCalendar({
  email,
  context,
  onBooked,
}: {
  email: string;
  /** the answers, for the event's prep question: the host reads them before the call */
  context: string;
  onBooked: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [stuck, setStuck] = useState(false);
  const loaded = useRef(false);
  const booked = useRef(false);
  const onBookedRef = useRef(onBooked);
  useEffect(() => {
    onBookedRef.current = onBooked;
  }, [onBooked]);

  // Built after mount: the card's own colors (Calendly cannot take a
  // transparent page) and the compact layout, calendar first, because the card
  // is narrower than Calendly's two-column page.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const card = getComputedStyle(wrap.closest<HTMLElement>(".request-card") ?? wrap);
    loaded.current = false;
    setStuck(false);
    setSrc(
      demoCallEmbedUrl(email, context, {
        compact: wrap.clientWidth < CALENDLY_TWO_COLUMN_MIN,
        colors: {
          background: card.backgroundColor,
          text: card.color,
          primary: getComputedStyle(wrap).getPropertyValue("--request-cal-primary"),
        },
      }),
    );
  }, [email, context]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== CALENDLY_ORIGIN) return;
      const frame = frameRef.current;
      if (!frame || event.source !== frame.contentWindow) return;
      if (isCalendlyEventScheduled(event.data)) {
        if (booked.current) return;
        booked.current = true;
        onBookedRef.current();
        return;
      }
      const height = calendlyPageHeight(event.data);
      if (height === null || height < CALENDLY_MIN_PAGE_HEIGHT) return;
      loaded.current = true;
      setStuck(false);
      wrapRef.current?.style.setProperty("--request-cal-h", `${height}px`);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // A frame that never reports a real page height (blocked third-party
  // storage, an extension): after a beat, the same calendar in a new tab.
  useEffect(() => {
    if (!src) return;
    const timer = window.setTimeout(() => {
      if (!loaded.current) setStuck(true);
    }, FRAME_STUCK_MS);
    return () => window.clearTimeout(timer);
  }, [src]);

  return (
    <div className="request-cal">
      <div ref={wrapRef} className="request-cal__frame">
        {src ? (
          <iframe
            ref={frameRef}
            src={src}
            title={REQUEST.calendar.frameTitle}
            allow="clipboard-write"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : null}
      </div>
      <p className="request-cal__fallback" role="status">
        {stuck && src ? (
          <>
            {BOOKING.fallbackBefore}
            <a href={src} target="_blank" rel="noopener noreferrer">
              {BOOKING.fallbackLink}
            </a>
            {BOOKING.fallbackAfter}
          </>
        ) : null}
      </p>
    </div>
  );
}
