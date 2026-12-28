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
});
