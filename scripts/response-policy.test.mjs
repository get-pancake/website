import assert from "node:assert/strict";
import test from "node:test";
import nextConfig from "../next.config.mjs";

test("Next omits its identifying response header", () => {
  assert.equal(nextConfig.poweredByHeader, false);
});

test("the marketing origin enforces document and embedding boundaries on every path", async () => {
  const rule = (await nextConfig.headers()).find(({ source }) => source === "/:path*");
  const policy = rule.headers.find(({ key }) => key === "Content-Security-Policy");
  assert.ok(policy);
  const directives = policy.value.split(";").map((part) => part.trim());
  for (const expected of ["base-uri 'self'", "object-src 'none'", "frame-ancestors 'self'"]) {
    assert.ok(directives.includes(expected), expected);
  }
  assert.ok(rule.headers.some(({ key, value }) => key === "X-Frame-Options" && value === "SAMEORIGIN"));
});
