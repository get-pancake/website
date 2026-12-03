# Demo requests and approval

The public `/demo` page asks three questions answered with one click (goal, role, company size) and a work email. Teams of 11 or more, and GTM engineers at any size, get François's calendar in the card at once. Agencies, companies that sell to consumers and the other small teams go to manual review. The routing table and the reasons are in `docs/demo-policy.md`; the requests of the White Glove pages that wait for a review (`docs/white-glove-demo.md`) share this queue.

## Storage and review

Apply `supabase/migrations/20261104021927_demo_request_review.sql` to the website's Supabase project before deploying. The table is server-only: RLS enabled, no anon/authenticated grants or policies. The server validates that every answer is one of the form's options. The browser's submission UUID plus a hash of the stored answers makes retries idempotent: the same submission sent again gets the same answer, with no second CRM note and no second alert. `crm_state` is written last. A retry that still finds it `pending` means the first try stopped after the save, so the note and the alert are sent then, at worst a second time.

- **Review:** a successful response means the private queue has the request, even if Attio is unavailable. If it cannot be saved, the visitor is asked to try again.
- **Calendar at once:** the row is stored as already handled (`status` approved, `reviewed_by` "calendar (automatic)"), so nothing is left to approve. A save that fails, or takes more than five seconds, never costs the visitor the calendar.
- **Optional questions after the booking:** `POST /api/demo-request/details` adds CRM, outbound tool, monthly volume and timing to the row. It is found by its id and its email together, and the answers also become a second note in Attio.
- Attio gets the Person (by email), the Company (by the email's domain) and a note with the answers, the route and, for a review, a link to the queue. The site writes no deal.
- Addresses on Pancake's own domains are team tests: same screens, nothing stored, no CRM, no alert.

`/demo/review` requires the existing verified staff Google session AND membership in `DEMO_REVIEWER_EMAILS` (default: François's pancake.ai/getpancake.ai addresses). The Google callback only accepts a fixed demo-review return destination; no arbitrary redirect parameter is used. The queue shows every pending request first, then the 100 latest others, with research, CRM delivery and invitation status. A request has no name since December 2, 2026 (Calendly asks for it), so the queue shows the email instead.

## Alert

Each request that waits for a review is announced once (`lib/demo-alert.ts`), from `/demo` and from the White Glove pages:

| Setting | Where the alert goes |
| --- | --- |
| `SLACK_DEMO_WEBHOOK_URL` is set | A Slack message in that webhook's channel |
| It is not set, or Slack refuses the message | An email to `DEMO_REVIEWER_EMAILS`, through SendGrid. Replying to it writes to the person who asked |
| Neither works | Nothing is sent. The request is in the queue either way |

It is best effort: it never changes what the visitor sees, and at most 30 alerts go out in ten minutes per server instance. The address it shows is a plain mailbox at a host name (`isEmailAddress` in `lib/personal-email.ts`): the forms refuse anything that could read as a link.

## Research

`/api/cron/demo-research` is protected by `CRON_SECRET` and runs every ten minutes. It processes at most one queued request per invocation, using `ANTHROPIC_API_KEY` and the basic web-search tool, at most three searches. `DEMO_RESEARCH_MODEL` optionally overrides `claude-sonnet-4-5-20250929`. No raw work-email address is sent to research, only its domain. The report requires source citations, distinguishes applicant claims, and never decides approval. Failed or interrupted jobs remain visible for manual retry; they do not spend indefinitely. An authorized reviewer can run a queued/failed request immediately.

## Invitations

`SENDGRID_API_KEY` must have mail-send permission. `DEMO_INVITATION_FROM` defaults to `hi@pancake.ai` and must be a verified sender. Approval atomically claims a pending request before sending. Invites are delivered as both HTML and plain text; click/open tracking is disabled. Only the SHA-256 digest of the random 256-bit invite token is stored. The invitation expires after fourteen days and is checked server-side before redirecting to the calendar: the demo call (`DEMO_CALL` in `lib/booking.ts`), or the White Glove event for a request made on a White Glove page. The secret route is a no-store, no-referrer server response, so no site analytics loads on the token URL.

A provider 202 means accepted, not delivered. Definite provider rejection reverts approval. Timeout/5xx means uncertain delivery; the queue records it, blocks automatic resends, and asks the reviewer to check the provider. A repeated click cannot send another invitation. Marking a request self-serve is an internal decision only and does not send a rejection email.

## Deployment and validation

The local `/demo-preview` mock is excluded from Vercel deployments and is not part of this change. There are no sample requests in production. Existing public Calendly URLs are not disabled by this website change.

Run `node --test scripts/demo-policy.test.cjs scripts/demo-review.test.cjs`, `npx tsc --noEmit`, and `npm run build`. Integration tests stub providers and never send a customer email. Verify the live configuration and authenticated review flow before promoting the deployment.
