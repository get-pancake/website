import { GA4_SERVER_ORIGIN } from "./analytics/google-tag-gateway.mjs";
import { ANALYTICS_INGEST_ORIGIN, LEADJOURNEY_ORIGIN, POSTHOG_ORIGIN } from "./site-config.mjs";

// Google Ads hits, from Google's list: https://developers.google.com/tag-platform/security/guides/csp
// Never put them in script-src: www.google.com also serves scripts that call any function its address names.
const GOOGLE_ADS_ORIGINS = [
  "https://www.google.com",
  "https://ad.doubleclick.net",
  "https://googleads.g.doubleclick.net",
  "https://pagead2.googlesyndication.com",
  "https://www.googleadservices.com",
];

export const baselinePolicy = "base-uri 'self'; object-src 'none'; frame-ancestors 'self'";

export function documentPolicy(baseline, scripts, styles) {
  const policy = [baseline];
  if (!scripts.length) throw new Error("Missing document scripts");
  policy.push(
    "default-src 'self'",
    [
      "script-src 'self'",
      ...scripts,
      POSTHOG_ORIGIN,
      LEADJOURNEY_ORIGIN,
      "https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net",
      "https://snap.licdn.com https://static.ads-twitter.com https://www.redditstatic.com",
    ].join(" "),
  );
  policy.push(
    "manifest-src 'self'",
    "script-src-attr 'none'",
    ["style-src 'self' https://fonts.googleapis.com", ...styles].join(" "),
    // The static renderer and GSAP set individual element styles for layout and animation.
    "style-src-attr 'unsafe-inline'",
    "font-src 'self' data: https://fonts.gstatic.com",
    "form-action 'self'",
    [
      "img-src 'self' data: blob:",
      POSTHOG_ORIGIN,
      LEADJOURNEY_ORIGIN,
      GA4_SERVER_ORIGIN,
      ...GOOGLE_ADS_ORIGINS,
      "https://www.google-analytics.com https://www.googletagmanager.com https://www.facebook.com",
      "https://px.ads.linkedin.com https://www.linkedin.com https://analytics.twitter.com",
      "https://t.co https://alb.reddit.com https://www.redditstatic.com",
    ].join(" "),
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    [
      "frame-src 'self'",
      // The tagging server's service worker loads in a frame.
      GA4_SERVER_ORIGIN,
      "https://calendly.com https://www.googletagmanager.com https://www.youtube.com",
      "https://www.youtube-nocookie.com https://td.doubleclick.net",
    ].join(" "),
    [
      "connect-src 'self'",
      ANALYTICS_INGEST_ORIGIN,
      POSTHOG_ORIGIN,
      LEADJOURNEY_ORIGIN,
      GA4_SERVER_ORIGIN,
      ...GOOGLE_ADS_ORIGINS,
      "https://app.loops.so https://www.google-analytics.com https://region1.google-analytics.com",
      "https://www.googletagmanager.com https://analytics.google.com https://www.facebook.com",
      "https://connect.facebook.net https://px.ads.linkedin.com https://www.linkedin.com",
      "https://analytics.twitter.com https://t.co https://alb.reddit.com",
    ].join(" "),
  );
  const header = policy.join("; ");
  if (new TextEncoder().encode(header).length > 7000) throw new Error("Document policy exceeds the header budget");
  return header;
}

async function hash(body) {
  const bytes = new TextEncoder().encode(body.replace(/\r\n?/g, "\n"));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return "'sha256-" + btoa(String.fromCharCode(...new Uint8Array(digest))) + "'";
}

// The shell is fixed within a deployment. Only the Next bootstrap changes when posts appear.
export async function blogSources(layoutScripts, kitchenStyle) {
  const cta = ".lp-cta__card .lp-cta__art .lp-anim-box{visibility:visible}";
  return {
    scripts: await Promise.all(layoutScripts.map(hash)),
    styles: await Promise.all([kitchenStyle, cta].map(hash)),
  };
}

export function blogPolicy({ scripts, styles }) {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  return documentPolicy(baselinePolicy, ["'nonce-" + nonce + "'", ...scripts], styles);
}
