/**
 * /demo — every visible string. The hero block is the homepage's hero
 * (2026-10-13; it was the brain landing's, PR #295, until then) and the card strings
 * are the founder's 2026-09-15 brief; new strings (errors, busy line,
 * support line, the step-2 card and the progress text of the 2026-09-16
 * two-step split) follow .claude/skills/landing-voice. 2026-09-16, booking
 * hand-off (François: "they're booking straight with us"): no string
 * promises outreach any more; the card intro, the meta
 * description and the BOOKING / BOOKED states were set in that brief. One
 * module so a copy tweak is a one-line change; flag deviations in the PR
 * instead of editing here silently.
 */

import { DEMO_CALL, type DemoBookingDestinationKey } from "@/lib/booking";
import type { DemoQualification } from "@/lib/demo-qualification";

export const META = {
  // Tab title is EXACTLY "Pancake" on the landings (founder rule, app/page.tsx).
  title: "Pancake",
  ogTitle: "Talk to Pancake sales",
  description: "See how Pancake turns your data into revenue. Tell us about your team and request a demo.",
} as const;

/** Under the pitch, in place of "Trusted by dozens of YC companies" (2026-12-16). Each name is one of
    LpMarquee's LOGOS. */
export const TRUST = {
  label: "Trusted by world-class revenue teams",
  logos: ["Kong", "Hyperspell", "AgentMail", "Fleet", "Alpic", "Vector Legal", "Praxis", "Kinro"],
} as const;

export const ERRORS = {
  firstName: "Enter your first name.",
  lastName: "Enter your last name.",
  email: "Enter a valid work email.",
  /** a valid address at Gmail, Outlook, Yahoo… (lib/personal-email.ts; François, 2026-09-21: work emails only).
      This line also goes to the voice agent's tool results (DemoForm fieldMessage). */
  emailPersonal: "Use your work email. Personal addresses can't book a demo.",
  /** The VISIBLE line for a personal email (2026-10-07): the same rule plus a
      next step, so a solo founder without a work address isn't stuck.
      "Start free" links the app (app_demo_personal_email). */
  emailPersonalVisible: { before: "Use your work email. No work email? ", link: "Start free", after: " instead." },
  website: "Enter a website like acme.com.",
  teamSize: "Pick a company size.",
  hasAccount: "Tell us if you have a Pancake account.",
  goal: "Pick one of the options.",
  submissionId: "Check the form and try again.",
  invalid: "Check the form and try again.",
  unavailable: "We could not open the calendar. Please try again.",
  ineligible: "Demo requests are reviewed by our team. You can also start using Pancake yourself.",
  // The route's window is 10 minutes (landing-voice: real numbers).
} as const;

/** The booking state, right after the request lands (DemoBooking): the
    routed Calendly calendar inline, prefilled, then AI sales as the "talk
    now" path. title, frameTitle, the fallback line and aiSalesLine are the
    2026-09-16 booking brief. aiSales was the founder's 2026-09-15 "Chat
    with AI sales"; since 2026-09-16 it reads "Talk to Pancake" (François:
    "I want it to feel like you're talking to the website, not a chatbar",
    then "Don't call it AI sales, call it Pancake"), and since the same day
    "Talk to our AI" with "Our AI answers right away." (François: "Talk to
    Pancake" could read as a person); the pill opens the full-screen call
    (AI_CALL below). The intro
    (2026-09-16, direct calendar, landing-voice) names the calendar the team
    size routed to: the frame opens compact, with Calendly's own event title
    hidden, so this line is where the visitor learns what they are booking.
    No "Submit" any more (no routing form); name and email are prefilled on
    every calendar. The answers line prefilled into every calendar's prep
    question is built with the URL (lib/booking.ts). slotBefore/slotAfter
    (2026-09-16, landing-voice) replace the intro once the voice agent
    opened the time the visitor picked. */
export const BOOKING = {
  title: "Pick a time",
  /** introBefore + calendar[destination key] + introAfter */
  introBefore: "Book your ",
  introAfter: " below. Your name and email are filled in.",
  /** once Pancake opened the time picked on the call: slotBefore + calendar + slotAfter */
  slotBefore: "Confirm your ",
  slotAfter: " below. Pancake filled in your details.",
  /** per lib/booking.ts DEMO_BOOKING_DESTINATIONS key */
  calendar: {
    enterprise: "enterprise call",
  } satisfies Record<DemoBookingDestinationKey, string>,
  /** the iframe's accessible name (= the retired dialog's frame title) */
  frameTitle: "Book a consultation with Pancake",
  /** shown only when the frame has not loaded after a beat */
  fallbackBefore: "Calendar not loading? ",
  fallbackLink: "Open it in a new tab",
  fallbackAfter: ".",
  aiSalesLine: "Rather talk now? Our AI answers right away.",
  aiSales: "Talk to our AI",
} as const;

/** The full-screen voice call with the ElevenLabs agent (AiSalesCall),
    opened by BOOKING.aiSales (François, 2026-09-16: the agent takes up the
    screen, no chat). The state lines, the controls and the disclosure are
    the 2026-09-16 call brief ("Mute" / "Unmute" included); `muted` and
    `newTab` follow landing-voice. title, connecting and micDenied say "our
    AI" (2026-09-16), so the first words after the click never read as a
    person; "Pancake is speaking" and the agent's greeting keep the name.
    The same line is shown under the mascot and announced once per change. */
export const AI_CALL = {
  /** the dialog's accessible name (a visually hidden heading) */
  title: "Talk to Pancake, our AI agent",
  connecting: "Connecting you to our AI",
  listening: "Listening",
  speaking: "Pancake is speaking",
  /** replaces "Listening" while the visitor's microphone is muted */
  muted: "Your mic is muted",
  ended: "Call ended",
  micDenied: "Allow your microphone to talk to our AI.",
  failed: "We could not connect. Try again, or pick a time on the calendar.",
  /** `failed` and `back` when the call closes onto a form step */
  failedForm: "We could not connect. Try again, or fill in the form.",
  failedDemo: "We could not connect. Try again, or watch the demo and start free.",
  /** `failed` and `back` once /demo's request was sent (DemoRequestFlow) */
  failedRequest: "We could not connect. Try again in a moment.",
  endCall: "End call",
  /** the mute pill's label: mute while the mic is on, unmute while muted */
  mute: "Mute",
  unmute: "Unmute",
  retry: "Try again",
  back: "Back to the calendar",
  backForm: "Back to the form",
  backDemo: "Back to the demo",
  backRequest: "Back to your request",
  /** once the agent opened the picked time on the page (it closes by itself) */
  backSlot: "Confirm your time",
  /** disclosureBefore + privacy link + newTab (visually hidden) */
  disclosureBefore: "You are talking to an AI agent. The call is recorded. ",
  privacy: "Privacy",
  newTab: " (opens in a new tab)",
} as const;

/** Juicy on /demo's card, at every step (DemoRequestFlow). The button is the
    one François put on the self-serve result (2026-10-18); the line under it
    says what it is, so the name never reads as a person. */
export const JUICY = {
  talk: "Talk to Juicy",
  /** under step 1's button */
  note: "Juicy is our AI assistant.",
  /** the other steps, where the same words are a link: linkBefore + talk + linkAfter */
  linkBefore: "Questions first? ",
  linkAfter: ", our AI assistant. ",
  /** once the request is sent */
  noteSent: "Juicy is our AI assistant. Ask it anything.",
} as const;

/** /demo's card (DemoRequestFlow). Since 2026-12-03 (Tristan's review of the
    2026-12-02 card): two screens. First the goal, three cards that say what
    Pancake is (the homepage's 1-2-3); then the role, the company type and the
    size as lists, the way PayFit's demo form asks them, above the work email.
    The button and the line under it say what comes next, the calendar or the
    team's review (lib/demo-qualification.ts demoRoute), so nobody expects a
    calendar that does not open. The options live with the contract
    (DEMO_CHOICES, DEMO_DETAILS). */
export const REQUEST = {
  eyebrow: "Book a demo",
  /** visually hidden text of the two-segment progress bar */
  progress: (step: number, of: number) => `Step ${step} of ${of}`,
  lede: `${DEMO_CALL.minutes} minutes with François, our co-founder.`,
  goal: {
    title: "What do you want first?",
    /** the line under each goal: the homepage's 1-2-3 (lp-vision-data.ts VISION_STEPS), shortened */
    details: {
      "Unify our GTM data": "Pancake connects your CRM, product, events and website into tables of companies and people.",
      "Track market signals": "Pancake watches funding, hiring, tech stack, reviews and web traffic across 50+ data providers.",
      "Run the next best Play": "Your agents find new deals, spot upsell opportunities and prevent churn.",
    } satisfies Record<DemoQualification["goal"], string>,
  },
  about: {
    title: "About you and your company",
    labels: { role: "Your role", business: "Company type", size: "Company size" },
    /** what a list shows until it is answered */
    choose: "Choose one",
    /** the form's own line when a list is left unanswered */
    missing: {
      role: "Choose your role.",
      business: "Choose your company type.",
      size: "Choose your company size.",
    },
  },
  email: {
    label: "Work email",
    placeholder: "name@company.com",
    /** the button, and the line under it, once the answers say where the request goes (before that: book) */
    book: {
      submit: "See open times",
      note: "François’s calendar opens next.",
    },
    review: {
      submit: "Request a demo",
      note: "We review your request first. If there’s a fit, we email you a booking link.",
    },
    sending: "Sending…",
  },
  back: "Back",
  calendar: {
    title: "Pick a time",
    lede: `${DEMO_CALL.minutes} minutes with François, our co-founder. Your email is filled in.`,
    /** the iframe's accessible name */
    frameTitle: `Book a ${DEMO_CALL.minutes}-minute demo with François`,
  },
  booked: {
    badge: "Demo booked",
    title: "You’re booked.",
    body: "Check your inbox for the calendar invite.",
  },
  /** after the booking, all optional (DemoDetailsForm) */
  details: {
    title: "Help François prepare",
    lede: "Optional. Pick what you know.",
    labels: {
      crm: "Your CRM",
      sequencer: "Outbound tool",
      volume: "New prospects a month",
      timing: "When to start",
    },
    choose: "Choose one",
    submit: "Send",
    empty: "Pick at least one answer.",
    sent: "Thanks. François has your answers.",
  },
  review: {
    badge: "Request received",
    title: "Thanks for your request.",
    /** bodyBefore + the email + bodyAfter */
    bodyBefore: "We’ll review your company and your goal. If there’s a fit, we’ll email a booking link to ",
    bodyAfter: ".",
    note: "No meeting is booked yet.",
    again: "Submit another request",
  },
  errors: {
    failed: "We could not send this. Please try again.",
    timeout: "That took too long. Please try again: your request will not be duplicated.",
  },
} as const;

// "©" added 2026-10-07 to match the site footer ("© 2026 Pancake").
export const FOOTER = { line: "© 2026 Pancake · San Francisco, CA · ", privacy: "Privacy", terms: "Terms", sep: " · " } as const;
