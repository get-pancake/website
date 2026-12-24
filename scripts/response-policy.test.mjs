import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { kitchenStyle } from "../components/sections/landing-v3/kitchen/overlay-style.mjs";
import { blogPolicy, blogSources } from "../lib/document-policy.mjs";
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

test("only exact immutable documents receive their own script hashes", async () => {
  const { attachPolicies } = await import("./static-policy.mjs");
  const baseline = (await nextConfig.headers()).find(({ source }) => source === "/:path*");
  const manifest = { version: 3, headers: [baseline] };
  const pages = ["/", "/pricing", "/demo", "/plays/companies-hiring"];
  const routes = Object.fromEntries(pages.map((p) => [p, { initialRevalidateSeconds: false }]));
  routes["/api/example"] = { initialRevalidateSeconds: false };
  const visited = [];
  assert.equal(
    attachPolicies(manifest, { routes }, (name) => {
      visited.push(name);
      return '<script>self.__next_f.push("' + name + '")</script>';
    }),
    pages.length,
  );
  assert.deepEqual(visited, ["index", "pricing", "demo", "plays/companies-hiring"]);
  const policies = manifest.headers.slice(1);
  assert.equal(policies.length, pages.length);
  for (const rule of policies) {
    const matches = new RegExp(rule.regex);
    assert.ok(matches.test(rule.source));
    assert.ok(!matches.test(rule.source + "/extra"));
    const value = rule.headers[0].value;
    assert.ok(value.includes("default-src 'self'"));
    assert.ok(value.includes("script-src-attr 'none'"));
    const scripts = value.split("; ").find((d) => d.startsWith("script-src "));
    assert.match(scripts, /'sha256-[A-Za-z0-9+/]+=+'/);
    assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval|\*/);
  }
  assert.equal(new Set(policies.map((rule) => rule.headers[0].value)).size, pages.length);
});

test("preserve the baseline, exclude external bodies and fail on missing build evidence", async () => {
  const { staticPolicy, attachPolicies } = await import("./static-policy.mjs");
  const baseline = "frame-ancestors 'self'; object-src 'none'";
  const html = "<script>self.__next_f.push([1])</script>";
  const value = staticPolicy(html, baseline);
  assert.ok(value.startsWith(baseline + "; "));
  assert.equal(staticPolicy('<script src="/external.js">unused</script>' + html, baseline), value);
  assert.notEqual(staticPolicy(html.replace("[1]", "[2]"), baseline), value);
  assert.throws(() => staticPolicy("<body></body>", baseline));
  assert.throws(() => attachPolicies({ version: 3, headers: [] }, { routes: {} }, () => html));
});

test("fail the production build if a required static document changes to ISR", async () => {
  const { attachPolicies } = await import("./static-policy.mjs");
  const manifest = { version: 3, headers: await nextConfig.headers() };
  const routes = {
    "/": { initialRevalidateSeconds: false },
    "/pricing": { initialRevalidateSeconds: false },
    "/demo": { initialRevalidateSeconds: 3600 },
  };
  assert.throws(
    () => attachPolicies(manifest, { routes }, () => "<script>self.__next_f.push([1])</script>"),
    /Missing static page policy for \/demo/,
  );
});

test("the book response may mount Calendly and the kitchen can add its exact stylesheet", async () => {
  const { createHash } = await import("node:crypto");
  const { kitchenStyle } = await import("../components/sections/landing-v3/kitchen/overlay-style.mjs");
  const { staticPolicy } = await import("./static-policy.mjs");
  const directives = staticPolicy("<script>self.__next_f.push([1])</script>", "object-src 'none'").split(
    "; ",
  );
  const frames = directives.find((d) => d.startsWith("frame-src ")).split(" ");
  assert.ok(frames.includes("https://calendly.com"));
  assert.ok(!frames.includes("*"));
  const styles = directives.find((d) => d.startsWith("style-src ")).split(" ");
  const hash = createHash("sha256").update(kitchenStyle).digest("base64");
  assert.ok(styles.includes("'sha256-" + hash + "'"));
  assert.ok(!styles.includes("'unsafe-inline'"));
});

test("static forms submit only to this origin and image loads use named destinations", async () => {
  const { staticPolicy } = await import("./static-policy.mjs");
  const policy = staticPolicy("<script>self.__next_f.push([1])</script>", "object-src 'none'");
  const directives = policy.split("; ");
  assert.ok(directives.includes("form-action 'self'"));
  const images = directives.find((d) => d.startsWith("img-src ")).split(" ");
  for (const item of [
    "'self'",
    "data:",
    "blob:",
    "https://px.ads.linkedin.com",
    "https://www.facebook.com",
  ]) {
    assert.ok(images.includes(item), item);
  }
  assert.ok(!images.some((item) => item.includes("*") || /^https?:$/.test(item)));
});

test("reject prerendered blog HTML even when it can regenerate", async () => {
  const { attachPolicies } = await import("./static-policy.mjs");
  for (const path of ["/blog", "/blog/first"]) {
    const manifest = { version: 3, headers: await nextConfig.headers() };
    const routes = { [path]: { initialRevalidateSeconds: 3600 } };
    assert.throws(() => attachPolicies(manifest, { routes }, () => ""), /fresh nonce/);
  }
});

test("the blog binds the bootstrap to one response and allows only the fixed layout scripts", async () => {
  const body = "self.sample = 1";
  const sources = await blogSources([body], kitchenStyle);
  const policy = blogPolicy(sources);
  const directives = policy.split("; ");
  const scripts = directives.find((d) => d.startsWith("script-src "));
  const nonce = scripts.match(/'nonce-([a-zA-Z0-9+/]{24})'/)?.[1];
  assert.ok(nonce);
  assert.ok(!blogPolicy(sources).includes(nonce));
  assert.ok(scripts.includes("'sha256-" + createHash("sha256").update(body).digest("base64") + "'"));
  assert.ok(!scripts.includes(createHash("sha256").update(body + "x").digest("base64")));
  assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval|\*| https?:( |$)/);
  assert.ok(directives.includes("default-src 'self'"));
  assert.ok(policy.length < 7000);
  for (const exact of ["form-action 'self'", "base-uri 'self'", "frame-ancestors 'self'", "object-src 'none'", "script-src-attr 'none'"])
    assert.ok(directives.includes(exact), exact);
  for (const type of ["img", "style", "media", "connect", "font", "frame", "worker", "manifest"]) {
    const directive = directives.find((d) => d.startsWith(type + "-src "));
    assert.ok(directive);
    assert.doesNotMatch(directive, /unsafe-inline|unsafe-eval|\*| https?:( |$)/);
  }
});

/** Checks the policy that three static pages and the blog really get, one source at a time. */
async function assertAllowed(tag, lists) {
  const { attachPolicies } = await import("./static-policy.mjs");
  const manifest = { version: 3, headers: await nextConfig.headers() };
  const pages = ["/", "/pricing", "/demo"];
  const routes = Object.fromEntries(pages.map((p) => [p, { initialRevalidateSeconds: false }]));
  attachPolicies(manifest, { routes }, () => "<script>self.__next_f.push([1])</script>");
  const blog = blogPolicy(await blogSources([], kitchenStyle));
  for (const source of [...pages, "/blog"]) {
    const policy = source === "/blog" ? { value: blog } : manifest.headers
      .filter((rule) => rule.source === source)
      .flatMap((rule) => rule.headers)
      .find(({ key }) => key === "Content-Security-Policy");
    for (const [type, hosts] of Object.entries(lists)) {
      const directive = policy.value.split("; ").find((d) => d.startsWith(type + "-src "));
      for (const host of hosts) {
        assert.ok(directive.split(" ").includes(host), `${tag}: ${source} ${type}-src ${host}`);
      }
    }
  }
}

test("Google Analytics reaches its tagging server from static pages and the blog", async () => {
  const { GA4_SERVER_ORIGIN } = await import("../lib/analytics/google-tag-gateway.mjs");
  // Google's list for a tagging server on a subdomain: the hits, their image fallback and
  // the service worker's frame. Its scripts load from this site, so script-src stays as it is.
  const server = [GA4_SERVER_ORIGIN];
  await assertAllowed("Google Analytics", { connect: server, img: server, frame: server });
});

test("Google Ads, X and Reddit reach their servers from static pages and the blog", async () => {
  const google = [
    "https://www.google.com",
    "https://ad.doubleclick.net",
    "https://googleads.g.doubleclick.net",
    "https://pagead2.googlesyndication.com",
    "https://www.googleadservices.com",
  ];
  const x = ["https://t.co", "https://analytics.twitter.com"];
  const reddit = ["https://alb.reddit.com"];
  await assertAllowed("Google Ads", { connect: google, img: google });
  await assertAllowed("X", { script: ["https://static.ads-twitter.com"], connect: x, img: x });
  await assertAllowed("Reddit", { script: ["https://www.redditstatic.com"], connect: reddit, img: reddit });

  // www.google.com also serves scripts that call any function the address names.
  const scripts = blogPolicy(await blogSources([], kitchenStyle)).split("; ").find((d) => d.startsWith("script-src "));
  for (const host of google) assert.ok(!scripts.split(" ").includes(host), "script-src " + host);
});
