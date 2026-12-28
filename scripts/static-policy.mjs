import { kitchenStyle } from "../components/sections/landing-v3/kitchen/overlay-style.mjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { documentPolicy } from "../lib/document-policy.mjs";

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
  return documentPolicy(baseline, scripts, [hash(kitchenStyle), ...hashes(html, "style")]);
}

const fileOf = (source) => (source === "/" ? "index" : source.slice(1));

export function attachPolicies(manifest, prerender, read) {
  const key = "Content-Security-Policy";
  const baseline = manifest.headers
    .find((rule) => rule.source === "/:path*")
    ?.headers.find((h) => h.key === key)?.value;
  if (!baseline || manifest.version !== 3) throw new Error("Check Next header format");
  const routes = new Set();
  if (Object.keys(prerender.routes).some((path) => /^\/blog(?:\/[^/.]+)?$/.test(path)))
    throw new Error("Blog documents require a fresh nonce on every request");
  for (const [source, entry] of Object.entries(prerender.routes)) {
    if (entry.initialRevalidateSeconds !== false || !/^\/[a-zA-Z0-9_/-]*$/.test(source)) continue;
    if (source.startsWith("/api/")) continue;
    // Generated routes can come from a dynamic segment. Match one concrete path only.
    const regex = source === "/" ? "^/$" : "^" + source + "(?:/)?$";
    const html = read(fileOf(source));
    const value = staticPolicy(html, baseline);
    manifest.headers.push({ source, regex, headers: [{ key, value }] });
    routes.add(source);
  }
  for (const source of ["/", "/pricing", "/demo"])
    if (!routes.has(source)) throw new Error("Missing static page policy for " + source);
  return routes.size;
}

/** The use case pages have style files of their own. The other static pages fetch them once they are idle: with
 *  the page itself fetched ahead (public/fetch-ahead.json), a click on a use case waits for nothing. */
export function attachStyles(rules, read) {
  const stylesOf = (source) => [...read(fileOf(source)).matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(([, href]) => href);
  const needed = [...new Set(rules.filter(({ source }) => source.startsWith("/use-cases/")).flatMap(({ source }) => stylesOf(source)))];
  if (!needed.length) throw new Error("No style file found on the use case pages");
  for (const { source, headers } of rules) {
    const own = stylesOf(source);
    const value = needed.filter((file) => !own.includes(file)).map((file) => `<${file}>; rel=prefetch; as=style`).join(", ");
    if (value) headers.push({ key: "Link", value });
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const path = ".next/routes-manifest.json";
  const manifest = JSON.parse(readFileSync(path, "utf8"));
  const prerender = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"));
  const read = (name) => readFileSync(".next/server/app/" + name + ".html", "utf8");
  const before = manifest.headers.length;
  const count = attachPolicies(manifest, prerender, read);
  attachStyles(manifest.headers.slice(before), read);
  writeFileSync(path, JSON.stringify(manifest));
  process.stdout.write("Static document policies verified for " + count + " paths.\n");
}
