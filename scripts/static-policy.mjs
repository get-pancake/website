import { kitchenStyle } from "../components/sections/landing-v3/kitchen/overlay-style.mjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { GA4_SERVER_ORIGIN } from "../lib/analytics/google-tag-gateway.mjs";
import { ANALYTICS_INGEST_ORIGIN, LEADJOURNEY_ORIGIN, POSTHOG_ORIGIN } from "../lib/site-config.mjs";

function hash(body) {
  return "'sha256-" + createHash("sha256").update(body.replace(/\r\n?/g, "\n")).digest("base64") + "'";
}

function hashes(html, tag) {
  const blocks = html.matchAll(
    tag === "script" ? /<script\b([^>]*)>([\s\S]*?)<\/script>/gi : /<style\b([^>]*)>([\s\S]*?)<\/style>/gi,
  );
  const values = new Set();
  for (const [, attributes, body] of blocks) {
    if (!body || /\ssrc\s*=/.test(attributes) || /application\/ld\+json/.test(attributes)) continue;
    values.add(hash(body));
  }
  return [...values];
}

export function staticPolicy(html, baseline) {
  const scripts = hashes(html, "script");
  if (!scripts.length) throw new Error("No static hydration scripts");
  return documentPolicy(baseline, scripts, hashes(html, "style"));
}

function documentPolicy(baseline, scripts, styles) {
  // Only immutable documents can bind Next's inline bootstrap to build-time hashes.
  const policy = [baseline];
  if (scripts.length) policy.push(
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
    ["style-src 'self' https://fonts.googleapis.com", hash(kitchenStyle), ...styles].join(" "),
    // The static renderer and GSAP set individual element styles for layout and animation.
    "style-src-attr 'unsafe-inline'",
    "font-src 'self' data: https://fonts.gstatic.com",
    "form-action 'self'",
    [
      "img-src 'self' data: blob:",
      POSTHOG_ORIGIN,
      LEADJOURNEY_ORIGIN,
      GA4_SERVER_ORIGIN,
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
      "https://app.loops.so https://www.google-analytics.com https://region1.google-analytics.com",
      "https://www.googletagmanager.com https://analytics.google.com https://www.facebook.com",
      "https://connect.facebook.net https://px.ads.linkedin.com https://www.linkedin.com",
      "https://analytics.twitter.com https://t.co https://alb.reddit.com",
    ].join(" "),
  );
  const header = policy.join("; ");
  if (Buffer.byteLength(header) > 7000) throw new Error("Document policy exceeds the header budget");
  return header;
}

export function attachPolicies(manifest, prerender, read) {
  const key = "Content-Security-Policy";
  const baseline = manifest.headers
    .find((rule) => rule.source === "/:path*")
    ?.headers.find((h) => h.key === key)?.value;
  if (!baseline || manifest.version !== 3) throw new Error("Check Next header format");
  // Match future posts as well as the current build. The only extra style is LpCta's noscript rule.
  if (prerender.routes["/blog"]) {
    const cta = ".lp-cta__card .lp-cta__art .lp-anim-box{visibility:visible}";
    manifest.headers.push({
      source: "/blog/:path*",
      regex: "^/blog(?:/.*)?$",
      headers: [{ key, value: documentPolicy(baseline, [], [hash(cta)]) }],
    });
  }
  const routes = new Set();
  for (const [source, entry] of Object.entries(prerender.routes)) {
    if (entry.initialRevalidateSeconds !== false || !/^\/[a-zA-Z0-9_/-]*$/.test(source)) continue;
    if (source.startsWith("/api/")) continue;
    // Generated routes can come from a dynamic segment. Match one concrete path only.
    const regex = source === "/" ? "^/$" : "^" + source + "(?:/)?$";
    const html = read(source === "/" ? "index" : source.slice(1));
    const value = staticPolicy(html, baseline);
    manifest.headers.push({ source, regex, headers: [{ key, value }] });
    routes.add(source);
  }
  for (const source of ["/", "/pricing", "/demo"])
    if (!routes.has(source)) throw new Error("Missing static page policy for " + source);
  return routes.size;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const path = ".next/routes-manifest.json";
  const manifest = JSON.parse(readFileSync(path, "utf8"));
  const prerender = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"));
  const count = attachPolicies(manifest, prerender, (name) =>
    readFileSync(".next/server/app/" + name + ".html", "utf8"),
  );
  writeFileSync(path, JSON.stringify(manifest));
  process.stdout.write("Static document policies verified for " + count + " paths.\n");
}
