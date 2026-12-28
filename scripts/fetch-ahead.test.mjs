// The rules that fetch a page before its link is clicked (public/fetch-ahead.json). A wrong pattern
// is silent: every link still works, only slower, or a page outside the site gets asked for nothing.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import nextConfig from "../next.config.mjs";

const SITE = "https://pancake.ai";
const { prefetch } = JSON.parse(readFileSync(new URL("../public/fetch-ahead.json", import.meta.url), "utf8"));

const matches = (rule, url) => {
  if (rule.and) return rule.and.every((r) => matches(r, url));
  if (rule.not) return !matches(rule.not, url);
  return new URLPattern(rule.href_matches, SITE).test(url);
};
const fetched = (href) => prefetch.some(({ where }) => matches(where, new URL(href, SITE).href));

test("the pages the menu, the cards and the footer link to are fetched ahead", () => {
  for (const href of ["/", "/product", "/pricing", "/demo", "/compare", "/clay-vs-pancake", "/use-cases", "/use-cases/warm-contacts", "/claude", "/privacy", "/#how"]) {
    assert.ok(fetched(href), href);
  }
});

test("what is not a static page of the site is not", () => {
  for (const href of [
    "https://app.pancake.ai/signup",
    "https://calendly.com/pancake-ai",
    "/guides/claude.md",
    "/lp/bento/kinro-pierre-960.mp4",
    "/api/roadmap/logout",
    "/blog",
    "/blog/ai-gtm",
    "/demo/book/token",
    "/learn",
    "/learn/what-is-a-gtm-warehouse",
    "/open-roadmap",
    "/open-roadmap/admin",
    "/pk7x",
  ]) {
    assert.ok(!fetched(href), href);
  }
});

test("every page names the rules, and the file has the one type browsers accept", async () => {
  const headers = await nextConfig.headers();
  const value = (source, key) => headers.find((h) => h.source === source)?.headers.find((h) => h.key === key)?.value;
  assert.equal(value("/:path*", "Speculation-Rules"), '"/fetch-ahead.json"');
  assert.equal(value("/fetch-ahead.json", "Content-Type"), "application/speculationrules+json");
  // the script every page runs before it shows anything: asked for again on each page, it is all a click waits for
  assert.match(value("/pancake-attribution.min.js", "Cache-Control"), /max-age=3600/);
});

test("a page fetches ahead the style files it lacks for a use case, and only those", async () => {
  const { attachStyles } = await import("./static-policy.mjs");
  const page = (...files) => files.map((file) => `<link rel="stylesheet" href="${file}" data-precedence="next"/>`).join("");
  const html = { index: page("/a.css", "/home.css"), "use-cases/one": page("/a.css", "/b.css"), "use-cases/two": page("/a.css", "/b.css") };
  const rules = ["/", "/use-cases/one", "/use-cases/two"].map((source) => ({ source, headers: [] }));
  attachStyles(rules, (name) => html[name]);
  assert.deepEqual(rules.map(({ headers }) => headers), [[{ key: "Link", value: "</b.css>; rel=prefetch; as=style" }], [], []]);
  assert.throws(() => attachStyles(rules.slice(0, 1), (name) => html[name]));
});
