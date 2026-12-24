/**
 * Vendor-neutral acquisition events for the landing funnel.
 *
 * This module is deliberately an allow-list: callers cannot attach arbitrary
 * form values, URLs, or query strings to an event. GTM owns all vendor mapping;
 * UI components only publish these product-level events to `dataLayer`.
 */

export const WAITLIST_CTA_IDS = [
  "waitlist_nav",
  "waitlist_hero",
  "waitlist_lead_finding",
  "waitlist_pricing_card",
  "waitlist_final",
  "waitlist_pricing_page",
] as const;

export const CALL_CTA_IDS = [
  "call_nav",
  "call_hero",
  "call_final",
  "call_pricing_page",
  "call_careers",
  // The 7 comparison pages (2026-10-07): their own Book a demo ids, so these clicks
  // don't merge into the homepage call_hero / call_final.
  "call_compare_hero",
  "call_compare_final",
  // /plays (example Plays, 2026-10-07): the head's Book a demo.
  "call_plays_hero",
  // The 404 page's "Book a demo" (2026-10-07), apart from the nav and hero metrics.
  "call_404",
  // 2026-12-01: Book a demo took Start free's place on the homepage pricing card and on the
  // Claude guide's two buttons, each with its own id as app_pricing_card and the guide's had.
  "call_pricing_card",
  "call_guide_claude_hero",
  "call_guide_claude_final",
  // 2026-12-18: a Book a demo halfway down the homepage ("What you get from one GTM warehouse")
  // and the use case pages (after the account example).
  "call_why",
  "call_use_case_example",
] as const;

/** The "Get started" links to app.getpancake.ai (waitlist retired 2026-08-24). */
export const APP_CTA_IDS = [
  "app_nav",
  "app_hero",
  "app_lead_finding",
  "app_pricing_card",
  "app_final",
  "app_pricing_page",
  // /guides/claude (the ManyChat DM page, 2026-10-06): its two Start free links.
  "app_guide_claude_hero",
  "app_guide_claude_final",
  // The 7 comparison pages (GtmComparisonPage, 2026-10-07): hero and closing Start free.
  "app_compare_hero",
  "app_compare_final",
  // /plays (example Plays, 2026-10-07): the head's Start free. Its CTA card and pricing card
  // keep the shared app_final / app_pricing_card ids, as /for pages do.
  "app_plays_hero",
  // 2026-10-07: the 404 page's Start free and the /demo personal-email
  // error's "Start free" text link.
  "app_404",
  "app_demo_personal_email",
] as const;

/** Sign-in links for returning customers (2026-10-07): the nav bar + phone
 *  sheet (signin_nav) and the footer's "Sign in" (signin_footer, formerly
 *  "Open the app"). Tagged for click triggers, but kept OUT of APP_CTA_IDS on
 *  purpose: a returning user signing in is not an acquisition click, so these
 *  never fire app_cta_clicked. */
export const SIGNIN_CTA_IDS = ["signin_nav", "signin_footer"] as const;

export type WaitlistCtaId = (typeof WAITLIST_CTA_IDS)[number];
export type CallCtaId = (typeof CALL_CTA_IDS)[number];
export type AppCtaId = (typeof APP_CTA_IDS)[number];
export type AcquisitionCtaId = WaitlistCtaId | CallCtaId | AppCtaId;

const WAITLIST_CTA_ID_SET = new Set<string>(WAITLIST_CTA_IDS);
const CALL_CTA_ID_SET = new Set<string>(CALL_CTA_IDS);
const APP_CTA_ID_SET = new Set<string>(APP_CTA_IDS);
/** Query keys a page_location keeps (campaign and click ids); every other query value is dropped. */
export const ATTRIBUTION_QUERY_KEYS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "fbclid",
  "gclid",
  "gbraid",
  "wbraid",
  "li_fat_id",
  "msclkid",
  "rdt_cid",
  "ttclid",
  "twclid",
]);

export function isWaitlistCtaId(value: string | null): value is WaitlistCtaId {
  return value !== null && WAITLIST_CTA_ID_SET.has(value);
}

export function isCallCtaId(value: string | null): value is CallCtaId {
  return value !== null && CALL_CTA_ID_SET.has(value);
}

export function isAppCtaId(value: string | null): value is AppCtaId {
  return value !== null && APP_CTA_ID_SET.has(value);
}

type LeadFormContext = {
  form_id: "landing_waitlist";
  lead_type: "waitlist";
  cta_id: WaitlistCtaId;
};

type SchedulerContext = {
  /** The Calendly routing form. */
  scheduler_id: "d3zd-2yc-x2s";
  cta_id: CallCtaId;
};

export type AcquisitionEventPayloads = {
  lead_form_viewed: LeadFormContext & { open_method: "cta" };
  lead_form_started: LeadFormContext;
  scheduler_opened: SchedulerContext & { presentation: "embed" };
  scheduler_loaded: SchedulerContext & { presentation: "embed" };
  scheduler_fallback_clicked: SchedulerContext;
  lead_submit_failed: LeadFormContext & {
    failure_type: "validation" | "server" | "network";
    status_code?: number;
  };
  lead_submitted: LeadFormContext & { handoff_count: number };
  app_cta_clicked: { cta_id: AppCtaId };
  /** /guides/claude: a Copy button copied its block (prompt, command, code or the whole .md). */
  guide_claude_copy: { block_id: string };
  /** /guides/claude: the visitor picked an AI client tab in step 02. */
  guide_claude_tab: { tab_id: GuideClaudeTabId };
  /** /demo: the visitor reached this step of the card (2026-12-02), never what they answered. */
  demo_step: { step_id: DemoStepId };
  /** The demo film (LpVideo: the search landings, the comparison pages and /white-glove's hero): the first play of the page load. */
  demo_video_started: { video_id: string };
  /** The film's playhead first passed 25, 50 or 75 % of its length in this page load. */
  demo_video_progress: { video_id: string; percent: DemoVideoPercent };
  /** The film reached its end in this page load. */
  demo_video_completed: { video_id: string };
};

/**
 * The steps of /demo's card, in order, each sent once per page load. `role`
 * means the goal was answered (the goal is the page view) and the second
 * screen shows: the role, the company type, the size and the email, since
 * 2026-12-03 (`size` and `email` were screens of their own until then). Then
 * `calendar` or `review`, `booked` when Calendly reports the booking, and
 * `details` when the optional questions were sent.
 */
export const DEMO_STEP_IDS = ["role", "calendar", "review", "booked", "details"] as const;
export type DemoStepId = (typeof DEMO_STEP_IDS)[number];
const DEMO_STEP_ID_SET = new Set<string>(DEMO_STEP_IDS);

/** Watch-through milestones the demo film reports (each at most once per page load). */
export const DEMO_VIDEO_PERCENTS = [25, 50, 75] as const;
export type DemoVideoPercent = (typeof DEMO_VIDEO_PERCENTS)[number];
/** Video ids are the film's file name without `.mp4` (`lp-video-data.ts`, e.g. `pancake-demo-v3`), never user text. */
const DEMO_VIDEO_ID = /^[a-z0-9-]{1,40}$/;

export const GUIDE_CLAUDE_TAB_IDS = ["claude", "claude-code", "chatgpt", "codex", "other"] as const;
export type GuideClaudeTabId = (typeof GUIDE_CLAUDE_TAB_IDS)[number];
const GUIDE_CLAUDE_TAB_ID_SET = new Set<string>(GUIDE_CLAUDE_TAB_IDS);
/** Block ids are fixed slugs in the page source (guide-copy.ts), never user text. */
const GUIDE_CLAUDE_BLOCK_ID = /^[a-z0-9-]{1,40}$/;

export type AcquisitionEventName = keyof AcquisitionEventPayloads;
export const PANCAKE_ACQUISITION_EVENT = "pancake:acquisition-event";

const ACQUISITION_EVENT_NAMES = new Set<AcquisitionEventName>([
  "lead_form_viewed",
  "lead_form_started",
  "scheduler_opened",
  "scheduler_loaded",
  "scheduler_fallback_clicked",
  "lead_submit_failed",
  "lead_submitted",
  "app_cta_clicked",
  "guide_claude_copy",
  "guide_claude_tab",
  "demo_step",
  "demo_video_started",
  "demo_video_progress",
  "demo_video_completed",
]);

export function isAcquisitionEventName(value: unknown): value is AcquisitionEventName {
  return typeof value === "string" && ACQUISITION_EVENT_NAMES.has(value as AcquisitionEventName);
}

type EventMetadata = {
  funnelStage: "lead" | "meeting" | "app";
  conversionTier: "primary" | "micro" | "diagnostic";
};

const EVENT_METADATA: Record<AcquisitionEventName, EventMetadata> = {
  lead_form_viewed: { funnelStage: "lead", conversionTier: "micro" },
  lead_form_started: { funnelStage: "lead", conversionTier: "micro" },
  scheduler_opened: { funnelStage: "meeting", conversionTier: "micro" },
  scheduler_loaded: { funnelStage: "meeting", conversionTier: "micro" },
  scheduler_fallback_clicked: { funnelStage: "meeting", conversionTier: "micro" },
  lead_submit_failed: { funnelStage: "lead", conversionTier: "diagnostic" },
  lead_submitted: { funnelStage: "lead", conversionTier: "primary" },
  // CTA clicks are micro by contract — signups convert in-app, not here.
  app_cta_clicked: { funnelStage: "app", conversionTier: "micro" },
  // Guide engagement, never a conversion: no GTM trigger maps these yet.
  guide_claude_copy: { funnelStage: "app", conversionTier: "diagnostic" },
  guide_claude_tab: { funnelStage: "app", conversionTier: "diagnostic" },
  // Where visitors stop on /demo. `booked` is the browser's word for it, so it stays micro:
  // the calendar is the source of truth for meetings. No GTM trigger maps it yet.
  demo_step: { funnelStage: "meeting", conversionTier: "micro" },
  // Film engagement, never a conversion: PostHog captures these, no GTM trigger maps them yet.
  demo_video_started: { funnelStage: "app", conversionTier: "diagnostic" },
  demo_video_progress: { funnelStage: "app", conversionTier: "diagnostic" },
  demo_video_completed: { funnelStage: "app", conversionTier: "diagnostic" },
};

type DataLayerWindow = Window & {
  dataLayer?: Array<Record<string, unknown>>;
};

/**
 * Hands one event to Google Tag Manager. Once the container has loaded,
 * `dataLayer.push` is Google's own function and runs its tags on the spot, so
 * an error inside Google's code throws back into the caller: from a React
 * effect it would swap the whole page for app/error.tsx. The app hit exactly
 * that on its login page on 2026-11-17 (get-pancake/pancake-cmo#2305). The
 * event is dropped instead and the page stays. Only the push is guarded: an
 * error in our own code around it still surfaces. Every push goes through here
 * (scripts/data-layer-push.test.mjs checks no file pushes on its own).
 *
 * @returns whether Google's tag took the event
 */
export function pushToDataLayer(event: Record<string, unknown>): boolean {
  const analyticsWindow = window as DataLayerWindow;
  analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
  try {
    analyticsWindow.dataLayer.push(event);
    return true;
  } catch {
    return false;
  }
}

/**
 * GTM's data model can retain a Data Layer Variable from an earlier push.
 * Supplying every optional mapped field on every event prevents, for example,
 * a failed submission's `failure_type` from leaking onto the next Lead.
 */
export function emptyMappedEventFields() {
  return {
    page_view_kind: null,
    funnel_stage: null,
    conversion_tier: null,
    cta_id: null,
    form_id: null,
    lead_type: null,
    handoff_count: null,
    failure_type: null,
    status_code: null,
    scheduler_id: null,
    presentation: null,
    attribution_id: null,
    block_id: null,
    tab_id: null,
    step_id: null,
    video_id: null,
    percent: null,
  };
}

export function readAttributionId() {
  if (typeof document === "undefined") return null;

  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("pancake_attribution="));
  if (!cookie) return null;

  try {
    const value = decodeURIComponent(cookie.slice("pancake_attribution=".length));
    const parsed = JSON.parse(value) as { aid?: unknown };
    return typeof parsed.aid === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(parsed.aid)
      ? parsed.aid
      : null;
  } catch {
    return null;
  }
}

function createEventId(eventName: AcquisitionEventName) {
  if (typeof window.crypto?.randomUUID === "function") {
    return `${eventName}.${window.crypto.randomUUID()}`;
  }

  return `${eventName}.${Date.now()}.${Math.random().toString(36).slice(2)}`;
}

/** `location.pathname` never contains campaign parameters or form input. */
function currentPagePath() {
  const path = window.location.pathname.split(/[?#]/, 1)[0] || "/";
  return path.startsWith("/") ? path.slice(0, 300) : "/";
}

/**
 * Keep campaign attribution available to GA while excluding arbitrary query
 * values (emails, tokens, form state, and other secrets) from every vendor.
 */
export function currentAnalyticsPageLocation() {
  const pagePath = currentPagePath();
  const cleanUrl = new URL(`${window.location.origin}${pagePath}`);
  const sourceParams = new URLSearchParams(window.location.search);

  for (const [key, value] of Array.from(sourceParams.entries())) {
    if (ATTRIBUTION_QUERY_KEYS.has(key)) {
      cleanUrl.searchParams.append(key, value.slice(0, 500));
    }
  }

  return cleanUrl.toString().slice(0, 1000);
}

function sanitizePayload(
  eventName: AcquisitionEventName,
  payload: AcquisitionEventPayloads[AcquisitionEventName],
): Record<string, string | number> | null {
  // Copy only named, bounded fields. Never spread caller input into dataLayer.
  const raw = payload as unknown as Record<string, unknown>;

  if (eventName === "app_cta_clicked") {
    const ctaId = typeof raw.cta_id === "string" ? raw.cta_id : null;
    if (!isAppCtaId(ctaId)) return null;
    return { cta_id: ctaId };
  }

  if (eventName === "guide_claude_copy") {
    const blockId = typeof raw.block_id === "string" ? raw.block_id : null;
    if (blockId === null || !GUIDE_CLAUDE_BLOCK_ID.test(blockId)) return null;
    return { block_id: blockId };
  }

  if (eventName === "guide_claude_tab") {
    const tabId = typeof raw.tab_id === "string" ? raw.tab_id : null;
    if (tabId === null || !GUIDE_CLAUDE_TAB_ID_SET.has(tabId)) return null;
    return { tab_id: tabId };
  }

  if (eventName === "demo_step") {
    const stepId = typeof raw.step_id === "string" ? raw.step_id : null;
    if (stepId === null || !DEMO_STEP_ID_SET.has(stepId)) return null;
    return { step_id: stepId };
  }

  if (
    eventName === "demo_video_started" ||
    eventName === "demo_video_progress" ||
    eventName === "demo_video_completed"
  ) {
    const videoId = typeof raw.video_id === "string" ? raw.video_id : null;
    if (videoId === null || !DEMO_VIDEO_ID.test(videoId)) return null;
    if (eventName !== "demo_video_progress") return { video_id: videoId };
    const percent = raw.percent;
    if (percent !== 25 && percent !== 50 && percent !== 75) return null;
    return { video_id: videoId, percent };
  }

  if (eventName.startsWith("lead_")) {
    const ctaId = typeof raw.cta_id === "string" ? raw.cta_id : null;
    if (!isWaitlistCtaId(ctaId)) return null;

    const clean: Record<string, string | number> = {
      form_id: "landing_waitlist",
      lead_type: "waitlist",
      cta_id: ctaId,
    };

    if (eventName === "lead_form_viewed") clean.open_method = "cta";

    if (eventName === "lead_submit_failed") {
      const failureType = raw.failure_type;
      if (failureType !== "validation" && failureType !== "server" && failureType !== "network") {
        return null;
      }
      clean.failure_type = failureType;
      if (
        typeof raw.status_code === "number" &&
        Number.isInteger(raw.status_code) &&
        raw.status_code >= 400 &&
        raw.status_code <= 599
      ) {
        clean.status_code = raw.status_code;
      }
    }

    if (eventName === "lead_submitted") {
      clean.handoff_count =
        typeof raw.handoff_count === "number" && Number.isFinite(raw.handoff_count)
          ? Math.max(0, Math.min(6, Math.trunc(raw.handoff_count)))
          : 0;
    }

    return clean;
  }

  const ctaId = typeof raw.cta_id === "string" ? raw.cta_id : null;
  if (!isCallCtaId(ctaId)) return null;

  const clean: Record<string, string | number> = {
    scheduler_id: "d3zd-2yc-x2s",
    cta_id: ctaId,
  };
  if (eventName === "scheduler_opened" || eventName === "scheduler_loaded") {
    clean.presentation = "embed";
  }
  return clean;
}

export function pushAcquisitionEvent<Name extends AcquisitionEventName>(
  eventName: Name,
  payload: AcquisitionEventPayloads[Name],
  options?: { eventId?: string },
): string | null {
  if (typeof window === "undefined") return null;

  const cleanPayload = sanitizePayload(
    eventName,
    payload as AcquisitionEventPayloads[AcquisitionEventName],
  );
  if (!cleanPayload) return null;

  // Durable conversions use the ID returned by the server after Airtable has
  // accepted the row. GTM can reuse it for browser/server deduplication across
  // Meta and any other destination. Micro-events remain client-generated.
  const eventId =
    eventName === "lead_submitted"
      ? cleanLeadConversionEventId(options?.eventId)
      : createEventId(eventName);
  if (!eventId) return null;
  const metadata = EVENT_METADATA[eventName];
  const attributionId = readAttributionId();
  const pagePath = currentPagePath();
  const dataLayerEvent = {
    ...emptyMappedEventFields(),
    event: eventName,
    schema_version: 1,
    event_id: eventId,
    event_timestamp_ms: Date.now(),
    page_path: pagePath,
    page_location: currentAnalyticsPageLocation(),
    page_title: document.title.slice(0, 300),
    funnel_stage: metadata.funnelStage,
    conversion_tier: metadata.conversionTier,
    attribution_id: attributionId,
    ...cleanPayload,
  };
  pushToDataLayer(dataLayerEvent);
  // Our own listeners (the Meta pixel) still get the event if Google's tag failed.
  window.dispatchEvent(
    new CustomEvent(PANCAKE_ACQUISITION_EVENT, {
      detail: dataLayerEvent,
    }),
  );

  return eventId;
}

function cleanLeadConversionEventId(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return /^lead\.[0-9a-f]{64}$/.test(trimmed) ? trimmed : null;
}
