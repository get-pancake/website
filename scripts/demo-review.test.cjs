// Run with node --test scripts/demo-review.test.cjs. Compiles the real contract
// and routes; the team's queue (the Inbox app), Attio, Slack and SendGrid are
// stubbed, so no test ever reaches a provider. Policy: docs/demo-policy.md;
// the review: docs/demo-review-flow.md.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { NextResponse } = require("next/server");
const root = path.resolve(__dirname, "..");
function runtime({
  fetchImpl = async () => {
    throw Error("Unexpected external request");
  },
  env = {},
  stubs = {},
} = {}) {
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const m = { exports: {} };
    cache.set(file, m);
    const js = ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
      fileName: file.replace(/\.mjs$/, ".ts"),
    }).outputText;
    const req = (n) => {
      if (n === "server-only" || n.endsWith(".css")) return {};
      if (n === "next/server") return { NextResponse };
      if (n in stubs) return stubs[n];
      if (n.startsWith("@/")) {
        const base = path.join(root, n.slice(2));
        return load([base, base + ".ts", base + ".tsx", base + ".mjs"].find(fs.existsSync));
      }
      return require(n);
    };
    vm.runInNewContext(js, {
      module: m,
      exports: m.exports,
      require: req,
      process: { env: { NODE_ENV: "development", ...env } },
      URL,
      URLSearchParams,
      Headers,
      Request,
      Response,
      Buffer,
      AbortController,
      AbortSignal,
      setTimeout,
      clearTimeout,
      fetch: fetchImpl,
      console: { ...console, error() {} },
    });
    return m.exports;
  }
  return (name) => load(path.join(root, name));
}
const contract = runtime()("lib/demo-qualification.ts");
const ID = "ca87f89e-e51f-4248-9900-fcf6d7e084fd";
/** A team of 11 or more: the calendar at once. */
const valid = {
  goal: "Track market signals",
  role: "Sales",
  business: "B2B (sells to businesses)",
  size: "11–50",
  email: "demo@example.com",
  submissionId: ID,
};
/** A small team without a GTM engineer: the team's review. */
const waits = { ...valid, size: "1–10" };
/** What the team reads about `waits`, on the card in Slack or in the alert. */
const waitsFacts = [
  "Goal: Track market signals",
  "Role: Sales",
  "Company type: B2B (sells to businesses)",
  "Company size: 1–10",
];
/** The demo call (lib/booking.ts DEMO_CALL). */
const CALL = "https://calendly.com/getpancake/call-with-francois-30-minutes";
/** Values from the sandbox have other prototypes: compare them as JSON. */
const plain = (value) => JSON.parse(JSON.stringify(value));
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
function request(body, origin = "http://localhost:3018") {
  return new Request(origin + "/api/demo-request", {
    method: "POST",
    headers: {
      host: new URL(origin).host,
      origin,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
/** The website's settings for the team's queue (lib/demo-queue.ts). */
const QUEUE = { DEMO_QUEUE_URL: "https://inbox.test/", DEMO_QUEUE_SECRET: "test-secret" };
/** The key for the token the calendar comes with (lib/demo-details-token.ts). */
const DETAILS = { DEMO_DETAILS_SECRET: "test-details-secret-0123456789abcdef" };
const detailsToken = (env) => runtime({ env })("lib/demo-details-token.ts");
/** The token given at `now` (default: now), as the calendar would. */
const tokenFor = (id, email, env = DETAILS, now = Date.now()) => detailsToken(env).demoDetailsToken(id, email, now);
/** Whether the details route would take this token for this id and email. */
const isToken = (token, id, email, env = DETAILS) => detailsToken(env).isDemoDetailsToken(token, id, email);
const HOUR = 60 * 60 * 1000;
/**
 * The team's queue (the Inbox app) behind fetch. It keeps one request per id,
 * answers the same submission again with created: false, and refuses the id
 * for another email (409). card: whether Slack showed the card. down: the
 * status it answers instead, or "throw".
 */
function inbox({ card = true, down = null } = {}) {
  const requests = new Map();
  const calls = [];
  async function fetchImpl(url, init) {
    const body = JSON.parse(init.body);
    calls.push({ url, method: init.method, auth: init.headers.Authorization, body });
    if (down === "throw") throw Error("down");
    if (down) return json({ ok: false }, down);
    const known = requests.get(body.id);
    if (known && known.email !== body.email) return json({ ok: false }, 409);
    if (!known) requests.set(body.id, body);
    return json({ ok: true, created: !known, card });
  }
  return { requests, calls, fetchImpl };
}
/** The two routes, with the CRM and the alert recorded instead of called, and `queue` as the Inbox. */
function site({
  queue = inbox(),
  env = { ATTIO_API_KEY: "test-only", ...QUEUE, ...DETAILS },
  attio = "sent",
  alertResult = "email",
} = {}) {
  const notes = [];
  const alerts = [];
  const { demoRequestNote } = runtime()("lib/attio-demo-request.ts");
  const load = runtime({
    env,
    fetchImpl: queue.fetchImpl,
    stubs: {
      "@/lib/attio-demo-request": {
        demoRequestNote,
        writeAttioNote: async (_token, email, note) => {
          notes.push({ email, ...plain(note) });
          return attio;
        },
      },
      "@/lib/demo-alert": {
        alertDemoReview: async (alert) => {
          alerts.push(plain(alert));
          return alertResult;
        },
      },
    },
  });
  return {
    queue,
    notes,
    alerts,
    send: (body) => load("app/api/demo-request/route.ts").POST(request(body)),
    sendDetails: (body) =>
      load("app/api/demo-request/details/route.ts").POST(request(body)),
  };
}

// ── the contract ──

test("who gets the calendar at once, for every role, company type and size", () => {
  // B2B teams; an agency or a company that sells to consumers always waits
  const b2b = {
    "Founder or CEO": ["review", "book", "book", "book"],
    Sales: ["review", "book", "book", "book"],
    "Marketing or growth": ["review", "book", "book", "book"],
    "GTM engineer or RevOps": ["book", "book", "book", "book"],
    Other: ["review", "book", "book", "book"],
  };
  const { DEMO_CHOICES, demoRoute } = contract;
  // An option added to the form has to be given its routes here.
  assert.deepEqual(plain(DEMO_CHOICES.role), Object.keys(b2b));
  assert.deepEqual(plain(DEMO_CHOICES.business), [
    "B2B (sells to businesses)",
    "Agency (works for clients)",
    "B2C (sells to consumers)",
  ]);
  assert.deepEqual(plain(DEMO_CHOICES.size), ["1–10", "11–50", "51–200", "201+"]);
  for (const business of DEMO_CHOICES.business)
    for (const [role, routes] of Object.entries(b2b))
      assert.deepEqual(
        plain(DEMO_CHOICES.size.map((size) => demoRoute({ role, business, size }))),
        business === "B2B (sells to businesses)" ? routes : ["review", "review", "review", "review"],
        `${role}, ${business}`,
      );
});
test("the review reason names what makes the request wait", () => {
  const { demoReviewReason } = contract;
  const gtm = "GTM engineer or RevOps";
  assert.equal(demoReviewReason({ role: gtm, business: "Agency (works for clients)", size: "201+" }), "Agency");
  assert.equal(demoReviewReason({ role: gtm, business: "B2C (sells to consumers)", size: "11–50" }), "Sells to consumers");
  assert.equal(
    demoReviewReason({ role: "Founder or CEO", business: "B2B (sells to businesses)", size: "1–10" }),
    "1–10 people, requester selected “Founder or CEO”",
  );
});
test("validation: four known options, a work email, a v4 id; nothing else is kept", () => {
  const { parseQualification } = contract;
  const ok = parseQualification({ ...valid, email: "  Demo@Example.com ", budget: "$1", name: "x" });
  assert.ok(ok.ok);
  assert.equal(ok.id, ID);
  assert.deepEqual(plain(ok.value), {
    goal: valid.goal,
    role: valid.role,
    business: valid.business,
    size: valid.size,
    email: "demo@example.com",
  });
  const personal = parseQualification({ ...valid, email: "demo@gmail.com" });
  assert.equal(personal.field, "email");
  assert.equal(personal.reason, "personal_email");
  for (const [patch, field] of [
    [{ goal: undefined }, "goal"],
    [{ goal: "Everything" }, "goal"],
    // a page loaded before 2026-12-03 sends the old answers: it is asked to reload
    [{ goal: "Scale our existing outbound", role: "Sales or growth team", business: undefined }, "goal"],
    [{ role: "Head of Growth" }, "role"],
    [{ role: "Agency" }, "role"],
    [{ business: undefined }, "business"],
    [{ business: "B2B" }, "business"],
    [{ size: "10–50" }, "size"],
    [{ email: "" }, "email"],
    [{ email: "demo@example" }, "email"],
    [{ email: "demo@example.com/about" }, "email"],
    [{ email: "demo@example.com/" }, "email"],
    [{ email: "demo@example.com:8080" }, "email"],
    // the team reads the address in an alert: it can never be a link
    [{ email: "https://example.com/login?@acme.com" }, "email"],
    [{ email: "example.com/login@acme.com" }, "email"],
    [{ email: "<https://example.com>@acme.com" }, "email"],
    [{ email: `${"a".repeat(200)}@example.com` }, "email"],
    [{ submissionId: "nope" }, "submissionId"],
  ]) {
    const parsed = parseQualification({ ...valid, ...patch });
    assert.equal(parsed.ok, false, JSON.stringify(patch));
    assert.equal(parsed.field, field, JSON.stringify(patch));
  }
  for (const email of ["jean-luc.o'neil+demo@mail.example.co.uk", "r&d_2@example.io", "demo@müller.example"])
    assert.equal(parseQualification({ ...valid, email }).ok, true, email);
  for (const input of [null, [], "x"]) assert.equal(parseQualification(input).ok, false);
});
test("the company website comes from the email's domain", () => {
  const { emailWebsite } = contract;
  assert.equal(emailWebsite("demo@example.com"), "https://example.com");
  assert.equal(emailWebsite("demo@mail.example.co.uk"), "https://mail.example.co.uk");
  for (const email of ["demo@example.com/x", "demo@u:p@", "demo@localhost"])
    assert.equal(emailWebsite(email), null, email);
});

// ── POST /api/demo-request ──

test("a clear fit gets the calendar: in the CRM, nothing queued, nobody to alert", async () => {
  const { send, notes, alerts, queue } = site();
  const r = await send(valid);
  assert.equal(r.status, 200);
  const { detailsToken, ...answer } = await r.json();
  assert.deepEqual(answer, { ok: true, route: "book" });
  assert.ok(isToken(detailsToken, ID, valid.email), "the calendar comes with the token for this request");
  assert.equal(notes.length, 1);
  assert.equal(notes[0].email, "demo@example.com");
  assert.equal(notes[0].title, "Demo request from pancake.ai");
  assert.match(
    notes[0].content,
    /^Status: The calendar opened on the page\nGoal: Track market signals\nRole: Sales\nCompany type: B2B \(sells to businesses\)\nCompany size: 11–50\nWork email: demo@example\.com\nPage: https:\/\/pancake\.ai\/demo\nSubmitted: \d{4}-/,
  );
  assert.equal(queue.calls.length + alerts.length, 0);
});
test("a CRM that fails or is not set never costs a fit the calendar", async () => {
  for (const options of [{ attio: "failed" }, { env: QUEUE }]) {
    const { send, queue } = site(options);
    const r = await send(valid);
    assert.equal(r.status, 200);
    const { detailsToken, ...answer } = await r.json();
    assert.deepEqual(answer, { ok: true, route: "book" });
    // No DEMO_DETAILS_SECRET: no token, so the page skips the questions after the booking.
    if (options.env) assert.equal(detailsToken, undefined);
    else assert.ok(isToken(detailsToken, ID, valid.email));
    assert.equal(queue.calls.length, 0);
  }
});
test("a request that waits goes to the team's queue, then the CRM; Slack shows it, so no alert", async () => {
  const { send, notes, alerts, queue } = site();
  const r = await send(waits);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, route: "review" });
  assert.deepEqual(plain(queue.calls), [
    {
      url: "https://inbox.test/api/demo-requests",
      method: "POST",
      auth: "Bearer test-secret",
      body: {
        id: ID,
        email: "demo@example.com",
        page: "https://pancake.ai/demo",
        reason: "1–10 people, requester selected “Sales”",
        facts: waitsFacts,
      },
    },
  ]);
  assert.equal(notes.length, 1);
  assert.match(
    notes[0].content,
    /^Status: Waiting for the team's review in Slack \(no calendar shown\)\nWhy: 1–10 people, requester selected “Sales”\n/,
  );
  assert.equal(alerts.length, 0);
  // The same submission again (a retry after a timeout): same answer, written once.
  assert.deepEqual(await (await send(waits)).json(), { ok: true, route: "review" });
  assert.equal(queue.calls.length, 2);
  assert.equal(queue.requests.size, 1);
  assert.equal(notes.length, 1);
  assert.equal(alerts.length, 0);
});
test("when Slack missed the card, the team gets the alert too; a retry sends nothing more", async () => {
  const { send, notes, alerts } = site({ queue: inbox({ card: false }) });
  assert.deepEqual(await (await send(waits)).json(), { ok: true, route: "review" });
  assert.deepEqual(alerts, [{ email: "demo@example.com", reason: "1–10 people, requester selected “Sales”", facts: waitsFacts }]);
  assert.equal(notes.length, 1);
  assert.deepEqual(await (await send(waits)).json(), { ok: true, route: "review" });
  assert.equal(alerts.length, 1);
  assert.equal(notes.length, 1);
});
test("when the queue is down, refuses or is not set, the alert carries the request, then the CRM", async () => {
  for (const [queue, env] of [
    [inbox({ down: 503 }), undefined],
    [inbox({ down: 401 }), undefined],
    [inbox({ down: "throw" }), undefined],
    [inbox(), { ATTIO_API_KEY: "test-only" }],
    [inbox(), { ATTIO_API_KEY: "test-only", DEMO_QUEUE_URL: "https://inbox.test" }],
  ]) {
    const { send, notes, alerts } = site({ queue, ...(env ? { env } : {}) });
    const r = await send(waits);
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { ok: true, route: "review" });
    assert.deepEqual(alerts, [{ email: "demo@example.com", reason: "1–10 people, requester selected “Sales”", facts: waitsFacts }]);
    assert.equal(notes.length, 1);
    if (env) assert.equal(queue.calls.length, 0, "no call without the address and the secret");
  }
});
test("a request that waits is refused when neither the queue nor the alert takes it", async () => {
  const { send, notes, alerts } = site({ queue: inbox({ down: 503 }), alertResult: "none" });
  const r = await send(waits);
  assert.equal(r.status, 503);
  assert.deepEqual(await r.json(), { ok: false, error: "We could not save your request. Please try again." });
  assert.equal(alerts.length, 1);
  assert.equal(notes.length, 0);
});
test("another address under a request's id is never merged into it: the alert carries it", async () => {
  const { send, alerts, queue } = site();
  await send(waits);
  const r = await send({ ...waits, email: "other@example.com" });
  assert.deepEqual(await r.json(), { ok: true, route: "review" });
  assert.equal(queue.requests.get(ID).email, "demo@example.com");
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].email, "other@example.com");
});
test("team addresses see both routes and write nothing", async () => {
  const { send, sendDetails, notes, alerts, queue } = site();
  for (const [body, route, token] of [
    [valid, "book", true],
    [waits, "review", false],
  ]) {
    const { detailsToken, ...answer } = await (await send({ ...body, email: "qa@pancake.ai" })).json();
    assert.deepEqual(answer, { ok: true, route });
    assert.equal(isToken(detailsToken, ID, "qa@pancake.ai"), token, route);
  }
  const detailsToken = tokenFor(ID, "qa@pancake.ai");
  assert.equal((await sendDetails({ submissionId: ID, email: "qa@pancake.ai", detailsToken, crm: "Attio" })).status, 200);
  assert.equal(notes.length + alerts.length + queue.calls.length, 0);
});
test("the hidden field stores nothing; a personal address gets the form's own words", async () => {
  const { send, notes, alerts, queue } = site();
  assert.deepEqual(await (await send({ ...waits, nickname: "bot" })).json(), { ok: true, route: "review" });
  const r = await send({ ...valid, email: "demo@gmail.com" });
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), {
    ok: false,
    error: "Use your work email. Personal addresses can't book a demo.",
    field: "email",
  });
  assert.equal(notes.length + alerts.length + queue.calls.length, 0);
});
test("cross-origin submissions are refused", async () => {
  const req = request(waits);
  req.headers.set("origin", "https://evil.example");
  const { queue, notes } = site();
  assert.equal((await runtime({ fetchImpl: queue.fetchImpl })("app/api/demo-request/route.ts").POST(req)).status, 403);
  assert.equal(queue.calls.length + notes.length, 0);
});

// ── POST /api/demo-request/details ──

test("the optional answers become a note on the person, in the form's order", async () => {
  const { send, sendDetails, notes } = site();
  // The token comes with the calendar.
  const { detailsToken } = await (await send(valid)).json();
  notes.length = 0;
  const r = await sendDetails({ submissionId: ID, email: valid.email, detailsToken, timing: "This month", sequencer: "", crm: "HubSpot" });
  assert.equal(r.status, 200);
  assert.deepEqual(notes, [
    {
      email: "demo@example.com",
      title: "Demo request: more details",
      content: "Answered on pancake.ai/demo after booking\nCRM: HubSpot\nTiming: This month",
    },
  ]);
});
test("the optional answers need the token given with that request's calendar, less than a day ago", async () => {
  const answers = { submissionId: ID, email: valid.email, crm: "HubSpot" };
  const OTHER_ID = "0b6f4c1e-8d1a-4c47-9b1e-2f2d6c1d9a10";
  const dayOld = tokenFor(ID, valid.email, DETAILS, Date.now() - 25 * HOUR);
  // Two sites: one address may send 10 answers in ten minutes (lib/rate-limit.ts).
  for (const tokens of [
    [
      undefined,
      "",
      "nope",
      tokenFor(ID, "someone@example.com"),
      tokenFor(OTHER_ID, valid.email),
      tokenFor(ID, valid.email, { DEMO_DETAILS_SECRET: "another-secret-0123456789abcdef0123" }),
      tokenFor(ID, valid.email).toUpperCase(),
    ],
    [
      tokenFor(ID, valid.email).split(".")[1],
      dayOld,
      `${Date.now()}.${dayOld.split(".")[1]}`, // a new date on an old token
      tokenFor(ID, valid.email, DETAILS, Date.now() + HOUR),
    ],
  ]) {
    const { sendDetails, notes } = site();
    for (const detailsToken of tokens) {
      const r = await sendDetails({ ...answers, detailsToken });
      assert.equal(r.status, 403, String(detailsToken));
      assert.deepEqual(await r.json(), { ok: false, error: "We could not save this. Tell us on the call." });
    }
    assert.equal(notes.length, 0, "nobody writes on someone else's address");
  }
  // A token is good for a day after the calendar.
  const { sendDetails, notes } = site();
  const sameDay = tokenFor(ID, valid.email, DETAILS, Date.now() - 23 * HOUR);
  assert.equal((await sendDetails({ ...answers, detailsToken: sameDay })).status, 200);
  assert.equal(notes.length, 1);
  // Without DEMO_DETAILS_SECRET no token can match: nothing is written.
  const unset = site({ env: { ATTIO_API_KEY: "test-only", ...QUEUE } });
  assert.equal((await unset.sendDetails({ ...answers, detailsToken: tokenFor(ID, valid.email) })).status, 403);
  assert.equal(unset.notes.length, 0);
  // A short key is no key.
  assert.equal(tokenFor(ID, valid.email, { DEMO_DETAILS_SECRET: "too-short" }), null);
});
test("the optional answers are refused when unknown or missing, and fail when the CRM does", async () => {
  const { sendDetails, notes } = site();
  for (const body of [
    { submissionId: ID, email: valid.email, crm: "Excel" },
    { submissionId: ID, email: valid.email },
    { submissionId: ID, email: valid.email, crm: ["HubSpot"] },
    { submissionId: "nope", email: valid.email, crm: "HubSpot" },
    { submissionId: ID, email: "demo@gmail.com", crm: "HubSpot" },
  ])
    assert.equal((await sendDetails(body)).status, 400, JSON.stringify(body));
  assert.equal(notes.length, 0);
  const detailsToken = tokenFor(ID, valid.email);
  for (const options of [{ env: { ...QUEUE, ...DETAILS } }, { attio: "failed" }]) {
    const r = await site(options).sendDetails({ submissionId: ID, email: valid.email, detailsToken, crm: "HubSpot" });
    assert.equal(r.status, 503);
    assert.deepEqual(await r.json(), { ok: false, error: "We could not save this. Tell us on the call." });
  }
});

// ── the team's queue (lib/demo-queue.ts) ──

const review = { id: ID, email: "demo@example.com", page: "https://pancake.ai/demo", reason: "Agency", facts: ["Goal: x"] };
function queueClient(env, respond) {
  const calls = [];
  const { queueDemoReview } = runtime({
    env,
    fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return respond();
    },
  })("lib/demo-queue.ts");
  return { calls, queue: () => queueDemoReview(review) };
}
test("the queue gets the request with the shared secret, and says whether Slack shows it", async () => {
  const { calls, queue } = queueClient(QUEUE, () => json({ ok: true, created: true, card: true }));
  assert.deepEqual(plain(await queue()), { state: "created", card: true });
  assert.equal(calls.length, 1);
  const [{ url, init }] = calls;
  assert.equal(url, "https://inbox.test/api/demo-requests");
  assert.equal(init.method, "POST");
  assert.equal(init.headers.Authorization, "Bearer test-secret");
  assert.equal(init.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(init.body), review);
  assert.ok(init.signal, "a time limit");
  for (const [body, expected] of [
    [{ ok: true, created: false, card: true }, { state: "again", card: true }],
    [{ ok: true, created: true, card: false }, { state: "created", card: false }],
    [{ ok: true }, { state: "created", card: false }],
    [{ ok: false }, { state: "failed", card: false }],
  ])
    assert.deepEqual(plain(await queueClient(QUEUE, () => json(body)).queue()), expected, JSON.stringify(body));
});
test("the queue fails closed: not set, refused, down or unreadable", async () => {
  for (const env of [{}, { DEMO_QUEUE_URL: "https://inbox.test" }, { DEMO_QUEUE_SECRET: "test-secret" }]) {
    const { calls, queue } = queueClient(env, () => json({ ok: true, created: true, card: true }));
    assert.deepEqual(plain(await queue()), { state: "failed", card: false });
    assert.equal(calls.length, 0, JSON.stringify(env));
  }
  for (const respond of [
    () => json({ ok: true, created: true, card: true }, 401),
    () => json({ ok: false }, 500),
    () => new Response("not json"),
    () => {
      throw Error("down");
    },
  ])
    assert.deepEqual(plain(await queueClient(QUEUE, respond).queue()), { state: "failed", card: false });
});

// ── the alert, when the queue cannot show a request in Slack ──

const alert = {
  email: "demo@example.com",
  reason: "Agency",
  facts: ["Goal: <!channel> & more"],
};
test("a review alert goes to Slack when its webhook is set, with nothing left to format", async () => {
  const calls = [];
  const { alertDemoReview } = runtime({
    env: { SLACK_DEMO_WEBHOOK_URL: "https://slack.test/hook", SENDGRID_API_KEY: "test-only" },
    fetchImpl: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return new Response("ok");
    },
  })("lib/demo-alert.ts");
  assert.equal(await alertDemoReview(alert), "slack");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://slack.test/hook");
  assert.equal(
    calls[0].body.text,
    `New demo request: demo@example.com\nWhy it waits: Agency\nGoal: &lt;!channel&gt; &amp; more\n\nTo invite them, send them the calendar: ${CALL}`,
  );
});
test("without a webhook, or when Slack refuses, the reviewers get an email they can answer", async () => {
  for (const env of [{}, { SLACK_DEMO_WEBHOOK_URL: "https://slack.test/hook" }]) {
    const emails = [];
    const { alertDemoReview } = runtime({
      env: { ...env, SENDGRID_API_KEY: "test-only", DEMO_REVIEWER_EMAILS: "a@pancake.ai, b@pancake.ai" },
      fetchImpl: async (url, init) => {
        if (url.startsWith("https://slack.test")) return new Response("no", { status: 403 });
        emails.push({ url, body: JSON.parse(init.body) });
        return new Response(null, { status: 202 });
      },
    })("lib/demo-alert.ts");
    assert.equal(await alertDemoReview(alert), "email");
    assert.equal(emails.length, 1);
    const { url, body } = emails[0];
    assert.equal(url, "https://api.sendgrid.com/v3/mail/send");
    assert.deepEqual(body.personalizations, [{ to: [{ email: "a@pancake.ai" }, { email: "b@pancake.ai" }] }]);
    assert.deepEqual(body.reply_to, { email: "demo@example.com" });
    assert.equal(body.subject, "Demo request to review: example.com");
    assert.equal(body.content.length, 1);
    assert.equal(body.content[0].type, "text/plain");
    assert.ok(body.content[0].value.endsWith(`\n\nTo invite them, reply to this email with the calendar: ${CALL}`));
  }
});
test("the alert never throws, and does nothing when nothing is configured", async () => {
  assert.equal(await runtime()("lib/demo-alert.ts").alertDemoReview(alert), "none");
  const { alertDemoReview } = runtime({
    env: { SLACK_DEMO_WEBHOOK_URL: "https://slack.test/hook", SENDGRID_API_KEY: "test-only" },
    fetchImpl: async () => {
      throw Error("down");
    },
  })("lib/demo-alert.ts");
  assert.equal(await alertDemoReview(alert), "none");
});

// ── the calendar ──

test("the calendar's address carries the email and the answers, never a name", () => {
  const { demoCallEmbedUrl } = runtime()("lib/booking.ts");
  const { value } = contract.parseQualification(valid);
  const url = new URL(demoCallEmbedUrl(value.email, contract.demoContextLine(value), { compact: true }));
  assert.equal(url.origin + url.pathname, CALL);
  assert.equal(url.searchParams.get("email"), "demo@example.com");
  assert.equal(
    url.searchParams.get("a1"),
    "Booked from pancake.ai/demo. Goal: Track market signals. Role: Sales. Company type: B2B (sells to businesses). Company size: 11–50.",
  );
  assert.equal(url.searchParams.has("name"), false);
});
test("an invitation links the demo call with the email filled in and the page it came from", () => {
  const { invitationLink } = runtime()("lib/demo-invitation.ts");
  for (const [page, from] of [
    ["https://pancake.ai/demo", "pancake.ai/demo"],
    ["https://brain.pancake.ai/white-glove/", "brain.pancake.ai/white-glove"],
    [null, "pancake.ai"],
  ]) {
    const url = new URL(invitationLink("ada@acme.com", page));
    assert.equal(url.origin + url.pathname, CALL);
    assert.equal(url.searchParams.get("email"), "ada@acme.com");
    assert.equal(url.searchParams.get("a1"), `Invited after a request on ${from}.`);
    assert.equal(url.searchParams.has("name"), false);
  }
});
test("an older invitation's link still opens the demo call; anything else is not found", async () => {
  const { GET } = runtime()("app/demo/book/[token]/route.ts");
  const open = (token) => GET(new Request("https://pancake.ai/demo/book/" + token), { params: { token } });
  const r = await open("a".repeat(64));
  assert.equal(r.status, 303);
  assert.equal(r.headers.get("location"), CALL);
  assert.equal(r.headers.get("referrer-policy"), "no-referrer");
  assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow");
  for (const token of ["nope", "A".repeat(64), "a".repeat(63)]) assert.equal((await open(token)).status, 404, token);
});

// ── POST /api/demo-invitation (the "Send calendar link" button in Slack) ──

/** The route as the queue calls it, with SendGrid and Attio recorded. */
function invitations({
  env = { DEMO_QUEUE_SECRET: "test-secret", SENDGRID_API_KEY: "test-only", ATTIO_API_KEY: "test-only" },
  sendgrid = () => new Response(null, { status: 202, headers: { "x-message-id": "msg-1" } }),
} = {}) {
  const emails = [];
  const notes = [];
  const load = runtime({
    env,
    fetchImpl: async (url, init) => {
      emails.push({ url, ...JSON.parse(init.body) });
      return sendgrid();
    },
    stubs: {
      "@/lib/attio-demo-request": {
        writeAttioNote: async (_token, email, note) => {
          notes.push({ email, ...plain(note) });
          return "sent";
        },
      },
    },
  });
  const { POST } = load("app/api/demo-invitation/route.ts");
  const invite = (body, auth = "Bearer test-secret") =>
    POST(
      new Request("https://pancake.ai/api/demo-invitation", {
        method: "POST",
        headers: { "content-type": "application/json", ...(auth ? { authorization: auth } : {}) },
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
    );
  return { emails, notes, invite };
}
const linkIn = (email) => new URL(email.content[0].value.match(/Choose a time here: (\S+)/)[1]);
test("Send calendar link: one email with the demo call, a reply to François, and a note in Attio", async () => {
  const { emails, notes, invite } = invitations();
  const r = await invite({ email: " Ada@Acme.com ", page: "https://pancake.ai/demo", reviewer: "François" });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.deepEqual(await r.json(), { ok: true, state: "sent", messageId: "msg-1", error: null });
  assert.equal(emails.length, 1);
  const [email] = emails;
  assert.equal(email.url, "https://api.sendgrid.com/v3/mail/send");
  assert.deepEqual(email.personalizations, [{ to: [{ email: "ada@acme.com" }] }]);
  assert.deepEqual(email.from, { email: "hi@pancake.ai", name: "Pancake" });
  assert.deepEqual(email.reply_to, { email: "francois@pancake.ai", name: "François" });
  assert.equal(email.subject, "Your Pancake demo invitation");
  assert.deepEqual(email.tracking_settings, {
    click_tracking: { enable: false, enable_text: false },
    open_tracking: { enable: false },
  });
  const link = linkIn(email);
  assert.equal(link.origin + link.pathname, CALL);
  assert.equal(link.searchParams.get("email"), "ada@acme.com");
  assert.equal(link.searchParams.get("a1"), "Invited after a request on pancake.ai/demo.");
  assert.equal(email.content[1].type, "text/html");
  assert.ok(email.content[1].value.includes(`href="${link.toString().replace(/&/g, "&amp;")}"`));
  assert.equal(notes.length, 1);
  assert.equal(notes[0].email, "ada@acme.com");
  assert.equal(notes[0].title, "Demo invitation sent");
  assert.match(
    notes[0].content,
    /^The team sent the link to book a demo call with François, by email from hi@pancake\.ai \(a reply goes to François\)\.\nApproved in Slack by: François\nRequest from: https:\/\/pancake\.ai\/demo\nSent: \d{4}-/,
  );
});
test("the invitation refuses a caller without the secret, and a body it cannot use, before any email", async () => {
  const { emails, notes, invite } = invitations();
  for (const [body, auth, status] of [
    [{ email: "ada@acme.com" }, null, 401],
    [{ email: "ada@acme.com" }, "Bearer wrong", 401],
    [{ email: "ada@acme.com" }, "test-secret", 401],
    ["not json", undefined, 400],
    [[], undefined, 400],
    [{ email: "ada@acme" }, undefined, 400],
    [{ email: "https://example.com/login?@acme.com" }, undefined, 400],
    [{ email: "ada@acme.com", page: "x".repeat(4000) }, undefined, 413],
  ])
    assert.equal((await invite(body, auth)).status, status, JSON.stringify([body, auth]).slice(0, 80));
  const off = invitations({ env: { SENDGRID_API_KEY: "test-only" } });
  const r = await off.invite({ email: "ada@acme.com" });
  assert.equal(r.status, 403);
  assert.equal(emails.length + notes.length + off.emails.length, 0);
});
test("the invitation reports what SendGrid did, and notes only what was sent", async () => {
  for (const [sendgrid, expected] of [
    [() => json({}, 400), { ok: false, state: "failed", messageId: null, error: "SendGrid refused the email (HTTP 400)" }],
    [() => json({}, 503), { ok: false, state: "unknown", messageId: null, error: "SendGrid answered HTTP 503" }],
    [
      () => {
        throw Error("down");
      },
      { ok: false, state: "unknown", messageId: null, error: "SendGrid did not answer" },
    ],
  ]) {
    const { notes, invite } = invitations({ sendgrid });
    const r = await invite({ email: "ada@acme.com", page: "https://pancake.ai/demo" });
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), expected);
    assert.equal(notes.length, 0);
  }
  const keyless = invitations({ env: { DEMO_QUEUE_SECRET: "test-secret", ATTIO_API_KEY: "test-only" } });
  assert.deepEqual(await (await keyless.invite({ email: "ada@acme.com" })).json(), {
    ok: false,
    state: "failed",
    messageId: null,
    error: "SENDGRID_API_KEY is not set on the website",
  });
  assert.equal(keyless.emails.length + keyless.notes.length, 0);
});
test("a team address gets the email but no note; a page that is not https is left out", async () => {
  const { emails, notes, invite } = invitations();
  await invite({ email: "qa@pancake.ai", page: "javascript:alert(1)" });
  assert.equal(emails.length, 1);
  assert.equal(linkIn(emails[0]).searchParams.get("a1"), "Invited after a request on pancake.ai.");
  assert.equal(notes.length, 0);
});
test("a stuck button cannot turn into a mailing: 60 invitations per 10 minutes", async () => {
  const { emails, invite } = invitations();
  for (let i = 0; i < 60; i++) assert.equal((await invite({ email: `a${i}@acme.com` })).status, 200);
  assert.equal((await invite({ email: "b@acme.com" })).status, 429);
  assert.equal(emails.length, 60);
});

// ── the form ──

test("a goal's button has no text: the ad tags record the text of what is clicked", () => {
  const nothing = () => null;
  const { default: DemoRequestFlow } = runtime({
    stubs: Object.fromEntries(
      ["AiSalesCall", "DemoCalendar", "DemoDetailsForm", "DemoTrustBand"].map((name) => [
        `@/components/sections/demo/${name}`,
        { [name]: nothing },
      ]),
    ),
  })("components/sections/demo/DemoRequestFlow.tsx");
  const html = renderToStaticMarkup(createElement(DemoRequestFlow));
  const buttons = [...html.matchAll(/<button([^>]*class="request-option"[^>]*)>(.*?)<\/button>/g)];
  assert.equal(buttons.length, contract.DEMO_CHOICES.goal.length);
  buttons.forEach(([, attributes, text], i) => {
    const option = contract.DEMO_CHOICES.goal[i];
    assert.equal(text, "");
    assert.ok(!attributes.includes(option));
    const [, id] = attributes.match(/aria-labelledby="([^"]+)"/);
    const [, detail] = attributes.match(/aria-describedby="([^"]+)"/);
    assert.ok(html.includes(`<span id="${id}" class="request-choice__name">${option}</span>`), option);
    assert.match(html, new RegExp(`<span id="${detail}" class="request-choice__detail">[^<]+</span>`));
    // both lie in one aria-hidden layer over the button
    assert.ok(html.includes(`<span class="request-choice__text" aria-hidden="true"><span id="${id}"`), option);
  });
  assert.ok(html.includes("Backed by"));
});
test("a list's field and options have no text either; ids hold numbers, never an answer", () => {
  const { DemoSelect } = runtime()("components/sections/demo/DemoSelect.tsx");
  const options = contract.DEMO_CHOICES.role;
  const render = (value) =>
    renderToStaticMarkup(
      createElement(DemoSelect, {
        id: "request-role",
        label: "Your role",
        placeholder: "Choose one",
        options,
        value,
        onChange() {},
      }),
    );
  for (const value of ["", options[3]]) {
    const html = render(value);
    const buttons = [...html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)];
    assert.equal(buttons.length, 1 + options.length);
    for (const [, attributes, text] of buttons) {
      assert.equal(text, "");
      for (const option of options) assert.ok(!attributes.includes(option), option);
      assert.match(attributes, /aria-labelledby="[^"]+"/);
    }
    const [field] = buttons;
    assert.match(field[1], /role="combobox"/);
    assert.match(field[1], /aria-expanded="false"/);
    assert.match(field[1], /aria-labelledby="request-role-label request-role-value"/);
    assert.ok(html.includes(`<span id="request-role-value" class="request-select__value"`));
    assert.ok(html.includes(`aria-hidden="true">${value || "Choose one"}</span>`));
    options.forEach((option, i) => {
      assert.ok(html.includes(`<span id="request-role-option-${i}-name" class="request-select__name" aria-hidden="true">${option}</span>`));
    });
    assert.equal((html.match(/aria-selected="true"/g) || []).length, value ? 1 : 0);
    // the list is closed until the field is used
    assert.match(html, /<div id="request-role-list" role="listbox" aria-labelledby="request-role-label"[^>]* hidden=""/);
  }
});

// ── the voice agent ──

test("voice startup rejection is a failure even when remote disconnect looks normal", () => {
  const { aiSalesDisconnectPhase } = runtime()("lib/ai-sales.ts");
  assert.equal(aiSalesDisconnectPhase({ reason: "agent" }, { spoke: false, handedOff: false }), "failed");
  assert.equal(aiSalesDisconnectPhase({ reason: "user" }, { spoke: false, handedOff: false }), "failed");
  assert.equal(aiSalesDisconnectPhase({ reason: "agent" }, { spoke: true, handedOff: false }), "ended");
  assert.equal(aiSalesDisconnectPhase({ reason: "error", message: "network" }, { spoke: true, handedOff: false }), "failed");
  assert.equal(aiSalesDisconnectPhase({ reason: "error", message: "network" }, { spoke: true, handedOff: true }), "ended");
});

test("Juicy on /demo: knows the stage, never gets the email, a calendar or a sign-up to offer", () => {
  const { aiSalesDynamicVariables, demoRequestContext, demoRequestKnown } = runtime()("lib/ai-sales.ts");
  const { DEMO_CALL } = runtime()("lib/booking.ts");
  const meetingNames = { enterprise: "enterprise call" };
  const variables = (email) =>
    aiSalesDynamicVariables(demoRequestKnown(email), {
      sent: false,
      timeZone: "Europe/Paris",
      now: new Date("2026-12-02T18:00:00Z"),
      meetingNames,
    });
  const filled = variables(" ada@acme.com ");
  assert.equal(filled.email_known, "yes");
  assert.ok(!JSON.stringify(filled).includes("ada@acme.com"));
  assert.equal(filled.form_sent, "no");
  assert.equal(filled.booking_event_type, "");
  // ElevenLabs refuses to start when a variable the agent uses is missing.
  const empty = variables("");
  assert.deepEqual(Object.keys(empty).sort(), Object.keys(filled).sort());
  assert.equal(empty.email_known, "no");
  for (const stage of ["form", "calendar", "booked", "review"])
    assert.match(demoRequestContext(stage), /Do not offer a sign-up or a free trial, do not propose calendar times/);
  assert.match(demoRequestContext("form"), /picks a goal, then their role, company type and company size/);
  assert.match(demoRequestContext("calendar"), /The calendar is open on the page/);
  assert.match(demoRequestContext("booked"), new RegExp(`booked a ${DEMO_CALL.minutes}-minute call`));
  assert.match(demoRequestContext("review"), /already sent a demo request/);
});
