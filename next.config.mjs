import { execFileSync } from "node:child_process";
import { baselinePolicy } from "./lib/document-policy.mjs";
import { APP_ORIGIN } from "./lib/site-config.mjs";
import { LEARN_PATH, learnRewrites } from "./lib/learn-proxy.mjs";
import { RETIRED_PAGES } from "./lib/retired-pages.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  /**
   * The blog checks publication times at request time. The feed and sitemap also read
   * content/blog/*.mdx during scheduled revalidation.
   * The tracer found those files for /blog, /blog/[slug] and the feed but not for /sitemap.xml,
   * whose runtime renders would have listed no posts. Ship the posts with every route that reads
   * them (2026-11-04).
   */
  experimental: {
    outputFileTracingIncludes: {
      "/blog": ["./content/blog/**/*"],
      "/blog/[slug]": ["./content/blog/**/*"],
      "/blog/rss.xml": ["./content/blog/**/*"],
      "/sitemap.xml": ["./content/blog/**/*"],
      "/api/cron/publish-posts": ["./content/blog/**/*"],
    },
  },
  /** In dev, disable webpack filesystem cache — reduces stale chunk manifest mismatches. */
  webpack: (config, { dev, nextRuntime, dir }) => {
    // The Aeonik files are not in this repository. Here rather than in package.json, so that
    // `npx next dev` gets them too. Next asks once per runtime, before it compiles anything.
    if (nextRuntime === "nodejs") execFileSync(process.execPath, ["scripts/licensed-fonts.mjs"], { cwd: dir, stdio: "inherit" });
    if (dev) {
      config.cache = false;
    }
    /** Same as Vite `?raw` — used by `PancakeMonster` SVG morph sources. */
    config.module.rules.push({
      test: /\.svg$/i,
      resourceQuery: /raw/,
      type: "asset/source",
    });
    return config;
  },
  async redirects() {
    const dead = [
      "neo-brutalism",
      "dark-mode",
      "bold-typography",
      "motion-design",
      "ai-native",
      "retrofuturism",
      "sustainable",
    ];
    return [
      { source: "/favicon.ico", destination: "/icon.png", permanent: false },
      { source: "/contact", destination: "/support", statusCode: 301 },
      // Influencer program archived (see app/_influencers). Temporary redirects
      // only — clients must not cache these past a future revival.
      { source: "/creators", destination: "/", permanent: false },
      { source: "/influencers", destination: "/", permanent: false },
      // llms.txt (and possibly LLM answers built from it) link /signup;
      // the route never existed — send those visitors to the real signup.
      // APP_ORIGIN is lib/site-config.mjs (NEXT_PUBLIC_APP_ORIGIN, read at build).
      // The app's /signup, not its bare origin: Next forwards the query, and
      // the app's own redirect from "/" drops ?package=tier_N (lib/pricing.ts).
      { source: "/signup", destination: `${APP_ORIGIN}/signup`, permanent: false },
      // /get-started was the V1 signup page (autonomous agents across engineering
      // and ops, an unverified "500+ founders"), orphaned and noindex since
      // 2026-09-24. Retired 2026-10-07: old links go to the real signup.
      { source: "/get-started", destination: APP_ORIGIN, statusCode: 301 },
      // People type getpancake.ai/login: send them to the app (temporary, so
      // it can later point at a dedicated app login route).
      { source: "/login", destination: APP_ORIGIN, permanent: false },
      { source: "/signin", destination: APP_ORIGIN, permanent: false },
      { source: "/sign-in", destination: APP_ORIGIN, permanent: false },
      // Removed or moved pages → the closest live page, 301 (founder rule
      // 2026-09-24: never leave a known URL on a 404; every removal or URL
      // change ships with a 301 here).
      { source: "/gojiberry-vs-pancake", destination: "/compare", statusCode: 301 },
      { source: "/blog/gojiberry-alternatives", destination: "/blog/buying-signals-b2b", statusCode: 301 },
      // The 2026-12-16 clear-out: every page and post of the older stories (lib/retired-pages.mjs).
      ...RETIRED_PAGES,
      // The free AI GTM report (a ChatGPT/Google visibility scanner) retired
      // 2026-09-30 with AI SEO (pancake-cmo #1037). It has no successor, so the
      // homepage is the closest live page; the founder may retarget it.
      { source: "/ai-gtm-report", destination: "/", statusCode: 301 },
      // The report's first address (d4d95bf); straight to "/" so it never chains.
      { source: "/report", destination: "/", statusCode: 301 },
      // The Human X booth screen (Basalt era: OpenClaw headline, a waitlist QR).
      // Nothing linked it and nothing on it was current; the page is gone
      // (founder 2026-10-13) and its address, which printed material may
      // still carry, lands on the homepage.
      { source: "/booth", destination: "/", statusCode: 301 },
      // The "Will it stand?" vote page of the pancake tower evening (Corgi Café,
      // 2026-10-29), proxied from its own Vercel project until the event page
      // retired on 2026-12-26. The room's screen showed the address as a QR code,
      // so it lands on the homepage, with every page that was under it.
      { source: "/record", destination: "/", statusCode: 301 },
      { source: "/record/:path*", destination: "/", statusCode: 301 },
      // From the Search Console "Not found (404)" export (2026-09-24,
      // raw/getpancake-ai-search-console-404-2026-09-24.csv):
      // the privacy page's old address…
      { source: "/privacy-policy", destination: "/privacy", statusCode: 301 },
      // …and "/month", which Googlebot lifts from the "$99/month" string in
      // the page payload (not a real link) — the pricing page answers it.
      { source: "/month", destination: "/pricing", statusCode: 301 },
      ...dead.map((path) => ({
        source: `/${path}`,
        destination: "/",
        permanent: true,
      })),
      // Blog posts retired 2026-09-24 (founder rule: every removed page ships
      // a 301 to the closest live page; scripts/url-guard.mjs enforces it).
      // Two scheduled posts pulled before they went live (2026-11-20); two Claude GTM posts took
      // their dates (claude-skills-for-sales, claude-for-revops). Each slug goes to its closest
      // live post.
      { source: "/blog/ai-sdr", destination: "/blog/ai-gtm", statusCode: 301 },
      { source: "/blog/ai-cold-outreach", destination: "/blog/ai-for-sales-prospecting", statusCode: 301 },
      // Slugs that never existed but get Search Console impressions (LLM-invented
      // or mistyped links, 2026-09-24 Performance report) — send them to the post
      // they clearly mean.
      { source: "/blog/what-is-an-agentic-operating-system", destination: "/blog/what-is-agentic-operating-system", statusCode: 301 },
      { source: "/blog/w26-solo-founders", destination: "/blog/yc-w26-solo-founders", statusCode: 301 },
      // URLs people and assistants guess (curl 2026-10-07: all 404) → the live
      // page that answers them. 301 where the target is the page's lasting
      // home; temporary (307) for /about, /faq and /security, which are
      // planned as pages of their own, so browsers and Google don't cache the
      // stand-in. /claude stays free for its own page.
      { source: "/about", destination: "/careers", permanent: false },
      { source: "/roadmap", destination: "/open-roadmap", statusCode: 301 },
      { source: "/faq", destination: "/pricing", permanent: false },
      { source: "/help", destination: "/support", statusCode: 301 },
      { source: "/security", destination: "/privacy", permanent: false },
      { source: "/guides", destination: "/claude", statusCode: 301 },
      { source: "/mcp", destination: "/claude", statusCode: 301 },
      { source: "/how-it-works", destination: "/product", statusCode: 301 },
      // The app's "Contact sales" (credit plan, pancake-cmo PR #1220:
      // ENTERPRISE_CONTACT_URL = pancake.ai/contact-sales) answered 404. /demo
      // takes sales conversations today, and /pricing's "Talk to sales" goes
      // there too. Temporary until sales has a page of its own.
      { source: "/contact-sales", destination: "/demo", permanent: false },
      // Temporary, like /signup: the app's sign-up route may change.
      { source: "/sign-up", destination: `${APP_ORIGIN}/signup`, permanent: false },
      // The affiliate program lives on Dub; temporary in case it moves in-house.
      { source: "/affiliate", destination: "https://partners.dub.co/pancake-ai", permanent: false },
      { source: "/affiliates", destination: "https://partners.dub.co/pancake-ai", permanent: false },
      // Legacy routes retired 2026-10-07 (pages deleted): a design-kit smoke
      // test, an empty build-in-public shell, and the V1 "meeting booked" page
      // (old nav to the Squads product, a game naming a former teammate).
      // Nothing in this repo sends anyone to /booked any more: /demo shows its
      // own booked state — so a stray Calendly redirect lands there.
      // /booked is temporary (307) until the Calendly event types' "After
      // booking" settings are confirmed not to redirect to it.
      { source: "/kit-test", destination: "/", statusCode: 301 },
      { source: "/build-in-public", destination: "/", statusCode: 301 },
      // White Glove left the site on 2026-12-16: one offer, the GTM warehouse. Its page was a
      // demo form, so the links already shared land on /demo.
      { source: "/white-glove", destination: "/demo", statusCode: 301 },
      { source: "/white-glove.md", destination: "/pricing.md", statusCode: 301 },
      { source: "/booked", destination: "/demo", permanent: false },
    ];
  },
  // /learn serves the answer pages our AI-search content partner hosts on its
  // own server (lib/learn-proxy.mjs). Its rewrites run before pages and files
  // (beforeFiles), as the partner's setup asks. A page or public file under a
  // proxied path would fight its rewrite for the address, so url-guard fails
  // the build if one appears.
  async rewrites() {
    return {
      beforeFiles: learnRewrites(),
    };
  },
  // Restrict who can frame us without restricting the calendar iframes we load.
  // The voice demo still needs microphone access.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: baselinePolicy,
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=()" },
          // A link of the site loads a whole page: with the menu, a use case took up to 0.4 s to show its
          // title (2026-12-28). The browser now fetches the page while the pointer is on its link, or as
          // the finger lands on it, and the click finds it there. Only the page's HTML: nothing of it runs,
          // so no visit is counted before the click. Chrome and Edge read these rules; the others ignore
          // them. The file leaves out what is not a page of ours: files, the API, the partner's /learn pages,
          // the tag gateway, and the pages the server builds at each visit.
          { key: "Speculation-Rules", value: '"/fetch-ahead.json"' },
        ],
      },
      {
        // The one type browsers accept for the rules above.
        source: "/fetch-ahead.json",
        headers: [{ key: "Content-Type", value: "application/speculationrules+json" }],
      },
      {
        // Every page runs this script before it shows anything, and the browser asked for it again each time:
        // the last thing a click waited for. It now keeps it for an hour. What it does and sends is the same;
        // a new version of it takes up to an hour to reach somebody who is on the site.
        source: "/pancake-attribution.min.js",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      },
      {
        // The partner's index of /learn is titled "Pancake" like our homepage, and the first heading
        // in its code is a hidden "Command Palette": Google listed it under our result by that name
        // (2026-12-16). Google leaves that one page out. The answer pages under it, the other engines
        // and the AI assistants see no change.
        source: LEARN_PATH,
        headers: [{ key: "X-Robots-Tag", value: "googlebot: noindex" }],
      },
      {
        // The licensed fonts that the builds of app.pancake.ai copy (scripts/licensed-fonts.mjs).
        // Vercel lets any site load a public file. This keeps other sites from using these.
        source: "/fonts/:path*",
        headers: [{ key: "Access-Control-Allow-Origin", value: "https://pancake.ai" }],
      },
    ];
  },
};

export default nextConfig;
