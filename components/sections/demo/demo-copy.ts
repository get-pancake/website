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
  description: "See how Pancake keeps CRM, product and billing data up to date for teams and AI agents. Request a demo.",
} as const;

/**
 * The homepage's hero, word for word, since 2026-10-13 (founder, launch audit: "solve … /demo
 * wording (Now in early access)"): the H1 on its two lines and the lede (= SITE_DESCRIPTION in
 * lib/copy.ts; kept in three parts here so "go-to-market" never breaks). Until then this block
 * was the Brain landing's hero, verbatim: "Now in early access", "Put your GTM on / full
 * autopilot", "Pancake lets your Claude or ChatGPT run your go-to-market…". Pancake is live,
 * "autopilot" left the positioning, and the page every "Book a demo" opens said neither. No
 * eyebrow: the founder's "no kicker badge" (2026-10-13). When the homepage H1 or lede changes,
 * change this block too.
 */
export const HERO = {
  titleLine1: "The revenue data warehouse",
  titleLine2: "for teams and AI agents",
  ledeBefore: "Give your team and its agents a shared history for each ",
  ledeNowrap: "account",
  ledeAfter: ".",
} as const;

export const TRUST = { before: "Trusted by dozens of ", ycAlt: "YC", after: " companies" } as const;

/** Step 1 of the card (identity). `submit` advances to step 2; `submitting`
    is the step-2 pill's busy label. `talk` is the voice path beside the
    submit on both steps (François, 2026-09-16: "choose to directly talk to
    Pancake's AI instead ... next to Let's go ... on both steps of the
    form"): Pancake asks the questions left, fills the form and opens a
    time. It reads "Talk to our AI" since 2026-09-16 (François: "Talk to
    Pancake" could mean talking to a representative of Pancake): the button
    says who answers, and the agent keeps the name Pancake inside the call.
    Four words: a named exception to landing-voice's 3-word label cap, like
    BOOKED.restart. */
export const CARD = {
  title: "Book a consultation",
  intro: "Share your contact details and what you need help with, then pick a time.",
  submit: "Let's go",
  talk: "Talk to our AI",
  submitting: "Sending…",
  /** visually hidden status line while the request is in flight */
  sending: "Sending your request.",
  helpBefore: "Looking for help? Visit our ",
  helpLink: "support page",
  helpAfter: ".",
} as const;

/** Context collected after company size and White Glove qualification. */
export const STEP2 = {
  title: "Tell us what you need",
  intro: "A little context so we come prepared.",
  back: "Back",
  submit: "Pick a time",
} as const;

/** Visually hidden text of the two-segment progress bar; the bar itself is aria-hidden. */
export const PROGRESS = {
  step1: "Step 1 of 2",
  step2: "Step 2 of 2",
} as const;

export const FIELDS = {
  firstName: "First name",
  lastName: "Last name",
  email: "Work email",
  website: "Company website",
  teamSize: "Company size",
  hasAccount: "Do you already have a Pancake account?",
  goal: "What is the #1 thing Pancake can do for you?",
  required: "*",
  /** placeholder option of both selects */
  choose: "Choose one",
  yes: "Yes",
  no: "No",
  /** brain's own placeholder (SignupForm.tsx) */
  emailPlaceholder: "name@company.com",
  websitePlaceholder: "acme.com",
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
  whiteGlove: "Tell us whether you are interested in White Glove.",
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
    whiteGlove: "White Glove consultation",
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
      "Unify our GTM data": "Match CRM records, product activity and billing data to the same accounts.",
      "Track market signals": "See which accounts are hiring, raising funds or changing their tech stack.",
      "Run the next best Play": "Save a question as a View. A Play refreshes the results on your schedule and reports changes.",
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

/** The same recording is available to self-service and booked visitors. */
export const DEMO_VIDEO = {
  title: "Pancake demo",
  src: "https://www.youtube-nocookie.com/embed/cJP1Id9P-aI?rel=0",
  href: "https://www.youtube.com/watch?v=cJP1Id9P-aI",
} as const;

/** The booked state, once Calendly reports the booking (DemoBooked). */
export const BOOKED = {
  title: "You're booked",
  body: "Check your inbox for the calendar invite.",
  again: "To submit updated details, start a new submission below:",
  restart: "Start a new submission",
} as const;

// "©" added 2026-10-07 to match the site footer ("© 2026 Pancake").
export const FOOTER = { line: "© 2026 Pancake · San Francisco, CA · ", privacy: "Privacy", terms: "Terms", sep: " · " } as const;
export const SUPPORT_HREF = "/support";
