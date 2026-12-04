"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { PostHog } from "posthog-js";

import { cleanBankOutcome } from "@/lib/analytics/acquisition-bank.mjs";
import {
  isAcquisitionEventName,
  PANCAKE_ACQUISITION_EVENT,
} from "@/lib/analytics/data-layer";
import {
  cleanLandingUrl,
  cleanReferrer,
  INITIAL_TOUCH_PREFIX,
  LATEST_TOUCH_PREFIX,
  readAttribution,
  resolvePostHogTouch,
  TOUCH_KEYS,
  type PostHogTouch,
} from "@/lib/analytics/posthog-touch.mjs";
import { isProductionSiteHost, POSTHOG_ORIGIN } from "@/lib/site-config.mjs";

const POSTHOG_KEY = "phc_zPxWVjFcxYkbR7VnfdFkxvWdaGNChzVa2Yjmwe5PSrey";
const POSTHOG_HOST = POSTHOG_ORIGIN;
const POSTHOG_UI_HOST = "https://eu.posthog.com";

let initialized = false;
let lastCapturedPageUrl: string | null = null;

// posthog-js (60 KB compressed, 188 KB to parse) loads on demand since 2026-10-13
// (Lighthouse pass on PR #333): imported statically, it shipped in the first
// chunks of every page — preview builds included, where this component never
// renders — ahead of the first paint. Every call below queues until the library
// has arrived, then runs in the order it was made, so nothing captured in the
// meantime (an early CTA click, the first page view) is lost or reordered.
let client: PostHog | null = null;
let loading: Promise<PostHog> | null = null;
const pending: Array<(ph: PostHog) => void> = [];

function withPostHog(job: (ph: PostHog) => void) {
  if (client) {
    job(client);
    return;
  }
  pending.push(job);
  if (!loading) {
    loading = import("posthog-js").then((mod) => {
      client = mod.default;
      for (const queued of pending.splice(0)) queued(client);
      return client;
    });
  }
}

export function PostHogAttribution() {
  return (
    <Suspense fallback={null}>
      <PostHogAttributionEffects />
    </Suspense>
  );
}

function PostHogAttributionEffects() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  useEffect(() => {
    if (!isApprovedProductionHost()) return;
    if (initialized) return;

    withPostHog((posthog) => posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      ui_host: POSTHOG_UI_HOST,
      person_profiles: "identified_only",
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      // no scroll depth (2026-11-13): it only adds $prev_pageview_* scroll figures to a page
      // view that follows another in the same page (most links here are full loads) and to the
      // page-leave event, which is off. It read the page's height on every scroll event, which
      // made the browser redo its style and layout in the middle of each frame of a scroll
      disable_scroll_properties: true,
      capture_heatmaps: false,
      capture_performance: false,
      disable_session_recording: true,
      cross_subdomain_cookie: true,
      mask_personal_data_properties: true,
      custom_personal_data_properties: [
        "email",
        "secret",
        "token",
        "access_token",
        "code",
        "key",
        "password",
      ],
      before_send: (event) => {
        if (!event) return null;
        return {
          ...event,
          properties: sanitizePostHogProperties(event.properties),
          $set: sanitizePostHogProperties(event.$set),
          $set_once: sanitizePostHogProperties(event.$set_once),
        };
      },
    }));
    initialized = true;

    // Most links on the site are full page loads, so this runs on most pages of
    // a visit. lib/analytics/posthog-touch.mjs decides what the load is: a new
    // touch (a campaign or click id in the address, or a referrer outside
    // Pancake) or one more page, which leaves the stored touches alone.
    const load = { url: window.location.href, referrer: document.referrer };
    let touch: PostHogTouch | null = null;

    withPostHog((posthog) => {
      touch = resolvePostHogTouch({ ...load, stored: readStoredTouches(posthog) });
      if (touch.initial) posthog.register_once(touch.initial);
      if (touch.latest) {
        clearLatestTouchSuperProperties(posthog);
        posthog.register(touch.latest);
      }
      posthog.setPersonProperties(touch.person.set, touch.person.setOnce);
    });

    capturePageView();

    withPostHog((posthog) => {
      if (touch?.landingEvent) posthog.capture("marketing_landing_viewed", touch.landingEvent);
    });
  }, []);

  useEffect(() => {
    if (!isApprovedProductionHost()) return;
    capturePageView();
  }, [routeKey]);

  useEffect(() => {
    if (!isApprovedProductionHost()) return;
    const captureAcquisitionEvent = (rawEvent: Event) => {
      if (!(rawEvent instanceof CustomEvent) || !isRecord(rawEvent.detail)) return;
      const eventName = rawEvent.detail.event;
      if (!isAcquisitionEventName(eventName)) return;

      withPostHog((posthog) => posthog.capture(eventName, cleanAcquisitionProperties(rawEvent.detail)));
    };

    window.addEventListener(PANCAKE_ACQUISITION_EVENT, captureAcquisitionEvent);
    return () => window.removeEventListener(PANCAKE_ACQUISITION_EVENT, captureAcquisitionEvent);
  }, []);

  useEffect(() => {
    if (!isApprovedProductionHost()) return;
    const drain = () => {
      const state = (window as Window & { __pancakeAcquisitionBank?: { outcomes: unknown[] } }).__pancakeAcquisitionBank;
      if (!Array.isArray(state?.outcomes)) return;
      for (const raw of state.outcomes.splice(0, 20)) {
        const outcome = cleanBankOutcome(raw);
        if (outcome) withPostHog((posthog) => posthog.capture("acquisition_bank_completed", outcome));
      }
    };
    window.addEventListener("pancake:acquisition-bank", drain);
    drain(); // The pre-hydration bank may already have finished.
    return () => window.removeEventListener("pancake:acquisition-bank", drain);
  }, []);

  return null;
}

function readContext() {
  const context: Record<string, string> = {
    landing_url: cleanLandingUrl(window.location.href),
  };
  if (document.referrer) {
    const referrer = cleanReferrer(document.referrer);
    if (referrer) context.referrer = referrer;
  }
  return context;
}

/** The first and latest touch PostHog already holds for this browser. */
function readStoredTouches(posthog: PostHog) {
  const names = TOUCH_KEYS.flatMap((key) => [`${INITIAL_TOUCH_PREFIX}${key}`, `${LATEST_TOUCH_PREFIX}${key}`]);
  return Object.fromEntries(names.map((name) => [name, posthog.get_property(name)]));
}

function clearLatestTouchSuperProperties(posthog: PostHog) {
  for (const key of TOUCH_KEYS) {
    posthog.unregister(`${LATEST_TOUCH_PREFIX}${key}`);
  }
}

function capturePageView() {
  if (!isApprovedProductionHost()) return;
  const pageUrl = cleanLandingUrl(window.location.href);
  if (lastCapturedPageUrl === pageUrl) return;
  lastCapturedPageUrl = pageUrl;

  withPostHog((posthog) =>
    posthog.capture("$pageview", {
      $current_url: pageUrl,
      ...readAttribution(window.location.search),
      ...readContext(),
    }),
  );
}

/** Both domains, apex and www: `cross_subdomain_cookie` scopes PostHog's cookie to the one visited. */
function isApprovedProductionHost() {
  return isProductionSiteHost(window.location.hostname);
}

function sanitizePostHogProperties<T extends Record<string, unknown> | undefined>(properties: T): T {
  if (!properties) return properties;

  const sanitized = Object.fromEntries(
    Object.entries(properties).map(([key, value]) => {
      if (typeof value !== "string") return [key, value];

      const normalizedKey = key.toLowerCase();
      const isUrl = normalizedKey === "$current_url" || normalizedKey.endsWith("_url");
      const isReferrer = normalizedKey === "$referrer" || normalizedKey.endsWith("referrer");

      if (isReferrer) return [key, cleanReferrer(value)];
      return isUrl ? [key, cleanLandingUrl(value)] : [key, value];
    }),
  );

  return sanitized as T;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const ACQUISITION_PROPERTY_KEYS = new Set([
  "schema_version",
  "event_id",
  "event_timestamp_ms",
  "page_path",
  "page_location",
  "page_title",
  "funnel_stage",
  "conversion_tier",
  "attribution_id",
  "form_id",
  "lead_type",
  "cta_id",
  "open_method",
  "handoff_count",
  "failure_type",
  "status_code",
  "scheduler_id",
  "presentation",
  "block_id",
  "tab_id",
  "step_id",
  "video_id",
  "percent",
]);

function cleanAcquisitionProperties(detail: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(detail).filter(
      ([key, value]) =>
        ACQUISITION_PROPERTY_KEYS.has(key) &&
        (typeof value === "string" || typeof value === "number" || typeof value === "boolean"),
    ),
  );
}
