# Sales consultation policy — PAN-2365

## Update, December 18, 2026: the closing card says what happens now

The routing does not change. The card that closes the use case pages, the blog, the industry pages,
the Plays page and the Claude guide still carried the December 1 rule: every request reviewed before
anyone gets a calendar. It now says how long the call is and with whom, as `/demo` does, which holds
on both routes below. Its words are `CLOSING.note` in `lib/offer.ts`.

## Update, December 16, 2026: White Glove left the site

The website sells one offer, the GTM warehouse (`lib/offer.ts`). The White Glove page, its form and
the form's API route are gone, with the old `/demo` form that asked about it and had been off the page
since December 2. `/white-glove` lands on `/demo` (301, `next.config.mjs`), whose routing below does
not change. brain.pancake.ai, the campaign site with the second copy of the form, retired the same day.
Where a section below mentions White Glove, it describes the site before that date.

## Update, December 7, 2026: the review happens in Slack

The routing does not change. A request that waits is now a card in the team's Slack, with a
"Send calendar link" button that emails the person the demo call. The staff page `/demo/review`,
its AI research step and the website's copy of each request are gone. How it works:
`docs/demo-review-flow.md`.

## Update, December 3, 2026: two screens and lists, same routing

Tristan's review of the December 2 card: six goals read like an outbound tool, "Which one is you?"
mixed roles with kinds of company, and one question per screen took too many clicks. PayFit's demo
form was the model: lists that open under their field.

1. What do you want first? Three cards that say what Pancake is, from the homepage's 1-2-3: Unify
   our GTM data, Track market signals, Run the next best Play. One click moves on.
2. About you and your company, on one screen: the role (Founder or CEO, Sales, Marketing or growth,
   GTM engineer or RevOps, Other), the company type (B2B, agency, B2C), the company size and the work
   email.

The routing table below does not change: an agency or a B2C company waits for a review whatever the
role, and a B2B team gets the calendar at 11 people or more, or with a GTM engineer or RevOps at any
size. The button and the line under it say which comes next before the visitor sends. A page loaded
before this update sends the old answers and is asked to reload. "Backed by Y Combinator" sits over
the headline beside the card.

## Update, December 2, 2026: three clicks, then the calendar

The form asked eleven questions, and nobody could pick a time before a review. `/demo` now asks one
question at a time in one card, opens the calendar in that card for most teams, and everyone books
the same short call with François, the one the team already sends by hand.

1. What do you want first? 2. Which one is you? 3. How big is your company? 4. Your work email.

| Answers | What happens |
| --- | --- |
| Personal email | Refused in the form: it asks for a work email |
| Agency, or sells to consumers (the company type since December 3) | Review: a card in the team's Slack, where a teammate sends the calendar link |
| 11 people or more | The calendar opens in the card |
| GTM engineer or RevOps, at any size | The calendar opens in the card |
| Any other team of 1 to 10 | Review, the same way |

- `demoRoute` in `lib/demo-qualification.ts` is this table. The API decides; the form only words its
  last button with it. A bot that fills the hidden field is told "we'll be in touch" and stores nothing.
- **One call.** `DEMO_CALL` in `lib/booking.ts` is used by the page, by the invitations sent from
  Slack and by Juicy. Calendly owns the length of the event. `DEMO_CALL.minutes` repeats it for the
  page's copy and Juicy: change it whenever the event changes. The White Glove pages kept their own form
  and opened the same call until December 16.
- **After the booking** the card offers four optional questions (CRM, outbound tool, prospects a
  month, timing), so François comes prepared. Skipping them changes nothing.
- **The steps are measured** (`demo_step`, `docs/analytics-v2.md`). The answers never are, and the
  options are marked up so that the ad tags do not record their text either.
- Storage, the alert, the review and the invitations: `docs/demo-review-flow.md`.

## Update, December 1, 2026: every visitor path is a demo

The founders closed self-serve sign-up on the website for now. Every website CTA that said
Start free (or Get started) is Book a demo, to `/demo`; Sign in stays for customers. The
self-service screen, its signup button and the form's "Try Pancake" / "Explore Pancake" links are
gone, and the API no longer answers `self_serve`. (On December 1 `/demo` also sent every request to
review, low budgets included; the table above replaced that the next day.) The app itself is
unchanged. The sections below describe the policy before this update.

December 2, 2026: that screen was also the only way to Juicy, the voice agent. "Talk to Juicy" is
back on `/demo`, in every state of the card: the questions, the calendar, the booked call and the
sent request. Juicy answers questions. It does not take the form's answers, book a time or offer a
sign-up: the page tells it so, and where the visitor stands, as the call connects
(`demoRequestContext` in `lib/ai-sales.ts`). Update that text when sign-up reopens.

François approved retiring group demos on October 18, 2026.

## Visitor paths

- Keep Start free as the primary acquisition path. Sales CTAs lead to `/demo`.
- Ask company headcount and explicit interest in the paid White Glove program before contact details.
- White Glove interest takes precedence at every company size.
- Otherwise only the 51+ employee bucket reaches the enterprise calendar. Exactly 50 belongs to self-service.
- Everyone else gets Start free, an embedded recorded YouTube demo with a direct YouTube fallback, and support. No contact details are required to watch.
- Explain White Glove at qualification and link to its page, `/white-glove` (`/pricing#white-glove` opens it since 2026-12-15). The founder-confirmed offer includes a GTM engineer, Brain and Play setup, and unlimited Pancake credits.
- The API validates qualification before CRM delivery. A failure, malformed response, or honeypot response cannot open a calendar. Voice answers cannot replace the visitor's qualification choices.
- Existing signup and onboarding behavior is unchanged.

## Calendly and transition

The independent router is `https://calendly.com/d/d3zd-2yc-x2s` (form 402887).
Its required White Glove question routes Yes first, then company size 51+, then self-service.
Both group event types and the unrestricted discovery event were turned off for new bookings.

François explicitly chose to honor the eight already-booked sessions (63 reserved seats).
No attendee cancellations were sent. Calendar hold recurrences were verified to end after the
last large group on October 21 and the last regular group on November 10.

Keep historical event IDs and records. François deferred the Calendly-to-backend tracking
integration and Terraform activation on October 18, 2026. They are not release gates for the
website or booking policy. The prepared backend mapping PR remains open with auto-merge disabled.

## Validation and release gates

Run `node --test scripts/demo-policy.test.cjs`, TypeScript, changed-file lint, and the standard build.
Check the self-service, enterprise, and White Glove paths on desktop and mobile before promotion.
Do not make real bookings or send test leads to production CRM.

The 15 policy tests, TypeScript, changed-file lint, and prebuild checks pass. Vercel built the
preview successfully; the earlier full local build ran out of disk space during prerendering.
Desktop (1440px) and phone (390px) browser checks confirmed qualification, self-service, the
enterprise calendar, and the White Glove calendar. No horizontal page overflow was observed.
The White Glove details screen correctly prefills the preparation question through `a1`, including
White Glove interest and company size. No test booking was confirmed and local CRM delivery was disabled.

The live public Calendly form was tested with 21-50/No (Pancake login), 51+/No (enterprise),
51+/Yes (White Glove precedence), and 1-2/Yes (White Glove). Its editor had displayed an
inactive-event warning on the external fallback, but actual public submission redirects successfully
to `https://app.pancake.ai/login`; the warning does not describe the observed public behavior.

François explicitly authorized merging and deploying this change, overriding the repository's
Tristan-only promotion rule for this demo-policy rollout. Verify the deployment and live behavior
before reporting a change as shipped.
