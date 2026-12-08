# Demo requests and approval

The public `/demo` page asks a goal, a role, a company type, a company size and a work email. Teams of 11 or more, and GTM engineers at any size, get François's calendar in the card at once. Agencies, companies that sell to consumers and the other small teams wait for the team's review. The routing table and the reasons are in `docs/demo-policy.md`. The White Glove pages send the requests that wait for a review to the same place (`docs/white-glove-demo.md`).

## Since December 7, 2026: the review happens in Slack

Until then the website kept the requests in its own Supabase project and François approved them on a staff page, `/demo/review`, next to an AI research step. All three are gone. A request that waits now goes to the Inbox, Pancake's internal app, which already posts the team's booking and outbound cards in Slack. The website keeps no copy of a request: Attio has the answers.

1. The visitor sends the form. `/api/demo-request` (or `/api/white-glove/demo`) checks it, then hands the request to the Inbox (`lib/demo-queue.ts`): its id (the form's submission UUID), the email, the page, why it waits and the answers.
2. The Inbox keeps it and posts a card in the team's channel: the email, the company's domain, why it waits and the answers, with two buttons, **Send calendar link** and **Not a fit**.
3. A teammate clicks **Send calendar link** and confirms. The Inbox marks the request as being sent, so a second click, by anyone, sends nothing, then calls `POST /api/demo-invitation` on this site. The site emails the invitation (below) and adds a note in Attio. The card shows who sent it and when.
4. When the person books the call, the Inbox matches the booking to the request and marks the card **Booked**, with the time.

**Not a fit** only marks the card: nothing is sent to the person. The calendar link can still be sent later from the same card.

## What the visitor sees, and what is kept

- **Review:** a success means the team has the request: a card in Slack, or the alert below. If neither the Inbox nor the alert takes it, the visitor is asked to try again and nothing is written.
- **The same submission again** (a retry after a timeout) gets the same answer, with no second card, CRM note or alert. Another email under an id the Inbox already has is never merged into that request: it reaches the team by the alert.
- **Calendar at once:** only Attio is written. A CRM that fails never costs the visitor the calendar.
- **Optional questions after the booking:** `POST /api/demo-request/details` turns the CRM, outbound tool, monthly volume and timing into a second note on the person in Attio.
- Attio gets the Person (by email), the Company (by the email's domain) and a note with the answers and the route. The site writes no deal.
- Addresses on Pancake's own domains are team tests: same screens, nothing queued, no CRM, no alert.

## Alert

When the Inbox cannot take a request, or keeps it but Slack refused its card, the team hears about it another way (`lib/demo-alert.ts`):

| Setting | Where the alert goes |
| --- | --- |
| `SLACK_DEMO_WEBHOOK_URL` is set | A Slack message in that webhook's channel |
| It is not set, or Slack refuses the message | An email to `DEMO_REVIEWER_EMAILS`, through SendGrid. Replying to it writes to the person who asked |
| Neither works | Nothing is sent |

The alert ends with the calendar link, to send by hand. The Inbox posts a refused card again a few minutes later, with its buttons. At most 30 alerts go out in ten minutes per server instance. The address it shows is a plain mailbox at a host name (`isEmailAddress` in `lib/personal-email.ts`): the forms refuse anything that could read as a link.

## Invitations

`POST /api/demo-invitation` answers only the Inbox, which sends `Authorization: Bearer <DEMO_QUEUE_SECRET>`. It sends one email per call: the Inbox decides whether a click may send.

- From `DEMO_INVITATION_FROM` (default `hi@pancake.ai`, a verified sender), replies to François, subject "Your Pancake demo invitation", HTML and plain text, open and click tracking off. `SENDGRID_API_KEY` needs the mail-send permission.
- The link is the demo call itself (`DEMO_CALL` in `lib/booking.ts`) with the email filled in, and the page the request came from in the event's question for the team. The call is public, so there is no token to check. Invitations sent before December 7 link to `/demo/book/<token>`, which still opens the call.
- The answer says what SendGrid did: `sent` (202: accepted, not yet delivered), `failed` (refused, or no key: nothing went out, and the card's buttons come back) or `unknown` (no answer, or a 5xx: it may have gone out). An `unknown` card says so and asks to check SendGrid's Activity Feed before sending again. A send that never finishes is shown the same way after a few minutes. Nothing is resent on its own.
- A sent invitation adds a note on the person in Attio, with who approved it in Slack. At most 60 invitations go out in ten minutes per server instance.

## Settings

| Where | Setting | What |
| --- | --- | --- |
| Website | `DEMO_QUEUE_URL` | The Inbox's base URL |
| Website and Inbox | `DEMO_QUEUE_SECRET` | The same long random string on both: the website sends requests with it, and the Inbox calls `/api/demo-invitation` with it |
| Website | `DEMO_DETAILS_SECRET` | Signs the optional questions shown after the calendar (32 characters at least). The form sends back the token it got with its calendar, good for a day, so nobody else can add answers to a request. Unset: the page doesn't ask them |
| Website | `SENDGRID_API_KEY`, `DEMO_INVITATION_FROM` | The invitations and the email alert |
| Website | `SLACK_DEMO_WEBHOOK_URL`, `DEMO_REVIEWER_EMAILS` | The alert |
| Website | `ATTIO_API_KEY` | The CRM notes |

Without `DEMO_QUEUE_URL` and `DEMO_QUEUE_SECRET`, every request that waits goes to the alert. The Inbox's own settings (its Slack app, the channel) live in its repository.

## Validation

Run `node --test scripts/demo-policy.test.cjs scripts/demo-review.test.cjs scripts/white-glove-demo.test.cjs`, `npx tsc --noEmit`, and `npm run build`. The tests fake the Inbox, Attio, Slack and SendGrid and never send an email. To try the whole flow in production, send a request with a pancake.ai address to the Inbox directly (the public forms write nothing for team addresses), click the button in Slack, and do not book a slot.

Earlier requests stay where they were written: the `demo_requests` table in the website's Supabase project from November 4 to December 7, 2026 (its migration stays in `supabase/migrations/` as the record), and Airtable before that.
