# Pancake Landing — Agent Project Rules

This file is the cross-tool agent context for pancake.ai. Read before every task.

## Mission

pancake.ai is live, and a merge to `main` publishes it. The work now is to improve the live site: its pages, articles, place in search results and speed.

The rebuild from Figma is finished. `BUILD_SEQUENCE.md`, `AUDIT.md` and `PROGRESS.md` are its history, not a plan to follow.

---

## Routes (paths stay the same)

- `/`
- `/use-cases` and `/use-cases/<slug>`: ten use cases (nine since 2026-12-16, who to reach out to since 2026-12-28); their words, the menu and the footer's column come from `components/sections/warehouse/use-cases/data.ts`
- `/pricing`
- `/build-in-public`
- `/signup` — visual refresh only, form/submit logic untouched

---

## Stack (confirmed in Phase 1 Stage A)

- **Next.js** `14.2.18` on Vercel (per `package.json`); **App Router** (`app/` present; no `pages/` router directory).
- **Tailwind CSS** `^3.4.15` with `tailwind.config.ts` and PostCSS (`postcss.config.mjs`); **not** v4 (no `@import "tailwindcss"` / `@theme` pipeline).
- **TypeScript** `^5.6.3` with `tsconfig.json` (`strict`, path alias `@/*` → repo root).
- **Package manager:** **npm** (`package-lock.json` at repo root; no `pnpm-lock.yaml` / `yarn.lock` / `bun.lockb`).
- **GSAP:** `gsap` + `@gsap/react` installed; import from `@/lib/gsap` only (see `lib/gsap.ts`).
- **Analytics:** production **Google Tag Manager** container `GTM-P3Z79WKD`; direct Meta bootstrap/PageView remains in `app/layout.tsx`, while GA4, X and Reddit tags are GTM-owned. The v2 migration was explicitly authorized by Tristan in August 2026. Do not add direct Reddit/X copies or publish a GTM draft automatically. The security header blocks inline code, so a tag added in GTM uses the vendor's template, never Custom HTML, and a new address goes in `lib/document-policy.mjs`.
- **LinkedIn (checked 2026-10-13):** the LinkedIn Insight tag is loaded directly in `app/layout.tsx` with partner id `9710642` (`lib/analytics/vendor-config.ts`). That is the account of the agency running the LinkedIn ads: they asked for it on 2026-09-10 to build a retargeting audience and confirmed it on 2026-09-15. The GTM container (version 10) still fires the earlier LinkedIn tag, partner id `9238938`, on every page, and holds its conversion `29569610` on `lead_submitted`, an event no page sends any more. Those two GTM tags are leftovers to pause in GTM; the direct tag stays.

---

## Hard rules

### The public offer: three plans, December 17, 2026

Source: the plans on `/pricing` since December 17, 2026. They replace the monthly quote of December 15: the prices are public. The words and the figures live in `lib/offer.ts`. `public/pricing.md`, `public/llms.txt` and the articles in `content/blog` carry the same facts by hand: change them in the same commit.

- **Three plans for the GTM warehouse, one action.** Pay as you go is $0.001 per credit with no subscription, for up to 3 data sources. Growth is $995 a month for 1,250,000 credits and up to 10 data sources. Enterprise is custom. The button is **Book a demo**, to `/demo`.
- Every plan includes the GTM warehouse and Brain, unlimited seats, market data, and API and MCP access. Usage consumes credits. A Pancake engineer who sets up custom agents is an optional service, quoted apart.
- These plans have no trial, no free credits and no price "per workspace". Credits are the only unit: never write a price per account or per signal. Structured data carries no Offer or AggregateOffer, and zero is never a stand-in.
- In a comparison table the price row is `PANCAKE.price` (`components/sections/compare/versus-copy.ts`, with everything else those pages say of Pancake). In an article "Pay as you go or monthly plans" with a link to `/pricing` is enough. A competitor's own prices stay.
- Two pages keep the figures of the older credit plan, each labelled as what it is: `/pricing#self-serve` (billing details for workspaces already on it, closed by default, `data-nosnippet`) and `/guides/claude` (a campaign whose code is for that plan).
- `scripts/blog-lint.mjs` and `scripts/homepage-lint.mjs` (with the rules in `lib/verticals/validate.ts`) fail the build when the older credit plan comes back on a page that sells Pancake.

### The self-serve credit plan: billing facts for existing workspaces

Source: pancake-cmo PR #1220 (ADR 0078, `packages/backend/billing/src/domain/package-catalog.ts`). The numbers live in `lib/pricing.ts` and `lib/trial.ts`; never retype them in copy, and never present them as the public offer.

- Five levels of monthly credits: 60,000 for $99, 120,000 for $189, 240,000 for $359, 480,000 for $679, 960,000 for $1,299, per workspace, billed monthly. Every level is the same product.
- **What credits pay for**: the research a search does, each work email found (50 credits) and each phone number found (500 credits, since 2026-10-28, pancake-cmo PAN-2280), as the app's own Credits copy says. Nothing is charged when no email or phone number is found. Building and testing Plays, messages, replies and teammates use no credits. Never write "as many leads as you want" or "unlimited leads": a search uses credits.
- **Never a dollar value for a credit**, and never a number of leads per credit.
- Unused credits roll over, up to one month of credits. Out of credits, searches pause: no overage and no automatic top-up. Still no "spend cap" wording (founder, 2026-09-19).
- One sending account is in the plan; each extra one is $39 a month. Teammates are free and unlimited.
- The free trial lasts 7 days and comes with 30,000 credits, the same at every level (since 2026-10-21, pancake-cmo PAN-2391 #1867). A credit card is required to start it. The website's sign-up is closed, so only `/guides/claude` names the trial.

### CRM export and contact lookups — November 3, 2026

Source: pancake-cmo `main`, checked 2026-11-03 (PAN-2405 #1871, PAN-2280, #1990, PAN-1174); workflows checked 2026-12-08 (PAN-3100 #2435, PAN-3071, PAN-1781).

- A member sends the leads they pick to a CRM (HubSpot, Attio, Pipedrive and others) from Settings › Integrations. It is a one-way export: Pancake adds new records and never changes one already there. Say "export", never "sync".
- A Play's workflow can also send the Play's new and changed results to the CRM (HubSpot, Salesforce, Attio or Pipedrive) by itself, so on the Play's own schedule: daily, or weekly on one day, at the member's time. By default its CRM step does what the export does (adds a new record or links the one already there, changes nothing); a member can choose instead to update records, or to create deals and tasks. Copy may say a workflow sends accounts or contacts to the CRM on the member's own schedule, never on a frequency of Pancake's own. The CRM setup guides (`components/support/CrmSetupGuide.tsx`) describe the manual export only.
- Pancake finds a lead's work email or phone number: Find email and Find phone on chosen leads, or a Play's Email and Phone columns. A Play's leads also download as CSV.
- Still out: outreach by email, identifying website visitors, calls.

### AI SEO retired — September 30, 2026

- **AI SEO is retired** (2026-09-30, pancake-cmo PR #1037): never present SEO articles, AI search visibility, Google/ChatGPT rankings or citations as something Pancake does.
- **The positioning is the maintained GTM warehouse with a GTM Brain on top** (December 15, 2026). Plays are what the customer's agent runs on it. The site description lives once, in `lib/copy.ts` `SITE_DESCRIPTION` (hero lede + every meta/JSON-LD copy). Change it only with Tristan's sign-off.
- SEO as a topic (a blog post, SEO agencies as an industry, a competitor's SEO product) is fine.

### /learn is served by a partner — November 3, 2026

- `pancake.ai/learn` shows answer pages that our AI-search content partner, The Prompting Company, writes and serves from its own server. Rewrites in `next.config.mjs` proxy it (`lib/learn-proxy.mjs`). Setting `LEARN_UPSTREAM` to null takes the section down.
- Never add an `app/learn` page or a `public/learn` file: the proxy answers that address first, so it would never be served (`scripts/url-guard.mjs` fails the build). Fixes to those pages go to the partner, through Tristan.
- The AI SEO rule above still holds: these pages are Pancake's own marketing, never a feature Pancake sells.
- Partner pages load our tags with two lines in their `<head>`: `<script src="/pancake-attribution.min.js"></script>` then `<script src="/pancake-tags.js"></script>` (`app/pancake-tags.js/route.ts`, built from the same constants as `app/layout.tsx`). Never rename or remove either file.

### Google tag gateway — November 12, 2026

- The Tag Manager container loads from `pancake.ai/pk7x` (Google tag gateway for advertisers, Tristan's go on 2026-11-12). `middleware.ts` forwards that path to Google's endpoint for the container with the visitor's country and region; GA4 data still goes to the server container at `gtm.pancake.ai`. Details, checks and rollback: `lib/analytics/google-tag-gateway.mjs`.
- Never add a page or a public file under `/pk7x` (`scripts/url-guard.mjs` fails the build). Keep the middleware matcher limited to `/pk7x`, `/pk7x/:path*` and `/blog/:path*`. Only the gateway forwards requests to Google. Blog pages use a fresh script nonce and private, uncached HTML. The RSS feed passes through unchanged.
- If `/pk7x` fails, the loader falls back to `www.googletagmanager.com` on its own. Check `https://pancake.ai/pk7x/healthy` reads `ok` after any change to the middleware or the hosting.

### Aeonik files stay out of git (December 28, 2026)

- Aeonik, Aeonik Fono and Aeonik Condensed Pro are commercial fonts and this repository is public. Never commit or attach their files, and serve them on pancake.ai and its subdomains only. `scripts/licensed-fonts.mjs` puts them in `app/fonts/licensed/` (ignored by git) before every compile: from the private Vercel Blob store on Vercel, from the main checkout in a worktree. It also copies three of them to `/fonts/`, where the builds of app.pancake.ai take them.
- Never subset, convert or edit a font file. Set another weight or line metrics in CSS (`app/layout.tsx`).
- Without access, Geist stands in and the terminal says so. Then judge headlines on the Vercel preview, not on the local copy.

### Pages fetched ahead of the click: December 28, 2026

- Chrome and Edge fetch a page while the pointer is on its link: the `Speculation-Rules` header in `next.config.mjs`, the rules in `public/fetch-ahead.json`. Only the page's HTML: nothing of it runs, so no visit is counted before the click. Never turn it into `prerender`, which runs the page and its tags.
- The style files of the use case pages come ahead too, once a page is idle: a `Link` header on every static page, written after the build with the names of the day (`attachStyles` in `scripts/static-policy.mjs`). The browser keeps `/pancake-attribution.min.js`, which every page waits for, for an hour: a new version takes that long to reach a visitor who is on the site.
- A new route that is not a static page of the site (an API, a page built at each visit, a proxied path) goes in the file's exceptions. `scripts/fetch-ahead.test.mjs` checks them.

### Project constraints

- **Match Figma exactly.** Spacing, type, color, radius — pixel-perfect. Use the design system page as source of truth, never invent values.
- **Never reference values, styles, or assets from the old design system.** If you find a trace of the old system in the codebase (old hex values, old Tailwind classes, old component files, old fonts, old logos), flag it — do not use it. Phase 1 strips them before any new design work begins. The only design source of truth from Phase 2 onward is the Figma v3 design system.
- **Analytics changes require explicit scope.** The authorized v2 contract uses one vendor-neutral `page_view` plus allowlisted waitlist/scheduler events; GTM maps them to GA4 and paid platforms. Keep vendor tags production-only, never put form values or arbitrary query strings in analytics, and never treat CTA/scheduler clicks as primary conversions.
- **Design tokens are sacred.** No hardcoded hex, px, or font weights in components. Always reference `tokens.css` / `@theme` block.
- **Words come from the offer and the positioning above, and from what the product does today.** Change the words of the pages your task covers, not of others. The SEO bot may change any page or article on its own, except prices, legal and security claims, and the home page headline and title (Tristan, December 28, 2026).
- **One change = one branch + one PR.** No compound changes.
- **A merge to `main` goes live in a few minutes.** Nobody promotes it by hand. The lint scripts and the Vercel build pass before the merge. To undo a change, revert its commit.
- **Check the pages you changed.** On a local copy before the merge, and on pancake.ai after it, with `node .claude/skills/verify-live-page/check.mjs`. Steps: `.claude/skills/verify-live-page/SKILL.md`.
- **Don't touch `/signup` form/submit logic.** Visual refresh only.
- **Don't install packages without flagging first.**
- **If Figma is ambiguous, ask Tristan. Don't guess.**

---

## Communication

Tristan is non-technical. Explain plainly. Lead with preview links over screenshots over prose. Don't dump stack traces — walk through fixes step by step.

---

## Files maintained

- `AGENTS.md` — this file
- `BUILD_SEQUENCE.md` — phase plan of the rebuild (history)
- `AUDIT.md` — output of Phase 1 Stage A (KEEP / DECOMMISSION / REPLACE inventory)
- `tokens.css` / `@theme` block — generated in Phase 2 from Figma
- `PROGRESS.md` — checklist of the rebuild (history)
