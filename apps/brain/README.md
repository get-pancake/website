# Pancake Brain landing

This independently deployed Next.js app reuses the current website's v3 fonts,
styles, rainbow artwork, buttons, and step components. Its canonical address is
`https://brain.getpancake.ai/`. The main website's routes and deployment remain
separate.

**Retired on December 16, 2026.** Every address of brain.pancake.ai sends its
visitor to the main website, query string (UTMs, click ids) included:
`/white-glove` to https://pancake.ai/white-glove, and everything else to
https://pancake.ai/. The two `redirects` in `vercel.json` do it, so the Vercel
project and its domains must stay for the links already shared. To bring the page
back, remove them and deploy. The rest of this file describes the page as it was
on that day.

**Live in production since September 14, 2026.** The canonical domain now
resolves to Vercel; HTTPS, Google sign-in, work-email magic-link sign-in and
UTM cookie handoff have been verified. See the
[production cutover record](docs/production-cutover.md) for the exact deployment,
DNS change, infrastructure merge status and remaining provider conversion checks.

## Offer and conversion

Since December 16, 2026 the page sells the main website's offer: a monthly
quote, no public price and no trial. The words live in `lib/offer.ts`, a short
copy of the main website's `lib/offer.ts`: change both together. Every button
goes to the main website's demo form (`/demo`).

New customers start with a demo, so the sign-up form is off the page. Its code
(`components/SignupForm.tsx`, `lib/auth.ts` and their tests) stays, for the day
sign-up opens again: the hero's card in `app/page.tsx` is where it was.

`app/pricing.css` is the main website's pricing block. This branch's shared copy
still draws the old price and checklist; drop the app's file when the branch
takes the main website's.

White Glove (`/white-glove`) is a separate paid service with its own price and
term in `lib/white-glove/copy.ts`.

## Local development and validation

From the repository root, install the existing root dependencies with `npm ci`.
Then run these commands from `apps/brain`:

```sh
npm run dev
npm run typecheck
npm test
npm run build
```

The local page runs on port 3017. Tests use Node's native TypeScript support;
use Node 24 for the same runtime as local validation. The build copies the
versioned artwork from `public/lp`, the share image, and the favicon into this
app's ignored public output. Fonts are imported directly from `app/fonts` at
the repository root. No asset download is needed.

## Vercel project settings

Current project: **pancake-brain** in the **getpancake** team,
`prj_e9TBwJXKfPU2FFqn7nSuaTmBw1MR`.
Reviewed preview: https://pancake-brain-ikna7ja6n-getpancake.vercel.app/ (staging
target, direct upload of commit `8e99129`).
The ready build uses a direct upload of committed source, with explicit target
`staging`. Git source retrieval failed for the new project, so no automatic Git
deployment connection was enabled. Avoid relying on an omitted target for a
new project's first deployment: Vercel classified that attempted build as
Production; it failed before building or routing any traffic.

Create a **separate** Vercel project using this repository. Set its **Root
Directory** to `apps/brain` and enable **Include source files outside of the
Root Directory in the Build Step**. Use Node 24. `vercel.json` supplies the
Next.js framework, build command, output directory, and install command.

The install command deliberately runs `npm ci --prefix ../..`: shared source
files at the repository root must resolve React and GSAP from the root
`node_modules`. Installing only inside `apps/brain` is insufficient. The root
lockfile is authoritative for this deployment; update the app dependency list
alongside any future root dependency change that affects shared components.

Keep the new project's Git deployments on the feature branch as previews while
review is underway. Do not assign `brain.getpancake.ai`, alter the existing
website's project settings, or move production traffic as part of preview
creation.

## Domains (PAN-1318)

The page's origins live in `lib/origins.mjs`. Each reads a variable on the
pancake-brain Vercel project and defaults to today's getpancake.ai host;
`NEXT_PUBLIC_*` values are inlined at build time, so a change needs a redeploy.

| Variable | Default | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_BRAIN_ORIGIN` | `https://brain.getpancake.ai` | canonical and Open Graph URLs, the origin where production signup, GTM and vendor tags run |
| `NEXT_PUBLIC_APP_ORIGIN` | `https://app.getpancake.ai` | the auth API called with credentials, and where signup lands |
| `NEXT_PUBLIC_SITE_ORIGIN` | `https://getpancake.ai` | the demo form, the pricing page, and the footer's Privacy and Terms links |

Move the Brain and the app together (`https://brain.pancake.ai` with
`https://app.pancake.ai`): signup relies on cookies shared inside one
registrable domain, and a build whose two origins disagree fails. The backend
CORS list, Google OAuth authorized JavaScript origins and the reCAPTCHA key's
domains must allow the new Brain origin first.

## Authentication and attribution

The sign-up form is off the page (see Offer and conversion): the auth part below
applies when it returns. Attribution and the tags run as described.

Auth requests go directly to the app origin (`https://app.getpancake.ai`) with credentials. Email
uses the existing captcha and magic-link endpoints. Google uses the existing
nonce and Google ID token endpoints. There is no proxy or alternate backend.

By default, signup works only when both conditions hold:

- The deployment was built with Vercel's `production` environment.
- The browser origin is exactly the Brain origin (`https://brain.getpancake.ai`).

Local and preview pages show a signup preview with requests disabled.
`NEXT_PUBLIC_BRAIN_AUTH_ALLOWED_ORIGINS` can allow specific comma-separated
origins for a controlled test. The backend CORS list, Google OAuth authorized
origins, and reCAPTCHA domain configuration must independently permit each
origin. This variable does not override those services. The default public
Google client ID can be overridden with `NEXT_PUBLIC_BRAIN_GOOGLE_CLIENT_ID`.
Do not manually override `NEXT_PUBLIC_BRAIN_DEPLOYMENT_ENV`; the Next.js
configuration derives it from Vercel.

The synchronous attribution artifact captures inbound UTMs and `click_id`
before signup. On the canonical hostname it writes the cookie shared across
the parent domain (`.getpancake.ai`, or `.pancake.ai` on brain.pancake.ai);
previews on `vercel.app` cannot reproduce that
parent-domain handoff. Successful mock tests prove the request and cookie
contracts, not real account creation or delivery of affiliate conversions.
The backend owns conversion delivery. See
[the pinned artifact and integration notes](docs/attribution-source.md).

Vendor tags agreed with OBVIOUS — LeadJourney and the LinkedIn Insight Tag,
the same ids as `getpancake.ai` (`lib/analytics/vendor-config.ts`) — load at
runtime only when the page is served at the Brain host (`brain.getpancake.ai`), whatever the
build environment. Set `NEXT_PUBLIC_BRAIN_VENDOR_TAGS=1` on a preview build to
force them on for a tag check, and never leave it set on a shared preview: the
campaign data would count the test traffic.

Google attribution uses the shared web container `GTM-P3Z79WKD`, enabled only
on the exact HTTPS Brain origin in a production build. The shared
`AnalyticsEvents` component emits one sanitized initial `page_view` and later
route views: the Google tag's `send_page_view=false` means loading GTM alone
does not create a session. GTM forwards these views to `G-6KWBYRZSDX` through
`gtm.getpancake.ai`. Its LinkedIn/X production triggers only match the main
landing, so Brain's existing direct LinkedIn loader remains the sole sender.
Google is never enabled by the vendor preview override. No Meta pixel loads
here; signup/trial/purchase conversions remain backend facts.

## Manual production cutover

Production promotion and DNS changes remain Tristan's manual step after review.

State on 2026-09-14 (commit `8e99129`): the Production build is READY at
`https://pancake-brain-nms6jxohc-getpancake.vercel.app` (aliased to
`pancake-brain.vercel.app`; both SSO-walled, the custom domain is public), and
`brain.getpancake.ai` is attached to the project — Vercel asks for
`A brain.getpancake.ai 76.76.21.21`. The record lives in Google Cloud DNS, managed by
`infra/prod/brain-lovable.tf` in `get-pancake/pancake-cmo`; PR #908 there points it at
Vercel and carries the targeted apply command. Until that record lands, the hostname
keeps serving the Lovable page. The record was subsequently changed in Cloud
Console on September 14; the production cutover record above contains the
verified current state.

1. Record the approved preview URL and commit, and verify desktop/mobile layout,
   form error states, artwork, links, and the attribution contract tests.
2. Prepare a **new build of that revision in Vercel's Production environment**.
   Promoting a Preview-built artifact alone is insufficient: the auth and
   indexing gates are compiled at build time and would retain their Preview
   settings (vendor tags key off the hostname at runtime).
3. Coordinate the Brain DNS change with the infrastructure owner. The existing
   provider-owned record is maintained in `brain-lovable.tf`; update that
   Terraform configuration as part of the cutover so a future apply cannot
   restore the old target. Preserve the current target for rollback. This
   repository does not change that file or its managed DNS.
4. Associate `brain.getpancake.ai` with the new project and apply only the DNS
   value supplied by Vercel for this project. Verify certificate readiness and
   the canonical hostname before treating the migration as complete.
5. On the canonical Production build, perform an authorized signup check for
   email and Google, verify the shared attribution cookie reaches the app, and
   confirm expected backend conversion routing with the engineer. Keep the
   existing provider deployment available until these checks pass.

If cutover fails, restore the recorded DNS target and matching Terraform state.
No automatic production deployment or DNS mutation is included in this app.

## Copy convention

Use sentence case for headings. Preserve proper names and acronyms such as
Pancake, Claude, ChatGPT, and GTM.
